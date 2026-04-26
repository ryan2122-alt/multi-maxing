import React, { useEffect, useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

const LOGO = require("../assets/images/splash_logo.png");

const QUOTES = [
  "You are one habit away from a different face.",
  "Your current score is not your limit.",
  "Discipline is built when motivation disappears.",
  "Consistency reveals what talent hides.",
  "Your future self is watching what you do today.",
  "Every upgrade starts with awareness.",
  "The version you want is built daily.",
];

function BouncingDot({ delay }: { delay: number }) {
  const y = useSharedValue(0);
  const op = useSharedValue(0.4);
  useEffect(() => {
    y.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(-6, { duration: 360, easing: Easing.out(Easing.ease) }),
          withTiming(0, { duration: 360 })
        ),
        -1,
        false
      )
    );
    op.value = withDelay(
      delay,
      withRepeat(
        withSequence(withTiming(1, { duration: 360 }), withTiming(0.4, { duration: 360 })),
        -1,
        false
      )
    );
  }, []);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }],
    opacity: op.value,
  }));
  return <Animated.View style={[styles.dot, style]} />;
}

export function LoadingSplash() {
  const [quoteIdx, setQuoteIdx] = useState(0);

  // logo subtle breathing
  const logoScale = useSharedValue(0.92);
  const logoOp = useSharedValue(0);
  // ambient glow pulse
  const glowOp = useSharedValue(0.4);
  // text fade-in
  const textOp = useSharedValue(0);
  const quoteOp = useSharedValue(1);

  useEffect(() => {
    logoOp.value = withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) });
    logoScale.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.96, { duration: 1400, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );

    glowOp.value = withRepeat(
      withSequence(
        withTiming(0.85, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.4, { duration: 1400, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );

    textOp.value = withDelay(450, withTiming(1, { duration: 500 }));

    const interval = setInterval(() => {
      quoteOp.value = withSequence(
        withTiming(0, { duration: 280 }),
        withTiming(1, { duration: 460 })
      );
      setTimeout(() => setQuoteIdx((i) => (i + 1) % QUOTES.length), 290);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOp.value,
  }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glowOp.value }));
  const textStyle = useAnimatedStyle(() => ({ opacity: textOp.value }));
  const quoteStyle = useAnimatedStyle(() => ({ opacity: quoteOp.value }));

  return (
    <View style={styles.container}>
      {/* ambient color blobs */}
      <Animated.View style={[styles.blob, styles.blobTeal, glowStyle]} />
      <Animated.View style={[styles.blob, styles.blobMagenta, glowStyle]} />
      <Animated.View style={[styles.blob, styles.blobGold, glowStyle]} />

      {/* logo */}
      <View style={styles.logoCol}>
        <Animated.View style={[styles.logoWrap, logoStyle]}>
          <Image source={LOGO} style={styles.logo} resizeMode="contain" />
        </Animated.View>

        <Animated.View style={[styles.textWrap, textStyle]}>
          <Text style={styles.appName}>Multi-Max</Text>
          <Text style={styles.tagline}>AI · TRANSFORMATION · SYSTEM</Text>
        </Animated.View>
      </View>

      {/* rotating quote */}
      <Animated.View style={[styles.quoteWrap, quoteStyle]}>
        <Text style={styles.quoteText}>"{QUOTES[quoteIdx]}"</Text>
      </Animated.View>

      {/* loading dots */}
      <View style={styles.dotsRow}>
        <BouncingDot delay={0} />
        <BouncingDot delay={140} />
        <BouncingDot delay={280} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    overflow: "hidden",
  },

  // ambient color blobs (radial-feeling background)
  blob: {
    position: "absolute",
    width: 360,
    height: 360,
    borderRadius: 180,
  },
  blobTeal:    { top: -120, left: -80,  backgroundColor: "#00C2FF14" },
  blobMagenta: { bottom: -100, right: -90, backgroundColor: "#FF2D9A14" },
  blobGold:    { bottom: 140, left: -120, backgroundColor: "#FFD40010", width: 280, height: 280 },

  logoCol: { alignItems: "center", gap: 28 },

  logoWrap: { alignItems: "center", justifyContent: "center" },
  logo: { width: 220, height: 220 },

  textWrap: { alignItems: "center", gap: 8 },
  appName: {
    color: "#ffffff",
    fontSize: 32,
    fontWeight: "900",
    letterSpacing: -0.6,
  },
  tagline: {
    color: "#A98DC9",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2.4,
  },

  quoteWrap: {
    position: "absolute",
    bottom: 140,
    paddingHorizontal: 36,
  },
  quoteText: {
    color: "#888",
    fontSize: 13,
    fontStyle: "italic",
    textAlign: "center",
    lineHeight: 20,
  },

  dotsRow: {
    position: "absolute",
    bottom: 88,
    flexDirection: "row",
    gap: 10,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#A78BFA",
  },
});
