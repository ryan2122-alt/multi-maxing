import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

type Goal = {
  id: string;
  emoji: string;
  title: string;
  tagline: string;
  accentColor: string;
  tips: { icon: keyof typeof Feather.glyphMap; title: string; body: string }[];
};

const GOALS: Goal[] = [
  {
    id: "score",
    emoji: "🏆",
    title: "Overall Score",
    tagline: "Maximize your attractiveness rating across all 5 categories",
    accentColor: "#F59E0B",
    tips: [
      { icon: "camera", title: "Scan Weekly", body: "Track your score every 7 days. Consistency reveals trends that motivate real change." },
      { icon: "sun", title: "Improve Lighting & Skin", body: "Great skin adds 1–2 points instantly. Start a simple 3-step routine: cleanser, SPF, moisturiser." },
      { icon: "target", title: "Attack Your Lowest Category", body: "Bring your weakest score up — symmetry gains are permanent, others compound fast." },
      { icon: "moon", title: "Prioritize Sleep", body: "8 hours reduces puffiness, dark circles, and cortisol — the single biggest free upgrade." },
    ],
  },
  {
    id: "muscle",
    emoji: "💪",
    title: "Gain Muscle",
    tagline: "Build a physique that enhances your facial structure and presence",
    accentColor: "#7C3AED",
    tips: [
      { icon: "activity", title: "Train 4× Per Week", body: "Upper/lower split. Focus on chest, shoulders, and back — the muscles that widen your frame and sharpen your face." },
      { icon: "coffee", title: "Hit 0.8g Protein Per Pound", body: "Track macros for at least 4 weeks. Protein is the non-negotiable for muscle synthesis." },
      { icon: "zap", title: "Progressive Overload", body: "Add weight or reps every week. The muscle doesn't grow from comfort — push the last rep." },
      { icon: "moon", title: "Sleep Is When You Grow", body: "Growth hormone peaks during deep sleep. 7–9 hours is mandatory, not optional." },
    ],
  },
  {
    id: "fat",
    emoji: "🔥",
    title: "Lose Body Fat",
    tagline: "Reveal your bone structure and sharpen every facial feature",
    accentColor: "#EF4444",
    tips: [
      { icon: "trending-down", title: "250–500 Cal Deficit Daily", body: "Slow cuts preserve muscle. Aim for 0.5–1 lb per week. Use a calorie tracking app for 30 days." },
      { icon: "droplet", title: "Drink 3L of Water Daily", body: "Water suppresses appetite, reduces face puffiness, and improves skin clarity simultaneously." },
      { icon: "activity", title: "Add 7,000 Steps/Day", body: "Walking is underrated fat loss. It doesn't spike cortisol like intense cardio and preserves muscle." },
      { icon: "coffee", title: "Cut Liquid Calories First", body: "Juice, soda, alcohol — eliminate these first. They add hundreds of empty calories with zero satiety." },
    ],
  },
  {
    id: "skin",
    emoji: "✨",
    title: "Get Clear Skin",
    tagline: "Perfect your complexion for a polished, healthy look",
    accentColor: "#60A5FA",
    tips: [
      { icon: "droplet", title: "Double Cleanse Every Night", body: "Oil cleanser first, then water-based cleanser. This removes SPF, sebum, and pollutants without stripping." },
      { icon: "sun", title: "SPF 50 Every Morning", body: "UV damage is the #1 cause of uneven skin tone and aging. Apply even on cloudy days." },
      { icon: "star", title: "Add Retinol (3× Per Week)", body: "Start low (0.025%). Retinol accelerates cell turnover, clears acne, and reduces fine lines over 12 weeks." },
      { icon: "moon", title: "Silk Pillowcase + Clean Phone Screen", body: "Friction and bacteria cause breakouts overnight. Two simple changes with outsized results." },
    ],
  },
  {
    id: "jawline",
    emoji: "💎",
    title: "Sharp Jawline",
    tagline: "Define your jaw and facial structure for a chiselled look",
    accentColor: "#22C55E",
    tips: [
      { icon: "triangle", title: "Mew Daily", body: "Rest your tongue flat on the roof of your mouth at all times. This is the foundation of long-term jaw development." },
      { icon: "trending-down", title: "Lose Face Fat First", body: "You cannot spot-reduce, but a 500 cal deficit reveals the jaw you already have. Start there." },
      { icon: "activity", title: "Chew Hard Foods", body: "Carrots, hard bread, mastic gum — daily chewing exercises the masseter and widens the jaw over months." },
      { icon: "moon", title: "Fix Your Head Posture", body: "Forward head posture weakens the jaw appearance. Pull your chin back and hold it — do this all day." },
    ],
  },
];

function GoalCard({ goal, isSelected, onPress }: { goal: Goal; isSelected: boolean; onPress: () => void }) {
  const colors = useColors();
  const scale = useSharedValue(1);
  const cardStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    scale.value = withSpring(0.96, { duration: 80 }, () => {
      scale.value = withSpring(1);
    });
    onPress();
  };

  return (
    <Animated.View style={cardStyle}>
      <Pressable
        style={[
          styles.goalCard,
          {
            backgroundColor: isSelected ? goal.accentColor + "18" : colors.card,
            borderColor: isSelected ? goal.accentColor + "88" : colors.border,
            borderWidth: isSelected ? 1.5 : 1,
          },
        ]}
        onPress={handlePress}
      >
        <Text style={styles.goalEmoji}>{goal.emoji}</Text>
        <View style={styles.goalInfo}>
          <Text style={[styles.goalTitle, { color: isSelected ? goal.accentColor : colors.foreground }]}>
            {goal.title}
          </Text>
          <Text style={[styles.goalTagline, { color: colors.mutedForeground }]} numberOfLines={1}>
            {goal.tagline}
          </Text>
        </View>
        <Feather
          name={isSelected ? "chevron-up" : "chevron-right"}
          size={18}
          color={isSelected ? goal.accentColor : colors.mutedForeground}
        />
      </Pressable>
    </Animated.View>
  );
}

function TipCard({ tip, accent }: { tip: Goal["tips"][0]; accent: string }) {
  const colors = useColors();
  return (
    <View style={[styles.tipCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.tipIcon, { backgroundColor: accent + "20" }]}>
        <Feather name={tip.icon} size={16} color={accent} />
      </View>
      <View style={styles.tipContent}>
        <Text style={[styles.tipTitle, { color: colors.foreground }]}>{tip.title}</Text>
        <Text style={[styles.tipBody, { color: colors.mutedForeground }]}>{tip.body}</Text>
      </View>
    </View>
  );
}

export function CoachScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const topPad = Platform.OS === "web" ? 84 : insets.top + 16;
  const botPad = Platform.OS === "web" ? 100 : insets.bottom + 80;

  const selected = GOALS.find((g) => g.id === selectedId) ?? null;

  const handleSelect = (id: string) => {
    setSelectedId((prev) => (prev === id ? null : id));
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: topPad, paddingBottom: botPad, gap: 24, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.foreground }]}>Coach</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Pick a goal. Get your plan.
          </Text>
        </View>
        <View style={[styles.coachBadge, { backgroundColor: colors.primary + "20", borderColor: colors.primary + "40" }]}>
          <Text style={styles.coachBadgeEmoji}>🤖</Text>
          <Text style={[styles.coachBadgeText, { color: colors.primary }]}>AI Coach</Text>
        </View>
      </View>

      <View style={[styles.heroBanner, { backgroundColor: colors.card, borderColor: colors.primary + "44" }]}>
        <Text style={styles.heroEmoji}>⚡</Text>
        <View style={styles.heroText}>
          <Text style={[styles.heroTitle, { color: colors.foreground }]}>Your Personal Coach</Text>
          <Text style={[styles.heroSub, { color: colors.mutedForeground }]}>
            Select a goal below to get targeted tips and a step-by-step action plan.
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>I WANT TO</Text>
        <View style={styles.goalList}>
          {GOALS.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              isSelected={selectedId === goal.id}
              onPress={() => handleSelect(goal.id)}
            />
          ))}
        </View>
      </View>

      {selected && (
        <View style={styles.tipsSection}>
          <View style={styles.tipHeader}>
            <Text style={styles.tipHeaderEmoji}>{selected.emoji}</Text>
            <View>
              <Text style={[styles.tipHeaderTitle, { color: colors.foreground }]}>
                {selected.title} Plan
              </Text>
              <Text style={[styles.tipHeaderSub, { color: colors.mutedForeground }]}>
                4 actionable steps to get started
              </Text>
            </View>
          </View>
          <View style={styles.tipList}>
            {selected.tips.map((tip, i) => (
              <TipCard key={i} tip={tip} accent={selected.accentColor} />
            ))}
          </View>
        </View>
      )}

      {!selected && (
        <View style={[styles.emptyState, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={styles.emptyEmoji}>👆</Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            Tap a goal above to see your personalized action plan
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 28, fontWeight: "900", letterSpacing: -0.5 },
  subtitle: { fontSize: 14, marginTop: 3, fontWeight: "500" },
  coachBadge: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1 },
  coachBadgeEmoji: { fontSize: 14 },
  coachBadgeText: { fontSize: 12, fontWeight: "700" },
  heroBanner: { flexDirection: "row", alignItems: "center", gap: 14, borderRadius: 18, borderWidth: 1.5, padding: 18 },
  heroEmoji: { fontSize: 36 },
  heroText: { flex: 1, gap: 4 },
  heroTitle: { fontSize: 17, fontWeight: "800" },
  heroSub: { fontSize: 13, lineHeight: 19 },
  section: { gap: 12 },
  sectionLabel: { fontSize: 11, fontWeight: "800", letterSpacing: 1.2 },
  goalList: { gap: 10 },
  goalCard: { flexDirection: "row", alignItems: "center", gap: 14, borderRadius: 16, padding: 16 },
  goalEmoji: { fontSize: 28 },
  goalInfo: { flex: 1 },
  goalTitle: { fontSize: 16, fontWeight: "700" },
  goalTagline: { fontSize: 12, marginTop: 2 },
  tipsSection: { gap: 16 },
  tipHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  tipHeaderEmoji: { fontSize: 32 },
  tipHeaderTitle: { fontSize: 18, fontWeight: "800" },
  tipHeaderSub: { fontSize: 13, marginTop: 2 },
  tipList: { gap: 10 },
  tipCard: { flexDirection: "row", alignItems: "flex-start", gap: 14, borderRadius: 14, borderWidth: 1, padding: 16 },
  tipIcon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  tipContent: { flex: 1, gap: 4 },
  tipTitle: { fontSize: 15, fontWeight: "700" },
  tipBody: { fontSize: 13, lineHeight: 20 },
  emptyState: { borderRadius: 16, borderWidth: 1, borderStyle: "dashed", padding: 32, alignItems: "center", gap: 12 },
  emptyEmoji: { fontSize: 32 },
  emptyText: { fontSize: 14, textAlign: "center", lineHeight: 21 },
});
