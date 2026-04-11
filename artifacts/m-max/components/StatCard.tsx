import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";

interface StatCardProps {
  label: string;
  value: number | string;
  icon: keyof typeof Feather.glyphMap;
  color?: string;
  suffix?: string;
}

export function StatCard({ label, value, icon, color, suffix = "/10" }: StatCardProps) {
  const colors = useColors();
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const displayValue = typeof value === "number" ? value.toFixed(1) : value;
  const tintColor = color ?? colors.gold;

  return (
    <Animated.View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }, animStyle]}>
      <View style={[styles.iconWrap, { backgroundColor: tintColor + "22" }]}>
        <Feather name={icon} size={18} color={tintColor} />
      </View>
      <Text style={[styles.value, { color: tintColor }]}>
        {displayValue}
        {typeof value === "number" && <Text style={[styles.suffix, { color: colors.mutedForeground }]}>{suffix}</Text>}
      </Text>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>{label}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    alignItems: "center",
    gap: 6,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  value: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  suffix: {
    fontSize: 12,
    fontWeight: "500",
  },
  label: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
});
