import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScoreBar } from "@/components/ScoreBar";
import { SectionHeader } from "@/components/SectionHeader";
import { StatCard } from "@/components/StatCard";
import { XPBar } from "@/components/XPBar";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

function StreakBadge({ streak }: { streak: number }) {
  const colors = useColors();
  return (
    <View style={[styles.streakBadge, { backgroundColor: "#F59E0B22", borderColor: "#F59E0B44" }]}>
      <Feather name="zap" size={14} color="#F59E0B" />
      <Text style={[styles.streakText, { color: "#F59E0B" }]}>{streak} day streak</Text>
    </View>
  );
}

interface QuickActionProps {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  color: string;
  onPress: () => void;
}

function QuickAction({ icon, label, color, onPress }: QuickActionProps) {
  const colors = useColors();
  return (
    <Pressable
      style={({ pressed }) => [
        styles.quickAction,
        { backgroundColor: color + "15", borderColor: color + "33", opacity: pressed ? 0.7 : 1 },
      ]}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
    >
      <View style={[styles.qaIcon, { backgroundColor: color + "22" }]}>
        <Feather name={icon} size={22} color={color} />
      </View>
      <Text style={[styles.qaLabel, { color: colors.foreground }]}>{label}</Text>
    </Pressable>
  );
}

export function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { state } = useApp();

  const topPad = Platform.OS === "web" ? 84 : insets.top + 16;
  const botPad = Platform.OS === "web" ? 100 : insets.bottom + 80;

  const completedHabits = state.habits.filter((h) => h.completedToday).length;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: topPad, paddingBottom: botPad, gap: 28, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.profileRow}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>Welcome back,</Text>
          <Text style={[styles.username, { color: colors.foreground }]}>{state.username}</Text>
        </View>
        <StreakBadge streak={state.streak} />
      </View>

      <XPBar xp={state.xp} xpToNextLevel={state.xpToNextLevel} level={state.level} />

      <View>
        <SectionHeader title="Your Scores" subtitle="Swipe right to max each area" />
        <View style={styles.statsRow}>
          <StatCard label="Looks" value={state.looksScore > 0 ? state.looksScore : 0} icon="eye" color={colors.gold} />
          <StatCard label="Fitness" value={state.fitnessScore} icon="activity" color={colors.success} />
          <StatCard label="Mindset" value={state.confidenceScore} icon="sun" color="#A78BFA" />
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Quick Actions" />
        <View style={styles.quickGrid}>
          <QuickAction
            icon="camera"
            label="Scan Face"
            color={colors.gold}
            onPress={() => router.push("/(tabs)/looks")}
          />
          <QuickAction
            icon="activity"
            label="Workout"
            color={colors.success}
            onPress={() => router.push("/(tabs)/fitness")}
          />
          <QuickAction
            icon="shopping-bag"
            label="Style"
            color="#60A5FA"
            onPress={() => router.push("/(tabs)/style")}
          />
          <QuickAction
            icon="check-circle"
            label="Habits"
            color="#A78BFA"
            onPress={() => router.push("/(tabs)/mindset")}
          />
        </View>
      </View>

      <View style={[styles.section, styles.habitSummary, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.habitSummaryRow}>
          <View>
            <Text style={[styles.habitTitle, { color: colors.foreground }]}>Today's Habits</Text>
            <Text style={[styles.habitSub, { color: colors.mutedForeground }]}>
              {completedHabits}/{state.habits.length} completed
            </Text>
          </View>
          <View style={[styles.habitCircle, { borderColor: colors.gold }]}>
            <Text style={[styles.habitCircleText, { color: colors.gold }]}>
              {Math.round((completedHabits / state.habits.length) * 100)}%
            </Text>
          </View>
        </View>
        <View style={[styles.habitTrack, { backgroundColor: colors.secondary }]}>
          <View
            style={[
              styles.habitFill,
              {
                backgroundColor: colors.gold,
                width: `${(completedHabits / state.habits.length) * 100}%`,
              },
            ]}
          />
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Score Breakdown" />
        <View style={[styles.scoreCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <ScoreBar label="Looks" score={state.looksScore > 0 ? state.looksScore : 0} color={colors.gold} />
          <ScoreBar label="Fitness" score={state.fitnessScore} color={colors.success} />
          <ScoreBar label="Mindset" score={state.confidenceScore} color="#A78BFA" />
          <ScoreBar label="Style" score={5.5} color="#60A5FA" />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  greeting: { fontSize: 13, fontWeight: "500" },
  username: { fontSize: 26, fontWeight: "800", letterSpacing: -0.5 },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  streakText: { fontSize: 13, fontWeight: "700" },
  statsRow: { flexDirection: "row", gap: 10, marginTop: 14 },
  section: { gap: 14 },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  quickAction: {
    width: "47%",
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    alignItems: "center",
    gap: 10,
  },
  qaIcon: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  qaLabel: { fontSize: 14, fontWeight: "700" },
  habitSummary: { borderRadius: 16, borderWidth: 1, padding: 18, gap: 14 },
  habitSummaryRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  habitTitle: { fontSize: 17, fontWeight: "700" },
  habitSub: { fontSize: 13, marginTop: 2 },
  habitCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  habitCircleText: { fontSize: 14, fontWeight: "800" },
  habitTrack: { height: 6, borderRadius: 3, overflow: "hidden" },
  habitFill: { height: "100%", borderRadius: 3 },
  scoreCard: { borderRadius: 16, borderWidth: 1, padding: 18, gap: 16 },
});
