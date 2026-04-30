import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  APP_BUILD,
  APP_NAME,
  APP_VERSION,
  DEVELOPER_NAME,
  SUPPORT_EMAIL,
  openContact,
  openContactEmail,
  openManageSubscriptions,
  openPrivacy,
  openReportEmail,
  openSafety,
  openSupport,
  openTerms,
} from "@/config/legal";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { PaywallScreen } from "@/screens/PaywallScreen";

export function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { state, restorePurchases, resetState } = useApp();
  const [restoring, setRestoring] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);

  const handleRestore = async () => {
    if (restoring) return;
    setRestoring(true);
    try {
      const e = await restorePurchases();
      const any = e.isPro || e.isMultiMaxPro || e.isFullPotential;
      Alert.alert(
        any ? "Purchases Restored" : "Nothing to Restore",
        any
          ? "Your previous purchases have been restored."
          : "We couldn't find any previous purchases on this Apple ID.",
      );
    } catch {
      Alert.alert("Restore Failed", "Please check your connection and try again.");
    } finally {
      setRestoring(false);
    }
  };

  const handleResetData = () => {
    Alert.alert(
      "Reset App Data?",
      "This permanently clears your scan history, level, XP, streaks, badges, and habits stored on this device. Your purchases are kept (managed by Apple).",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            await resetState?.();
            Alert.alert("Done", "Your local data has been cleared.");
          },
        },
      ],
    );
  };

  const topPad = Platform.OS === "web" ? 84 : insets.top + 16;
  const botPad = Platform.OS === "web" ? 100 : insets.bottom + 80;

  return (
    <>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={{
          paddingTop: topPad,
          paddingBottom: botPad,
          gap: 22,
          paddingHorizontal: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>Settings</Text>
          {state.isPro && (
            <View
              style={[
                styles.proBadge,
                { backgroundColor: colors.primary + "25", borderColor: colors.primary + "50" },
              ]}
            >
              <Feather name="star" size={12} color={colors.primary} />
              <Text style={[styles.proBadgeText, { color: colors.primary }]}>PRO</Text>
            </View>
          )}
        </View>

        {!state.isPro && (
          <Pressable
            style={({ pressed }) => [
              styles.upgradeCard,
              {
                backgroundColor: colors.primary + "12",
                borderColor: colors.primary + "40",
                opacity: pressed ? 0.85 : 1,
              },
            ]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setShowPaywall(true);
            }}
          >
            <View style={[styles.upgradeIcon, { backgroundColor: colors.primary + "25" }]}>
              <Feather name="star" size={20} color={colors.primary} />
            </View>
            <View style={styles.upgradeMeta}>
              <Text style={[styles.upgradeTitle, { color: colors.foreground }]}>Upgrade to Pro</Text>
              <Text style={[styles.upgradeSub, { color: colors.mutedForeground }]}>
                Unlimited scans + full analysis
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color={colors.primary} />
          </Pressable>
        )}

        <Text style={[styles.subSectionLabel, { color: colors.mutedForeground }]}>Account</Text>
        <View
          style={[
            styles.settingsCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <SettingsRow
            icon="refresh-cw"
            label={restoring ? "Restoring…" : "Restore Purchases"}
            onPress={handleRestore}
            disabled={restoring}
            colors={colors}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingsRow
            icon="credit-card"
            label="Manage Subscription"
            onPress={openManageSubscriptions}
            colors={colors}
          />
        </View>

        <Text style={[styles.subSectionLabel, { color: colors.mutedForeground }]}>
          Support & Contact
        </Text>
        <View
          style={[
            styles.settingsCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <SettingsRow
            icon="message-circle"
            label="Contact & Help Center"
            sub="Email us, report content, get help"
            onPress={openContact}
            colors={colors}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingsRow
            icon="mail"
            label="Email Support"
            sub={SUPPORT_EMAIL}
            onPress={() => openContactEmail()}
            colors={colors}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingsRow icon="globe" label="Support Website" onPress={openSupport} colors={colors} />
        </View>

        <Text style={[styles.subSectionLabel, { color: colors.mutedForeground }]}>
          Safety & Reporting
        </Text>
        <View
          style={[
            styles.settingsCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <SettingsRow
            icon="shield"
            label="Safety & Content Policy"
            sub="No user-to-user content. Report anything."
            onPress={openSafety}
            colors={colors}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingsRow
            icon="flag"
            label="Report Inappropriate Content"
            onPress={() => openReportEmail("content")}
            colors={colors}
          />
        </View>

        <Text style={[styles.subSectionLabel, { color: colors.mutedForeground }]}>Legal</Text>
        <View
          style={[
            styles.settingsCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <SettingsRow icon="lock" label="Privacy Policy" onPress={openPrivacy} colors={colors} />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingsRow
            icon="file-text"
            label="Terms of Service (EULA)"
            onPress={openTerms}
            colors={colors}
          />
        </View>

        <Text style={[styles.subSectionLabel, { color: colors.mutedForeground }]}>Data</Text>
        <View
          style={[
            styles.settingsCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <SettingsRow
            icon="trash-2"
            label="Reset App Data"
            sub="Clears scans, history, and progress"
            onPress={handleResetData}
            colors={colors}
            destructive
          />
        </View>

        <Text style={[styles.subSectionLabel, { color: colors.mutedForeground }]}>About</Text>
        <View style={[styles.aboutCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.aboutRow}>
            <Text style={[styles.aboutKey, { color: colors.mutedForeground }]}>App</Text>
            <Text style={[styles.aboutVal, { color: colors.foreground }]}>{APP_NAME}</Text>
          </View>
          <View style={styles.aboutRow}>
            <Text style={[styles.aboutKey, { color: colors.mutedForeground }]}>Version</Text>
            <Text style={[styles.aboutVal, { color: colors.foreground }]}>
              {APP_VERSION} (build {APP_BUILD})
            </Text>
          </View>
          <View style={styles.aboutRow}>
            <Text style={[styles.aboutKey, { color: colors.mutedForeground }]}>Developer</Text>
            <Text style={[styles.aboutVal, { color: colors.foreground }]}>{DEVELOPER_NAME}</Text>
          </View>
          <View style={styles.aboutRow}>
            <Text style={[styles.aboutKey, { color: colors.mutedForeground }]}>Support</Text>
            <Pressable onPress={() => openContactEmail()} hitSlop={6}>
              <Text style={[styles.aboutLink, { color: colors.primary }]}>{SUPPORT_EMAIL}</Text>
            </Pressable>
          </View>
        </View>

        <Text style={[styles.privacyFootnote, { color: colors.mutedForeground }]}>
          Multi-Max has no chat, no social feed, and no user-to-user content. Photos are processed
          and stored on your device only — never uploaded or shared. For personal self-assessment use
          only.
        </Text>
      </ScrollView>
      <PaywallScreen visible={showPaywall} onClose={() => setShowPaywall(false)} />
    </>
  );
}

function SettingsRow({
  icon,
  label,
  sub,
  onPress,
  colors,
  disabled,
  destructive,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  sub?: string;
  onPress: () => void;
  colors: ReturnType<typeof useColors>;
  disabled?: boolean;
  destructive?: boolean;
}) {
  const tone = destructive ? "#EF4444" : colors.foreground;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.settingsRow,
        { opacity: disabled ? 0.5 : pressed ? 0.7 : 1 },
      ]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Feather name={icon} size={18} color={tone} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.settingsLabel, { color: tone }]}>{label}</Text>
        {sub && (
          <Text style={{ color: colors.mutedForeground, fontSize: 12, marginTop: 2 }}>{sub}</Text>
        )}
      </View>
      <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { fontSize: 28, fontWeight: "900", letterSpacing: -0.5 },
  proBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1,
  },
  proBadgeText: { fontSize: 12, fontWeight: "800", letterSpacing: 0.5 },
  upgradeCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 16,
  },
  upgradeIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  upgradeMeta: { flex: 1 },
  upgradeTitle: { fontSize: 16, fontWeight: "800" },
  upgradeSub: { fontSize: 12, marginTop: 3 },
  subSectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    marginTop: 4,
    marginBottom: -10,
    paddingHorizontal: 4,
  },
  settingsCard: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  settingsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  settingsLabel: { flex: 1, fontSize: 15, fontWeight: "600" },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: 50 },
  privacyFootnote: { fontSize: 12, lineHeight: 17, paddingHorizontal: 4, marginTop: 4 },
  aboutCard: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 10 },
  aboutRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  aboutKey: { fontSize: 13, fontWeight: "600" },
  aboutVal: { fontSize: 13, fontWeight: "700" },
  aboutLink: { fontSize: 13, fontWeight: "800", textDecorationLine: "underline" },
});
