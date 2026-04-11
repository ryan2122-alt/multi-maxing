import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming, Easing } from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";

interface XPBarProps {
  xp: number;
  xpToNextLevel: number;
  level: number;
}

export function XPBar({ xp, xpToNextLevel, level }: XPBarProps) {
  const colors = useColors();
  const xpInLevel = xp % 500;
  const progress = xpInLevel / 500;
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = withTiming(progress, { duration: 1000, easing: Easing.out(Easing.cubic) });
  }, [progress, width]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${width.value * 100}%`,
  }));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={[styles.levelBadge, { backgroundColor: colors.gold }]}>
          <Text style={[styles.levelText, { color: colors.primaryForeground }]}>LVL {level}</Text>
        </View>
        <Text style={[styles.xpText, { color: colors.mutedForeground }]}>
          {xpInLevel} / 500 XP
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.secondary }]}>
        <Animated.View style={[styles.fill, { backgroundColor: colors.gold }, barStyle]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  levelBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  levelText: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  xpText: {
    fontSize: 13,
    fontWeight: "600",
  },
  track: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 4,
  },
});
