import { Feather } from "@expo/vector-icons";
import { Stack, router } from "expo-router";
import * as Haptics from "expo-haptics";
import React from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  APP_NAME,
  APP_VERSION,
  APP_BUILD,
  DEVELOPER_NAME,
  SUPPORT_EMAIL,
  SUPPORT_HOURS,
  SUPPORT_URL,
  openContactEmail,
  openManageSubscriptions,
  openPrivacy,
  openReportEmail,
  openSafety,
  openSupport,
  openTerms,
} from "@/config/legal";
import { useColors } from "@/hooks/useColors";

export default function ContactScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const tap = (fn: () => void) => () => {
    Haptics.selectionAsync();
    fn();
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <View style={styles.topBar}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/(tabs)/scan"))}
            hitSlop={12}
          >
            <Feather name="chevron-left" size={26} color={colors.foreground} />
          </Pressable>
          <Text style={[styles.topTitle, { color: colors.foreground }]}>Contact & Help</Text>
          <View style={{ width: 26 }} />
        </View>

        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 40, gap: 18 }}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.callout, { backgroundColor: colors.primary + "12", borderColor: colors.primary + "33" }]}>
            <Feather name="message-circle" size={18} color={colors.primary} />
            <Text style={[styles.calloutText, { color: colors.foreground }]}>
              We read every message. {SUPPORT_HOURS}.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>EMAIL US</Text>
            <ContactRow
              icon="help-circle"
              title="General help & questions"
              sub="App usage, scoring, account"
              onPress={tap(() => openContactEmail("M-Max Support: General Help"))}
              colors={colors}
            />
            <ContactRow
              icon="credit-card"
              title="Subscription & billing support"
              sub="Refunds are handled by Apple — we can help with anything else"
              onPress={tap(() => openContactEmail("M-Max Support: Subscription"))}
              colors={colors}
            />
            <ContactRow
              icon="alert-triangle"
              title="Report inappropriate content"
              sub="Reviewed within 24 hours"
              onPress={tap(() => openReportEmail("content"))}
              colors={colors}
            />
            <ContactRow
              icon="alert-octagon"
              title="Bug or technical issue"
              sub="Crashes, broken pages, errors"
              onPress={tap(() => openContactEmail("M-Max Support: Bug Report"))}
              colors={colors}
            />
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>OTHER</Text>
            <ContactRow
              icon="globe"
              title="Support website"
              sub={SUPPORT_URL.replace("https://", "")}
              onPress={tap(openSupport)}
              colors={colors}
            />
            <ContactRow
              icon="settings"
              title="Manage Apple subscription"
              sub="Open your Apple ID subscriptions"
              onPress={tap(openManageSubscriptions)}
              colors={colors}
            />
            <ContactRow
              icon="shield"
              title="Safety & content reporting"
              sub="Our policy and how to report"
              onPress={tap(openSafety)}
              colors={colors}
            />
            <ContactRow
              icon="lock"
              title="Privacy Policy"
              onPress={tap(openPrivacy)}
              colors={colors}
            />
            <ContactRow
              icon="file-text"
              title="Terms of Service"
              sub="Apple Standard EULA"
              onPress={tap(openTerms)}
              colors={colors}
            />
          </View>

          <View style={[styles.aboutCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.aboutTitle, { color: colors.foreground }]}>About this app</Text>
            <View style={styles.aboutRow}>
              <Text style={[styles.aboutKey, { color: colors.mutedForeground }]}>App</Text>
              <Text style={[styles.aboutVal, { color: colors.foreground }]}>{APP_NAME}</Text>
            </View>
            <View style={styles.aboutRow}>
              <Text style={[styles.aboutKey, { color: colors.mutedForeground }]}>Version</Text>
              <Text style={[styles.aboutVal, { color: colors.foreground }]}>{APP_VERSION} (build {APP_BUILD})</Text>
            </View>
            <View style={styles.aboutRow}>
              <Text style={[styles.aboutKey, { color: colors.mutedForeground }]}>Developer</Text>
              <Text style={[styles.aboutVal, { color: colors.foreground }]}>{DEVELOPER_NAME}</Text>
            </View>
            <View style={styles.aboutRow}>
              <Text style={[styles.aboutKey, { color: colors.mutedForeground }]}>Support email</Text>
              <Pressable onPress={tap(() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`))}>
                <Text style={[styles.aboutLink, { color: colors.primary }]}>{SUPPORT_EMAIL}</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </View>
    </>
  );
}

function ContactRow({
  icon, title, sub, onPress, colors,
}: {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  sub?: string;
  onPress: () => void;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <View style={[styles.rowIcon, { backgroundColor: colors.primary + "20" }]}>
        <Feather name={icon} size={18} color={colors.primary} />
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={[styles.rowTitle, { color: colors.foreground }]}>{title}</Text>
        {sub && <Text style={[styles.rowSub, { color: colors.mutedForeground }]}>{sub}</Text>}
      </View>
      <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: {
    height: 48,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  topTitle: { fontSize: 17, fontWeight: "800" },
  callout: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  calloutText: { flex: 1, fontSize: 13.5, fontWeight: "600", lineHeight: 19 },
  section: { gap: 8 },
  sectionLabel: { fontSize: 11, fontWeight: "700", letterSpacing: 0.6, paddingHorizontal: 4 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  rowIcon: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  rowTitle: { fontSize: 14, fontWeight: "800" },
  rowSub: { fontSize: 12, lineHeight: 16 },
  aboutCard: { borderRadius: 16, borderWidth: 1, padding: 18, gap: 10, marginTop: 8 },
  aboutTitle: { fontSize: 16, fontWeight: "800", marginBottom: 4 },
  aboutRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  aboutKey: { fontSize: 13, fontWeight: "600" },
  aboutVal: { fontSize: 13, fontWeight: "700" },
  aboutLink: { fontSize: 13, fontWeight: "800", textDecorationLine: "underline" },
});
