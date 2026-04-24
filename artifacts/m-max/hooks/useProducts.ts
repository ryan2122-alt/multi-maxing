import { useEffect, useState } from "react";

import { iapService, PRODUCT_IDS, ProductInfo } from "@/services/iap";

const FALLBACK: Record<string, { price: string; period?: string }> = {
  [PRODUCT_IDS.scanWeekly]: { price: "$5.99", period: "/wk" },
  [PRODUCT_IDS.coachPlanMonthly]: { price: "$4.99", period: "/mo" },
  [PRODUCT_IDS.allAccessYearly]: { price: "$59.99", period: "/yr" },
  [PRODUCT_IDS.fullPotentialLifetime]: { price: "$5.99" },
};

export interface ProductDisplay {
  price: string;
  period: string;
  loaded: boolean;
}

export function useProducts() {
  const [products, setProducts] = useState<Record<string, ProductInfo>>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    iapService
      .getProducts()
      .then((p) => {
        if (!cancelled) {
          setProducts(p);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const display = (productId: string): ProductDisplay => {
    const p = products[productId];
    const fb = FALLBACK[productId] ?? { price: "" };
    return {
      price: p?.price && p.price.length > 0 ? p.price : fb.price,
      period: fb.period ?? "",
      loaded,
    };
  };

  return { products, loaded, display };
}
