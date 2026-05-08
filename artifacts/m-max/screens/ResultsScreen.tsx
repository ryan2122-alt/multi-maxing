import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { XPBar } from "@/components/XPBar";
import { openReportEmail } from "@/config/legal";
import { useApp } from "@/context/AppContext";
import { FullPotentialPaywallScreen } from "@/screens/FullPotentialPaywallScreen";

const BEFORE_IMG = require("@/assets/images/before_man.png");
const AFTER_IMG = require("@/assets/images/after_man.png");

const QUOTES = [
  "No excuses. Only results.",
  "Discipline creates attractiveness.",
  "Your potential is earned.",
  "Every upgrade starts with awareness.",
  "The version you want is built daily.",
];

const CATEGORY_META = {
  symmetry: { label: "Symmetry", icon: "git-commit" as const, color: "#A78BFA" },
  jawline:  { label: "Jawline",  icon: "triangle"   as const, color: "#7C3AED" },
  skin:     { label: "Skin",     icon: "droplet"    as const, color: "#60A5FA" },
  eyes:     { label: "Eyes",     icon: "eye"        as const, color: "#22C55E" },
  hair:     { label: "Hair",     icon: "wind"       as const, color: "#F59E0B" },
};

const WEAK_POINT_META: Record<string, { desc: string; fix: string }> = {
  symmetry: { desc: "Minor facial asymmetry detected",     fix: "Fix forward head posture + daily jaw exercises" },
  jawline:  { desc: "Low jaw definition detected",         fix: "Mew daily + cut sodium to reduce face puffiness" },
  skin:     { desc: "Uneven texture or dryness detected",  fix: "Double cleanse + SPF 30+ every morning" },
  eyes:     { desc: "Dark circles or low eye pop",         fix: "8+ hours sleep + cold compress in the AM" },
  hair:     { desc: "Flat hair, lacks shape and volume",   fix: "Texture spray + book a modern haircut ASAP" },
};

function scoreTier(score: number): { label: string; color: string } {
  if (score >= 9.0) return { label: "Standout",    color: "#22C55E" };
  if (score >= 8.0) return { label: "Strong",      color: "#22C55E" };
  if (score >= 7.5) return { label: "Confident",   color: "#A78BFA" };
  if (score >= 7.0) return { label: "Solid",       color: "#7C3AED" };
  if (score >= 6.5) return { label: "Building",    color: "#F59E0B" };
  if (score >= 6.0) return { label: "Progressing", color: "#F59E0B" };
  if (score >= 5.0) return { label: "Starting",    color: "#EF4444" };
  return              { label: "Day One",       color: "#EF4444" };
}

function overallColor(score: number) {
  if (score >= 8)   return "#22C55E";
  if (score >= 6.5) return "#7C3AED";
  if (score >= 5)   return "#EAB308";
  return "#EF4444";
}

function scoreBarColor(score: number) {
  if (score >= 7.5) return "#22C55E";
  if (score >= 6.0) return "#F59E0B";
  return "#EF4444";
}

// ── ANIMATED SCORE BAR ──────────────────────────────────────────────────────
function ScoreBar({ score, color, delay = 0 }: { score: number; color: string; delay?: number }) {
  const width = useSharedValue(0);
  useEffect(() => {
    width.value = withDelay(delay, withTiming(score / 10, { duration: 900, easing: Easing.out(Easing.cubic) }));
  }, [score]);
  const style = useAnimatedStyle(() => ({ flex: width.value }));
  return (
    <View style={styles.barTrack}>
      <Animated.View style={[styles.barFill, { backgroundColor: color }, style]} />
      <View style={{ flex: 1 - score / 10 }} />
    </View>
  );
}

// ── CATEGORY CARD ────────────────────────────────────────────────────────────
function CategoryCard({
  label, icon, score, color, tip, delay,
}: {
  label: string; icon: string; score: number; color: string; tip?: string; delay: number;
}) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);
  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 450 }));
    translateY.value = withDelay(delay, withTiming(0, { duration: 450, easing: Easing.out(Easing.cubic) }));
  }, []);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ translateY: translateY.value }] }));
  const barColor = scoreBarColor(score);
  return (
    <Animated.View style={[styles.catCard, { borderColor: color + "33" }, style]}>
      <View style={styles.catHeader}>
        <View style={[styles.catIconWrap, { backgroundColor: color + "1A" }]}>
          <Feather name={icon as any} size={15} color={color} />
        </View>
        <Text style={styles.catLabel}>{label}</Text>
        <View style={[styles.catScorePill, { backgroundColor: barColor + "20", borderColor: barColor + "55" }]}>
          <Text style={[styles.catScoreText, { color: barColor }]}>{score.toFixed(1)}</Text>
        </View>
      </View>
      <ScoreBar score={score} color={barColor} delay={delay + 100} />
      {tip && (
        <View style={styles.catTipRow}>
          <Feather name="zap" size={11} color="#F59E0B" />
          <Text style={styles.catTipText}>{tip}</Text>
        </View>
      )}
    </Animated.View>
  );
}

// ── PULSING CTA ──────────────────────────────────────────────────────────────
function PulsingCTA({ onPress }: { onPress: () => void }) {
  const scale = useSharedValue(1);
  const glowOp = useSharedValue(0.6);
  useEffect(() => {
    scale.value = withRepeat(
      withSequence(withTiming(1.025, { duration: 900, easing: Easing.inOut(Easing.sin) }), withTiming(1, { duration: 900 })),
      -1, false
    );
    glowOp.value = withRepeat(
      withSequence(withTiming(1, { duration: 900 }), withTiming(0.6, { duration: 900 })),
      -1, false
    );
  }, []);
  const btnStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glowOp.value }));

  return (
    <Pressable onPress={onPress} style={{ width: "100%" }}>
      <View style={{ position: "relative" }}>
        <Animated.View style={[styles.ctaGlow, glowStyle]} />
        <Animated.View style={[styles.ctaBtn, btnStyle]}>
          <Feather name="unlock" size={17} color="#0D0B18" />
          <View style={{ flex: 1 }}>
            <Text style={styles.ctaBtnTitle}>Reveal My Potential</Text>
            <Text style={styles.ctaBtnSub}>90-day roadmap · ceiling score · $5.99</Text>
          </View>
          <View style={styles.ctaPriceBadge}>
            <Text style={styles.ctaPriceText}>$5.99</Text>
          </View>
        </Animated.View>
      </View>
    </Pressable>
  );
}

// ── EMPTY STATE ──────────────────────────────────────────────────────────────
function EmptyState() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 84 : insets.top + 16;
  const botPad = Platform.OS === "web" ? 100 : insets.bottom + 80;
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#0A0A0F" }}
      contentContainerStyle={{ paddingTop: topPad, paddingBottom: botPad, paddingHorizontal: 20, gap: 20, alignItems: "center" }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.emptyTopRow}>
        <View style={styles.emptyIcon}>
          <Feather name="camera-off" size={36} color="#444" />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.emptyTitle}>No Scan Yet</Text>
          <Text style={styles.emptySub}>Run your first face analysis to unlock your score and personalised plan.</Text>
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
            <View style={styles.emptyArrow}>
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

      <View style={styles.quoteRow}>
        <Feather name="trending-up" size={14} color="#7C3AED" />
        <Text style={styles.quoteText}>"You are one habit away from a different face."</Text>
      </View>
    </ScrollView>
  );
}

// ── MAIN SCREEN ──────────────────────────────────────────────────────────────
export function ResultsScreen() {
  const insets = useSafeAreaInsets();
  const { state, getLatestScan, deleteScan, reportScan } = useApp();
  const [showFPPaywall, setShowFPPaywall] = useState(false);
  const scan = getLatestScan();

  const topPad = Platform.OS === "web" ? 84 : insets.top + 16;
  const botPad = Platform.OS === "web" ? 100 : insets.bottom + 80;

  if (!scan) return <EmptyState />;

  const ringColor  = overallColor(scan.overall);
  const tier       = scoreTier(scan.overall);
  const potential  = Math.min(9.8, parseFloat((scan.overall + 1.5).toFixed(1)));
  const quoteText  = QUOTES[Math.floor(new Date(scan.timestamp).getTime() / 86400000) % QUOTES.length];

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
    <View style={{ flex: 1, backgroundColor: "#0A0A0F" }}>
      {/* ── M-MAX BRAND BANNER ── */}
      <LinearGradient
        colors={["#7C3AED", "#A855F7", "#7C3AED"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.brandBanner, { paddingTop: insets.top + 8 }]}
      >
        <View style={styles.brandRow}>
          <Text style={styles.brandBolt}>⚡</Text>
          <Text style={styles.brandText}>M-MAX</Text>
          <Text style={styles.brandBolt}>⚡</Text>
        </View>
      </LinearGradient>

      <ScrollView
        style={[styles.container, { backgroundColor: "#0A0A0F" }]}
        contentContainerStyle={{ paddingTop: 18, paddingBottom: botPad, gap: 18, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
      >
      {/* ── HEADER (Back · ANALYSIS · Expand) ── */}
      <View style={styles.header}>
        <Pressable
          style={({ pressed }) => [styles.headerIconBtn, { opacity: pressed ? 0.7 : 1 }]}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.back(); }}
        >
          <Feather name="chevron-left" size={20} color="#A78BFA" />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={styles.analysisTitle}>ANALYSIS</Text>
          <Text style={styles.date}>
            {new Date(scan.timestamp).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [styles.headerIconBtn, { opacity: pressed ? 0.7 : 1 }]}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/(tabs)/scan"); }}
        >
          <Feather name="external-link" size={16} color="#A78BFA" />
        </Pressable>
      </View>

      {/* tier pill, centered */}
      <View style={styles.tierPillRow}>
        <View style={[styles.tierBadge, { backgroundColor: tier.color + "22", borderColor: tier.color + "55" }]}>
          <Text style={[styles.tierText, { color: tier.color }]}>{tier.label}</Text>
        </View>
      </View>

      {/* ── HERO CARD ── */}
      <View style={[styles.heroCard, { borderColor: ringColor + "44" }]}>
        {/* glow blob */}
        <View style={[styles.heroGlowBlob, { backgroundColor: ringColor + "14" }]} />

        <View style={styles.heroScoreRow}>
          {/* current score */}
          <View style={styles.heroScoreBox}>
            <Text style={styles.heroScoreLabel}>YOUR SCORE</Text>
            <Text style={[styles.heroScoreNum, { color: ringColor }]}>{scan.overall.toFixed(1)}</Text>
            <Text style={styles.heroScoreDenom}>/10</Text>
          </View>

          {/* arrow */}
          <View style={styles.heroArrowCol}>
            <View style={[styles.heroArrowLine, { backgroundColor: "#F59E0B44" }]} />
            <View style={styles.heroArrowCircle}>
              <Feather name="chevrons-right" size={20} color="#F59E0B" />
            </View>
            <View style={[styles.heroArrowLine, { backgroundColor: "#F59E0B44" }]} />
          </View>

          {/* potential */}
          <View style={styles.heroScoreBox}>
            <Text style={[styles.heroScoreLabel, { color: "#F59E0B" }]}>POTENTIAL</Text>
            <View style={styles.heroPotentialWrap}>
              <Text style={styles.heroPotentialNum}>{potential.toFixed(1)}</Text>
              <Text style={styles.heroPotentialPlus}>+</Text>
              {state.isFullPotential ? null : (
                <View style={styles.heroPotentialLock}>
                  <Feather name="lock" size={12} color="#F59E0B" />
                </View>
              )}
            </View>
            <Text style={[styles.heroScoreDenom, { color: "#F59E0B66" }]}>/10</Text>
          </View>
        </View>

        <View style={styles.heroDivider} />

        <Text style={styles.heroTagline}>Small daily habits compound into real change.</Text>
        <Text style={styles.heroSub}>
          {scan.overall >= 8 ? "Great baseline — keep your routine consistent." : scan.overall >= 7 ? "Strong foundation — small tweaks will move the needle." : scan.overall >= 6 ? "Good base. Focus on one habit at a time." : "Plenty of room to grow. Start with one habit today."}
        </Text>

        <View style={styles.heroXPRow}>
          <View style={[styles.xpPill, { backgroundColor: "#7C3AED22" }]}>
            <Feather name="zap" size={12} color="#A78BFA" />
            <Text style={styles.xpText}>+{scan.xpEarned} XP earned</Text>
          </View>
          <View style={[styles.xpPill, { backgroundColor: "#F59E0B12" }]}>
            <Feather name="calendar" size={12} color="#F59E0B" />
            <Text style={[styles.xpText, { color: "#F59E0B" }]}>90-day plan</Text>
          </View>
        </View>
      </View>

      <XPBar xp={state.xp} level={state.level} />

      {/* ── MOTIVATIONAL QUOTE ── */}
      <View style={styles.quoteCard}>
        <View style={styles.quoteIconWrap}>
          <Text style={styles.quoteIconText}>"</Text>
        </View>
        <Text style={styles.quoteCardText}>{quoteText}</Text>
      </View>

      {/* ── CATEGORY BREAKDOWN ── */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Feather name="bar-chart-2" size={15} color="#7C3AED" />
          <Text style={styles.sectionTitle}>Face Analysis</Text>
          <Text style={styles.sectionSub2}>5 categories · tap to see tips</Text>
        </View>
        {(Object.keys(CATEGORY_META) as Array<keyof typeof CATEGORY_META>).map((key, i) => {
          const meta = CATEGORY_META[key];
          return (
            <CategoryCard
              key={key}
              label={meta.label}
              icon={meta.icon}
              score={scan.categories[key]}
              color={meta.color}
              tip={categoryTipMap[key]}
              delay={i * 80}
            />
          );
        })}
      </View>

      {/* ── WEAK POINTS ── */}
      {weakPoints.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Feather name="target" size={15} color="#F59E0B" />
            <Text style={styles.sectionTitle}>Focus Areas</Text>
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

      {/* ── FULL POTENTIAL / 90-DAY PLAN ── */}
      {!state.isFullPotential ? (
        <View style={styles.fpOuter}>
          {/* blurred preview behind */}
          <View style={styles.fpBlurredPreview} pointerEvents="none">
            <Text style={styles.fpPreviewTitle}>90-Day Glow-Up Roadmap</Text>
            {["🧱 Foundation — Mewing + SPF + Sleep", "⚡ Acceleration — Retinol + Hair + Posture", "🏆 Peak Form — Skin treatment + Style + Re-scan"].map((t, i) => (
              <View key={i} style={styles.fpPreviewRow}>
                <Text style={styles.fpPreviewText}>{t}</Text>
              </View>
            ))}
          </View>
          {/* lock overlay */}
          <View style={styles.fpLockOverlay}>
            <View style={styles.fpLockCard}>
              <View style={styles.fpLockBadge}>
                <Text style={styles.fpLockBadgeText}>⚡ FULL POTENTIAL</Text>
              </View>
              <Text style={styles.fpLockHeadline}>How high can you go?</Text>
              <Text style={styles.fpLockSub}>Unlock your true ceiling score and full 90-day roadmap</Text>

              <View style={styles.fpScoreRow}>
                <View style={styles.fpScoreBox}>
                  <Text style={styles.fpScoreLabel}>TODAY</Text>
                  <Text style={styles.fpScoreVal}>{scan.overall.toFixed(1)}</Text>
                </View>
                <View style={styles.fpScoreArrowCol}>
                  <View style={styles.fpScoreArrowLine} />
                  <Feather name="chevrons-right" size={20} color="#F59E0B" />
                  <View style={styles.fpScoreArrowLine} />
                </View>
                <View style={styles.fpScoreBox}>
                  <Text style={[styles.fpScoreLabel, { color: "#F59E0B" }]}>90 DAYS</Text>
                  <Text style={[styles.fpScoreVal, { color: "#F59E0B" }]}>{potential.toFixed(1)}+</Text>
                </View>
              </View>

              <View style={styles.fpFeatureRow}>
                {["Ceiling score", "Category maxes", "90-day plan", "Daily habits"].map((f) => (
                  <View key={f} style={styles.fpFeaturePill}>
                    <Feather name="check" size={10} color="#F59E0B" />
                    <Text style={styles.fpFeatureText}>{f}</Text>
                  </View>
                ))}
              </View>

              <PulsingCTA onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setShowFPPaywall(true); }} />
            </View>
          </View>
        </View>
      ) : (
        /* ── UNLOCKED 90-DAY PLAN ── */
        <View style={styles.unlockedPlanCard}>
          <View style={styles.unlockedPlanTop}>
            <Text style={styles.unlockedPlanEmoji}>🏆</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.unlockedPlanTitle}>90-Day Plan Unlocked</Text>
              <Text style={styles.unlockedPlanSub}>Ceiling: {potential} / 10 — achievable in 90 days</Text>
            </View>
          </View>
          {[
            { weeks: "Wk 1–4",  title: "Foundation",   color: "#7C3AED", icon: "🧱", tasks: ["Mewing daily", "SPF 30+ every AM", "8h sleep target"] },
            { weeks: "Wk 5–8",  title: "Acceleration",  color: "#F59E0B", icon: "⚡", tasks: ["Retinol 2× /wk", "Modern haircut + texture", "Posture correction"] },
            { weeks: "Wk 9–12", title: "Peak Form",     color: "#22C55E", icon: "🏆", tasks: ["Advanced skin treatment", "Full style upgrade", "Re-scan & track gains"] },
          ].map((phase, i) => (
            <View key={i} style={[styles.unlockedPhaseCard, { borderColor: phase.color + "55" }]}>
              <View style={styles.unlockedPhaseHeader}>
                <View style={[styles.unlockedPhaseIconWrap, { backgroundColor: phase.color + "22" }]}>
                  <Text style={{ fontSize: 16 }}>{phase.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.unlockedPhaseWeeks, { color: phase.color }]}>{phase.weeks}</Text>
                  <Text style={styles.unlockedPhaseTitle}>{phase.title}</Text>
                </View>
              </View>
              {phase.tasks.map((t, j) => (
                <View key={j} style={styles.unlockedTask}>
                  <View style={[styles.unlockedTaskDot, { backgroundColor: phase.color + "66" }]} />
                  <Text style={styles.unlockedTaskText}>{t}</Text>
                </View>
              ))}
            </View>
          ))}
          <Pressable
            style={({ pressed }) => [styles.trackBtn, { opacity: pressed ? 0.85 : 1 }]}
            onPress={() => router.push("/(tabs)/plan")}
          >
            <Feather name="calendar" size={15} color="#fff" />
            <Text style={styles.trackBtnText}>Track Progress in Plan</Text>
          </Pressable>
        </View>
      )}

      {/* ── DAILY TIPS ── */}
      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <Feather name="sun" size={15} color="#7C3AED" />
          <Text style={styles.sectionTitle}>Daily Glow-Up Tips</Text>
        </View>
        {scan.tips.map((tip, i) => (
          <View key={i} style={styles.tipRow}>
            <View style={styles.tipNum}>
              <Text style={styles.tipNumText}>{i + 1}</Text>
            </View>
            <Text style={[styles.tipText, { flex: 1 }]}>{tip}</Text>
            <Pressable
              hitSlop={10}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                Alert.alert(
                  "Report this tip?",
                  "If this recommendation feels harmful, offensive, or inappropriate, send us a report. We review all reports within 24 hours and remove inappropriate content.",
                  [
                    { text: "Cancel", style: "cancel" },
                    { text: "Report", style: "destructive", onPress: () => openReportEmail("tip", `scan:${scan.scanId}#tip${i + 1}`) },
                  ]
                );
              }}
              accessibilityLabel="Report this tip"
              style={({ pressed }) => [styles.tipReportBtn, { opacity: pressed ? 0.5 : 1 }]}
            >
              <Feather name="flag" size={13} color="#666" />
            </Pressable>
          </View>
        ))}
      </View>

      {/* ── BEFORE / AFTER ── */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Feather name="trending-up" size={15} color="#22C55E" />
          <Text style={styles.sectionTitle}>Real Transformation</Text>
        </View>
        <View style={styles.baCard}>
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
            <View style={styles.baArrowCircle}>
              <Feather name="arrow-right" size={15} color="#22C55E" />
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
        <Text style={styles.baCaption}>Average M-Max user improvement · 90 days of consistent habits</Text>
      </View>

      {/* ── SECOND QUOTE ── */}
      <View style={[styles.quoteCard, { borderColor: "#F59E0B22", backgroundColor: "#F59E0B08" }]}>
        <View style={[styles.quoteIconWrap, { backgroundColor: "#F59E0B22" }]}>
          <Text style={[styles.quoteIconText, { color: "#F59E0B" }]}>"</Text>
        </View>
        <Text style={[styles.quoteCardText, { color: "#ccc" }]}>Small habits, every day. That's the whole secret.</Text>
      </View>

      {/* ── INSPIRATION GALLERY ── */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Feather name="image" size={15} color="#7C3AED" />
          <Text style={styles.sectionTitle}>Inspiration Gallery</Text>
        </View>
        <Text style={styles.benchmarkSub}>Reference images for your habits and routine</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingVertical: 4 }}>
          {[
            { src: require("../assets/images/gigachad_1.png"), label: "Symmetry",  sub: "Posture & alignment" },
            { src: require("../assets/images/gigachad_2.png"), label: "Definition", sub: "Hydration & habits" },
            { src: require("../assets/images/gigachad_3.png"), label: "Harmony",   sub: "Consistent routine" },
            { src: require("../assets/images/inspo_1.png"),    label: "Skin care", sub: "Cleanse & SPF" },
            { src: require("../assets/images/inspo_2.png"),    label: "Confidence",sub: "Eye contact & posture" },
            { src: require("../assets/images/inspo_3.png"),    label: "Style",     sub: "Grooming basics" },
            { src: require("../assets/images/inspo_4.png"),    label: "Fitness",   sub: "Movement matters" },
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
        <View style={styles.benchmarkFooter}>
          <Feather name="zap" size={12} color="#7C3AED" />
          <Text style={styles.benchmarkFooterText}>AI-generated references only. Your journey is unique.</Text>
        </View>
      </View>

      <View style={styles.scanActionsRow}>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            Alert.alert(
              "Report this scan?",
              "If anything in this scan feels harmful, offensive, or inappropriate, send us a report. We review every report within 24 hours.",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Report",
                  style: "destructive",
                  onPress: () => {
                    reportScan(scan.scanId);
                    openReportEmail("content", `scan:${scan.scanId}`);
                  },
                },
              ]
            );
          }}
          style={({ pressed }) => [styles.scanActionBtn, { opacity: pressed ? 0.7 : 1 }]}
          accessibilityLabel="Report this scan"
        >
          <Feather name="flag" size={14} color="#9CA3AF" />
          <Text style={styles.scanActionText}>Report this scan</Text>
        </Pressable>

        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            Alert.alert(
              "Delete this scan?",
              "Permanently remove this scan and its photo from your device. This cannot be undone.",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Delete",
                  style: "destructive",
                  onPress: () => {
                    deleteScan(scan.scanId);
                    router.back();
                  },
                },
              ]
            );
          }}
          style={({ pressed }) => [styles.scanActionBtn, { opacity: pressed ? 0.7 : 1 }]}
          accessibilityLabel="Delete this scan"
        >
          <Feather name="trash-2" size={14} color="#EF4444" />
          <Text style={[styles.scanActionText, { color: "#EF4444" }]}>Delete this scan</Text>
        </Pressable>
      </View>

      <View style={styles.disclaimer}>
        <Feather name="info" size={13} color="#444" />
        <Text style={styles.disclaimerText}>Results for personal guidance only, not medical advice. Lighting and angles affect accuracy.</Text>
      </View>

      <FullPotentialPaywallScreen
        visible={showFPPaywall}
        onClose={() => setShowFPPaywall(false)}
        currentScore={scan.overall}
      />
      </ScrollView>
    </View>
  );
}

// ── STYLES ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1 },

  // empty state
  emptyTopRow: { flexDirection: "row", alignItems: "center", gap: 14, width: "100%" },
  emptyIcon: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center", backgroundColor: "#1A1A24", borderWidth: 1, borderColor: "#2A2A36" },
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
  emptyArrow: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#22C55E18", borderColor: "#22C55E44" },
  emptyBADays: { color: "#555", fontSize: 10, fontWeight: "700", textAlign: "center" },
  emptyBACaption: { color: "#555", fontSize: 11, textAlign: "center" },
  quoteRow: { flexDirection: "row", alignItems: "flex-start", gap: 10, borderRadius: 14, borderWidth: 1, borderColor: "#7C3AED22", backgroundColor: "#7C3AED0C", paddingHorizontal: 14, paddingVertical: 12, width: "100%" },
  quoteText: { flex: 1, color: "#aaa", fontSize: 13, fontStyle: "italic", lineHeight: 20 },

  // brand banner
  brandBanner: { paddingBottom: 12, paddingHorizontal: 20, alignItems: "center", justifyContent: "center", borderBottomLeftRadius: 18, borderBottomRightRadius: 18 },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  brandText: { color: "#fff", fontSize: 18, fontWeight: "900", letterSpacing: 4, textShadowColor: "#00000044", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2 },
  brandBolt: { fontSize: 18 },

  // header
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerCenter: { flex: 1, alignItems: "center" },
  headerIconBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#7C3AED22", borderWidth: 1, borderColor: "#7C3AED44", alignItems: "center", justifyContent: "center" },
  analysisTitle: { fontSize: 16, fontWeight: "800", letterSpacing: 3, color: "#fff" },
  title: { fontSize: 22, fontWeight: "900", letterSpacing: -0.5, color: "#fff" },
  date: { fontSize: 11, marginTop: 2, color: "#666" },
  tierPillRow: { alignItems: "center", marginTop: -8 },
  tierBadge: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 5 },
  tierText: { fontSize: 12, fontWeight: "800", letterSpacing: 0.5 },
  rescanBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#7C3AED22", alignItems: "center", justifyContent: "center" },

  // hero card
  heroCard: { backgroundColor: "#13111E", borderRadius: 24, borderWidth: 1.5, padding: 20, gap: 14, overflow: "hidden", position: "relative" },
  heroGlowBlob: { position: "absolute", width: 280, height: 280, borderRadius: 140, top: -80, right: -80 },
  heroScoreRow: { flexDirection: "row", alignItems: "center" },
  heroScoreBox: { flex: 1, alignItems: "center", gap: 2 },
  heroScoreLabel: { fontSize: 11, fontWeight: "800", letterSpacing: 1, color: "#666" },
  heroScoreNum: { fontSize: 56, fontWeight: "900", lineHeight: 60 },
  heroScoreDenom: { fontSize: 16, fontWeight: "700", color: "#444" },
  heroArrowCol: { alignItems: "center", gap: 4, paddingHorizontal: 8 },
  heroArrowLine: { flex: 1, width: 1.5 },
  heroArrowCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#F59E0B18", borderWidth: 1, borderColor: "#F59E0B44", alignItems: "center", justifyContent: "center" },
  heroPotentialWrap: { flexDirection: "row", alignItems: "flex-start", gap: 2 },
  heroPotentialNum: { fontSize: 56, fontWeight: "900", lineHeight: 60, color: "#F59E0B" },
  heroPotentialPlus: { fontSize: 22, fontWeight: "900", color: "#F59E0B88", lineHeight: 60, alignSelf: "flex-end" },
  heroPotentialLock: { position: "absolute", top: 8, right: -18, backgroundColor: "#F59E0B22", borderRadius: 10, padding: 4 },
  heroDivider: { height: 1, backgroundColor: "#ffffff10" },
  heroTagline: { color: "#fff", fontSize: 17, fontWeight: "900", letterSpacing: -0.3 },
  heroSub: { color: "#888", fontSize: 13, lineHeight: 19 },
  heroXPRow: { flexDirection: "row", gap: 10 },
  xpPill: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  xpText: { color: "#A78BFA", fontSize: 12, fontWeight: "700" },

  // quote card
  quoteCard: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#7C3AED0C", borderRadius: 16, borderWidth: 1, borderColor: "#7C3AED22", paddingHorizontal: 16, paddingVertical: 14 },
  quoteIconWrap: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#7C3AED22", alignItems: "center", justifyContent: "center" },
  quoteIconText: { color: "#7C3AED", fontSize: 20, fontWeight: "900", lineHeight: 22 },
  quoteCardText: { flex: 1, color: "#aaa", fontSize: 13, fontStyle: "italic", lineHeight: 20, fontWeight: "500" },

  // section
  section: { gap: 10 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  sectionTitle: { fontSize: 17, fontWeight: "900", color: "#fff", flex: 1 },
  sectionSub2: { fontSize: 11, color: "#555", fontWeight: "600" },

  // category cards
  catCard: { backgroundColor: "#14141A", borderRadius: 16, borderWidth: 1, padding: 14, gap: 10 },
  catHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  catIconWrap: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  catLabel: { flex: 1, color: "#fff", fontSize: 14, fontWeight: "800" },
  catScorePill: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 3 },
  catScoreText: { fontSize: 14, fontWeight: "900" },
  barTrack: { height: 6, borderRadius: 3, backgroundColor: "#1E1E26", flexDirection: "row", overflow: "hidden" },
  barFill: { borderRadius: 3 },
  catTipRow: { flexDirection: "row", alignItems: "flex-start", gap: 6, backgroundColor: "#F59E0B0C", borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8 },
  catTipText: { flex: 1, color: "#F59E0B", fontSize: 12, fontWeight: "500", lineHeight: 17 },

  // weak points
  weakCard: { backgroundColor: "#14141A", borderRadius: 16, borderWidth: 1, borderColor: "#EF444430", padding: 14, gap: 10 },
  weakTop: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  weakScoreBadge: { backgroundColor: "#EF444420", borderWidth: 1, borderColor: "#EF444440", borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  weakScoreText: { color: "#EF4444", fontSize: 15, fontWeight: "900" },
  weakTitle: { color: "#EF4444", fontSize: 14, fontWeight: "800" },
  weakDesc: { color: "#888", fontSize: 12, marginTop: 2 },
  weakFix: { flexDirection: "row", alignItems: "flex-start", gap: 6, backgroundColor: "#F59E0B10", borderRadius: 10, padding: 10 },
  weakFixText: { color: "#F59E0B", fontSize: 12, fontWeight: "600", flex: 1, lineHeight: 17 },

  // full potential locked
  fpOuter: { borderRadius: 20, overflow: "hidden", position: "relative" },
  fpBlurredPreview: { backgroundColor: "#120E07", borderRadius: 20, borderWidth: 1.5, borderColor: "#F59E0B33", padding: 20, gap: 12, opacity: 0.25 },
  fpPreviewTitle: { color: "#F59E0B", fontSize: 16, fontWeight: "900" },
  fpPreviewRow: { backgroundColor: "#1C1610", borderRadius: 10, padding: 10 },
  fpPreviewText: { color: "#888", fontSize: 13 },
  fpLockOverlay: { ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center", backgroundColor: "#0A0A0FCC", borderRadius: 20 },
  fpLockCard: { width: "100%", padding: 20, gap: 14 },
  fpLockBadge: { alignSelf: "flex-start", backgroundColor: "#F59E0B22", borderWidth: 1, borderColor: "#F59E0B55", borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  fpLockBadgeText: { color: "#F59E0B", fontSize: 10, fontWeight: "900", letterSpacing: 1.2 },
  fpLockHeadline: { color: "#fff", fontSize: 24, fontWeight: "900", letterSpacing: -0.5 },
  fpLockSub: { color: "#888", fontSize: 13, lineHeight: 19 },
  fpScoreRow: { flexDirection: "row", alignItems: "center", backgroundColor: "#1C1610", borderRadius: 14, padding: 16 },
  fpScoreBox: { flex: 1, alignItems: "center", gap: 2 },
  fpScoreLabel: { fontSize: 10, fontWeight: "800", letterSpacing: 0.8, color: "#666" },
  fpScoreVal: { fontSize: 42, fontWeight: "900", color: "#fff" },
  fpScoreArrowCol: { alignItems: "center", gap: 4, paddingHorizontal: 8 },
  fpScoreArrowLine: { flex: 1, width: 1, backgroundColor: "#F59E0B33" },
  fpFeatureRow: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  fpFeaturePill: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#F59E0B14", borderWidth: 1, borderColor: "#F59E0B33", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  fpFeatureText: { color: "#F59E0B", fontSize: 11, fontWeight: "700" },

  // pulsing CTA
  ctaGlow: { position: "absolute", top: -8, left: -8, right: -8, bottom: -8, borderRadius: 22, backgroundColor: "#F59E0B", opacity: 0.25 },
  ctaBtn: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#F59E0B", borderRadius: 16, paddingVertical: 16, paddingHorizontal: 18 },
  ctaBtnTitle: { color: "#0D0B18", fontSize: 15, fontWeight: "900" },
  ctaBtnSub: { color: "#0D0B1888", fontSize: 11, fontWeight: "600", marginTop: 1 },
  ctaPriceBadge: { backgroundColor: "#0D0B1818", borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  ctaPriceText: { color: "#0D0B18", fontSize: 14, fontWeight: "900" },

  // unlocked 90-day plan
  unlockedPlanCard: { backgroundColor: "#120E07", borderRadius: 20, borderWidth: 1.5, borderColor: "#F59E0B55", padding: 18, gap: 14 },
  unlockedPlanTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  unlockedPlanEmoji: { fontSize: 28 },
  unlockedPlanTitle: { color: "#F59E0B", fontSize: 16, fontWeight: "900" },
  unlockedPlanSub: { color: "#777", fontSize: 12, marginTop: 2, lineHeight: 17 },
  unlockedPhaseCard: { backgroundColor: "#0D0B18", borderRadius: 14, borderWidth: 1, padding: 14, gap: 10 },
  unlockedPhaseHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  unlockedPhaseIconWrap: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  unlockedPhaseWeeks: { fontSize: 11, fontWeight: "800" },
  unlockedPhaseTitle: { color: "#fff", fontSize: 14, fontWeight: "900" },
  unlockedTask: { flexDirection: "row", alignItems: "center", gap: 10 },
  unlockedTaskDot: { width: 6, height: 6, borderRadius: 3 },
  unlockedTaskText: { color: "#ccc", fontSize: 13, flex: 1 },
  trackBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: "#7C3AED", borderRadius: 14, paddingVertical: 14 },
  trackBtnText: { color: "#fff", fontSize: 14, fontWeight: "800" },

  // daily tips
  card: { backgroundColor: "#14141A", borderRadius: 20, borderWidth: 1, borderColor: "#7C3AED22", padding: 18, gap: 14 },
  tipRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  tipNum: { width: 22, height: 22, borderRadius: 11, backgroundColor: "#7C3AED22", alignItems: "center", justifyContent: "center" },
  tipNumText: { color: "#A78BFA", fontSize: 11, fontWeight: "900" },
  tipText: { flex: 1, color: "#ccc", fontSize: 13, lineHeight: 19, marginTop: 2 },

  // before/after
  baCard: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#14141A", borderRadius: 20, borderWidth: 1, borderColor: "#22C55E22", padding: 14 },
  baPhotoWrap: { flex: 1, borderRadius: 14, overflow: "hidden", position: "relative", aspectRatio: 0.75 },
  baPhoto: { width: "100%", height: "100%", resizeMode: "cover" },
  baLabel: { position: "absolute", top: 8, left: 8, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  baLabelText: { color: "#fff", fontSize: 10, fontWeight: "900", letterSpacing: 0.5 },
  baScorePill: { position: "absolute", bottom: 8, right: 8, backgroundColor: "#EF444422", borderWidth: 1, borderColor: "#EF444455", borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  baScorePillText: { color: "#EF4444", fontSize: 13, fontWeight: "900" },
  baArrow: { alignItems: "center", gap: 6, width: 36 },
  baArrowLine: { flex: 1, width: 1.5 },
  baArrowCircle: { width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: "#22C55E44", backgroundColor: "#22C55E18", alignItems: "center", justifyContent: "center" },
  baCaption: { color: "#555", fontSize: 11, textAlign: "center" },

  // elite benchmark
  benchmarkSub: { fontSize: 12, color: "#555", marginTop: -4 },
  chadCard: { width: 140, borderRadius: 14, borderWidth: 1, borderColor: "#7C3AED44", overflow: "hidden", backgroundColor: "#14141A" },
  chadImg: { width: 140, height: 175, resizeMode: "cover" },
  chadInfo: { padding: 10, gap: 2 },
  chadLabel: { fontSize: 12, fontWeight: "800", color: "#fff" },
  chadSub: { fontSize: 11, color: "#555" },
  benchmarkFooter: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: "#14141A", borderRadius: 10 },
  tipReportBtn: { padding: 6, marginLeft: 4 },
  scanActionsRow: { flexDirection: "row", gap: 10, marginTop: 8 },
  scanActionBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1, borderColor: "#222", backgroundColor: "#0F0F14" },
  scanActionText: { fontSize: 13, fontWeight: "700", color: "#9CA3AF" },
  benchmarkFooterText: { flex: 1, fontSize: 11, color: "#555", lineHeight: 15 },

  disclaimer: { flexDirection: "row", alignItems: "flex-start", gap: 8, paddingHorizontal: 12, paddingVertical: 10 },
  disclaimerText: { flex: 1, fontSize: 11, color: "#444", lineHeight: 16 },
});
