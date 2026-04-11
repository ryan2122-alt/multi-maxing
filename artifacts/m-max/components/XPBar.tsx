import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";

interface XPBarProps {
  xp: number;
  level: number;
}

function xpForLevel(l: number) { return l * 500; }
function xpInLevel(xp: number) {
  let l = 1, remaining = xp;
  while (remaining >= xpForLevel(l)) { remaining -= xpForLevel(l); l++; }
  return { inLevel: remaining, needed: xpForLevel(l) };
}

export function XPBar({ xp, level }: XPBarProps) {
  const colors = useColors();
  const { inLevel, needed } = xpInLevel(xp);
  const progress = inLevel / needed;
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = withTiming(progress, { duration: 900, easing: Easing.out(Easing.cubic) });
  }, [progress, width]);

  const barStyle = useAnimatedStyle(() => ({ width: `${width.value * 100}%` }));

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={[styles.badge, { backgroundColor: colors.primary }]}>
          <Text style={[styles.lvl, { color: colors.primaryForeground }]}>LVL {level}</Text>
        </View>
        <Text style={[styles.xpText, { color: colors.mutedForeground }]}>{inLevel} / {needed} XP</Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.secondary }]}>
        <Animated.View style={[styles.fill, { backgroundColor: colors.primary }, barStyle]}>
          <View style={[styles.shimmer, { backgroundColor: colors.goldLight + "40" }]} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  badge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  lvl: { fontSize: 12, fontWeight: "800", letterSpacing: 0.5 },
  xpText: { fontSize: 13, fontWeight: "600" },
  track: { height: 8, borderRadius: 4, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 4 },
  shimmer: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
});
