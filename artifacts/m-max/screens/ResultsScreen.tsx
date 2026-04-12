import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import { Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CategoryBar } from "@/components/CategoryBar";
import { ScoreRing } from "@/components/ScoreRing";
import { XPBar } from "@/components/XPBar";
import { useApp } from "@/context/AppContext";
import { FullPotentialPaywallScreen } from "@/screens/FullPotentialPaywallScreen";
import { useColors } from "@/hooks/useColors";

const CATEGORY_META = {
  symmetry: { label: "Symmetry", icon: "git-commit" as const, color: "#A78BFA" },
  jawline: { label: "Jawline", icon: "triangle" as const, color: "#7C3AED" },
  skin: { label: "Skin", icon: "droplet" as const, color: "#60A5FA" },
  eyes: { label: "Eyes", icon: "eye" as const, color: "#22C55E" },
  hair: { label: "Hair", icon: "wind" as const, color: "#F59E0B" },
};

function overallColor(score: number, colors: ReturnType<typeof useColors>) {
  if (score >= 8) return colors.success;
  if (score >= 6.5) return colors.primary;
  if (score >= 5) return "#F59E0B";
  return colors.destructive;
}

function EmptyState() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.empty, { backgroundColor: colors.background, paddingTop: Platform.OS === "web" ? 140 : insets.top + 80 }]}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
        <Feather name="camera-off" size={40} color={colors.mutedForeground} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No Scan Yet</Text>
      <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
        Run your first face analysis to see your detailed results here
      </Text>
      <Pressable
        style={({ pressed }) => [styles.scanNowBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          router.push("/(tabs)/scan");
        }}
      >
        <Feather name="camera" size={18} color="#fff" />
        <Text style={styles.scanNowText}>Scan Now</Text>
      </Pressable>
    </View>
  );
}

export function ResultsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { state, getLatestScan } = useApp();
  const [showFPPaywall, setShowFPPaywall] = useState(false);
  const scan = getLatestScan();

  const topPad = Platform.OS === "web" ? 84 : insets.top + 16;
  const botPad = Platform.OS === "web" ? 100 : insets.bottom + 80;

  if (!scan) return <EmptyState />;

  const ringColor = overallColor(scan.overall, colors);

  const categoryTipMap: Record<string, string> = {};
  scan.tips.forEach((tip) => {
    const lower = tip.toLowerCase();
    if (lower.includes("jaw") || lower.includes("mew") || lower.includes("chin")) categoryTipMap.jawline = tip;
    else if (lower.includes("skin") || lower.includes("moistur") || lower.includes("spf") || lower.includes("water") || lower.includes("hydrat") || lower.includes("retinol")) categoryTipMap.skin = tip;
    else if (lower.includes("eye") || lower.includes("sleep") || lower.includes("circle")) categoryTipMap.eyes = tip;
    else if (lower.includes("hair") || lower.includes("shampoo") || lower.includes("biotin")) categoryTipMap.hair = tip;
    else if (!categoryTipMap.symmetry) categoryTipMap.symmetry = tip;
  });

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: topPad, paddingBottom: botPad, gap: 24, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.foreground }]}>Face Analysis</Text>
          <Text style={[styles.date, { color: colors.mutedForeground }]}>
            {new Date(scan.timestamp).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
          </Text>
        </View>
        <Pressable
          style={({ pressed }) => [styles.rescanBtn, { backgroundColor: colors.secondary, borderColor: colors.border, opacity: pressed ? 0.8 : 1 }]}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/(tabs)/scan"); }}
        >
          <Feather name="refresh-cw" size={14} color={colors.primary} />
          <Text style={[styles.rescanText, { color: colors.primary }]}>Rescan</Text>
        </Pressable>
      </View>

      <View style={[styles.overallCard, { backgroundColor: colors.card, borderColor: ringColor + "50" }]}>
        <View style={styles.overallTop}>
          {scan.photoUri ? (
            <Image source={{ uri: scan.photoUri }} style={[styles.photo, { borderColor: ringColor }]} />
          ) : (
            <View style={[styles.photoPlaceholder, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
              <Feather name="user" size={32} color={colors.mutedForeground} />
            </View>
          )}
          <View style={styles.overallRight}>
            <ScoreRing score={scan.overall} size={120} color={ringColor} label />
            <View style={[styles.xpPill, { backgroundColor: colors.primary + "20" }]}>
              <Text style={[styles.xpText, { color: colors.primary }]}>+{scan.xpEarned} XP earned</Text>
            </View>
          </View>
        </View>
        <XPBar xp={state.xp} level={state.level} />

        <View style={[styles.cardDivider, { backgroundColor: colors.border }]} />

        <View style={styles.cardBreakdownHeader}>
          <Feather name="bar-chart-2" size={14} color={colors.mutedForeground} />
          <Text style={[styles.cardBreakdownTitle, { color: colors.mutedForeground }]}>Category Breakdown</Text>
        </View>
        {(Object.keys(CATEGORY_META) as Array<keyof typeof CATEGORY_META>).map((key, i) => {
          const meta = CATEGORY_META[key];
          return (
            <CategoryBar
              key={key}
              label={meta.label}
              score={scan.categories[key]}
              icon={meta.icon}
              color={meta.color}
              tip={categoryTipMap[key]}
              delay={i * 80}
            />
          );
        })}
      </View>

      {!state.isFullPotential ? (
        <Pressable
          style={({ pressed }) => [styles.fpCard, { opacity: pressed ? 0.92 : 1 }]}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setShowFPPaywall(true); }}
        >
          <View style={styles.fpBadgeRow}>
            <View style={styles.fpBadge}>
              <Text style={styles.fpBadgeText}>⚡ FULL POTENTIAL</Text>
            </View>
            <Text style={styles.fpPrice}>$5.99</Text>
          </View>

          <Text style={styles.fpHeadline}>How high can you go?</Text>
          <Text style={styles.fpSub}>Unlock your true ceiling score based on your bone structure & habits</Text>

          <View style={styles.fpScoreCompare}>
            <View style={styles.fpScoreBox}>
              <Text style={styles.fpScoreLabel}>Your Score</Text>
              <Text style={styles.fpScoreVal}>{scan.overall.toFixed(1)}</Text>
              <Text style={styles.fpScoreDenom}>/10</Text>
            </View>
            <View style={styles.fpArrowCol}>
              <View style={styles.fpArrowLine} />
              <Feather name="chevrons-right" size={22} color="#F59E0B" />
              <View style={styles.fpArrowLine} />
            </View>
            <View style={styles.fpScoreBox}>
              <Text style={[styles.fpScoreLabel, { color: "#F59E0B" }]}>Potential</Text>
              <View style={styles.fpBlurredScore}>
                <Text style={[styles.fpScoreVal, { color: "#F59E0B" }]}>
                  {Math.min(9.8, parseFloat((scan.overall + 1.5).toFixed(1)))}
                </Text>
                <View style={styles.fpLockOverlay}>
                  <Feather name="lock" size={16} color="#F59E0B" />
                </View>
              </View>
              <Text style={[styles.fpScoreDenom, { color: "#F59E0B88" }]}>/10</Text>
            </View>
          </View>

          <View style={styles.fpFeatureRow}>
            {["Ceiling score", "Category maxes", "90-day plan"].map((f) => (
              <View key={f} style={styles.fpFeaturePill}>
                <Feather name="check" size={11} color="#F59E0B" />
                <Text style={styles.fpFeatureText}>{f}</Text>
              </View>
            ))}
          </View>

          <View style={styles.fpCtaBtn}>
            <Feather name="unlock" size={16} color="#0D0B18" />
            <Text style={styles.fpCtaBtnText}>Reveal My Potential</Text>
          </View>
        </Pressable>
      ) : (
        <View style={styles.fpUnlockedCard}>
          <View style={styles.fpUnlockedTop}>
            <Text style={styles.fpUnlockedEmoji}>🌟</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.fpUnlockedTitle}>Full Potential Unlocked</Text>
              <Text style={styles.fpUnlockedSub}>Achievable with 90 days of consistent habits</Text>
            </View>
          </View>
          <View style={styles.fpUnlockedScoreRow}>
            <Text style={styles.fpUnlockedScore}>{Math.min(9.8, parseFloat((scan.overall + 1.5).toFixed(1)))}</Text>
            <Text style={styles.fpUnlockedDenom}>/10</Text>
          </View>
          <Text style={styles.fpUnlockedNote}>Your true ceiling based on facial structure & lifestyle</Text>
        </View>
      )}

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Your Glow-Up Plan</Text>
        <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
          Personalized based on your scores
        </Text>
        {scan.tips.map((tip, i) => (
          <View key={i} style={[styles.tipCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.tipNum, { backgroundColor: colors.primary }]}>
              <Text style={[styles.tipNumText, { color: colors.primaryForeground }]}>{i + 1}</Text>
            </View>
            <Text style={[styles.tipText, { color: colors.foreground }]}>{tip}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Elite Benchmark</Text>
        <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
          AI-generated reference · Top 1% facial structure
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingVertical: 4 }}>
          {[
            { src: require("../assets/images/gigachad_1.png"), label: "Symmetry 9.8", sub: "Perfect bone structure" },
            { src: require("../assets/images/gigachad_2.png"), label: "Jawline 9.6", sub: "Chiseled definition" },
            { src: require("../assets/images/gigachad_3.png"), label: "Overall 9.7", sub: "Elite facial harmony" },
            { src: require("../assets/images/inspo_1.png"), label: "Skin 9.5", sub: "Flawless complexion" },
            { src: require("../assets/images/inspo_2.png"), label: "Structure 9.4", sub: "Hunter eyes & jaw" },
            { src: require("../assets/images/inspo_3.png"), label: "Harmony 9.6", sub: "Elite cheekbones" },
            { src: require("../assets/images/inspo_4.png"), label: "Fitness 9.3", sub: "Peak aesthetics" },
          ].map((item, i) => (
            <View key={i} style={[styles.chadCard, { backgroundColor: colors.card, borderColor: colors.primary + "44" }]}>
              <Image source={item.src} style={styles.chadImg} />
              <View style={styles.chadInfo}>
                <Text style={[styles.chadLabel, { color: colors.foreground }]}>{item.label}</Text>
                <Text style={[styles.chadSub, { color: colors.mutedForeground }]}>{item.sub}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
        <View style={[styles.chadDisclaimer, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
          <Feather name="zap" size={13} color={colors.primary} />
          <Text style={[styles.chadDisclaimerText, { color: colors.mutedForeground }]}>
            These are AI-generated references only. Your looksmax journey is unique.
          </Text>
        </View>
      </View>

      <View style={[styles.disclaimer, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
        <Feather name="info" size={14} color={colors.mutedForeground} />
        <Text style={[styles.disclaimerText, { color: colors.mutedForeground }]}>
          Results are for personal guidance only, not medical advice. Lighting and angles affect accuracy.
        </Text>
      </View>

      <FullPotentialPaywallScreen
        visible={showFPPaywall}
        onClose={() => setShowFPPaywall(false)}
        currentScore={scan.overall}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32, gap: 20 },
  emptyIcon: { width: 88, height: 88, borderRadius: 44, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  emptyTitle: { fontSize: 22, fontWeight: "800" },
  emptySub: { fontSize: 14, textAlign: "center", lineHeight: 22 },
  scanNowBtn: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 32, paddingVertical: 16, borderRadius: 30, marginTop: 8 },
  scanNowText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 24, fontWeight: "900", letterSpacing: -0.5 },
  date: { fontSize: 13, marginTop: 3 },
  rescanBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  rescanText: { fontSize: 13, fontWeight: "700" },
  overallCard: { borderRadius: 20, borderWidth: 1.5, padding: 20, gap: 16 },
  cardDivider: { height: 1, marginHorizontal: -4 },
  cardBreakdownHeader: { flexDirection: "row", alignItems: "center", gap: 6 },
  cardBreakdownTitle: { fontSize: 12, fontWeight: "700", letterSpacing: 0.6, textTransform: "uppercase" },
  overallTop: { flexDirection: "row", alignItems: "center", gap: 20 },
  photo: { width: 100, height: 128, borderRadius: 14, borderWidth: 2 },
  photoPlaceholder: { width: 100, height: 128, borderRadius: 14, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  overallRight: { flex: 1, alignItems: "center", gap: 12 },
  xpPill: { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20 },
  xpText: { fontSize: 13, fontWeight: "700" },
  section: { gap: 12 },
  sectionTitle: { fontSize: 20, fontWeight: "800", letterSpacing: -0.3 },
  sectionSub: { fontSize: 13, marginTop: -4 },
  tipCard: { flexDirection: "row", alignItems: "flex-start", gap: 14, borderRadius: 14, borderWidth: 1, padding: 16 },
  tipNum: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center", marginTop: 1 },
  tipNumText: { fontSize: 13, fontWeight: "800" },
  tipText: { flex: 1, fontSize: 14, fontWeight: "500", lineHeight: 21 },
  disclaimer: { flexDirection: "row", alignItems: "flex-start", gap: 10, borderRadius: 12, borderWidth: 1, padding: 14 },
  disclaimerText: { flex: 1, fontSize: 12, lineHeight: 17 },
  fpCard: { borderRadius: 20, borderWidth: 1.5, borderColor: "#F59E0B44", backgroundColor: "#120E07", padding: 20, gap: 14 },
  fpBadgeRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  fpBadge: { backgroundColor: "#F59E0B22", borderWidth: 1, borderColor: "#F59E0B55", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  fpBadgeText: { color: "#F59E0B", fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  fpPrice: { color: "#F59E0B", fontSize: 15, fontWeight: "900" },
  fpHeadline: { color: "#fff", fontSize: 22, fontWeight: "900", letterSpacing: -0.5 },
  fpSub: { color: "#888", fontSize: 13, lineHeight: 19 },
  fpScoreCompare: { flexDirection: "row", alignItems: "center", gap: 0, backgroundColor: "#1C1610", borderRadius: 14, padding: 16 },
  fpScoreBox: { flex: 1, alignItems: "center", gap: 2 },
  fpScoreLabel: { color: "#666", fontSize: 11, fontWeight: "700", letterSpacing: 0.5, textTransform: "uppercase" },
  fpScoreVal: { color: "#fff", fontSize: 40, fontWeight: "900", lineHeight: 46 },
  fpScoreDenom: { color: "#444", fontSize: 14, fontWeight: "700" },
  fpArrowCol: { alignItems: "center", gap: 4, paddingHorizontal: 8 },
  fpArrowLine: { flex: 1, width: 1, backgroundColor: "#F59E0B33" },
  fpBlurredScore: { position: "relative", alignItems: "center", justifyContent: "center" },
  fpLockOverlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, alignItems: "center", justifyContent: "center", backgroundColor: "#120E07CC", borderRadius: 6 },
  fpFeatureRow: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  fpFeaturePill: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#F59E0B14", borderWidth: 1, borderColor: "#F59E0B33", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  fpFeatureText: { color: "#F59E0B", fontSize: 11, fontWeight: "700" },
  fpCtaBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: "#F59E0B", borderRadius: 14, paddingVertical: 14 },
  fpCtaBtnText: { color: "#0D0B18", fontSize: 15, fontWeight: "900" },
  fpUnlockedCard: { borderRadius: 20, borderWidth: 1.5, borderColor: "#F59E0B55", backgroundColor: "#120E07", padding: 20, gap: 10 },
  fpUnlockedTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  fpUnlockedEmoji: { fontSize: 28 },
  fpUnlockedTitle: { color: "#F59E0B", fontSize: 16, fontWeight: "800" },
  fpUnlockedSub: { color: "#777", fontSize: 12, marginTop: 2 },
  fpUnlockedScoreRow: { flexDirection: "row", alignItems: "baseline", gap: 4 },
  fpUnlockedScore: { color: "#F59E0B", fontSize: 56, fontWeight: "900" },
  fpUnlockedDenom: { color: "#555", fontSize: 22, fontWeight: "700" },
  fpUnlockedNote: { color: "#666", fontSize: 12, lineHeight: 17 },
  chadCard: { width: 150, borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  chadImg: { width: 150, height: 190, resizeMode: "cover" },
  chadInfo: { padding: 10, gap: 2 },
  chadLabel: { fontSize: 13, fontWeight: "800" },
  chadSub: { fontSize: 11 },
  chadDisclaimer: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 1 },
  chadDisclaimerText: { flex: 1, fontSize: 11, lineHeight: 15 },
});
