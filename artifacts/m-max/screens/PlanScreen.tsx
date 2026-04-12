import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { CoachPaywallScreen } from "@/screens/CoachPaywallScreen";
import { SlideToUnlock } from "@/components/SlideToUnlock";
import { useColors } from "@/hooks/useColors";

const HABIT_META: Record<string, { icon: keyof typeof Feather.glyphMap; color: string; category: string }> = {
  skin: { icon: "droplet", color: "#60A5FA", category: "Skin" },
  fitness: { icon: "activity", color: "#7C3AED", category: "Fitness" },
  mindset: { icon: "moon", color: "#A78BFA", category: "Mindset" },
  nutrition: { icon: "coffee", color: "#22C55E", category: "Nutrition" },
};

const WEEKLY_TIPS = [
  { day: "Mon", tip: "Wash face + apply SPF. Take 500ml extra water.", icon: "droplet" as const, color: "#60A5FA" },
  { day: "Tue", tip: "10 min jaw exercises. Hold mewing posture at rest.", icon: "triangle" as const, color: "#7C3AED" },
  { day: "Wed", tip: "Exfoliate gently. 8 hours sleep tonight.", icon: "star" as const, color: "#A78BFA" },
  { day: "Thu", tip: "Upper body workout. Protein-rich meal post-gym.", icon: "activity" as const, color: "#22C55E" },
  { day: "Fri", tip: "Apply retinol serum (PM only). Cold compress eyes.", icon: "moon" as const, color: "#60A5FA" },
  { day: "Sat", tip: "Hair care day. Vitamin D — spend 20 min outside.", icon: "sun" as const, color: "#F59E0B" },
  { day: "Sun", tip: "Rest, hydrate, review progress. Plan next week.", icon: "check-circle" as const, color: "#22C55E" },
];

const KNOWLEDGE_TIPS = [
  { title: "Golden Ratio", body: "The ideal face width-to-height ratio is ~1:1.618. Well-proportioned faces attract more attention.", icon: "maximize-2" as const, color: "#F59E0B" },
  { title: "Facial Symmetry", body: "Perfect symmetry doesn't exist — slight asymmetry is natural. Focus on overall balance.", icon: "git-commit" as const, color: "#A78BFA" },
  { title: "Jawline Science", body: "Mewing (proper tongue posture) may improve jaw structure over months to years. Consistency is key.", icon: "triangle" as const, color: "#7C3AED" },
  { title: "Skin Recovery", body: "Skin renews every 28 days. Consistent routines compound dramatically over 3–6 months.", icon: "droplet" as const, color: "#60A5FA" },
  { title: "Sleep & Looks", body: "7–9 hours of sleep reduces cortisol, lowers inflammation, and reduces dark circles.", icon: "moon" as const, color: "#A78BFA" },
];

function HabitItem({ habit, onComplete }: {
  habit: { id: string; name: string; category: string; completedToday: boolean; streak: number };
  onComplete: (id: string) => void;
}) {
  const colors = useColors();
  const meta = HABIT_META[habit.category] ?? HABIT_META.skin;
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePress = () => {
    if (habit.completedToday) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    scale.value = withSequence(withTiming(0.92, { duration: 80 }), withSpring(1));
    onComplete(habit.id);
  };

  return (
    <Animated.View style={animStyle}>
      <Pressable
        style={({ pressed }) => [
          styles.habitRow,
          {
            backgroundColor: habit.completedToday ? meta.color + "18" : colors.card,
            borderColor: habit.completedToday ? meta.color + "44" : colors.border,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
        onPress={handlePress}
      >
        <View style={[styles.habitIcon, { backgroundColor: meta.color + "20" }]}>
          <Feather name={meta.icon} size={16} color={meta.color} />
        </View>
        <View style={styles.habitContent}>
          <Text style={[styles.habitName, { color: habit.completedToday ? meta.color : colors.foreground }]}>{habit.name}</Text>
          <Text style={[styles.habitCat, { color: meta.color }]}>{meta.category}</Text>
        </View>
        {habit.streak > 0 && (
          <View style={[styles.streakPill, { backgroundColor: "#F59E0B22" }]}>
            <Feather name="zap" size={10} color="#F59E0B" />
            <Text style={styles.streakPillText}>{habit.streak}</Text>
          </View>
        )}
        <View style={[styles.checkbox, { borderColor: meta.color, backgroundColor: habit.completedToday ? meta.color : "transparent" }]}>
          {habit.completedToday && <Feather name="check" size={13} color="#fff" />}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const PLAN_PREVIEW = [
  { emoji: "📅", title: "Daily Habit Tracker", sub: "6 daily habits with streaks & XP" },
  { emoji: "📋", title: "Weekly Schedule", sub: "7-day glow-up task calendar" },
  { emoji: "🧠", title: "Know Your Face", sub: "Science-backed improvement tips" },
  { emoji: "⚡", title: "Focus Tip of the Day", sub: "Daily action based on your goals" },
];

export function PlanScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { state, completeHabit } = useApp();
  const [activeDay] = useState(new Date().getDay());
  const [showPaywall, setShowPaywall] = useState(false);

  const topPad = Platform.OS === "web" ? 84 : insets.top + 16;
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
        <View style={[styles.lockedContainer, { backgroundColor: colors.background, paddingTop: topPad, paddingBottom: botPad }]}>
          <Animated.View style={[styles.lockedContent, enterStyle]}>
            <View style={[styles.lockedOrb, { backgroundColor: "#A855F720", borderColor: "#A855F755" }]}>
              <Text style={styles.lockedOrbEmoji}>📋</Text>
            </View>
            <View style={[styles.lockedBadge, { backgroundColor: "#A855F722", borderColor: "#A855F755" }]}>
              <Text style={styles.lockedBadgeEmoji}>⚡</Text>
              <Text style={[styles.lockedBadgeText, { color: "#A855F7" }]}>COACH + PLAN BUNDLE</Text>
            </View>
            <Text style={[styles.lockedTitle, { color: colors.foreground }]}>Glow-Up Plan is Locked</Text>
            <Text style={[styles.lockedSub, { color: colors.mutedForeground }]}>
              Unlock daily habit tracking, weekly schedules, and your personalized glow-up roadmap.
            </Text>
            <View style={styles.lockedPreviewList}>
              {PLAN_PREVIEW.map((p, i) => (
                <View key={i} style={[styles.lockedPreviewRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <Text style={styles.lockedPreviewEmoji}>{p.emoji}</Text>
                  <View style={styles.lockedPreviewText}>
                    <Text style={[styles.lockedPreviewTitle, { color: colors.mutedForeground }]}>{p.title}</Text>
                    <Text style={[styles.lockedPreviewSub, { color: colors.mutedForeground + "99" }]}>{p.sub}</Text>
                  </View>
                  <Feather name="lock" size={14} color={colors.mutedForeground} />
                </View>
              ))}
            </View>
            <SlideToUnlock
              label="Slide to unlock · $4.99/mo"
              accentColor="#A855F7"
              onSlideComplete={() => setShowPaywall(true)}
            />
            <Text style={[styles.lockedFine, { color: colors.mutedForeground }]}>Coach + Plan bundle · Cancel anytime</Text>
          </Animated.View>
        </View>
        <CoachPaywallScreen visible={showPaywall} onClose={() => setShowPaywall(false)} />
      </>
    );
  }

  const completed = state.habits.filter((h) => h.completedToday).length;
  const total = state.habits.length;
  const pct = Math.round((completed / total) * 100);
  const dayIndex = (activeDay + 6) % 7;
  const todayTip = WEEKLY_TIPS[dayIndex];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: topPad, paddingBottom: botPad, gap: 28, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.pageTitle, { color: colors.foreground }]}>Glow-Up Plan</Text>

      <View style={[styles.todayCard, { backgroundColor: colors.card, borderColor: todayTip.color + "55" }]}>
        <View style={styles.todayTop}>
          <View style={[styles.todayIcon, { backgroundColor: todayTip.color + "22" }]}>
            <Feather name={todayTip.icon} size={22} color={todayTip.color} />
          </View>
          <View>
            <Text style={[styles.todayLabel, { color: colors.mutedForeground }]}>TODAY · {todayTip.day.toUpperCase()}</Text>
            <Text style={[styles.todayFocus, { color: colors.foreground }]}>Daily Focus</Text>
          </View>
        </View>
        <Text style={[styles.todayTip, { color: colors.foreground }]}>{todayTip.tip}</Text>
      </View>

      <View style={[styles.progressCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.progressTop}>
          <View>
            <Text style={[styles.progressTitle, { color: colors.foreground }]}>Today's Habits</Text>
            <Text style={[styles.progressSub, { color: colors.mutedForeground }]}>{completed}/{total} complete · +30 XP each</Text>
          </View>
          <View style={[styles.pctCircle, { borderColor: completed === total ? colors.success : colors.primary }]}>
            <Text style={[styles.pctText, { color: completed === total ? colors.success : colors.primary }]}>{pct}%</Text>
          </View>
        </View>
        <View style={[styles.progTrack, { backgroundColor: colors.secondary }]}>
          <View style={[styles.progFill, { backgroundColor: completed === total ? colors.success : colors.primary, width: `${pct}%` }]} />
        </View>
      </View>

      <View style={styles.habits}>
        {state.habits.map((h) => (
          <HabitItem key={h.id} habit={h} onComplete={completeHabit} />
        ))}
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Weekly Schedule</Text>
        <View style={[styles.weekCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {WEEKLY_TIPS.map((d, i) => {
            const isToday = i === dayIndex;
            return (
              <View
                key={i}
                style={[
                  styles.weekRow,
                  i < 6 && { borderBottomWidth: 1, borderBottomColor: colors.border },
                  isToday && { backgroundColor: colors.primary + "10" },
                ]}
              >
                <View style={[styles.dayTag, { backgroundColor: isToday ? colors.primary : colors.secondary }]}>
                  <Text style={[styles.dayText, { color: isToday ? colors.primaryForeground : colors.mutedForeground }]}>{d.day}</Text>
                </View>
                <Text style={[styles.weekTip, { color: colors.foreground }]}>{d.tip}</Text>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Know Your Face</Text>
        {KNOWLEDGE_TIPS.map((k, i) => (
          <View key={i} style={[styles.knowledgeCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.knowledgeIcon, { backgroundColor: k.color + "20" }]}>
              <Feather name={k.icon} size={18} color={k.color} />
            </View>
            <View style={styles.knowledgeContent}>
              <Text style={[styles.knowledgeTitle, { color: colors.foreground }]}>{k.title}</Text>
              <Text style={[styles.knowledgeBody, { color: colors.mutedForeground }]}>{k.body}</Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  pageTitle: { fontSize: 28, fontWeight: "900", letterSpacing: -0.5 },
  todayCard: { borderRadius: 18, borderWidth: 1.5, padding: 18, gap: 12 },
  todayTop: { flexDirection: "row", alignItems: "center", gap: 14 },
  todayIcon: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  todayLabel: { fontSize: 11, fontWeight: "700", letterSpacing: 1 },
  todayFocus: { fontSize: 17, fontWeight: "800" },
  todayTip: { fontSize: 15, lineHeight: 22, fontWeight: "500" },
  progressCard: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 14 },
  progressTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  progressTitle: { fontSize: 17, fontWeight: "700" },
  progressSub: { fontSize: 12, marginTop: 3 },
  pctCircle: { width: 52, height: 52, borderRadius: 26, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  pctText: { fontSize: 14, fontWeight: "800" },
  progTrack: { height: 6, borderRadius: 3, overflow: "hidden" },
  progFill: { height: "100%", borderRadius: 3 },
  habits: { gap: 10 },
  habitRow: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 14, borderWidth: 1, padding: 14 },
  habitIcon: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  habitContent: { flex: 1 },
  habitName: { fontSize: 15, fontWeight: "600" },
  habitCat: { fontSize: 11, fontWeight: "700", marginTop: 2, textTransform: "uppercase", letterSpacing: 0.4 },
  streakPill: { flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8 },
  streakPillText: { fontSize: 12, fontWeight: "700", color: "#F59E0B" },
  checkbox: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  section: { gap: 14 },
  sectionTitle: { fontSize: 20, fontWeight: "800", letterSpacing: -0.3 },
  weekCard: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  weekRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  dayTag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  dayText: { fontSize: 12, fontWeight: "800" },
  weekTip: { flex: 1, fontSize: 13, lineHeight: 18, fontWeight: "500" },
  knowledgeCard: { flexDirection: "row", alignItems: "flex-start", gap: 14, borderRadius: 14, borderWidth: 1, padding: 16 },
  knowledgeIcon: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  knowledgeContent: { flex: 1, gap: 5 },
  knowledgeTitle: { fontSize: 15, fontWeight: "700" },
  knowledgeBody: { fontSize: 13, lineHeight: 19 },
  lockedContainer: { flex: 1, justifyContent: "center" },
  lockedContent: { alignItems: "center", gap: 18, paddingHorizontal: 28 },
  lockedOrb: { width: 100, height: 100, borderRadius: 50, alignItems: "center", justifyContent: "center", borderWidth: 1.5 },
  lockedOrbEmoji: { fontSize: 44 },
  lockedBadge: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  lockedBadgeEmoji: { fontSize: 13 },
  lockedBadgeText: { fontSize: 11, fontWeight: "800", letterSpacing: 1.2 },
  lockedTitle: { fontSize: 26, fontWeight: "900", textAlign: "center", letterSpacing: -0.5 },
  lockedSub: { fontSize: 14, textAlign: "center", lineHeight: 21 },
  lockedPreviewList: { width: "100%", gap: 8 },
  lockedPreviewRow: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 14, borderWidth: 1, padding: 14 },
  lockedPreviewEmoji: { fontSize: 22 },
  lockedPreviewText: { flex: 1 },
  lockedPreviewTitle: { fontSize: 14, fontWeight: "600" },
  lockedPreviewSub: { fontSize: 12, marginTop: 2 },
  lockedFine: { fontSize: 12, textAlign: "center" },
});
