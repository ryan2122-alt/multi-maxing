import { Platform } from "react-native";

export const PRODUCT_IDS = {
  scanWeekly: "com.mmax.scanpro.test",
  coachPlanMonthly: "com.mmax.coach.test",
  allAccessYearly: "com.mmax.subscription.yearly.test",
  fullPotentialLifetime: "mmax.fullpotential.lifetime",
} as const;

export type ProductId = (typeof PRODUCT_IDS)[keyof typeof PRODUCT_IDS];

export const ALL_PRODUCT_IDS: ProductId[] = [
  PRODUCT_IDS.scanWeekly,
  PRODUCT_IDS.coachPlanMonthly,
  PRODUCT_IDS.allAccessYearly,
  PRODUCT_IDS.fullPotentialLifetime,
];

export interface Entitlements {
  isPro: boolean;
  isMultiMaxPro: boolean;
  isFullPotential: boolean;
}

export const EMPTY_ENTITLEMENTS: Entitlements = {
  isPro: false,
  isMultiMaxPro: false,
  isFullPotential: false,
};

export class IAPUnavailableError extends Error {
  constructor(message = "In-app purchases are only available in the production iOS/Android build.") {
    super(message);
    this.name = "IAPUnavailableError";
  }
}

export class IAPCancelledError extends Error {
  constructor() {
    super("Purchase cancelled");
    this.name = "IAPCancelledError";
  }
}

function isNative() {
  return Platform.OS === "ios" || Platform.OS === "android";
}

let iapModule: any = null;
let initialized = false;
let initializing: Promise<void> | null = null;

async function loadModule(): Promise<any> {
  if (!isNative()) throw new IAPUnavailableError();
  if (iapModule) return iapModule;
  try {
    iapModule = await import("expo-iap");
    return iapModule;
  } catch {
    throw new IAPUnavailableError("expo-iap native module not available. Build the app with EAS to enable purchases.");
  }
}

async function ensureConnected(): Promise<any> {
  const m = await loadModule();
  if (initialized) return m;
  if (initializing) {
    await initializing;
    return m;
  }
  initializing = (async () => {
    try {
      if (typeof m.initConnection === "function") {
        await m.initConnection();
      }
      try {
        await m.fetchProducts({ skus: ALL_PRODUCT_IDS, type: "all" });
      } catch {
        // products may not yet be approved in App Store Connect; non-fatal
      }
      initialized = true;
    } finally {
      initializing = null;
    }
  })();
  await initializing;
  return m;
}

function entitlementsFromProductIds(productIds: string[]): Entitlements {
  const has = (id: string) => productIds.includes(id);
  const isFullPotential = has(PRODUCT_IDS.fullPotentialLifetime) || has(PRODUCT_IDS.allAccessYearly);
  const isMultiMaxPro = has(PRODUCT_IDS.coachPlanMonthly) || has(PRODUCT_IDS.allAccessYearly) || isFullPotential;
  const isPro =
    has(PRODUCT_IDS.scanWeekly) ||
    has(PRODUCT_IDS.allAccessYearly) ||
    isMultiMaxPro ||
    isFullPotential;
  return { isPro, isMultiMaxPro, isFullPotential };
}

function extractProductIds(records: any[]): string[] {
  if (!records || !Array.isArray(records)) return [];
  return records
    .map((r) => r?.productId ?? r?.id ?? r?.sku)
    .filter((x): x is string => typeof x === "string");
}

async function getActivePurchaseRecords(m: any): Promise<any[]> {
  if (typeof m.getAvailablePurchases === "function") {
    try {
      const arr = await m.getAvailablePurchases();
      if (Array.isArray(arr)) return arr;
    } catch {
      /* fall through */
    }
  }
  if (typeof m.getPurchaseHistory === "function") {
    try {
      const arr = await m.getPurchaseHistory();
      if (Array.isArray(arr)) return arr;
    } catch {
      /* ignore */
    }
  }
  return [];
}

async function finishIfNeeded(m: any, purchase: any) {
  try {
    if (typeof m.finishTransaction === "function") {
      await m.finishTransaction({ purchase, isConsumable: false });
    }
  } catch {
    /* ignore */
  }
}

export interface ProductInfo {
  productId: string;
  price: string;
  currency: string;
  title: string;
  description: string;
}

function normalizeProduct(p: any): ProductInfo | null {
  if (!p) return null;
  const productId = p.productId ?? p.id ?? p.sku;
  if (typeof productId !== "string") return null;
  const price =
    p.displayPrice ??
    p.localizedPrice ??
    p.priceString ??
    (typeof p.price === "number" ? `${p.currency ?? "$"}${p.price.toFixed(2)}` : p.price) ??
    "";
  return {
    productId,
    price: typeof price === "string" ? price : "",
    currency: p.currency ?? p.priceCurrencyCode ?? "USD",
    title: p.title ?? p.name ?? "",
    description: p.description ?? "",
  };
}

export const iapService = {
  isAvailable(): boolean {
    return isNative();
  },

  async getProducts(): Promise<Record<string, ProductInfo>> {
    if (!isNative()) return {};
    try {
      const m = await ensureConnected();
      let raw: any[] = [];
      if (typeof m.fetchProducts === "function") {
        try {
          raw = await m.fetchProducts({ skus: ALL_PRODUCT_IDS, type: "all" });
        } catch {
          /* ignore */
        }
      } else if (typeof m.getProducts === "function") {
        try {
          raw = await m.getProducts({ skus: ALL_PRODUCT_IDS });
        } catch {
          /* ignore */
        }
      }
      const out: Record<string, ProductInfo> = {};
      for (const p of raw ?? []) {
        const info = normalizeProduct(p);
        if (info) out[info.productId] = info;
      }
      return out;
    } catch {
      return {};
    }
  },

  async getEntitlements(): Promise<Entitlements> {
    if (!isNative()) return EMPTY_ENTITLEMENTS;
    try {
      const m = await ensureConnected();
      const records = await getActivePurchaseRecords(m);
      const ids = extractProductIds(records);
      return entitlementsFromProductIds(ids);
    } catch {
      return EMPTY_ENTITLEMENTS;
    }
  },

  async purchase(productId: ProductId): Promise<Entitlements> {
    if (!isNative()) throw new IAPUnavailableError();
    const m = await ensureConnected();

    let purchase: any = null;

    if (typeof m.requestPurchase === "function") {
      try {
        const result = await m.requestPurchase({
          request: { ios: { sku: productId }, android: { skus: [productId] } },
        });
        if (Array.isArray(result)) purchase = result[0];
        else purchase = result;
      } catch (err: any) {
        if (err?.code === "E_USER_CANCELLED" || /cancel/i.test(String(err?.message))) {
          throw new IAPCancelledError();
        }
        throw err;
      }
    } else {
      throw new IAPUnavailableError();
    }

    if (!purchase) throw new Error("Purchase failed: no transaction returned");

    const ackedId = purchase.productId ?? productId;
    const verified = purchase.transactionReceipt || purchase.purchaseToken || purchase.transactionId;
    if (!verified) {
      throw new Error("Purchase failed: missing transaction receipt");
    }

    await finishIfNeeded(m, purchase);

    const records = await getActivePurchaseRecords(m);
    const ids = extractProductIds(records);
    if (!ids.includes(ackedId)) ids.push(ackedId);
    return entitlementsFromProductIds(ids);
  },

  async restorePurchases(): Promise<Entitlements> {
    if (!isNative()) throw new IAPUnavailableError();
    const m = await ensureConnected();
    if (typeof m.restorePurchases === "function") {
      try { await m.restorePurchases(); } catch { /* ignore */ }
    }
    const records = await getActivePurchaseRecords(m);
    const ids = extractProductIds(records);
    return entitlementsFromProductIds(ids);
  },
};
