import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import { Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { CoachPaywallScreen } from "@/screens/CoachPaywallScreen";
import { PaySheet } from "@/components/PaySheet";
import { useProducts } from "@/hooks/useProducts";
import { PRODUCT_IDS } from "@/services/iap";
import { QuoteCard } from "@/components/QuoteCard";
import { SlideToUnlock } from "@/components/SlideToUnlock";
import { useColors } from "@/hooks/useColors";

const BEFORE_IMG = require("@/assets/images/before_man.png");
const AFTER_IMG = require("@/assets/images/after_man.png");

const HABIT_META: Record<string, { icon: keyof typeof Feather.glyphMap; emoji: string; color: string; category: string; why: string; time: string }> = {
  skin: { icon: "droplet", emoji: "💧", color: "#60A5FA", category: "Skin", why: "Increases skin clarity and facial sharpness", time: "5 min" },
  fitness: { icon: "activity", emoji: "🏋️", color: "#7C3AED", category: "Fitness", why: "Builds frame and sharpens jaw shadow", time: "45 min" },
  mindset: { icon: "moon", emoji: "😴", color: "#A78BFA", category: "Mindset", why: "Reduces cortisol and dark circles by 40%", time: "8 hrs" },
  nutrition: { icon: "coffee", emoji: "🥗", color: "#22C55E", category: "Nutrition", why: "Fuels muscle synthesis and face definition", time: "Ongoing" },
};

const WEEKLY_TIPS = [
  { day: "Mon", emoji: "💧", tip: "Wash face + apply SPF. Take 500ml extra water.", icon: "droplet" as const, color: "#60A5FA" },
  { day: "Tue", emoji: "💎", tip: "10 min jaw exercises. Hold mewing posture at rest.", icon: "triangle" as const, color: "#7C3AED" },
  { day: "Wed", emoji: "✨", tip: "Exfoliate gently. 8 hours sleep tonight.", icon: "star" as const, color: "#A78BFA" },
  { day: "Thu", emoji: "💪", tip: "Upper body workout. Protein-rich meal post-gym.", icon: "activity" as const, color: "#22C55E" },
  { day: "Fri", emoji: "🌙", tip: "Apply retinol serum (PM only). Cold compress eyes.", icon: "moon" as const, color: "#60A5FA" },
  { day: "Sat", emoji: "☀️", tip: "Hair care day. Vitamin D — spend 20 min outside.", icon: "sun" as const, color: "#F59E0B" },
  { day: "Sun", emoji: "🧘", tip: "Rest, hydrate, review progress. Plan next week.", icon: "check-circle" as const, color: "#22C55E" },
];

const KNOWLEDGE_TIPS = [
  { title: "Golden Ratio", emoji: "📐", body: "The ideal face width-to-height ratio is ~1:1.618. Well-proportioned faces attract more attention.", icon: "maximize-2" as const, color: "#F59E0B" },
  { title: "Facial Symmetry", emoji: "⚖️", body: "Perfect symmetry doesn't exist — slight asymmetry is natural. Focus on overall balance.", icon: "git-commit" as const, color: "#A78BFA" },
  { title: "Jawline Science", emoji: "💎", body: "Mewing (proper tongue posture) may improve jaw structure over months to years. Consistency is key.", icon: "triangle" as const, color: "#7C3AED" },
  { title: "Skin Recovery", emoji: "✨", body: "Skin renews every 28 days. Consistent routines compound dramatically over 3–6 months.", icon: "droplet" as const, color: "#60A5FA" },
  { title: "Sleep & Looks", emoji: "😴", body: "7–9 hours of sleep reduces cortisol, lowers inflammation, and reduces dark circles.", icon: "moon" as const, color: "#A78BFA" },
];

type PlanTaskStatus = "completed" | "unlocked" | "locked";

interface PlanTask {
  id: string;
  icon: keyof typeof Feather.glyphMap;
  emoji: string;
  color: string;
  category: string;
  title: string;
  desc: string;
  why: string;
  time: string;
  xp: number;
  deps: string[];
}

const GLOW_UP_TASKS: PlanTask[] = [
  { id: "p1", icon: "camera", emoji: "📸", color: "#7C3AED", category: "Scan", title: "Complete Your First Scan", desc: "Analyze your facial features with a 2-photo face scan", why: "Gives you a baseline to measure every future improvement against", time: "3 min", xp: 50, deps: [] },
  { id: "p2", icon: "droplet", emoji: "🧴", color: "#60A5FA", category: "Skin", title: "7-Day Skincare Streak", desc: "Cleanser + SPF moisturiser every morning for a week", why: "Consistent SPF alone can add 0.5 points to skin score in 30 days", time: "5 min/day", xp: 30, deps: ["p1"] },
  { id: "p3", icon: "triangle", emoji: "💎", color: "#22C55E", category: "Jawline", title: "Mew for 7 Days Straight", desc: "Tongue flat on roof of mouth — hold all day, every day", why: "Correct tongue posture creates long-term jaw and midface development", time: "All day", xp: 40, deps: ["p1"] },
  { id: "p4", icon: "activity", emoji: "🏋️", color: "#A78BFA", category: "Fitness", title: "Train Upper Body 3×/Week", desc: "Chest, shoulders, back — builds frame and jaw shadow", why: "A wide frame increases perceived jaw and face attractiveness by ~15%", time: "60 min", xp: 40, deps: ["p2"] },
  { id: "p5", icon: "moon", emoji: "😴", color: "#A78BFA", category: "Sleep", title: "7-Night Sleep Streak", desc: "8 hours each night — skin and muscle regenerate here", why: "Sleep deprivation raises cortisol and visibly inflames the face", time: "8 hrs/night", xp: 35, deps: ["p2"] },
  { id: "p6", icon: "sun", emoji: "💇", color: "#F59E0B", category: "Hair", title: "Establish Hair Care Routine", desc: "Shampoo, condition, style — every wash day for 2 weeks", why: "Hair score impacts first impressions before face structure does", time: "10 min", xp: 25, deps: ["p2"] },
  { id: "p7", icon: "target", emoji: "🥩", color: "#EF4444", category: "Nutrition", title: "Hit Protein Goals for 7 Days", desc: "Track 0.8g protein per pound bodyweight daily", why: "Protein deficiency causes muscle loss, dull skin, and hair thinning", time: "Ongoing", xp: 45, deps: ["p4"] },
  { id: "p8", icon: "star", emoji: "🏆", color: "#F59E0B", category: "Elite", title: "Reach Elite Tier", desc: "Complete every step above to unlock your maximum potential", why: "Completing all habits compounds into top 5% transformation results", time: "21+ days", xp: 100, deps: ["p3", "p4", "p5", "p6", "p7"] },
];

const PLAN_PREVIEW = [
  { emoji: "📅", title: "Daily Habit Tracker", sub: "6 daily habits with streaks & XP" },
  { emoji: "📋", title: "Weekly Schedule", sub: "7-day glow-up task calendar" },
  { emoji: "🧠", title: "Know Your Face", sub: "Science-backed improvement tips" },
  { emoji: "⚡", title: "Focus Tip of the Day", sub: "Daily action based on your goals" },
];

const COACH_COMPLETE_MESSAGES = [
  "Good. This is building discipline.",
  "Consistency is your competitive edge.",
  "You are ahead of 68% of users right now.",
  "Keep executing. Change is compounding.",
  "Elite habits, elite results. Keep going.",
];

function getTaskStatus(task: PlanTask, completed: string[]): PlanTaskStatus {
  if (completed.includes(task.id)) return "completed";
  if (task.deps.every((d) => completed.includes(d))) return "unlocked";
  return "locked";
}

function XPBurst({ xp, visible }: { xp: number; visible: boolean }) {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.6);
  const translateY = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: 150 });
      scale.value = withSpring(1, { damping: 12 });
      translateY.value = withTiming(-32, { duration: 1600 });
      const t = setTimeout(() => { opacity.value = withTiming(0, { duration: 400 }); }, 1400);
      return () => clearTimeout(t);
    } else {
      opacity.value = 0; scale.value = 0.6; translateY.value = 0;
    }
  }, [visible]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[styles.xpBurst, style]} pointerEvents="none">
      <Feather name="zap" size={14} color="#F59E0B" />
      <Text style={styles.xpBurstText}>+{xp} XP!</Text>
    </Animated.View>
  );
}

function PlanTaskCard({ task, status, onComplete }: { task: PlanTask; status: PlanTaskStatus; onComplete: (id: string, xp: number) => void }) {
  const scale = useSharedValue(1);
  const glowOpacity = useSharedValue(status === "unlocked" ? 1 : 0);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  useEffect(() => {
    if (status === "unlocked") {
      glowOpacity.value = withTiming(1, { duration: 400 });
    }
  }, [status]);

  const handlePress = () => {
    if (status !== "unlocked") return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    scale.value = withSequence(withTiming(0.96, { duration: 80 }), withSpring(1, { damping: 12 }));
    onComplete(task.id, task.xp);
  };

  const isCompleted = status === "completed";
  const isLocked = status === "locked";
  const isUnlocked = status === "unlocked";

  return (
    <Animated.View style={[animStyle]}>
      <Pressable
        style={[
          styles.taskCard,
          {
            backgroundColor: isCompleted ? task.color + "10" : isUnlocked ? "#14141A" : "#0F0F15",
            borderColor: isCompleted ? task.color + "50" : isUnlocked ? task.color + "70" : "#1A1A22",
            opacity: isLocked ? 0.55 : 1,
          },
        ]}
        onPress={handlePress}
        disabled={!isUnlocked}
      >
        {isUnlocked && (
          <View style={[styles.taskGlowBorder, { borderColor: task.color + "30" }]} />
        )}

        <View style={styles.taskTop}>
          <View style={[styles.taskIconWrap, { backgroundColor: isCompleted ? task.color + "20" : "#1A1A24" }]}>
            {isCompleted ? (
              <Feather name="check-circle" size={20} color={task.color} />
            ) : isLocked ? (
              <Feather name="lock" size={16} color="#333" />
            ) : (
              <Text style={styles.taskEmoji}>{task.emoji}</Text>
            )}
          </View>

          <View style={styles.taskMeta}>
            <View style={styles.taskMetaTop}>
              <Text style={[styles.taskCategory, { color: task.color }]}>{task.category.toUpperCase()}</Text>
              <View style={styles.taskBadges}>
                <View style={styles.timePill}>
                  <Feather name="clock" size={9} color="#555" />
                  <Text style={styles.timePillText}>{task.time}</Text>
                </View>
                <View style={styles.xpPill}>
                  <Feather name="zap" size={9} color="#F59E0B" />
                  <Text style={styles.xpPillText}>+{task.xp} XP</Text>
                </View>
              </View>
            </View>
            <Text style={[styles.taskTitle, { color: isCompleted ? task.color : "#fff" }]}>{task.title}</Text>
            <Text style={styles.taskDesc}>{task.desc}</Text>
          </View>
        </View>

        <View style={styles.taskWhyRow}>
          <Feather name="info" size={11} color="#555" />
          <Text style={styles.taskWhy}>{task.why}</Text>
        </View>

        <View style={styles.taskAction}>
          {isCompleted && (
            <View style={[styles.completedTag, { backgroundColor: task.color + "20", borderColor: task.color + "40" }]}>
              <Feather name="check" size={13} color={task.color} />
              <Text style={[styles.completedTagText, { color: task.color }]}>Completed</Text>
            </View>
          )}
          {isUnlocked && (
            <View style={[styles.startBtn, { backgroundColor: task.color }]}>
              <Feather name="check" size={13} color="#fff" />
              <Text style={styles.startBtnText}>Mark Complete</Text>
            </View>
          )}
          {isLocked && (
            <View style={styles.lockedTag}>
              <Feather name="lock" size={11} color="#444" />
              <Text style={styles.lockedTagText}>Complete previous steps first</Text>
            </View>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

function HabitCard({ habit, onComplete }: {
  habit: { id: string; name: string; category: string; completedToday: boolean; streak: number };
  onComplete: (id: string) => void;
}) {
  const meta = HABIT_META[habit.category] ?? HABIT_META.skin;
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePress = () => {
    if (habit.completedToday) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    scale.value = withSequence(withTiming(0.94, { duration: 70 }), withSpring(1));
    onComplete(habit.id);
  };

  return (
    <Animated.View style={animStyle}>
      <Pressable
        style={({ pressed }) => [
          styles.habitCard,
          {
            backgroundColor: habit.completedToday ? meta.color + "12" : "#14141A",
            borderColor: habit.completedToday ? meta.color + "50" : "#1E1E26",
            opacity: pressed && !habit.completedToday ? 0.85 : 1,
          },
        ]}
        onPress={handlePress}
      >
        <View style={[styles.habitIcon, { backgroundColor: meta.color + "20" }]}>
          <Text style={styles.habitEmoji}>{meta.emoji}</Text>
        </View>
        <View style={styles.habitContent}>
          <Text style={[styles.habitName, { color: habit.completedToday ? meta.color : "#fff" }]}>{habit.name}</Text>
          <Text style={styles.habitWhy}>{meta.why}</Text>
          <View style={styles.habitMeta}>
            <View style={styles.habitTimePill}>
              <Feather name="clock" size={9} color="#555" />
              <Text style={styles.habitTimeText}>{meta.time}</Text>
            </View>
            {habit.streak > 0 && (
              <View style={styles.streakPill}>
                <Text style={styles.streakText}>🔥 {habit.streak} days</Text>
              </View>
            )}
          </View>
        </View>
        <View style={[styles.checkbox, {
          borderColor: habit.completedToday ? meta.color : "#333",
          backgroundColor: habit.completedToday ? meta.color : "transparent",
        }]}>
          {habit.completedToday && <Feather name="check" size={14} color="#fff" />}
        </View>
      </Pressable>
    </Animated.View>
  );
}

export function PlanScreen(props?: { extraTopPad?: number; hidePaywall?: boolean }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { state, completeHabit, completePlanTask } = useApp();
  const { display } = useProducts();
  const coachPrice = display(PRODUCT_IDS.coachPlanMonthly).price;
  const [activeDay] = useState(new Date().getDay());
  const [showPaywall, setShowPaywall] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [toastXP, setToastXP] = useState(0);
  const [toastVisible, setToastVisible] = useState(false);
  const [coachMsg, setCoachMsg] = useState<string | null>(null);
  const toastRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const topPad = (Platform.OS === "web" ? 84 : insets.top + 16) + (props?.extraTopPad ?? 0);
  const botPad = Platform.OS === "web" ? 100 : insets.bottom + 80;

  const enterOpacity = useSharedValue(0);
  const enterY = useSharedValue(36);

  useEffect(() => {
    if (!state.isMultiMaxPro) {
      enterOpacity.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) });
      enterY.value = withTiming(0, { duration: 500, easing: Easing.out(Easing.cubic) });
    }
  }, [state.isMultiMaxPro]);

  const enterStyle = useAnimatedStyle(() => ({
    opacity: enterOpacity.value,
    transform: [{ translateY: enterY.value }],
  }));

  if (!state.isMultiMaxPro) {
    return (
      <>
        <View style={[styles.lockedContainer, { backgroundColor: "#0B0B0F", paddingTop: topPad, paddingBottom: botPad }]}>
          <Animated.View style={[styles.lockedContent, enterStyle]}>
            <View style={styles.lockedOrb}>
              <Text style={styles.lockedOrbEmoji}>📋</Text>
            </View>
            <View style={styles.lockedBadge}>
              <Text style={styles.lockedBadgeEmoji}>⚡</Text>
              <Text style={styles.lockedBadgeText}>COACH + PLAN BUNDLE</Text>
            </View>
            <Text style={styles.lockedTitle}>Glow-Up Plan is Locked</Text>
            <Text style={styles.lockedSub}>
              Unlock daily habit tracking, weekly schedules, and your personalized glow-up roadmap.
            </Text>
            <View style={styles.lockedPreviewList}>
              {PLAN_PREVIEW.map((p, i) => (
                <View key={i} style={styles.lockedPreviewRow}>
                  <Text style={styles.lockedPreviewEmoji}>{p.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.lockedPreviewTitle}>{p.title}</Text>
                    <Text style={styles.lockedPreviewSub}>{p.sub}</Text>
                  </View>
                  <Feather name="lock" size={13} color="#333" />
                </View>
              ))}
            </View>
            <SlideToUnlock label={`Slide to unlock · ${coachPrice}/wk`} accentColor="#A855F7" onSlideComplete={() => setShowConfirm(true)} />
            <Text style={styles.lockedFine}>Coach + Plan bundle · Cancel anytime</Text>
          </Animated.View>
        </View>
        <PaySheet
          visible={showConfirm}
          price={coachPrice}
          label="Coach + Plan Bundle"
          accentColor="#A855F7"
          productId={PRODUCT_IDS.coachPlanMonthly}
          onConfirm={() => setShowConfirm(false)}
          onCancel={() => setShowConfirm(false)}
        />
        <CoachPaywallScreen visible={showPaywall} onClose={() => setShowPaywall(false)} />
      </>
    );
  }

  const completed = state.habits.filter((h) => h.completedToday).length;
  const total = state.habits.length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const dayIndex = (activeDay + 6) % 7;
  const todayTip = WEEKLY_TIPS[dayIndex];

  const completedPlanTasks = [
    ...state.completedPlanTasks,
    ...(state.totalScans > 0 && !state.completedPlanTasks.includes("p1") ? ["p1"] : []),
  ];
  const planCompleted = GLOW_UP_TASKS.filter((t) => completedPlanTasks.includes(t.id)).length;
  const planTotal = GLOW_UP_TASKS.length;
  const planPct = Math.round((planCompleted / planTotal) * 100);
  const planXP = GLOW_UP_TASKS.filter((t) => completedPlanTasks.includes(t.id)).reduce((s, t) => s + t.xp, 0);

  const streak = state.streak ?? 0;
  const consistencyLabel = streak >= 7 ? "High" : streak >= 3 ? "Moderate" : "Building";
  const momentumLabel = pct >= 80 ? "Increasing" : pct >= 50 ? "Steady" : "Low";

  const handleCompleteTask = (id: string, xp: number) => {
    completePlanTask(id, xp);
    setToastXP(xp);
    setToastVisible(false);
    if (toastRef.current) clearTimeout(toastRef.current);
    setTimeout(() => setToastVisible(true), 50);
    toastRef.current = setTimeout(() => setToastVisible(false), 2500);
    const msg = COACH_COMPLETE_MESSAGES[Math.floor(Math.random() * COACH_COMPLETE_MESSAGES.length)];
    setCoachMsg(msg);
    setTimeout(() => setCoachMsg(null), 3000);
  };

  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });

  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingTop: topPad, paddingBottom: botPad, gap: 20, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── HEADER ── */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.pageTitle}>Today's Plan</Text>
            <Text style={styles.pageDate}>{today}</Text>
          </View>
          {streak > 0 && (
            <View style={styles.streakBadge}>
              <Text style={styles.streakBadgeEmoji}>🔥</Text>
              <Text style={styles.streakBadgeText}>{streak} day{streak !== 1 ? "s" : ""}</Text>
            </View>
          )}
        </View>

        {/* ── PROGRESS FEEDBACK ── */}
        <View style={styles.progressCard}>
          <View style={styles.progressTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.progressTitle}>You are {pct}% complete today</Text>
              <View style={styles.progressStats}>
                <View style={styles.progressStat}>
                  <Text style={styles.progressStatLabel}>Consistency</Text>
                  <Text style={[styles.progressStatVal, { color: streak >= 7 ? "#22C55E" : streak >= 3 ? "#F59E0B" : "#EF4444" }]}>{consistencyLabel}</Text>
                </View>
                <View style={styles.progressStatDot} />
                <View style={styles.progressStat}>
                  <Text style={styles.progressStatLabel}>Momentum</Text>
                  <Text style={[styles.progressStatVal, { color: pct >= 80 ? "#22C55E" : pct >= 50 ? "#F59E0B" : "#EF4444" }]}>{momentumLabel}</Text>
                </View>
                <View style={styles.progressStatDot} />
                <View style={styles.progressStat}>
                  <Text style={styles.progressStatLabel}>Done</Text>
                  <Text style={[styles.progressStatVal, { color: "#7C3AED" }]}>{completed}/{total}</Text>
                </View>
              </View>
            </View>
            <View style={[styles.pctRing, { borderColor: completed === total ? "#22C55E" : "#7C3AED" }]}>
              <Text style={[styles.pctText, { color: completed === total ? "#22C55E" : "#7C3AED" }]}>{pct}%</Text>
            </View>
          </View>
          <View style={styles.progTrack}>
            <View style={[styles.progFill, { width: `${pct}%` as any, backgroundColor: completed === total ? "#22C55E" : "#7C3AED" }]} />
          </View>
        </View>

        {/* ── COACH MESSAGE (on task complete) ── */}
        {coachMsg && (
          <View style={styles.coachMsgCard}>
            <Text style={styles.coachMsgIcon}>🧠</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.coachMsgLabel}>Coach</Text>
              <Text style={styles.coachMsgText}>"{coachMsg}"</Text>
            </View>
          </View>
        )}

        <QuoteCard mode="discipline" seed={dayIndex} />

        {/* ── TODAY'S FOCUS ── */}
        <View style={[styles.todayCard, { borderColor: todayTip.color + "40" }]}>
          <View style={[styles.todayIcon, { backgroundColor: todayTip.color + "20" }]}>
            <Text style={styles.todayEmoji}>{todayTip.emoji}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.todayLabel}>⚡ TODAY'S FOCUS · {todayTip.day.toUpperCase()}</Text>
            <Text style={styles.todayTip}>{todayTip.tip}</Text>
          </View>
        </View>

        {/* ── GLOW-UP ROADMAP ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Feather name="map" size={15} color="#A855F7" />
            <Text style={styles.sectionTitle}>Glow-Up Roadmap</Text>
          </View>
          <View style={[styles.roadmapProgress, { backgroundColor: "#14141A", borderColor: "#A855F730" }]}>
            <View style={styles.roadmapProgressTop}>
              <Text style={styles.roadmapProgressLabel}>{planCompleted}/{planTotal} steps · {planXP} XP earned</Text>
              <Text style={[styles.roadmapProgressPct, { color: planCompleted === planTotal ? "#22C55E" : "#A855F7" }]}>{planPct}%</Text>
            </View>
            <View style={styles.roadmapTrack}>
              <View style={[styles.roadmapFill, { width: `${planPct}%` as any, backgroundColor: planCompleted === planTotal ? "#22C55E" : "#A855F7" }]} />
            </View>
            {planCompleted === planTotal && (
              <View style={styles.eliteBadge}>
                <Feather name="award" size={13} color="#F59E0B" />
                <Text style={styles.eliteBadgeText}>ELITE TIER REACHED 🎉</Text>
              </View>
            )}
          </View>

          <View style={styles.taskList}>
            {GLOW_UP_TASKS.map((task, i) => {
              const status = getTaskStatus(task, completedPlanTasks);
              return (
                <View key={task.id} style={styles.taskRow}>
                  {i < GLOW_UP_TASKS.length - 1 && (
                    <View style={[styles.taskConnector, { backgroundColor: status === "completed" ? task.color + "44" : "#1A1A22" }]} />
                  )}
                  <View style={[styles.taskStepBadge, {
                    backgroundColor: status === "completed" ? task.color : status === "unlocked" ? task.color + "20" : "#111",
                    borderColor: status === "completed" ? task.color : status === "unlocked" ? task.color : "#222",
                  }]}>
                    {status === "completed" ? (
                      <Feather name="check" size={10} color="#fff" />
                    ) : (
                      <Text style={[styles.taskStepNum, { color: status === "unlocked" ? task.color : "#444" }]}>{i + 1}</Text>
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <PlanTaskCard task={task} status={status} onComplete={handleCompleteTask} />
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* ── DAILY HABITS ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Feather name="check-square" size={15} color="#7C3AED" />
            <Text style={styles.sectionTitle}>Daily Habits</Text>
            <View style={styles.xpChip}>
              <Feather name="zap" size={10} color="#F59E0B" />
              <Text style={styles.xpChipText}>+30 XP each</Text>
            </View>
          </View>
          {state.habits.map((h) => (
            <HabitCard key={h.id} habit={h} onComplete={completeHabit} />
          ))}
        </View>

        {/* ── WEEKLY SCHEDULE ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Feather name="calendar" size={15} color="#7C3AED" />
            <Text style={styles.sectionTitle}>Weekly Schedule</Text>
          </View>
          <View style={styles.weekCard}>
            {WEEKLY_TIPS.map((d, i) => {
              const isToday = i === dayIndex;
              return (
                <View
                  key={i}
                  style={[
                    styles.weekRow,
                    i < 6 && { borderBottomWidth: 1, borderBottomColor: "#1E1E26" },
                    isToday && { backgroundColor: "#7C3AED10" },
                  ]}
                >
                  <View style={[styles.dayTag, { backgroundColor: isToday ? "#7C3AED" : "#1A1A24" }]}>
                    <Text style={[styles.dayText, { color: isToday ? "#fff" : "#555" }]}>{d.day}</Text>
                  </View>
                  <Text style={styles.weekDayEmoji}>{d.emoji}</Text>
                  <Text style={styles.weekTip}>{d.tip}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* ── BEFORE / AFTER ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Feather name="trending-up" size={15} color="#22C55E" />
            <Text style={styles.sectionTitle}>This Is What's Possible</Text>
          </View>
          <View style={styles.baCard}>
            <View style={styles.baPhotoWrap}>
              <Image source={BEFORE_IMG} style={styles.baPhoto} resizeMode="cover" />
              <View style={[styles.baLabel, { backgroundColor: "#EF444499" }]}>
                <Text style={styles.baLabelText}>BEFORE</Text>
              </View>
            </View>
            <View style={styles.baMiddle}>
              <View style={[styles.baArrowCircle, { backgroundColor: "#22C55E18", borderColor: "#22C55E44" }]}>
                <Feather name="arrow-right" size={14} color="#22C55E" />
              </View>
              <Text style={styles.baDays}>90</Text>
              <Text style={styles.baDaysLabel}>days</Text>
            </View>
            <View style={styles.baPhotoWrap}>
              <Image source={AFTER_IMG} style={styles.baPhoto} resizeMode="cover" />
              <View style={[styles.baLabel, { backgroundColor: "#22C55E99" }]}>
                <Text style={styles.baLabelText}>AFTER</Text>
              </View>
            </View>
          </View>
          <QuoteCard mode="progress" seed={dayIndex + 3} />
        </View>

        {/* ── KNOW YOUR FACE ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Feather name="book-open" size={15} color="#7C3AED" />
            <Text style={styles.sectionTitle}>Know Your Face</Text>
          </View>
          {KNOWLEDGE_TIPS.map((k, i) => (
            <View key={i} style={[styles.knowledgeCard, { borderColor: k.color + "22" }]}>
              <View style={[styles.knowledgeIcon, { backgroundColor: k.color + "20" }]}>
                <Text style={styles.knowledgeEmoji}>{k.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.knowledgeTitle}>{k.title}</Text>
                <Text style={styles.knowledgeBody}>{k.body}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <XPBurst xp={toastXP} visible={toastVisible} />
      <CoachPaywallScreen visible={showPaywall} onClose={() => setShowPaywall(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0B0B0F" },

  header: { flexDirection: "row", alignItems: "center" },
  pageTitle: { fontSize: 26, fontWeight: "900", letterSpacing: -0.5, color: "#fff" },
  pageDate: { fontSize: 12, color: "#555", marginTop: 2 },
  streakBadge: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#F59E0B18", borderWidth: 1, borderColor: "#F59E0B33", borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  streakBadgeEmoji: { fontSize: 14 },
  streakBadgeText: { color: "#F59E0B", fontSize: 13, fontWeight: "800" },

  progressCard: { backgroundColor: "#14141A", borderRadius: 18, borderWidth: 1, borderColor: "#1E1E26", padding: 18, gap: 12 },
  progressTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  progressTitle: { fontSize: 15, fontWeight: "800", color: "#fff", marginBottom: 8 },
  progressStats: { flexDirection: "row", alignItems: "center", gap: 8 },
  progressStat: { gap: 2 },
  progressStatLabel: { fontSize: 10, color: "#555", fontWeight: "600", textTransform: "uppercase" },
  progressStatVal: { fontSize: 13, fontWeight: "800" },
  progressStatDot: { width: 3, height: 3, borderRadius: 2, backgroundColor: "#333" },
  pctRing: { width: 56, height: 56, borderRadius: 28, borderWidth: 2.5, alignItems: "center", justifyContent: "center" },
  pctText: { fontSize: 15, fontWeight: "900" },
  progTrack: { height: 6, borderRadius: 3, overflow: "hidden", backgroundColor: "#1E1E26" },
  progFill: { height: "100%", borderRadius: 3 },

  coachMsgCard: { flexDirection: "row", alignItems: "flex-start", gap: 10, backgroundColor: "#1A1025", borderRadius: 14, borderWidth: 1, borderColor: "#A855F730", padding: 14 },
  coachMsgIcon: { fontSize: 22 },
  coachMsgLabel: { color: "#A855F7", fontSize: 10, fontWeight: "800", letterSpacing: 0.5, marginBottom: 2 },
  coachMsgText: { color: "#ddd", fontSize: 13, fontStyle: "italic", lineHeight: 19 },

  todayCard: { flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: "#14141A", borderRadius: 16, borderWidth: 1, padding: 16 },
  todayIcon: { width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center" },
  todayEmoji: { fontSize: 24, lineHeight: 28 },
  todayLabel: { fontSize: 10, color: "#888", fontWeight: "800", letterSpacing: 0.8, marginBottom: 4 },
  todayTip: { color: "#ddd", fontSize: 13, lineHeight: 19 },

  section: { gap: 10 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: "#fff", flex: 1 },
  xpChip: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#F59E0B18", borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 },
  xpChipText: { color: "#F59E0B", fontSize: 10, fontWeight: "700" },

  roadmapProgress: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 10 },
  roadmapProgressTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  roadmapProgressLabel: { fontSize: 12, color: "#666" },
  roadmapProgressPct: { fontSize: 14, fontWeight: "800" },
  roadmapTrack: { height: 6, borderRadius: 3, overflow: "hidden", backgroundColor: "#1E1E26" },
  roadmapFill: { height: "100%", borderRadius: 3 },
  eliteBadge: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#F59E0B20", borderWidth: 1, borderColor: "#F59E0B44", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6, alignSelf: "flex-start" },
  eliteBadgeText: { color: "#F59E0B", fontSize: 12, fontWeight: "800" },

  taskList: { gap: 8 },
  taskRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  taskConnector: { position: "absolute", left: 12, top: 44, bottom: -18, width: 2, zIndex: 0 },
  taskStepBadge: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, alignItems: "center", justifyContent: "center", marginTop: 14, flexShrink: 0, zIndex: 1 },
  taskStepNum: { fontSize: 11, fontWeight: "800" },

  taskEmoji: { fontSize: 22, lineHeight: 26 },
  taskCard: { flex: 1, borderRadius: 16, borderWidth: 1.5, padding: 14, gap: 10, overflow: "hidden" },
  taskGlowBorder: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, borderRadius: 16, borderWidth: 1.5 },
  taskTop: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  taskIconWrap: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  taskMeta: { flex: 1, gap: 4 },
  taskMetaTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  taskCategory: { fontSize: 10, fontWeight: "800", letterSpacing: 0.5 },
  taskBadges: { flexDirection: "row", gap: 5 },
  timePill: { flexDirection: "row", alignItems: "center", gap: 3, backgroundColor: "#1E1E26", borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2 },
  timePillText: { color: "#555", fontSize: 10, fontWeight: "600" },
  xpPill: { flexDirection: "row", alignItems: "center", gap: 3, backgroundColor: "#F59E0B18", borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2 },
  xpPillText: { color: "#F59E0B", fontSize: 10, fontWeight: "700" },
  taskTitle: { fontSize: 15, fontWeight: "800" },
  taskDesc: { color: "#666", fontSize: 12, lineHeight: 17 },
  taskWhyRow: { flexDirection: "row", alignItems: "flex-start", gap: 6, backgroundColor: "#0D0D15", borderRadius: 8, padding: 8 },
  taskWhy: { flex: 1, color: "#555", fontSize: 11, lineHeight: 16, fontStyle: "italic" },
  taskAction: { flexDirection: "row" },
  completedTag: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 7 },
  completedTagText: { fontSize: 13, fontWeight: "700" },
  startBtn: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 9 },
  startBtnText: { color: "#fff", fontSize: 13, fontWeight: "800" },
  lockedTag: { flexDirection: "row", alignItems: "center", gap: 6 },
  lockedTagText: { color: "#444", fontSize: 11 },

  habitCard: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 14, borderWidth: 1, padding: 14 },
  habitIcon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  habitEmoji: { fontSize: 22, lineHeight: 26 },
  habitContent: { flex: 1, gap: 4 },
  habitName: { fontSize: 14, fontWeight: "700" },
  habitWhy: { color: "#555", fontSize: 11, lineHeight: 15 },
  habitMeta: { flexDirection: "row", alignItems: "center", gap: 8 },
  habitTimePill: { flexDirection: "row", alignItems: "center", gap: 3 },
  habitTimeText: { color: "#444", fontSize: 10 },
  streakPill: { backgroundColor: "#F59E0B18", borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2 },
  streakText: { color: "#F59E0B", fontSize: 10, fontWeight: "700" },
  checkbox: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, alignItems: "center", justifyContent: "center" },

  weekCard: { backgroundColor: "#14141A", borderRadius: 16, borderWidth: 1, borderColor: "#1E1E26", overflow: "hidden" },
  weekRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12 },
  dayTag: { width: 38, height: 24, borderRadius: 6, alignItems: "center", justifyContent: "center" },
  dayText: { fontSize: 11, fontWeight: "800" },
  weekDayEmoji: { fontSize: 18, lineHeight: 22, width: 22, textAlign: "center" },
  weekTip: { flex: 1, color: "#aaa", fontSize: 12, lineHeight: 17 },

  knowledgeCard: { flexDirection: "row", alignItems: "flex-start", gap: 12, backgroundColor: "#14141A", borderRadius: 14, borderWidth: 1, padding: 14 },
  knowledgeIcon: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  knowledgeEmoji: { fontSize: 20, lineHeight: 24 },
  knowledgeTitle: { color: "#fff", fontSize: 14, fontWeight: "700" },
  knowledgeBody: { color: "#666", fontSize: 12, lineHeight: 18, marginTop: 3 },

  xpBurst: { position: "absolute", bottom: 120, alignSelf: "center", flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#1A1410", borderWidth: 1, borderColor: "#F59E0B55", borderRadius: 30, paddingHorizontal: 16, paddingVertical: 10, zIndex: 99 },
  xpBurstText: { color: "#F59E0B", fontSize: 16, fontWeight: "900" },

  lockedContainer: { flex: 1, justifyContent: "center" },
  lockedContent: { alignItems: "center", gap: 18, paddingHorizontal: 28 },
  lockedOrb: { width: 90, height: 90, borderRadius: 45, backgroundColor: "#A855F718", borderWidth: 1.5, borderColor: "#A855F740", alignItems: "center", justifyContent: "center" },
  lockedOrbEmoji: { fontSize: 40 },
  lockedBadge: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#A855F722", borderWidth: 1, borderColor: "#A855F755", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6 },
  lockedBadgeEmoji: { fontSize: 13 },
  lockedBadgeText: { color: "#A855F7", fontSize: 11, fontWeight: "800", letterSpacing: 1.2 },
  lockedTitle: { fontSize: 26, fontWeight: "900", textAlign: "center", letterSpacing: -0.5, color: "#fff" },
  lockedSub: { fontSize: 14, textAlign: "center", lineHeight: 21, color: "#555" },
  lockedPreviewList: { width: "100%", gap: 8 },
  lockedPreviewRow: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#14141A", borderRadius: 12, borderWidth: 1, borderColor: "#1E1E26", padding: 12 },
  lockedPreviewEmoji: { fontSize: 20 },
  lockedPreviewTitle: { color: "#888", fontSize: 14, fontWeight: "700" },
  lockedPreviewSub: { color: "#444", fontSize: 11, marginTop: 1 },
  lockedFine: { fontSize: 12, color: "#444", textAlign: "center" },

  baCard: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#14141A", borderRadius: 18, borderWidth: 1, borderColor: "#22C55E22", padding: 12 },
  baPhotoWrap: { flex: 1, borderRadius: 12, overflow: "hidden", position: "relative", aspectRatio: 0.78 },
  baPhoto: { width: "100%", height: "100%", resizeMode: "cover" },
  baLabel: { position: "absolute", top: 6, left: 6, borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2 },
  baLabelText: { color: "#fff", fontSize: 9, fontWeight: "900", letterSpacing: 0.5 },
  baMiddle: { alignItems: "center", gap: 4, width: 44 },
  baArrowCircle: { width: 28, height: 28, borderRadius: 14, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  baDays: { color: "#22C55E", fontSize: 20, fontWeight: "900" },
  baDaysLabel: { color: "#555", fontSize: 10, fontWeight: "700" },
});
