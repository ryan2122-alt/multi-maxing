import React, { useEffect, useState } from "react";
import { Dimensions, Image, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

const { width: SW, height: SH } = Dimensions.get("window");

const BEFORE_IMG = require("../assets/images/before_man.png");
const AFTER_IMG = require("../assets/images/after_man.png");

const QUOTES = [
  "You are one habit away from a different face.",
  "Your current score is not your limit.",
  "Discipline is built when motivation disappears.",
  "Consistency reveals what talent hides.",
  "Your future self is watching what you do today.",
  "Every upgrade starts with awareness.",
  "The version you want is built daily.",
];

const STATS = [
  { value: "90", label: "Days to Transform" },
  { value: "4.2→8.7", label: "Avg Score Jump" },
  { value: "Top 5%", label: "Max Potential" },
];

function PulseRing({ size, delay, color }: { size: number; delay: number; color: string }) {
  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(0);
  useEffect(() => {
    scale.value = withDelay(delay, withRepeat(
      withSequence(withTiming(1.7, { duration: 2000, easing: Easing.out(Easing.ease) }), withTiming(0.8, { duration: 0 })),
      -1, false
    ));
    opacity.value = withDelay(delay, withRepeat(
      withSequence(withTiming(0.5, { duration: 200 }), withTiming(0, { duration: 1800, easing: Easing.out(Easing.ease) })),
      -1, false
    ));
  }, []);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }], opacity: opacity.value }));
  return <Animated.View style={[styles.ring, { width: size, height: size, borderRadius: size / 2, borderColor: color }, style]} />;
}

function BouncingDot({ delay }: { delay: number }) {
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withDelay(delay, withRepeat(
      withSequence(withTiming(-8, { duration: 340, easing: Easing.out(Easing.ease) }), withTiming(0, { duration: 340 })),
      -1, false
    ));
  }, []);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Animated.View style={[styles.dot, style]} />;
}

export function LoadingSplash() {
  const [quoteIdx, setQuoteIdx] = useState(0);

  // — entrance animations —
  const headerY = useSharedValue(-30);
  const headerOp = useSharedValue(0);
  const photosY = useSharedValue(40);
  const photosOp = useSharedValue(0);
  const quoteOp = useSharedValue(1);

  useEffect(() => {
    headerOp.value = withTiming(1, { duration: 500 });
    headerY.value = withTiming(0, { duration: 500, easing: Easing.out(Easing.cubic) });

    photosOp.value = withDelay(200, withTiming(1, { duration: 500 }));
    photosY.value = withDelay(200, withTiming(0, { duration: 500, easing: Easing.out(Easing.cubic) }));

    // rotate quotes every 2.6s
    const interval = setInterval(() => {
      quoteOp.value = withSequence(
        withTiming(0, { duration: 250 }),
        withTiming(1, { duration: 400 })
      );
      setTimeout(() => setQuoteIdx((i) => (i + 1) % QUOTES.length), 260);
    }, 2600);
    return () => clearInterval(interval);
  }, []);

  const headerStyle = useAnimatedStyle(() => ({ opacity: headerOp.value, transform: [{ translateY: headerY.value }] }));
  const photosStyle = useAnimatedStyle(() => ({ opacity: photosOp.value, transform: [{ translateY: photosY.value }] }));
  const quoteStyle = useAnimatedStyle(() => ({ opacity: quoteOp.value }));

  return (
    <View style={styles.container}>
      {/* background gradient blobs */}
      <View style={[styles.blob, { top: -80, left: -60, backgroundColor: "#7C3AED18" }]} />
      <View style={[styles.blob, { bottom: -80, right: -60, backgroundColor: "#A855F718", width: 260, height: 260 }]} />

      {/* ── HEADER ── */}
      <Animated.View style={[styles.header, headerStyle]}>
        <View style={styles.logoRow}>
          <View style={styles.logoOrbWrap}>
            <PulseRing size={80} delay={0} color="#7C3AED" />
            <PulseRing size={80} delay={700} color="#A855F7" />
            <View style={styles.logoOrbCore}>
              <Text style={styles.logoM}>M</Text>
            </View>
          </View>
          <View style={styles.logoText}>
            <Text style={styles.appName}>Multi-Max</Text>
            <Text style={styles.tagline}>AI Transformation System</Text>
          </View>
        </View>
        <View style={styles.divider} />
      </Animated.View>

      {/* ── BEFORE / AFTER ── */}
      <Animated.View style={[styles.photosSection, photosStyle]}>
        <Text style={styles.photosSectionLabel}>REAL TRANSFORMATIONS</Text>

        <View style={styles.photosRow}>
          {/* BEFORE */}
          <View style={styles.photoCard}>
            <Image source={BEFORE_IMG} style={styles.photo} resizeMode="cover" />
            <View style={[styles.photoLabel, { backgroundColor: "#EF4444CC" }]}>
              <Text style={styles.photoLabelText}>BEFORE</Text>
            </View>
            <View style={[styles.scoreChip, { backgroundColor: "#EF444422", borderColor: "#EF444455" }]}>
              <Text style={[styles.scoreChipText, { color: "#EF4444" }]}>4.2 / 10</Text>
            </View>
            <View style={styles.photoDesc}>
              <Text style={styles.photoDescText}>Starting point</Text>
            </View>
          </View>

          {/* ARROW */}
          <View style={styles.arrowCol}>
            <View style={styles.arrowDash} />
            <View style={styles.arrowCircle}>
              <Text style={styles.arrowText}>→</Text>
            </View>
            <View style={styles.arrowDash} />
            <Text style={styles.arrowDays}>90{"\n"}days</Text>
          </View>

          {/* AFTER */}
          <View style={styles.photoCard}>
            <Image source={AFTER_IMG} style={styles.photo} resizeMode="cover" />
            <View style={[styles.photoLabel, { backgroundColor: "#22C55ECC" }]}>
              <Text style={styles.photoLabelText}>AFTER</Text>
            </View>
            <View style={[styles.scoreChip, { backgroundColor: "#22C55E22", borderColor: "#22C55E55" }]}>
              <Text style={[styles.scoreChipText, { color: "#22C55E" }]}>8.7 / 10</Text>
            </View>
            <View style={[styles.photoDesc, { backgroundColor: "#22C55E15" }]}>
              <Text style={[styles.photoDescText, { color: "#22C55E" }]}>After M-Max</Text>
            </View>
          </View>
        </View>
      </Animated.View>

      {/* ── STATS STRIP ── */}
      <View style={styles.statsRow}>
        {STATS.map((s, i) => (
          <React.Fragment key={i}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
            {i < STATS.length - 1 && <View style={styles.statDivider} />}
          </React.Fragment>
        ))}
      </View>

      {/* ── ROTATING QUOTE ── */}
      <Animated.View style={[styles.quoteCard, quoteStyle]}>
        <Text style={styles.quoteIcon}>"</Text>
        <Text style={styles.quoteText}>{QUOTES[quoteIdx]}</Text>
      </Animated.View>

      {/* ── LOADING ── */}
      <View style={styles.loadingRow}>
        <BouncingDot delay={0} />
        <BouncingDot delay={160} />
        <BouncingDot delay={320} />
      </View>

      <Text style={styles.footer}>Powered by AI · Results in seconds</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A0A0F",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    paddingHorizontal: 22,
    paddingTop: 48,
    paddingBottom: 56,
    overflow: "hidden",
  },

  blob: { position: "absolute", width: 300, height: 300, borderRadius: 150 },

  header: { width: "100%", gap: 16 },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 16 },
  logoOrbWrap: { width: 60, height: 60, alignItems: "center", justifyContent: "center" },
  ring: { position: "absolute", borderWidth: 1.5 },
  logoOrbCore: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: "#7C3AED",
    alignItems: "center", justifyContent: "center",
  },
  logoM: { color: "#fff", fontSize: 22, fontWeight: "900" },
  logoText: { flex: 1, gap: 2 },
  appName: { color: "#fff", fontSize: 28, fontWeight: "900", letterSpacing: -0.5 },
  tagline: { color: "#7C3AED", fontSize: 12, fontWeight: "700", letterSpacing: 0.8 },
  divider: { height: 1, backgroundColor: "#7C3AED22", width: "100%" },

  photosSection: { width: "100%", gap: 10 },
  photosSectionLabel: { color: "#555", fontSize: 10, fontWeight: "800", letterSpacing: 1.5, textAlign: "center" },

  photosRow: { flexDirection: "row", alignItems: "center", gap: 8 },

  photoCard: { flex: 1, borderRadius: 16, overflow: "hidden", position: "relative", backgroundColor: "#14141A", height: 200 },
  photo: { width: "100%", height: 160, resizeMode: "cover" },
  photoLabel: {
    position: "absolute", top: 8, left: 8,
    borderRadius: 5, paddingHorizontal: 7, paddingVertical: 3,
  },
  photoLabelText: { color: "#fff", fontSize: 9, fontWeight: "900", letterSpacing: 0.5 },
  scoreChip: {
    position: "absolute", top: 130, left: 6, right: 6,
    borderWidth: 1, borderRadius: 8, paddingVertical: 3, alignItems: "center",
  },
  scoreChipText: { fontSize: 12, fontWeight: "900" },
  photoDesc: {
    position: "absolute", bottom: 0, left: 0, right: 0,
    paddingVertical: 6, alignItems: "center", backgroundColor: "#EF444415",
  },
  photoDescText: { color: "#EF4444", fontSize: 10, fontWeight: "700" },

  arrowCol: { alignItems: "center", gap: 5, width: 40, height: 200 },
  arrowDash: { flex: 1, width: 1.5, backgroundColor: "#22C55E33" },
  arrowCircle: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: "#22C55E20", borderWidth: 1, borderColor: "#22C55E55",
    alignItems: "center", justifyContent: "center",
  },
  arrowText: { color: "#22C55E", fontSize: 14, fontWeight: "900" },
  arrowDays: { color: "#22C55E", fontSize: 9, fontWeight: "800", textAlign: "center", lineHeight: 13 },

  statsRow: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-around",
    width: "100%",
    backgroundColor: "#14141A", borderRadius: 16, borderWidth: 1, borderColor: "#7C3AED22",
    paddingVertical: 14, paddingHorizontal: 8,
  },
  statItem: { flex: 1, alignItems: "center", gap: 3 },
  statValue: { color: "#A855F7", fontSize: 16, fontWeight: "900" },
  statLabel: { color: "#555", fontSize: 10, fontWeight: "600", textAlign: "center" },
  statDivider: { width: 1, height: 30, backgroundColor: "#2A2A36" },

  quoteCard: {
    width: "100%", flexDirection: "row", alignItems: "flex-start", gap: 8,
    backgroundColor: "#7C3AED0C", borderRadius: 14, borderWidth: 1, borderColor: "#7C3AED28",
    paddingHorizontal: 14, paddingVertical: 12,
  },
  quoteIcon: { color: "#7C3AED", fontSize: 22, fontWeight: "900", lineHeight: 22, marginTop: -2 },
  quoteText: { flex: 1, color: "#ccc", fontSize: 13, fontStyle: "italic", lineHeight: 20, fontWeight: "500" },

  loadingRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  dot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: "#7C3AED" },

  footer: { position: "absolute", bottom: 28, color: "#333", fontSize: 11, letterSpacing: 0.3 },
});
