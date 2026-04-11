import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export interface Badge {
  id: string;
  name: string;
  description: string;
  earned: boolean;
  earnedAt?: string;
}

export interface Habit {
  id: string;
  name: string;
  completedToday: boolean;
  streak: number;
  totalCompleted: number;
}

export interface WorkoutLog {
  date: string;
  type: string;
  duration: number;
  xpEarned: number;
}

export interface AppState {
  username: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  streak: number;
  lastActiveDate: string;
  looksScore: number;
  fitnessScore: number;
  confidenceScore: number;
  habits: Habit[];
  workoutLogs: WorkoutLog[];
  badges: Badge[];
  totalScansCompleted: number;
  totalWorkoutsCompleted: number;
}

const DEFAULT_HABITS: Habit[] = [
  { id: "h1", name: "Cold shower", completedToday: false, streak: 0, totalCompleted: 0 },
  { id: "h2", name: "Read 20 minutes", completedToday: false, streak: 0, totalCompleted: 0 },
  { id: "h3", name: "No social media before noon", completedToday: false, streak: 0, totalCompleted: 0 },
  { id: "h4", name: "10 minutes meditation", completedToday: false, streak: 0, totalCompleted: 0 },
  { id: "h5", name: "Drink 2L water", completedToday: false, streak: 0, totalCompleted: 0 },
];

const DEFAULT_BADGES: Badge[] = [
  { id: "b1", name: "First Scan", description: "Complete your first face analysis", earned: false },
  { id: "b2", name: "Iron Discipline", description: "Complete 7 days streak", earned: false },
  { id: "b3", name: "First Workout", description: "Log your first workout", earned: false },
  { id: "b4", name: "Level 10", description: "Reach level 10", earned: false },
  { id: "b5", name: "Glow Up", description: "Improve your looks score by 1 point", earned: false },
  { id: "b6", name: "Consistent", description: "Complete all habits in a day", earned: false },
];

const DEFAULT_STATE: AppState = {
  username: "MaxUser",
  level: 1,
  xp: 0,
  xpToNextLevel: 500,
  streak: 0,
  lastActiveDate: "",
  looksScore: 0,
  fitnessScore: 3.0,
  confidenceScore: 4.0,
  habits: DEFAULT_HABITS,
  workoutLogs: [],
  badges: DEFAULT_BADGES,
  totalScansCompleted: 0,
  totalWorkoutsCompleted: 0,
};

const STORAGE_KEY = "@mmax_state";

interface AppContextType {
  state: AppState;
  addXP: (amount: number) => void;
  completHabit: (habitId: string) => void;
  logWorkout: (type: string, duration: number) => void;
  updateLooksScore: (score: number) => void;
  updateUsername: (name: string) => void;
  resetDailyHabits: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

function calculateLevel(xp: number): { level: number; xpToNextLevel: number } {
  const level = Math.floor(xp / 500) + 1;
  const xpInCurrentLevel = xp % 500;
  return { level, xpToNextLevel: 500 - xpInCurrentLevel };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(DEFAULT_STATE);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          const saved = JSON.parse(raw) as AppState;
          const today = new Date().toDateString();
          if (saved.lastActiveDate !== today) {
            const updatedHabits = saved.habits.map((h) => ({ ...h, completedToday: false }));
            setState({ ...saved, habits: updatedHabits, lastActiveDate: today });
          } else {
            setState(saved);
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

  const save = useCallback((newState: AppState) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
  }, []);

  const addXP = useCallback((amount: number) => {
    setState((prev) => {
      const newXP = prev.xp + amount;
      const { level, xpToNextLevel } = calculateLevel(newXP);
      const updated = { ...prev, xp: newXP, level, xpToNextLevel };
      save(updated);
      return updated;
    });
  }, [save]);

  const completHabit = useCallback((habitId: string) => {
    setState((prev) => {
      const habits = prev.habits.map((h) => {
        if (h.id !== habitId || h.completedToday) return h;
        return { ...h, completedToday: true, streak: h.streak + 1, totalCompleted: h.totalCompleted + 1 };
      });
      const allDone = habits.every((h) => h.completedToday);
      let badges = prev.badges;
      if (allDone) {
        badges = badges.map((b) => b.id === "b6" ? { ...b, earned: true, earnedAt: new Date().toISOString() } : b);
      }
      const newXP = prev.xp + 50;
      const { level, xpToNextLevel } = calculateLevel(newXP);
      const updated = { ...prev, habits, badges, xp: newXP, level, xpToNextLevel };
      save(updated);
      return updated;
    });
  }, [save]);

  const logWorkout = useCallback((type: string, duration: number) => {
    setState((prev) => {
      const xpEarned = Math.round(duration * 2);
      const log: WorkoutLog = { date: new Date().toISOString(), type, duration, xpEarned };
      const workoutLogs = [log, ...prev.workoutLogs.slice(0, 49)];
      const totalWorkoutsCompleted = prev.totalWorkoutsCompleted + 1;
      let badges = prev.badges;
      if (totalWorkoutsCompleted === 1) {
        badges = badges.map((b) => b.id === "b3" ? { ...b, earned: true, earnedAt: new Date().toISOString() } : b);
      }
      const newXP = prev.xp + xpEarned;
      const { level, xpToNextLevel } = calculateLevel(newXP);
      const fitnessScore = Math.min(10, prev.fitnessScore + 0.1);
      const updated = { ...prev, workoutLogs, badges, xp: newXP, level, xpToNextLevel, totalWorkoutsCompleted, fitnessScore };
      save(updated);
      return updated;
    });
  }, [save]);

  const updateLooksScore = useCallback((score: number) => {
    setState((prev) => {
      let badges = prev.badges;
      const totalScans = prev.totalScansCompleted + 1;
      if (totalScans === 1) {
        badges = badges.map((b) => b.id === "b1" ? { ...b, earned: true, earnedAt: new Date().toISOString() } : b);
      }
      if (score > prev.looksScore && prev.looksScore > 0) {
        badges = badges.map((b) => b.id === "b5" ? { ...b, earned: true, earnedAt: new Date().toISOString() } : b);
      }
      const newXP = prev.xp + 100;
      const { level, xpToNextLevel } = calculateLevel(newXP);
      const updated = { ...prev, looksScore: score, badges, xp: newXP, level, xpToNextLevel, totalScansCompleted: totalScans };
      save(updated);
      return updated;
    });
  }, [save]);

  const updateUsername = useCallback((name: string) => {
    setState((prev) => {
      const updated = { ...prev, username: name };
      save(updated);
      return updated;
    });
  }, [save]);

  const resetDailyHabits = useCallback(() => {
    setState((prev) => {
      const habits = prev.habits.map((h) => ({ ...h, completedToday: false }));
      const updated = { ...prev, habits };
      save(updated);
      return updated;
    });
  }, [save]);

  if (!loaded) return null;

  return (
    <AppContext.Provider value={{ state, addXP, completHabit, logWorkout, updateLooksScore, updateUsername, resetDailyHabits }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be inside AppProvider");
  return ctx;
}
