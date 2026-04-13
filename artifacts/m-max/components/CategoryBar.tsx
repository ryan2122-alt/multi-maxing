import { Feather } from "@expo/vector-icons";
import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";

interface CategoryBarProps {
  label: string;
  score: number;
  icon: keyof typeof Feather.glyphMap;
  color: string;
  tip?: string;
  delay?: number;
  compact?: boolean;
}

function scoreLabel(s: number) {
  if (s >= 8.5) return "Excellent";
  if (s >= 7) return "Good";
  if (s >= 5.5) return "Average";
  return "Needs Work";
}

export function CategoryBar({ label, score, icon, color, tip, delay = 0, compact = false }: CategoryBarProps) {
  const colors = useColors();
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = withDelay(delay, withTiming(score / 10, { duration: 700, easing: Easing.out(Easing.cubic) }));
  }, [score, delay, width]);

  const barStyle = useAnimatedStyle(() => ({ width: `${width.value * 100}%` }));

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactRow}>
          <Text style={[styles.compactLabel, { color: "#aaa" }]}>{label}</Text>
          <Text style={[styles.compactScore, { color }]}>{score.toFixed(1)}</Text>
        </View>
        <View style={[styles.compactTrack, { backgroundColor: "#1E1E26" }]}>
          <Animated.View style={[styles.fill, { backgroundColor: color }, barStyle]} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.row}>
        <View style={[styles.iconBox, { backgroundColor: color + "20" }]}>
          <Feather name={icon} size={16} color={color} />
        </View>
        <View style={styles.meta}>
          <View style={styles.topRow}>
            <Text style={[styles.label, { color: colors.foreground }]}>{label}</Text>
            <View style={styles.right}>
              <Text style={[styles.grade, { color: color }]}>{scoreLabel(score)}</Text>
              <Text style={[styles.score, { color: color }]}>{score.toFixed(1)}</Text>
            </View>
          </View>
          <View style={[styles.track, { backgroundColor: colors.secondary }]}>
            <Animated.View style={[styles.fill, { backgroundColor: color }, barStyle]} />
          </View>
          {tip && <Text style={[styles.tip, { color: colors.mutedForeground }]}>{tip}</Text>}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { borderRadius: 14, borderWidth: 1, padding: 14 },
  row: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  iconBox: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center", marginTop: 2 },
  meta: { flex: 1, gap: 8 },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  right: { flexDirection: "row", alignItems: "center", gap: 8 },
  label: { fontSize: 15, fontWeight: "700" },
  grade: { fontSize: 12, fontWeight: "600" },
  score: { fontSize: 16, fontWeight: "800" },
  track: { height: 6, borderRadius: 3, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 3 },
  tip: { fontSize: 12, lineHeight: 17 },

  compactContainer: { gap: 4 },
  compactRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  compactLabel: { fontSize: 12, fontWeight: "600" },
  compactScore: { fontSize: 12, fontWeight: "800" },
  compactTrack: { height: 4, borderRadius: 2, overflow: "hidden" },
});
