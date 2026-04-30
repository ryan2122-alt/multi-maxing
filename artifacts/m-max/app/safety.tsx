import { Feather } from "@expo/vector-icons";
import { Stack, router } from "expo-router";
import * as Haptics from "expo-haptics";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { openContact, openReportEmail, openTerms } from "@/config/legal";
import { useColors } from "@/hooks/useColors";

export default function SafetyScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{title}</Text>
      <View style={{ gap: 8 }}>{children}</View>
    </View>
  );
  const P = ({ children }: { children: React.ReactNode }) => (
    <Text style={[styles.body, { color: colors.mutedForeground }]}>{children}</Text>
  );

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
          <Text style={[styles.topTitle, { color: colors.foreground }]}>Safety & Reporting</Text>
          <View style={{ width: 26 }} />
        </View>

        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 40, gap: 18 }}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.callout, { backgroundColor: colors.success + "18", borderColor: colors.success + "44" }]}>
            <Feather name="shield" size={18} color={colors.success} />
            <Text style={[styles.calloutText, { color: colors.foreground }]}>
              Multi-Max has zero user-to-user content. There is no chat, no feed, no profiles, no comments, and no
              messaging between users. Nothing is ever shared off your device.
            </Text>
          </View>

          <Section title="Report inappropriate content">
            <P>
              All written tips, plan steps, and chat replies inside Multi-Max are pre-curated by us — there is no
              live AI generation that could produce unexpected text. If you ever see content that feels harmful,
              offensive, or out of place, tap any report button (or the link below) and we will review it within 24
              hours.
            </P>
            <Pressable
              onPress={() => { Haptics.selectionAsync(); openReportEmail("content"); }}
              style={({ pressed }) => [styles.cta, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="button"
            >
              <Feather name="flag" size={16} color="#fff" />
              <Text style={styles.ctaText}>Report content now</Text>
            </Pressable>
          </Section>

          <Section title="Why there is no Block / Report User button">
            <P>
              Multi-Max does not have user accounts, profiles, or any way for one user to interact with another. Your
              chosen username is a local nickname only and is never sent off your device. Because there are no other
              users in the app, blocking or reporting another user does not apply.
            </P>
            <P>
              If you ever encounter behavior outside the app (for example in App Store reviews) that you believe
              violates the App Store Review Guidelines, please contact Apple directly through the App Store.
            </P>
          </Section>

          <Section title="How content moderation works">
            <P>
              • Every coaching tip, knowledge card, plan step, and chat reply ships inside the app binary and is
              reviewed by us before release.
            </P>
            <P>• Flagged tips are removed in the next app update after review.</P>
            <P>• Photos are processed entirely on your device and never reach our servers.</P>
            <P>• Your typed coach-chat questions stay on your device only and are never logged off-device.</P>
          </Section>

          <Section title="Remove content from your device">
            <P>
              You can remove individual scans from Progress → Score History → trash icon, or wipe everything from
              Progress → Settings → Data → Reset App Data. Uninstalling the app deletes everything as well.
            </P>
          </Section>

          <Section title="Self-only use">
            <P>
              Multi-Max is for personal self-assessment of your own face. Do not use it to capture, score, or evaluate
              other people without their explicit consent. Misuse may violate the{" "}
              <Text style={[styles.inlineLink, { color: colors.primary }]} onPress={openTerms}>
                Terms of Service
              </Text>
              .
            </P>
          </Section>

          <Section title="Need help?">
            <P>
              If you have questions about safety, content, or how your data is handled, our team responds within 24
              hours.
            </P>
            <Pressable
              onPress={() => { Haptics.selectionAsync(); openContact(); }}
              style={({ pressed }) => [styles.ctaSecondary, { borderColor: colors.primary, opacity: pressed ? 0.7 : 1 }]}
              accessibilityRole="button"
            >
              <Feather name="message-circle" size={16} color={colors.primary} />
              <Text style={[styles.ctaSecondaryText, { color: colors.primary }]}>Open Contact & Help</Text>
            </Pressable>
          </Section>
        </ScrollView>
      </View>
    </>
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
    alignItems: "flex-start",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  calloutText: { flex: 1, fontSize: 13.5, fontWeight: "600", lineHeight: 19 },
  section: { gap: 8 },
  sectionTitle: { fontSize: 17, fontWeight: "800" },
  body: { fontSize: 14, lineHeight: 21 },
  inlineLink: { fontWeight: "800", textDecorationLine: "underline" },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 4,
  },
  ctaText: { color: "#fff", fontSize: 15, fontWeight: "800" },
  ctaSecondary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 1.5,
    marginTop: 4,
  },
  ctaSecondaryText: { fontSize: 15, fontWeight: "800" },
});
