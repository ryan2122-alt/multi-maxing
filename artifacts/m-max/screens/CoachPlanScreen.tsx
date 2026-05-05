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

  const headerTopInset = isWeb ? 0 : insets.top;
  const titleHeight = 36;
  const switcherHeight = 44;
  const headerVerticalPad = 12;
  const headerSpacing = 10;
  const headerHeight =
    headerTopInset + headerVerticalPad + titleHeight + headerSpacing + switcherHeight + headerVerticalPad;

  const onSelect = (next: Tab) => {
    if (next === tab) return;
    if (Platform.OS !== "web") Haptics.selectionAsync();
    setTab(next);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {tab === "coach" ? (
        <CoachScreen extraTopPad={headerHeight - (isWeb ? 84 : insets.top + 16)} />
      ) : (
        <PlanScreen extraTopPad={headerHeight - (isWeb ? 84 : insets.top + 16)} />
      )}

      <View
        style={[
          styles.header,
          {
            paddingTop: headerTopInset + headerVerticalPad,
            paddingBottom: headerVerticalPad,
            backgroundColor: isIOS ? "transparent" : colors.background + "F2",
            borderBottomColor: colors.border,
          },
        ]}
      >
        {isIOS && (
          <BlurView intensity={70} tint="dark" style={StyleSheet.absoluteFill} />
        )}

        <View style={styles.titleRow}>
          <Feather name="zap" size={18} color={colors.primary} />
          <Text style={[styles.title, { color: colors.foreground }]}>
            AI Coach <Text style={{ color: colors.mutedForeground, fontWeight: "700" }}>+</Text> Plan
          </Text>
        </View>

        <View
          style={[
            styles.switcher,
            {
              borderColor: colors.border,
              backgroundColor: colors.card + (isIOS ? "AA" : "F2"),
            },
          ]}
        >
          <SegmentButton
            label="AI Coach"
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
          opacity: pressed ? 0.85 : 1,
        },
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
    >
      <Feather name={icon} size={14} color={active ? "#fff" : colors.mutedForeground} />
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
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 50,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
    paddingHorizontal: 20,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    height: 36,
  },
  title: {
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: -0.4,
  },
  switcher: {
    flexDirection: "row",
    borderRadius: 22,
    borderWidth: 1,
    padding: 4,
    gap: 4,
    alignSelf: "center",
  },
  segment: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 18,
    minWidth: 110,
  },
  segmentLabel: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
});
