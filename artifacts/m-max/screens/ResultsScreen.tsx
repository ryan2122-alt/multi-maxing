import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import { Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CategoryBar } from "@/components/CategoryBar";
import { QuoteCard } from "@/components/QuoteCard";
import { ScoreRing } from "@/components/ScoreRing";
import { XPBar } from "@/components/XPBar";
import { useApp } from "@/context/AppContext";
import { FullPotentialPaywallScreen } from "@/screens/FullPotentialPaywallScreen";
import { useColors } from "@/hooks/useColors";

const BEFORE_IMG = require("@/assets/images/before_man.png");
const AFTER_IMG = require("@/assets/images/after_man.png");

const CATEGORY_META = {
  symmetry: { label: "Symmetry", icon: "git-commit" as const, color: "#A78BFA" },
  jawline: { label: "Jawline", icon: "triangle" as const, color: "#7C3AED" },
  skin: { label: "Skin", icon: "droplet" as const, color: "#60A5FA" },
  eyes: { label: "Eyes", icon: "eye" as const, color: "#22C55E" },
  hair: { label: "Hair", icon: "wind" as const, color: "#F59E0B" },
};

const WEAK_POINT_META: Record<string, { desc: string; fix: string }> = {
  symmetry: { desc: "Minor facial asymmetry detected", fix: "Fix forward head posture + daily jaw exercises" },
  jawline: { desc: "Low jaw definition detected", fix: "Mew daily + cut sodium to reduce face puffiness" },
  skin: { desc: "Uneven texture or dryness detected", fix: "Double cleanse + SPF 30+ every morning" },
  eyes: { desc: "Dark circles or low eye pop", fix: "8+ hours sleep + cold compress in the AM" },
  hair: { desc: "Flat hair, lacks shape and volume", fix: "Texture spray + book a modern haircut ASAP" },
};

function scoreTier(score: number): { label: string; color: string } {
  if (score >= 9.0) return { label: "Top 1%", color: "#22C55E" };
  if (score >= 8.0) return { label: "Top 5%", color: "#22C55E" };
  if (score >= 7.5) return { label: "Top 10%", color: "#A78BFA" };
  if (score >= 7.0) return { label: "Top 18%", color: "#7C3AED" };
  if (score >= 6.5) return { label: "Top 30%", color: "#F59E0B" };
  if (score >= 6.0) return { label: "Top 45%", color: "#F59E0B" };
  if (score >= 5.0) return { label: "Top 60%", color: "#EF4444" };
  return { label: "Bottom 40%", color: "#EF4444" };
}

function overallColor(score: number) {
  if (score >= 8) return "#22C55E";
  if (score >= 6.5) return "#7C3AED";
  if (score >= 5) return "#EAB308";
  return "#EF4444";
}

function EmptyState() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 84 : insets.top + 16;
  const botPad = Platform.OS === "web" ? 100 : insets.bottom + 80;
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#0B0B0F" }}
      contentContainerStyle={{ paddingTop: topPad, paddingBottom: botPad, paddingHorizontal: 20, gap: 20, alignItems: "center" }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.emptyTopRow}>
        <View style={[styles.emptyIcon, { backgroundColor: "#1A1A24", borderColor: "#2A2A36" }]}>
          <Feather name="camera-off" size={36} color="#444" />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.emptyTitle}>No Scan Yet</Text>
          <Text style={styles.emptySub}>Run your first face analysis to unlock your score and personalized plan.</Text>
        </View>
      </View>

      <Pressable
        style={({ pressed }) => [styles.scanNowBtn, { opacity: pressed ? 0.85 : 1 }]}
        onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/(tabs)/scan"); }}
      >
        <Feather name="camera" size={18} color="#fff" />
        <Text style={styles.scanNowText}>Start Your First Scan</Text>
      </Pressable>
      <View style={styles.emptyBASection}>
        <Text style={styles.emptyBATitle}>Your transformation is waiting.</Text>
        <View style={styles.emptyBARow}>
          <View style={styles.emptyBAWrap}>
            <Image source={BEFORE_IMG} style={styles.emptyBAPhoto} resizeMode="cover" />
            <View style={[styles.baOverlayLabel, { backgroundColor: "#EF444499" }]}>
              <Text style={styles.baOverlayText}>BEFORE</Text>
            </View>
            <View style={styles.emptyBAScore}>
              <Text style={styles.emptyBAScoreText}>4.2 / 10</Text>
            </View>
          </View>
          <View style={styles.emptyBAMid}>
            <View style={[styles.emptyArrow, { backgroundColor: "#22C55E18", borderColor: "#22C55E44" }]}>
              <Feather name="arrow-right" size={18} color="#22C55E" />
            </View>
            <Text style={styles.emptyBADays}>90 days</Text>
          </View>
          <View style={styles.emptyBAWrap}>
            <Image source={AFTER_IMG} style={styles.emptyBAPhoto} resizeMode="cover" />
            <View style={[styles.baOverlayLabel, { backgroundColor: "#22C55E99" }]}>
              <Text style={styles.baOverlayText}>AFTER</Text>
            </View>
            <View style={[styles.emptyBAScore, { backgroundColor: "#22C55E22", borderColor: "#22C55E55" }]}>
              <Text style={[styles.emptyBAScoreText, { color: "#22C55E" }]}>8.7 / 10</Text>
            </View>
          </View>
        </View>
        <Text style={styles.emptyBACaption}>Real M-Max results · 90 days of consistent habits</Text>
      </View>

      <View style={[styles.emptyQuoteCard, { borderColor: "#7C3AED22", backgroundColor: "#7C3AED0C" }]}>
        <Feather name="trending-up" size={14} color="#7C3AED" />
        <Text style={styles.emptyQuoteText}>"You are one habit away from a different face."</Text>
      </View>
    </ScrollView>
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

  const ringColor = overallColor(scan.overall);
  const tier = scoreTier(scan.overall);

  const weakPoints = (Object.keys(CATEGORY_META) as Array<keyof typeof CATEGORY_META>)
    .filter((k) => scan.categories[k] < 6.5)
    .map((k) => ({ key: k, label: CATEGORY_META[k].label, score: scan.categories[k], ...WEAK_POINT_META[k] }));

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
      style={[styles.container, { backgroundColor: "#0B0B0F" }]}
      contentContainerStyle={{ paddingTop: topPad, paddingBottom: botPad, gap: 20, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}
    >
      {/* ── HEADER ── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Multi-Max Results</Text>
          <Text style={styles.date}>
            {new Date(scan.timestamp).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
          </Text>
        </View>
        <View style={styles.headerRight}>
          <View style={[styles.tierBadge, { backgroundColor: tier.color + "22", borderColor: tier.color + "55" }]}>
            <Text style={[styles.tierText, { color: tier.color }]}>{tier.label}</Text>
          </View>
          <Pressable
            style={({ pressed }) => [styles.rescanBtn, { opacity: pressed ? 0.7 : 1 }]}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/(tabs)/scan"); }}
          >
            <Feather name="refresh-cw" size={14} color="#7C3AED" />
          </Pressable>
        </View>
      </View>

      {/* ── HERO SCORE RING ── */}
      <View style={styles.heroSection}>
        <View style={[styles.heroGlow, { backgroundColor: ringColor + "18" }]} />
        <ScoreRing score={scan.overall} size={160} color={ringColor} label />
        <Text style={styles.heroSubLabel}>
          {scan.overall >= 8 ? "Elite Tier · Exceptional" : scan.overall >= 7 ? "Above Average Potential" : scan.overall >= 6 ? "Room to Grow" : "Major Gains Available"}
        </Text>
        <View style={[styles.xpPill, { backgroundColor: "#7C3AED22" }]}>
          <Text style={styles.xpText}>+{scan.xpEarned} XP earned</Text>
        </View>
      </View>

      <XPBar xp={state.xp} level={state.level} />

      <QuoteCard mode="transformation" seed={Math.floor(scan.timestamp / 86400000)} />

      {/* ── FACE ANALYSIS CARD ── */}
      <View style={[styles.card, { borderColor: ringColor + "40" }]}>
        <Text style={styles.cardTitle}>Face Analysis</Text>
        <View style={styles.analysisRow}>
          {scan.photoUri ? (
            <Image source={{ uri: scan.photoUri }} style={[styles.photo, { borderColor: ringColor }]} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Feather name="user" size={30} color="#444" />
            </View>
          )}
          <View style={styles.barsCol}>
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
                  compact
                />
              );
            })}
          </View>
        </View>
      </View>

      {/* ── WEAK POINTS ── */}
      {weakPoints.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Feather name="alert-triangle" size={15} color="#EF4444" />
            <Text style={styles.sectionTitle}>Weak Points</Text>
          </View>
          {weakPoints.map((w) => (
            <View key={w.key} style={styles.weakCard}>
              <View style={styles.weakTop}>
                <View style={styles.weakScoreBadge}>
                  <Text style={styles.weakScoreText}>{w.score.toFixed(1)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.weakTitle}>{w.label}</Text>
                  <Text style={styles.weakDesc}>{w.desc}</Text>
                </View>
              </View>
              <View style={styles.weakFix}>
                <Feather name="zap" size={12} color="#F59E0B" />
                <Text style={styles.weakFixText}>Fix: {w.fix}</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* ── FULL POTENTIAL ── */}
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
          <Text style={styles.fpSub}>Unlock your true ceiling score based on bone structure & habits</Text>
          <View style={styles.fpScoreCompare}>
            <View style={styles.fpScoreBox}>
              <Text style={styles.fpScoreLabel}>YOUR SCORE</Text>
              <Text style={styles.fpScoreVal}>{scan.overall.toFixed(1)}</Text>
              <Text style={styles.fpScoreDenom}>/10</Text>
            </View>
            <View style={styles.fpArrowCol}>
              <View style={styles.fpArrowLine} />
              <Feather name="chevrons-right" size={22} color="#F59E0B" />
              <View style={styles.fpArrowLine} />
            </View>
            <View style={styles.fpScoreBox}>
              <Text style={[styles.fpScoreLabel, { color: "#F59E0B" }]}>POTENTIAL</Text>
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
          {/* pay CTA */}
          <View style={styles.fpCtaBtn}>
            <Feather name="unlock" size={15} color="#0D0B18" />
            <View style={{ flex: 1 }}>
              <Text style={styles.fpCtaBtnText}>Reveal My Potential</Text>
              <Text style={styles.fpCtaBtnSub}>90-day roadmap · ceiling score · $5.99</Text>
            </View>
            <View style={styles.fpCtaPriceBadge}>
              <Text style={styles.fpCtaPrice}>$5.99</Text>
            </View>
          </View>
        </Pressable>
      ) : (
        /* ── UNLOCKED 90-DAY PLAN ── */
        <View style={styles.fpUnlockedCard}>
          <View style={styles.fpUnlockedTop}>
            <Text style={styles.fpUnlockedEmoji}>🏆</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.fpUnlockedTitle}>90-Day Plan Unlocked</Text>
              <Text style={styles.fpUnlockedSub}>Your ceiling: {Math.min(9.8, parseFloat((scan.overall + 1.5).toFixed(1)))} / 10 — achievable in 90 days</Text>
            </View>
          </View>
          {[
            { weeks: "Wk 1–4", title: "Foundation", color: "#7C3AED", icon: "🧱", task: "Mewing + SPF + 8h sleep" },
            { weeks: "Wk 5–8", title: "Acceleration", color: "#F59E0B", icon: "⚡", task: "Retinol + hair upgrade + posture" },
            { weeks: "Wk 9–12", title: "Peak Form", color: "#22C55E", icon: "🏆", task: "Skin treatment + style + re-scan" },
          ].map((phase, i) => (
            <View key={i} style={[styles.fpPhaseRow, { borderColor: phase.color + "44" }]}>
              <View style={[styles.fpPhaseIcon, { backgroundColor: phase.color + "22" }]}>
                <Text style={{ fontSize: 14 }}>{phase.icon}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Text style={[styles.fpPhaseWeeks, { color: phase.color }]}>{phase.weeks}</Text>
                  <Text style={styles.fpPhaseTitle}>{phase.title}</Text>
                </View>
                <Text style={styles.fpPhaseTask}>{phase.task}</Text>
              </View>
              <Feather name="check-circle" size={14} color={phase.color} />
            </View>
          ))}
          <Text style={styles.fpUnlockedNote}>Follow your plan daily — track progress in the Plan tab</Text>
        </View>
      )}

      {/* ── DAILY GLOW-UP PLAN ── */}
      <View style={[styles.card, { borderColor: "#7C3AED33" }]}>
        <View style={styles.sectionHeader}>
          <Feather name="sun" size={15} color="#7C3AED" />
          <Text style={styles.cardTitle}>Daily Glow-Up Plan</Text>
        </View>
        <Text style={styles.planSub}>Personalized based on your scores</Text>
        {scan.tips.map((tip, i) => (
          <View key={i} style={styles.planItem}>
            <View style={styles.planCheck}>
              <Feather name="circle" size={18} color="#7C3AED55" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.planNum}>Step {i + 1}</Text>
              <Text style={styles.planText}>{tip}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* ── BEFORE / AFTER TRANSFORMATION ── */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Feather name="trending-up" size={15} color="#22C55E" />
          <Text style={styles.sectionTitle}>Real Transformation</Text>
        </View>
        <View style={styles.beforeAfterCard}>
          <View style={styles.baPhotoWrap}>
            <Image source={BEFORE_IMG} style={styles.baPhoto} resizeMode="cover" />
            <View style={[styles.baLabel, { backgroundColor: "#EF444499" }]}>
              <Text style={styles.baLabelText}>BEFORE</Text>
            </View>
            <View style={styles.baScorePill}>
              <Text style={styles.baScorePillText}>4.2</Text>
            </View>
          </View>
          <View style={styles.baArrow}>
            <View style={[styles.baArrowLine, { backgroundColor: "#22C55E44" }]} />
            <View style={[styles.baArrowCircle, { backgroundColor: "#22C55E22", borderColor: "#22C55E44" }]}>
              <Feather name="arrow-right" size={16} color="#22C55E" />
            </View>
            <View style={[styles.baArrowLine, { backgroundColor: "#22C55E44" }]} />
          </View>
          <View style={styles.baPhotoWrap}>
            <Image source={AFTER_IMG} style={styles.baPhoto} resizeMode="cover" />
            <View style={[styles.baLabel, { backgroundColor: "#22C55E99" }]}>
              <Text style={styles.baLabelText}>AFTER</Text>
            </View>
            <View style={[styles.baScorePill, { backgroundColor: "#22C55E22", borderColor: "#22C55E44" }]}>
              <Text style={[styles.baScorePillText, { color: "#22C55E" }]}>8.7</Text>
            </View>
          </View>
        </View>
        <View style={styles.baCaption}>
          <Feather name="clock" size={11} color="#555" />
          <Text style={styles.baCaptionText}>Average M-Max user improvement · 90 days of consistent habits</Text>
        </View>
      </View>

      {/* ── ELITE BENCHMARK ── */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Feather name="award" size={15} color="#7C3AED" />
          <Text style={styles.sectionTitle}>Elite Benchmark</Text>
        </View>
        <Text style={styles.sectionSub}>AI-generated reference · Top 1% facial structure</Text>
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
            <View key={i} style={styles.chadCard}>
              <Image source={item.src} style={styles.chadImg} />
              <View style={styles.chadInfo}>
                <Text style={styles.chadLabel}>{item.label}</Text>
                <Text style={styles.chadSub}>{item.sub}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
        <View style={styles.benchmarkDisclaimer}>
          <Feather name="zap" size={12} color="#7C3AED" />
          <Text style={styles.benchmarkDisclaimerText}>AI-generated references only. Your journey is unique.</Text>
        </View>
      </View>

      {/* ── DISCLAIMER ── */}
      <View style={styles.disclaimer}>
        <Feather name="info" size={13} color="#444" />
        <Text style={styles.disclaimerText}>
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
  emptyTopRow: { flexDirection: "row", alignItems: "center", gap: 14, width: "100%" },
  emptyIcon: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  emptyTitle: { fontSize: 20, fontWeight: "900", color: "#fff" },
  emptySub: { fontSize: 13, lineHeight: 19, color: "#555" },
  scanNowBtn: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 32, paddingVertical: 16, borderRadius: 30, backgroundColor: "#7C3AED", width: "100%", justifyContent: "center" },
  scanNowText: { color: "#fff", fontSize: 16, fontWeight: "700" },

  emptyBASection: { width: "100%", gap: 12 },
  emptyBATitle: { color: "#ddd", fontSize: 16, fontWeight: "800", textAlign: "center" },
  emptyBARow: { flexDirection: "row", alignItems: "center", gap: 10 },
  emptyBAWrap: { flex: 1, borderRadius: 16, overflow: "hidden", position: "relative", aspectRatio: 0.75 },
  emptyBAPhoto: { width: "100%", height: "100%", resizeMode: "cover" },
  baOverlayLabel: { position: "absolute", top: 8, left: 8, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  baOverlayText: { color: "#fff", fontSize: 10, fontWeight: "900", letterSpacing: 0.5 },
  emptyBAScore: { position: "absolute", bottom: 8, left: 8, right: 8, backgroundColor: "#EF444422", borderWidth: 1, borderColor: "#EF444455", borderRadius: 8, paddingHorizontal: 6, paddingVertical: 4, alignItems: "center" },
  emptyBAScoreText: { color: "#EF4444", fontSize: 13, fontWeight: "900" },
  emptyBAMid: { alignItems: "center", gap: 8, width: 48 },
  emptyArrow: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  emptyBADays: { color: "#555", fontSize: 10, fontWeight: "700", textAlign: "center" },
  emptyBACaption: { color: "#555", fontSize: 11, textAlign: "center" },
  emptyQuoteCard: { flexDirection: "row", alignItems: "flex-start", gap: 10, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, width: "100%" },
  emptyQuoteText: { flex: 1, color: "#aaa", fontSize: 13, fontStyle: "italic", lineHeight: 20 },

  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 10 },
  title: { fontSize: 22, fontWeight: "900", letterSpacing: -0.5, color: "#fff" },
  date: { fontSize: 12, marginTop: 2, color: "#555" },
  tierBadge: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 4 },
  tierText: { fontSize: 12, fontWeight: "800" },
  rescanBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#7C3AED22", alignItems: "center", justifyContent: "center" },

  heroSection: { alignItems: "center", gap: 10, paddingVertical: 8, position: "relative" },
  heroGlow: { position: "absolute", width: 200, height: 200, borderRadius: 100, top: "50%", left: "50%", marginLeft: -100, marginTop: -100 },
  heroSubLabel: { fontSize: 14, color: "#888", fontWeight: "600" },
  xpPill: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 5 },
  xpText: { color: "#7C3AED", fontSize: 13, fontWeight: "700" },

  card: { backgroundColor: "#14141A", borderRadius: 20, borderWidth: 1.5, padding: 18, gap: 14 },
  cardTitle: { fontSize: 17, fontWeight: "800", color: "#fff" },

  analysisRow: { flexDirection: "row", gap: 14 },
  photo: { width: 90, height: 120, borderRadius: 12, borderWidth: 2 },
  photoPlaceholder: { width: 90, height: 120, borderRadius: 12, borderWidth: 1, borderColor: "#333", backgroundColor: "#1A1A1A", alignItems: "center", justifyContent: "center" },
  barsCol: { flex: 1, gap: 4, justifyContent: "center" },

  section: { gap: 12 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  sectionTitle: { fontSize: 17, fontWeight: "800", color: "#fff" },
  sectionSub: { fontSize: 12, color: "#555", marginTop: -4 },

  weakCard: { backgroundColor: "#14141A", borderRadius: 16, borderWidth: 1, borderColor: "#EF444430", padding: 14, gap: 10 },
  weakTop: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  weakScoreBadge: { backgroundColor: "#EF444420", borderWidth: 1, borderColor: "#EF444440", borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  weakScoreText: { color: "#EF4444", fontSize: 15, fontWeight: "900" },
  weakTitle: { color: "#EF4444", fontSize: 14, fontWeight: "800" },
  weakDesc: { color: "#888", fontSize: 12, marginTop: 2 },
  weakFix: { flexDirection: "row", alignItems: "flex-start", gap: 6, backgroundColor: "#F59E0B10", borderRadius: 10, padding: 10 },
  weakFixText: { color: "#F59E0B", fontSize: 12, fontWeight: "600", flex: 1, lineHeight: 17 },

  planSub: { color: "#555", fontSize: 12, marginTop: -6 },
  planItem: { flexDirection: "row", alignItems: "flex-start", gap: 12, paddingVertical: 2 },
  planCheck: { paddingTop: 2 },
  planNum: { color: "#7C3AED", fontSize: 10, fontWeight: "800", letterSpacing: 0.5, textTransform: "uppercase" },
  planText: { color: "#ccc", fontSize: 13, fontWeight: "500", lineHeight: 19, marginTop: 1 },

  fpCard: { borderRadius: 20, borderWidth: 1.5, borderColor: "#F59E0B44", backgroundColor: "#120E07", padding: 20, gap: 14 },
  fpBadgeRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  fpBadge: { backgroundColor: "#F59E0B22", borderWidth: 1, borderColor: "#F59E0B55", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  fpBadgeText: { color: "#F59E0B", fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  fpPrice: { color: "#F59E0B", fontSize: 15, fontWeight: "900" },
  fpHeadline: { color: "#fff", fontSize: 22, fontWeight: "900", letterSpacing: -0.5 },
  fpSub: { color: "#888", fontSize: 13, lineHeight: 19 },
  fpScoreCompare: { flexDirection: "row", alignItems: "center", backgroundColor: "#1C1610", borderRadius: 14, padding: 16 },
  fpScoreBox: { flex: 1, alignItems: "center", gap: 2 },
  fpScoreLabel: { color: "#666", fontSize: 11, fontWeight: "700", letterSpacing: 0.5 },
  fpScoreVal: { color: "#fff", fontSize: 40, fontWeight: "900", lineHeight: 46 },
  fpScoreDenom: { color: "#444", fontSize: 14, fontWeight: "700" },
  fpArrowCol: { alignItems: "center", gap: 4, paddingHorizontal: 8 },
  fpArrowLine: { flex: 1, width: 1, backgroundColor: "#F59E0B33" },
  fpBlurredScore: { position: "relative", alignItems: "center", justifyContent: "center" },
  fpLockOverlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, alignItems: "center", justifyContent: "center", backgroundColor: "#120E07CC", borderRadius: 6 },
  fpFeatureRow: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  fpFeaturePill: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#F59E0B14", borderWidth: 1, borderColor: "#F59E0B33", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  fpFeatureText: { color: "#F59E0B", fontSize: 11, fontWeight: "700" },
  fpCtaBtn: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#F59E0B", borderRadius: 14, paddingVertical: 14, paddingHorizontal: 16 },
  fpCtaBtnText: { color: "#0D0B18", fontSize: 15, fontWeight: "900" },
  fpCtaBtnSub: { color: "#0D0B1899", fontSize: 11, fontWeight: "600", marginTop: 1 },
  fpCtaPriceBadge: { backgroundColor: "#0D0B1820", borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  fpCtaPrice: { color: "#0D0B18", fontSize: 15, fontWeight: "900" },

  fpUnlockedCard: { borderRadius: 20, borderWidth: 1.5, borderColor: "#F59E0B55", backgroundColor: "#120E07", padding: 18, gap: 12 },
  fpUnlockedTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  fpUnlockedEmoji: { fontSize: 28 },
  fpUnlockedTitle: { color: "#F59E0B", fontSize: 16, fontWeight: "900" },
  fpUnlockedSub: { color: "#777", fontSize: 12, marginTop: 2, lineHeight: 17 },
  fpUnlockedNote: { color: "#555", fontSize: 11, lineHeight: 16 },

  fpPhaseRow: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 12, borderWidth: 1, backgroundColor: "#0D0B18", padding: 12 },
  fpPhaseIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  fpPhaseWeeks: { fontSize: 11, fontWeight: "800" },
  fpPhaseTitle: { color: "#ccc", fontSize: 13, fontWeight: "700" },
  fpPhaseTask: { color: "#666", fontSize: 12, marginTop: 2 },

  chadCard: { width: 140, borderRadius: 14, borderWidth: 1, borderColor: "#7C3AED44", overflow: "hidden", backgroundColor: "#14141A" },
  chadImg: { width: 140, height: 175, resizeMode: "cover" },
  chadInfo: { padding: 10, gap: 2 },
  chadLabel: { fontSize: 12, fontWeight: "800", color: "#fff" },
  chadSub: { fontSize: 11, color: "#555" },
  benchmarkDisclaimer: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: "#14141A", borderRadius: 10 },
  benchmarkDisclaimerText: { flex: 1, fontSize: 11, color: "#555", lineHeight: 15 },

  disclaimer: { flexDirection: "row", alignItems: "flex-start", gap: 8, paddingHorizontal: 12, paddingVertical: 10 },
  disclaimerText: { flex: 1, fontSize: 11, color: "#444", lineHeight: 16 },

  beforeAfterCard: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#14141A", borderRadius: 20, borderWidth: 1, borderColor: "#22C55E22", padding: 14 },
  baPhotoWrap: { flex: 1, borderRadius: 14, overflow: "hidden", position: "relative", aspectRatio: 0.75 },
  baPhoto: { width: "100%", height: "100%", resizeMode: "cover" },
  baLabel: { position: "absolute", top: 8, left: 8, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  baLabelText: { color: "#fff", fontSize: 10, fontWeight: "900", letterSpacing: 0.5 },
  baScorePill: { position: "absolute", bottom: 8, right: 8, backgroundColor: "#EF444422", borderWidth: 1, borderColor: "#EF444455", borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  baScorePillText: { color: "#EF4444", fontSize: 13, fontWeight: "900" },
  baArrow: { alignItems: "center", gap: 6, width: 36 },
  baArrowLine: { flex: 1, width: 1.5 },
  baArrowCircle: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  baCaption: { flexDirection: "row", alignItems: "flex-start", gap: 6 },
  baCaptionText: { flex: 1, color: "#555", fontSize: 11, lineHeight: 16 },
});
