import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { CoachScreen } from "@/screens/CoachScreen";
import { PlanScreen } from "@/screens/PlanScreen";

type Tab = "coach" | "plan";

export function CoachPlanScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>("coach");

  const isWeb = Platform.OS === "web";
  const isIOS = Platform.OS === "ios";
  const switcherTopOffset = isWeb ? 16 : insets.top + 8;
  const switcherHeight = 44;
  const extraTopPad = switcherHeight + 16;

  const onSelect = (next: Tab) => {
    if (next === tab) return;
    if (Platform.OS !== "web") Haptics.selectionAsync();
    setTab(next);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {tab === "coach" ? (
        <CoachScreen extraTopPad={extraTopPad} />
      ) : (
        <PlanScreen extraTopPad={extraTopPad} />
      )}

      <View
        pointerEvents="box-none"
        style={[styles.switcherWrap, { top: switcherTopOffset }]}
      >
        <View
          style={[
            styles.switcher,
            {
              borderColor: colors.border,
              backgroundColor: isIOS ? "transparent" : colors.card + "F2",
              overflow: "hidden",
            },
          ]}
        >
          {isIOS && (
            <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
          )}
          <SegmentButton
            label="Coach"
            icon="zap"
            active={tab === "coach"}
            onPress={() => onSelect("coach")}
            colors={colors}
          />
          <SegmentButton
            label="Plan"
            icon="list"
            active={tab === "plan"}
            onPress={() => onSelect("plan")}
            colors={colors}
          />
        </View>
      </View>
    </View>
  );
}

function SegmentButton({
  label,
  icon,
  active,
  onPress,
  colors,
}: {
  label: string;
  icon: keyof typeof Feather.glyphMap;
  active: boolean;
  onPress: () => void;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.segment,
        {
          backgroundColor: active ? colors.primary : "transparent",
          opacity: pressed ? 0.8 : 1,
        },
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
    >
      <Feather name={icon} size={15} color={active ? "#fff" : colors.mutedForeground} />
      <Text
        style={[
          styles.segmentLabel,
          { color: active ? "#fff" : colors.mutedForeground },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  switcherWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 50,
  },
  switcher: {
    flexDirection: "row",
    borderRadius: 22,
    borderWidth: 1,
    padding: 4,
    gap: 4,
    minWidth: 220,
  },
  segment: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 18,
    minWidth: 100,
  },
  segmentLabel: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
});
