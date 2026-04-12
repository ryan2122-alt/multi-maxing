import React, { useEffect } from "react";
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

function Ring({ size, delay, color }: { size: number; delay: number; color: string }) {
  const scale = useSharedValue(0.85);
  const opacity = useSharedValue(0);

  useEffect(() => {
    scale.value = withDelay(delay, withRepeat(
      withSequence(
        withTiming(1.6, { duration: 1800, easing: Easing.out(Easing.ease) }),
        withTiming(0.85, { duration: 0 })
      ), -1, false
    ));
    opacity.value = withDelay(delay, withRepeat(
      withSequence(
        withTiming(0.6, { duration: 200 }),
        withTiming(0, { duration: 1600, easing: Easing.out(Easing.ease) })
      ), -1, false
    ));
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.ring,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: color,
        },
        style,
      ]}
    />
  );
}

function GlowOrb() {
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.15, { duration: 1200, easing: Easing.inOut(Easing.sin) }),
        withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.sin) })
      ),
      -1, false
    );
  }, []);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[styles.glowOrb, style]} />
  );
}

function BouncingDots() {
  const dots = [0, 1, 2];
  const values = dots.map(() => useSharedValue(0));

  useEffect(() => {
    values.forEach((v, i) => {
      v.value = withDelay(
        i * 180,
        withRepeat(
          withSequence(
            withTiming(-10, { duration: 380, easing: Easing.out(Easing.ease) }),
            withTiming(0, { duration: 380, easing: Easing.in(Easing.ease) })
          ),
          -1, false
        )
      );
    });
  }, []);

  const styles_anim = values.map((v) =>
    useAnimatedStyle(() => ({ transform: [{ translateY: v.value }] }))
  );

  return (
    <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
      {dots.map((_, i) => (
        <Animated.View
          key={i}
          style={[
            { width: 8, height: 8, borderRadius: 4, backgroundColor: "#7C3AED" },
            styles_anim[i],
          ]}
        />
      ))}
    </View>
  );
}

export function LoadingSplash() {
  const titleOpacity = useSharedValue(0);
  const titleY = useSharedValue(20);

  useEffect(() => {
    titleOpacity.value = withDelay(200, withTiming(1, { duration: 600 }));
    titleY.value = withDelay(200, withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) }));
  }, []);

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleY.value }],
  }));

  return (
    <View style={styles.container}>
      <View style={styles.center}>
        <View style={styles.orbContainer}>
          <Ring size={220} delay={0} color="#7C3AED" />
          <Ring size={170} delay={400} color="#A855F7" />
          <GlowOrb />
          <Image
            source={require("../assets/images/splash_logo.png")}
            style={styles.logoImg}
            resizeMode="contain"
          />
        </View>

        <Animated.View style={[styles.textBlock, titleStyle]}>
          <Text style={styles.appName}>M-MAX</Text>
          <Text style={styles.tagline}>Maximize Your Potential</Text>
        </Animated.View>

        <BouncingDots />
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
    gap: 40,
  },
  center: { alignItems: "center", gap: 32 },
  orbContainer: {
    width: 200,
    height: 200,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  ring: {
    position: "absolute",
    borderWidth: 1.5,
  },
  glowOrb: {
    position: "absolute",
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#7C3AED22",
    shadowColor: "#7C3AED",
    shadowOpacity: 0.9,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 0 },
  },
  logoImg: {
    width: 160,
    height: 160,
  },
  textBlock: { alignItems: "center", gap: 8 },
  appName: {
    color: "#fff",
    fontSize: 36,
    fontWeight: "900",
    letterSpacing: 8,
  },
  tagline: {
    color: "#A855F7",
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 1,
  },
  footer: {
    position: "absolute",
    bottom: 60,
    color: "#444",
    fontSize: 12,
    fontWeight: "500",
    letterSpacing: 0.5,
  },
});
