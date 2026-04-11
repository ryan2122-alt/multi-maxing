import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SectionHeader } from "@/components/SectionHeader";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const QUOTES = [
  "Discipline is choosing between what you want now and what you want most.",
  "The cave you fear to enter holds the treasure you seek.",
  "Every master was once a disaster.",
  "Your only competition is who you were yesterday.",
  "Pain is temporary. Quitting lasts forever.",
  "Work in silence. Let success make the noise.",
  "Do not wish for an easier life. Wish to be a stronger person.",
];

const BADGES_DISPLAY = [
  { id: "b1", icon: "camera", label: "First Scan", color: "#7C3AED" },
  { id: "b2", icon: "zap", label: "Iron Discipline", color: "#F59E0B" },
  { id: "b3", icon: "activity", label: "First Workout", color: "#22C55E" },
  { id: "b4", icon: "award", label: "Level 10", color: "#60A5FA" },
  { id: "b5", icon: "trending-up", label: "Glow Up", color: "#A78BFA" },
  { id: "b6", icon: "check-circle", label: "Consistent", color: "#EF4444" },
] as const;

function HabitRow({ habit, onComplete }: { habit: { id: string; name: string; completedToday: boolean; streak: number }; onComplete: (id: string) => void }) {
  const colors = useColors();
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePress = () => {
    if (habit.completedToday) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    scale.value = withSequence(withTiming(0.9, { duration: 80 }), withSpring(1));
    onComplete(habit.id);
  };

  return (
    <Animated.View style={animStyle}>
      <Pressable
        style={({ pressed }) => [
          styles.habitRow,
          {
            backgroundColor: habit.completedToday ? colors.success + "18" : colors.card,
            borderColor: habit.completedToday ? colors.success + "44" : colors.border,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
        onPress={handlePress}
      >
        <View
          style={[
            styles.habitCheck,
            {
              borderColor: habit.completedToday ? colors.success : colors.border,
              backgroundColor: habit.completedToday ? colors.success : "transparent",
            },
          ]}
        >
          {habit.completedToday && <Feather name="check" size={14} color="#fff" />}
        </View>
        <Text
          style={[
            styles.habitName,
            { color: habit.completedToday ? colors.success : colors.foreground },
          ]}
        >
          {habit.name}
        </Text>
        {habit.streak > 0 && (
          <View style={styles.streakPill}>
            <Feather name="zap" size={11} color="#F59E0B" />
            <Text style={styles.streakPillText}>{habit.streak}</Text>
          </View>
        )}
        <Text style={[styles.xpReward, { color: habit.completedToday ? colors.success : colors.mutedForeground }]}>
          +50 XP
        </Text>
      </Pressable>
    </Animated.View>
  );
}

export function MindsetScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { state, completHabit } = useApp();
  const [quoteIndex] = useState(() => Math.floor(Math.random() * QUOTES.length));

  const topPad = Platform.OS === "web" ? 84 : insets.top + 16;
  const botPad = Platform.OS === "web" ? 100 : insets.bottom + 80;

  const completedCount = state.habits.filter((h) => h.completedToday).length;
  const allComplete = completedCount === state.habits.length;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: topPad, paddingBottom: botPad, gap: 28, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}
    >
      <SectionHeader title="Mindset Max" subtitle="Build unbreakable discipline" />

      <View style={[styles.quoteCard, { backgroundColor: colors.gold + "14", borderColor: colors.gold + "33" }]}>
        <Feather name="book-open" size={20} color={colors.gold} style={styles.quoteIcon} />
        <Text style={[styles.quoteText, { color: colors.foreground }]}>"{QUOTES[quoteIndex]}"</Text>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionTopRow}>
          <SectionHeader
            title="Daily Habits"
            subtitle={`${completedCount}/${state.habits.length} done today`}
          />
          {allComplete && (
            <View style={[styles.allDoneBadge, { backgroundColor: colors.success + "22" }]}>
              <Feather name="award" size={14} color={colors.success} />
              <Text style={[styles.allDoneText, { color: colors.success }]}>Perfect Day!</Text>
            </View>
          )}
        </View>
        <View style={styles.habits}>
          {state.habits.map((habit) => (
            <HabitRow key={habit.id} habit={habit} onComplete={completHabit} />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Badges" subtitle="Your achievements" />
        <View style={styles.badgesGrid}>
          {BADGES_DISPLAY.map((b) => {
            const earned = state.badges.find((sb) => sb.id === b.id)?.earned ?? false;
            return (
              <View
                key={b.id}
                style={[
                  styles.badgeCard,
                  {
                    backgroundColor: earned ? b.color + "18" : colors.card,
                    borderColor: earned ? b.color + "44" : colors.border,
                  },
                ]}
              >
                <View style={[styles.badgeIcon, { backgroundColor: earned ? b.color + "30" : colors.secondary }]}>
                  <Feather name={b.icon as keyof typeof Feather.glyphMap} size={22} color={earned ? b.color : colors.mutedForeground} />
                </View>
                <Text style={[styles.badgeName, { color: earned ? colors.foreground : colors.mutedForeground }]}>
                  {b.label}
                </Text>
                {!earned && (
                  <Feather name="lock" size={12} color={colors.mutedForeground} />
                )}
              </View>
            );
          })}
        </View>
      </View>

      <View style={[styles.disciplineCard, { backgroundColor: "#EF444415", borderColor: "#EF444433" }]}>
        <Feather name="alert-triangle" size={18} color="#EF4444" />
        <View>
          <Text style={[styles.discTitle, { color: "#EF4444" }]}>No Excuses Mode</Text>
          <Text style={[styles.discSub, { color: colors.mutedForeground }]}>
            Every day you skip is a day your competition gains ground. Show up.
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Mindset Pillars" />
        {[
          { icon: "sunrise", label: "Discipline over motivation", sub: "Motivation is temporary. Systems are permanent.", color: colors.gold },
          { icon: "shield", label: "Mental fortitude", sub: "Embrace discomfort. Growth lives outside comfort zones.", color: "#60A5FA" },
          { icon: "target", label: "Goal clarity", sub: "Vague goals produce vague results. Be specific.", color: colors.success },
        ].map((p, i) => (
          <View key={i} style={[styles.pillarRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.pillarIcon, { backgroundColor: p.color + "22" }]}>
              <Feather name={p.icon as keyof typeof Feather.glyphMap} size={20} color={p.color} />
            </View>
            <View style={styles.pillarContent}>
              <Text style={[styles.pillarLabel, { color: colors.foreground }]}>{p.label}</Text>
              <Text style={[styles.pillarSub, { color: colors.mutedForeground }]}>{p.sub}</Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  section: { gap: 14 },
  sectionTopRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  quoteCard: { borderRadius: 16, borderWidth: 1, padding: 20, gap: 12 },
  quoteIcon: { alignSelf: "flex-start" },
  quoteText: { fontSize: 16, fontWeight: "600", lineHeight: 24, fontStyle: "italic" },
  habits: { gap: 10 },
  habitRow: {
    flexDirection: "row", alignItems: "center", gap: 14,
    borderRadius: 14, borderWidth: 1, padding: 14,
  },
  habitCheck: {
    width: 26, height: 26, borderRadius: 13, borderWidth: 2,
    alignItems: "center", justifyContent: "center",
  },
  habitName: { flex: 1, fontSize: 15, fontWeight: "600" },
  streakPill: {
    flexDirection: "row", alignItems: "center", gap: 3,
    backgroundColor: "#F59E0B22", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8,
  },
  streakPillText: { fontSize: 12, fontWeight: "700", color: "#F59E0B" },
  xpReward: { fontSize: 12, fontWeight: "700" },
  allDoneBadge: {
    flexDirection: "row", alignItems: "center", gap: 6,
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12,
  },
  allDoneText: { fontSize: 12, fontWeight: "700" },
  badgesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  badgeCard: {
    width: "30%",
    borderRadius: 14, borderWidth: 1, padding: 14,
    alignItems: "center", gap: 8,
  },
  badgeIcon: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  badgeName: { fontSize: 11, fontWeight: "700", textAlign: "center" },
  disciplineCard: {
    flexDirection: "row", alignItems: "flex-start", gap: 14,
    borderRadius: 16, borderWidth: 1, padding: 18,
  },
  discTitle: { fontSize: 15, fontWeight: "800" },
  discSub: { fontSize: 13, marginTop: 4, lineHeight: 18 },
  pillarRow: {
    flexDirection: "row", alignItems: "flex-start", gap: 14,
    borderRadius: 14, borderWidth: 1, padding: 14,
  },
  pillarIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  pillarContent: { flex: 1, gap: 4 },
  pillarLabel: { fontSize: 15, fontWeight: "700" },
  pillarSub: { fontSize: 13, lineHeight: 18 },
});
