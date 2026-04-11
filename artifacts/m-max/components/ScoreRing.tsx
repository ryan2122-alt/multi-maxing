import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";

interface ScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  color?: string;
  delay?: number;
}

function gradeLabel(s: number) {
  if (s >= 9) return "Elite";
  if (s >= 8) return "Very High";
  if (s >= 7) return "Above Avg";
  if (s >= 6) return "Average";
  if (s >= 5) return "Below Avg";
  return "Low";
}

export function ScoreRing({ score, size = 140, strokeWidth = 10, label, color, delay = 0 }: ScoreRingProps) {
  const colors = useColors();
  const ringColor = color ?? colors.primary;
  const displayScore = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 400 }));
    displayScore.value = withDelay(delay, withTiming(score, { duration: 900, easing: Easing.out(Easing.cubic) }));
  }, [score, delay, displayScore, opacity]);

  const animStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View style={[styles.container, { width: size, height: size }, animStyle]}>
      <View style={[styles.ring, { width: size, height: size, borderRadius: size / 2, borderWidth: strokeWidth, borderColor: colors.border }]} />
      <View
        style={[
          styles.ringFill,
          {
            width: size - strokeWidth * 2,
            height: size - strokeWidth * 2,
            borderRadius: (size - strokeWidth * 2) / 2,
            top: strokeWidth,
            left: strokeWidth,
            borderWidth: strokeWidth,
            borderColor: ringColor,
          },
        ]}
      />
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={[styles.innerCircle, { backgroundColor: colors.background }]} />
      </View>
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        <Text style={[styles.score, { color: ringColor, fontSize: size * 0.25 }]}>
          {score.toFixed(1)}
        </Text>
        <Text style={[styles.denom, { color: colors.mutedForeground, fontSize: size * 0.1 }]}>/10</Text>
        {label && <Text style={[styles.label, { color: colors.mutedForeground, fontSize: size * 0.09 }]}>{gradeLabel(score)}</Text>}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { position: "relative" },
  ring: { position: "absolute" },
  ringFill: { position: "absolute" },
  innerCircle: {
    position: "absolute",
    top: "15%",
    left: "15%",
    right: "15%",
    bottom: "15%",
    borderRadius: 999,
  },
  center: { alignItems: "center", justifyContent: "center" },
  score: { fontWeight: "900", letterSpacing: -1 },
  denom: { fontWeight: "600" },
  label: { fontWeight: "700", marginTop: 2, textTransform: "uppercase", letterSpacing: 0.5 },
});
