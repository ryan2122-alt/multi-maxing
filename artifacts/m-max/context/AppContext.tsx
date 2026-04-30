import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

import { Entitlements, iapService } from "@/services/iap";

async function deletePhotoFile(uri?: string) {
  if (!uri) return;
  if (!uri.startsWith("file://")) return;
  try {
    await FileSystem.deleteAsync(uri, { idempotent: true });
  } catch {
    /* ignore — file may already be gone */
  }
}

export interface CategoryScore {
  symmetry: number;
  jawline: number;
  skin: number;
  eyes: number;
  hair: number;
}

export interface ScanResult {
  scanId: string;
  timestamp: string;
  photoUri?: string;
  overall: number;
  categories: CategoryScore;
  tips: string[];
  xpEarned: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  earned: boolean;
  earnedAt?: string;
}

export interface Habit {
  id: string;
  name: string;
  category: "skin" | "fitness" | "mindset" | "nutrition";
  completedToday: boolean;
  streak: number;
}

export interface AppState {
  username: string;
  level: number;
  xp: number;
  streak: number;
  lastScanDate: string;
  lastActiveDate: string;
  scanHistory: ScanResult[];
  habits: Habit[];
  badges: Badge[];
  totalScans: number;
  isPro: boolean;
  isMultiMaxPro: boolean;
  isFullPotential: boolean;
  freeScansUsed: number;
  completedPlanTasks: string[];
  termsAcceptedAt: string | null;
  reportedScanIds: string[];
}

const TIPS_BY_CATEGORY: Record<string, string[]> = {
  symmetry_low: [
    "Improve your posture — slouching causes neck misalignment that affects facial symmetry.",
    "Sleep on your back to prevent one side being compressed.",
    "Chewing gum evenly on both sides trains jaw symmetry over time.",
  ],
  symmetry_high: [
    "Maintain posture habits to keep your natural symmetry.",
    "Good hydration keeps facial tissue balanced and even.",
  ],
  jawline_low: [
    "Mewing: press your tongue flat against the roof of your mouth consistently.",
    "Chin tucks: pull chin back daily, 3 sets of 10 — sharpens jaw-neck angle.",
    "Reduce body fat % — even 2–3lbs off the face reveals definition.",
    "Chew mastic gum daily to develop masseter muscle size.",
  ],
  jawline_high: [
    "Maintain low body fat for jaw definition — cardio 3x/week.",
    "Continue mewing posture for long-term structural improvement.",
  ],
  skin_low: [
    "Drink 2–3L of water daily — hydration is the #1 skin quality factor.",
    "Apply SPF 30+ moisturizer every morning. UV damage is the top cause of uneven skin.",
    "Sleep 7–9 hours. Growth hormone releases during sleep, repairing skin cells.",
    "Wash your face with a gentle cleanser morning and night — no harsh scrubs.",
    "Introduce retinol (0.025%) 2x/week at night for texture and clarity.",
  ],
  skin_high: [
    "Maintain your routine — consistency is key to sustaining clear skin.",
    "Add vitamin C serum in the morning to maintain evenness and brightness.",
  ],
  eyes_low: [
    "Get 7–9 hours of sleep — under-eye circles are almost entirely sleep-related.",
    "Cold compress for 5 minutes reduces puffiness and dark circles.",
    "Vitamin K cream under eyes helps lighten discoloration over 4–6 weeks.",
    "Hydrate well — dehydration makes eyes appear sunken and dull.",
  ],
  eyes_high: [
    "Maintain sleep consistency — your eyes are one of your strongest features.",
    "Protect with UV-blocking sunglasses outdoors to prevent squinting lines.",
  ],
  hair_low: [
    "Try a shorter hairstyle — cropped cuts add perceived volume and freshness.",
    "Ensure adequate protein intake (1g per lb bodyweight) — hair is made of keratin.",
    "Use a volumizing shampoo and avoid overwashing (max 3x/week).",
    "Consult a dermatologist about minoxidil if thinning is a concern.",
  ],
  hair_high: [
    "Maintain your haircut every 4–6 weeks to keep the shape sharp.",
    "Continue protein-rich diet for hair health and density.",
  ],
};

function getTips(categories: CategoryScore): string[] {
  const tips: string[] = [];
  const add = (key: string) => {
    const pool = TIPS_BY_CATEGORY[key] || [];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick && !tips.includes(pick)) tips.push(pick);
  };

  if (categories.symmetry < 6.5) add("symmetry_low"); else add("symmetry_high");
  if (categories.jawline < 6.5) add("jawline_low"); else add("jawline_high");
  if (categories.skin < 6.5) { add("skin_low"); add("skin_low"); } else add("skin_high");
  if (categories.eyes < 6.5) add("eyes_low"); else add("eyes_high");
  if (categories.hair < 6.5) add("hair_low"); else add("hair_high");

  return tips.slice(0, 4);
}

const DEFAULT_HABITS: Habit[] = [
  { id: "h1", name: "Wash face (AM + PM)", category: "skin", completedToday: false, streak: 0 },
  { id: "h2", name: "Apply SPF moisturizer", category: "skin", completedToday: false, streak: 0 },
  { id: "h3", name: "Drink 2L water", category: "nutrition", completedToday: false, streak: 0 },
  { id: "h4", name: "Sleep 7–9 hours", category: "mindset", completedToday: false, streak: 0 },
  { id: "h5", name: "10 min facial exercise", category: "fitness", completedToday: false, streak: 0 },
  { id: "h6", name: "Mewing (posture hold)", category: "fitness", completedToday: false, streak: 0 },
];

const DEFAULT_BADGES: Badge[] = [
  { id: "b1", name: "First Scan", description: "Complete your first face analysis", icon: "camera", color: "#7C3AED", earned: false },
  { id: "b2", name: "7 Day Streak", description: "Use the app 7 days in a row", icon: "zap", color: "#F59E0B", earned: false },
  { id: "b3", name: "Glow Up", description: "Improve your score by +1 point", icon: "trending-up", color: "#22C55E", earned: false },
  { id: "b4", name: "Hydration Hero", description: "Complete the water habit 7 times", icon: "droplet", color: "#60A5FA", earned: false },
  { id: "b5", name: "Consistent", description: "Complete all habits in a day", icon: "check-circle", color: "#A78BFA", earned: false },
  { id: "b6", name: "Level 10", description: "Reach level 10", icon: "award", color: "#F59E0B", earned: false },
  { id: "b7", name: "Skin Expert", description: "Score 8+ on skin 3 times", icon: "star", color: "#EC4899", earned: false },
  { id: "b8", name: "10 Scans", description: "Complete 10 face analyses", icon: "layers", color: "#14B8A6", earned: false },
];

const DEFAULT_STATE: AppState = {
  username: "MaxUser",
  level: 1,
  xp: 0,
  streak: 0,
  lastScanDate: "",
  lastActiveDate: "",
  scanHistory: [],
  habits: DEFAULT_HABITS,
  badges: DEFAULT_BADGES,
  totalScans: 0,
  isPro: false,
  isMultiMaxPro: false,
  isFullPotential: false,
  freeScansUsed: 0,
  completedPlanTasks: [],
  termsAcceptedAt: null,
  reportedScanIds: [],
};

const STORAGE_KEY = "@mmax_v2_state";

interface AppContextType {
  state: AppState;
  addScan: (photoUri: string | undefined, categories: CategoryScore) => ScanResult;
  completeHabit: (id: string) => void;
  completePlanTask: (id: string, xp: number) => void;
  updateUsername: (name: string) => void;
  getLatestScan: () => ScanResult | null;
  applyEntitlements: (e: Entitlements) => void;
  restorePurchases: () => Promise<Entitlements>;
  refreshEntitlements: () => Promise<void>;
  resetState: () => Promise<void>;
  canScan: () => boolean;
  deleteScan: (scanId: string) => void;
  acceptTerms: () => void;
  reportScan: (scanId: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

function xpForLevel(level: number) { return level * 500; }
function levelForXP(xp: number) { let l = 1; while (xp >= xpForLevel(l)) { xp -= xpForLevel(l); l++; } return l; }

function generateCategories(photoUri?: string): CategoryScore {
  const r = () => parseFloat((Math.random() < 0.15 ? 5.5 + Math.random() * 1.0 : Math.random() < 0.6 ? 6.5 + Math.random() * 1.5 : 8.0 + Math.random() * 1.8).toFixed(1));
  return {
    symmetry: r(),
    jawline: r(),
    skin: r(),
    eyes: r(),
    hair: r(),
  };
}

export { generateCategories, getTips };

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(DEFAULT_STATE);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          const saved = JSON.parse(raw) as AppState;
          const today = new Date().toDateString();
          const withDefaults = {
            ...DEFAULT_STATE,
            ...saved,
            completedPlanTasks: saved.completedPlanTasks ?? [],
          };
          if (saved.lastActiveDate !== today) {
            const habits = withDefaults.habits.map((h) => ({ ...h, completedToday: false }));
            setState({ ...withDefaults, habits, lastActiveDate: today });
          } else {
            setState(withDefaults);
          }
        } catch {
          setState({ ...DEFAULT_STATE, lastActiveDate: new Date().toDateString() });
        }
      } else {
        setState({ ...DEFAULT_STATE, lastActiveDate: new Date().toDateString() });
      }
      setLoaded(true);
    });
  }, []);

  const save = useCallback((s: AppState) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  }, []);

  const addScan = useCallback((photoUri: string | undefined, categories: CategoryScore): ScanResult => {
    const overall = parseFloat(
      ((categories.symmetry + categories.jawline + categories.skin + categories.eyes + categories.hair) / 5).toFixed(1)
    );
    const tips = getTips(categories);
    const xpEarned = 100 + Math.round(overall * 10);
    const scanId = Date.now().toString() + Math.random().toString(36).substr(2, 6);
    const scan: ScanResult = {
      scanId,
      timestamp: new Date().toISOString(),
      photoUri,
      overall,
      categories,
      tips,
      xpEarned,
    };

    setState((prev) => {
      const newXP = prev.xp + xpEarned;
      const newLevel = levelForXP(newXP);
      const totalScans = prev.totalScans + 1;
      const scanHistory = [scan, ...prev.scanHistory.slice(0, 29)];

      let badges = [...prev.badges];
      const earnBadge = (id: string) => {
        badges = badges.map((b) =>
          b.id === id && !b.earned ? { ...b, earned: true, earnedAt: new Date().toISOString() } : b
        );
      };

      if (totalScans === 1) earnBadge("b1");
      if (totalScans === 10) earnBadge("b8");
      if (newLevel >= 10) earnBadge("b6");
      const prevBest = prev.scanHistory[0]?.overall ?? 0;
      if (overall > prevBest && prevBest > 0) earnBadge("b3");
      const skinHighCount = scanHistory.filter((s) => s.categories.skin >= 8).length;
      if (skinHighCount >= 3) earnBadge("b7");

      const today = new Date().toDateString();
      const lastScan = new Date(prev.lastScanDate || 0).toDateString();
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      const streak = lastScan === yesterday ? prev.streak + 1 : lastScan === today ? prev.streak : 1;
      if (streak >= 7) earnBadge("b2");

      const updated: AppState = {
        ...prev,
        xp: newXP,
        level: newLevel,
        streak,
        lastScanDate: new Date().toISOString(),
        lastActiveDate: today,
        totalScans,
        scanHistory,
        badges,
        freeScansUsed: prev.freeScansUsed + 1,
      };
      save(updated);
      return updated;
    });

    return scan;
  }, [save]);

  const completeHabit = useCallback((id: string) => {
    setState((prev) => {
      const habits = prev.habits.map((h) =>
        h.id === id && !h.completedToday
          ? { ...h, completedToday: true, streak: h.streak + 1 }
          : h
      );
      const allDone = habits.every((h) => h.completedToday);
      let badges = [...prev.badges];
      if (allDone) {
        badges = badges.map((b) =>
          b.id === "b5" && !b.earned ? { ...b, earned: true, earnedAt: new Date().toISOString() } : b
        );
      }
      const waterDone = habits.find((h) => h.id === "h3");
      if (waterDone && waterDone.streak >= 7) {
        badges = badges.map((b) =>
          b.id === "b4" && !b.earned ? { ...b, earned: true, earnedAt: new Date().toISOString() } : b
        );
      }
      const newXP = prev.xp + 30;
      const newLevel = levelForXP(newXP);
      const updated = { ...prev, xp: newXP, level: newLevel, habits, badges };
      save(updated);
      return updated;
    });
  }, [save]);

  const completePlanTask = useCallback((id: string, xp: number) => {
    setState((prev) => {
      if (prev.completedPlanTasks.includes(id)) return prev;
      const completedPlanTasks = [...prev.completedPlanTasks, id];
      const newXP = prev.xp + xp;
      const newLevel = levelForXP(newXP);
      const updated = { ...prev, completedPlanTasks, xp: newXP, level: newLevel };
      save(updated);
      return updated;
    });
  }, [save]);

  const updateUsername = useCallback((name: string) => {
    setState((prev) => { const u = { ...prev, username: name }; save(u); return u; });
  }, [save]);

  const getLatestScan = useCallback(() => {
    return state.scanHistory[0] ?? null;
  }, [state.scanHistory]);

  const applyEntitlements = useCallback((e: Entitlements) => {
    setState((prev) => {
      const updated: AppState = {
        ...prev,
        isPro: prev.isPro || e.isPro,
        isMultiMaxPro: prev.isMultiMaxPro || e.isMultiMaxPro,
        isFullPotential: prev.isFullPotential || e.isFullPotential,
      };
      save(updated);
      return updated;
    });
  }, [save]);

  const refreshEntitlements = useCallback(async () => {
    if (!iapService.isAvailable()) return;
    try {
      const e = await iapService.getEntitlements();
      setState((prev) => {
        const updated: AppState = {
          ...prev,
          isPro: e.isPro,
          isMultiMaxPro: e.isMultiMaxPro,
          isFullPotential: e.isFullPotential,
        };
        save(updated);
        return updated;
      });
    } catch {
      /* leave existing locally-cached entitlements alone */
    }
  }, [save]);

  const resetState = useCallback(async () => {
    await Promise.all(state.scanHistory.map((s) => deletePhotoFile(s.photoUri)));
    await AsyncStorage.removeItem(STORAGE_KEY);
    setState({
      ...DEFAULT_STATE,
      isPro: state.isPro,
      isMultiMaxPro: state.isMultiMaxPro,
      isFullPotential: state.isFullPotential,
    });
  }, [state.isPro, state.isMultiMaxPro, state.isFullPotential, state.scanHistory]);

  const restorePurchases = useCallback(async (): Promise<Entitlements> => {
    const e = await iapService.restorePurchases();
    setState((prev) => {
      const updated: AppState = {
        ...prev,
        isPro: e.isPro,
        isMultiMaxPro: e.isMultiMaxPro,
        isFullPotential: e.isFullPotential,
      };
      save(updated);
      return updated;
    });
    return e;
  }, [save]);

  useEffect(() => {
    if (!loaded) return;
    refreshEntitlements();
  }, [loaded, refreshEntitlements]);

  const canScan = useCallback(() => {
    return state.isPro;
  }, [state.isPro]);

  const deleteScan = useCallback((scanId: string) => {
    setState((prev) => {
      const target = prev.scanHistory.find((s) => s.scanId === scanId);
      if (target) void deletePhotoFile(target.photoUri);
      const scanHistory = prev.scanHistory.filter((s) => s.scanId !== scanId);
      const updated = { ...prev, scanHistory };
      save(updated);
      return updated;
    });
  }, [save]);

  const acceptTerms = useCallback(() => {
    setState((prev) => {
      if (prev.termsAcceptedAt) return prev;
      const updated = { ...prev, termsAcceptedAt: new Date().toISOString() };
      save(updated);
      return updated;
    });
  }, [save]);

  const reportScan = useCallback((scanId: string) => {
    setState((prev) => {
      if (prev.reportedScanIds.includes(scanId)) return prev;
      const updated = { ...prev, reportedScanIds: [...prev.reportedScanIds, scanId] };
      save(updated);
      return updated;
    });
  }, [save]);

  if (!loaded) return null;

  return (
    <AppContext.Provider value={{ state, addScan, completeHabit, completePlanTask, updateUsername, getLatestScan, applyEntitlements, restorePurchases, refreshEntitlements, resetState, canScan, deleteScan, acceptTerms, reportScan }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be inside AppProvider");
  return ctx;
}
