import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SectionHeader } from "@/components/SectionHeader";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface WorkoutPlan {
  id: string;
  name: string;
  type: string;
  duration: number;
  exercises: { name: string; sets: string }[];
  color: string;
  icon: keyof typeof Feather.glyphMap;
}

const WORKOUT_PLANS: WorkoutPlan[] = [
  {
    id: "w1",
    name: "Upper Body Power",
    type: "Strength",
    duration: 45,
    color: "#7C3AED",
    icon: "award",
    exercises: [
      { name: "Bench Press", sets: "4x8" },
      { name: "Pull-Ups", sets: "4x6" },
      { name: "Shoulder Press", sets: "3x10" },
      { name: "Tricep Dips", sets: "3x12" },
    ],
  },
  {
    id: "w2",
    name: "Lower Body Blast",
    type: "Strength",
    duration: 50,
    color: "#22C55E",
    icon: "trending-up",
    exercises: [
      { name: "Squats", sets: "5x5" },
      { name: "Romanian Deadlift", sets: "4x8" },
      { name: "Leg Press", sets: "3x12" },
      { name: "Calf Raises", sets: "4x15" },
    ],
  },
  {
    id: "w3",
    name: "HIIT Shred",
    type: "Cardio",
    duration: 30,
    color: "#EF4444",
    icon: "zap",
    exercises: [
      { name: "Burpees", sets: "3x20" },
      { name: "Jump Squats", sets: "3x15" },
      { name: "Mountain Climbers", sets: "3x30s" },
      { name: "High Knees", sets: "3x30s" },
    ],
  },
  {
    id: "w4",
    name: "Core & Abs",
    type: "Core",
    duration: 25,
    color: "#60A5FA",
    icon: "layers",
    exercises: [
      { name: "Plank", sets: "3x60s" },
      { name: "Cable Crunches", sets: "3x15" },
      { name: "Leg Raises", sets: "3x12" },
      { name: "Russian Twists", sets: "3x20" },
    ],
  },
];

function WorkoutCard({ plan, onStart }: { plan: WorkoutPlan; onStart: (plan: WorkoutPlan) => void }) {
  const colors = useColors();
  return (
    <Pressable
      style={({ pressed }) => [
        styles.workoutCard,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
      ]}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onStart(plan);
      }}
    >
      <View style={[styles.cardLeft, { borderLeftColor: plan.color }]}>
        <View style={styles.cardHeader}>
          <View style={[styles.wIcon, { backgroundColor: plan.color + "22" }]}>
            <Feather name={plan.icon} size={18} color={plan.color} />
          </View>
          <View style={[styles.typeBadge, { backgroundColor: plan.color + "22" }]}>
            <Text style={[styles.typeText, { color: plan.color }]}>{plan.type}</Text>
          </View>
        </View>
        <Text style={[styles.workoutName, { color: colors.foreground }]}>{plan.name}</Text>
        <View style={styles.workoutMeta}>
          <Feather name="clock" size={12} color={colors.mutedForeground} />
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{plan.duration} min</Text>
          <Text style={[styles.metaDot, { color: colors.mutedForeground }]}>•</Text>
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{plan.exercises.length} exercises</Text>
        </View>
        <View style={styles.exerciseList}>
          {plan.exercises.slice(0, 3).map((ex, i) => (
            <Text key={i} style={[styles.exerciseItem, { color: colors.mutedForeground }]}>
              {ex.name} · {ex.sets}
            </Text>
          ))}
        </View>
      </View>
      <View style={[styles.startBtn, { backgroundColor: plan.color }]}>
        <Feather name="play" size={16} color="#fff" />
      </View>
    </Pressable>
  );
}

function ActiveWorkout({ plan, onComplete }: { plan: WorkoutPlan; onComplete: () => void }) {
  const colors = useColors();
  const [completed, setCompleted] = useState<Set<number>>(new Set());

  const toggle = (i: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCompleted((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  const allDone = completed.size === plan.exercises.length;

  return (
    <View style={[styles.activeCard, { backgroundColor: colors.card, borderColor: plan.color }]}>
      <View style={styles.activeHeader}>
        <View>
          <Text style={[styles.activeName, { color: colors.foreground }]}>{plan.name}</Text>
          <Text style={[styles.activeSub, { color: colors.mutedForeground }]}>{plan.duration} min workout</Text>
        </View>
        <View style={[styles.activeProgress, { borderColor: plan.color }]}>
          <Text style={[styles.activeProgressText, { color: plan.color }]}>
            {completed.size}/{plan.exercises.length}
          </Text>
        </View>
      </View>
      <View style={styles.activeExercises}>
        {plan.exercises.map((ex, i) => (
          <Pressable
            key={i}
            style={[
              styles.exerciseRow,
              { backgroundColor: completed.has(i) ? plan.color + "22" : colors.secondary, borderColor: completed.has(i) ? plan.color + "44" : "transparent" },
            ]}
            onPress={() => toggle(i)}
          >
            <View style={[styles.checkBox, { borderColor: plan.color, backgroundColor: completed.has(i) ? plan.color : "transparent" }]}>
              {completed.has(i) && <Feather name="check" size={12} color="#fff" />}
            </View>
            <Text style={[styles.exName, { color: colors.foreground }]}>{ex.name}</Text>
            <Text style={[styles.exSets, { color: colors.mutedForeground }]}>{ex.sets}</Text>
          </Pressable>
        ))}
      </View>
      <Pressable
        style={({ pressed }) => [styles.doneBtn, { backgroundColor: allDone ? plan.color : colors.secondary, opacity: pressed ? 0.85 : 1 }]}
        onPress={onComplete}
      >
        <Feather name="check-circle" size={18} color={allDone ? "#fff" : colors.mutedForeground} />
        <Text style={[styles.doneBtnText, { color: allDone ? "#fff" : colors.mutedForeground }]}>
          {allDone ? "Complete Workout" : "Finish Early"}
        </Text>
      </Pressable>
    </View>
  );
}

export function FitnessScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { state, logWorkout } = useApp();
  const [activeWorkout, setActiveWorkout] = useState<WorkoutPlan | null>(null);

  const topPad = Platform.OS === "web" ? 84 : insets.top + 16;
  const botPad = Platform.OS === "web" ? 100 : insets.bottom + 80;

  const handleComplete = () => {
    if (!activeWorkout) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    logWorkout(activeWorkout.name, activeWorkout.duration);
    setActiveWorkout(null);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: topPad, paddingBottom: botPad, gap: 28, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}
    >
      <SectionHeader title="Fitness Max" subtitle={`${state.totalWorkoutsCompleted} workouts logged`} />

      {state.workoutLogs.length > 0 && (
        <View style={[styles.statsRow]}>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statNum, { color: colors.success }]}>{state.totalWorkoutsCompleted}</Text>
            <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>Workouts</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statNum, { color: colors.gold }]}>{state.fitnessScore.toFixed(1)}</Text>
            <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>Fitness Score</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statNum, { color: "#60A5FA" }]}>{state.workoutLogs.reduce((sum, l) => sum + l.xpEarned, 0)}</Text>
            <Text style={[styles.statLbl, { color: colors.mutedForeground }]}>XP Earned</Text>
          </View>
        </View>
      )}

      {activeWorkout ? (
        <ActiveWorkout plan={activeWorkout} onComplete={handleComplete} />
      ) : (
        <View style={styles.plans}>
          <SectionHeader title="Workout Plans" subtitle="Tap to start" />
          {WORKOUT_PLANS.map((plan) => (
            <WorkoutCard key={plan.id} plan={plan} onStart={setActiveWorkout} />
          ))}
        </View>
      )}

      {state.workoutLogs.length > 0 && (
        <View style={styles.historySection}>
          <SectionHeader title="Recent Sessions" />
          <View style={styles.history}>
            {state.workoutLogs.slice(0, 5).map((log, i) => (
              <View key={i} style={[styles.historyItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={[styles.histDot, { backgroundColor: colors.success }]} />
                <View style={styles.histContent}>
                  <Text style={[styles.histName, { color: colors.foreground }]}>{log.type}</Text>
                  <Text style={[styles.histDate, { color: colors.mutedForeground }]}>
                    {new Date(log.date).toLocaleDateString()} · {log.duration}min
                  </Text>
                </View>
                <Text style={[styles.histXP, { color: colors.gold }]}>+{log.xpEarned} XP</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  statsRow: { flexDirection: "row", gap: 10 },
  statBox: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 14, alignItems: "center", gap: 4 },
  statNum: { fontSize: 22, fontWeight: "800" },
  statLbl: { fontSize: 11, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.5 },
  plans: { gap: 14 },
  workoutCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  cardLeft: { flex: 1, gap: 8, borderLeftWidth: 3, paddingLeft: 14 },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  wIcon: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  typeText: { fontSize: 11, fontWeight: "700", textTransform: "uppercase" },
  workoutName: { fontSize: 17, fontWeight: "700" },
  workoutMeta: { flexDirection: "row", alignItems: "center", gap: 6 },
  metaText: { fontSize: 12 },
  metaDot: { fontSize: 12 },
  exerciseList: { gap: 3 },
  exerciseItem: { fontSize: 12 },
  startBtn: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  activeCard: { borderRadius: 20, borderWidth: 2, padding: 20, gap: 20 },
  activeHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  activeName: { fontSize: 20, fontWeight: "800" },
  activeSub: { fontSize: 13 },
  activeProgress: {
    width: 56, height: 56, borderRadius: 28, borderWidth: 2,
    alignItems: "center", justifyContent: "center",
  },
  activeProgressText: { fontSize: 14, fontWeight: "800" },
  activeExercises: { gap: 10 },
  exerciseRow: {
    flexDirection: "row", alignItems: "center", gap: 12,
    borderRadius: 12, borderWidth: 1, padding: 14,
  },
  checkBox: {
    width: 24, height: 24, borderRadius: 12, borderWidth: 2,
    alignItems: "center", justifyContent: "center",
  },
  exName: { flex: 1, fontSize: 15, fontWeight: "600" },
  exSets: { fontSize: 13 },
  doneBtn: {
    flexDirection: "row", alignItems: "center", gap: 10,
    borderRadius: 14, padding: 16, justifyContent: "center",
  },
  doneBtnText: { fontSize: 16, fontWeight: "700" },
  historySection: { gap: 14 },
  history: { gap: 8 },
  historyItem: {
    flexDirection: "row", alignItems: "center", gap: 12,
    borderRadius: 12, borderWidth: 1, padding: 14,
  },
  histDot: { width: 8, height: 8, borderRadius: 4 },
  histContent: { flex: 1 },
  histName: { fontSize: 14, fontWeight: "600" },
  histDate: { fontSize: 12 },
  histXP: { fontSize: 13, fontWeight: "700" },
});
