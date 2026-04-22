import { Feather } from "@expo/vector-icons";
import { Stack, router } from "expo-router";
import React from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SUPPORT_EMAIL, TERMS_URL } from "@/config/legal";
import { useColors } from "@/hooks/useColors";

export default function PrivacyScreen() {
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
          <Text style={[styles.topTitle, { color: colors.foreground }]}>Privacy</Text>
          <View style={{ width: 26 }} />
        </View>

        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 40, gap: 20 }}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.callout, { backgroundColor: colors.primary + "12", borderColor: colors.primary + "33" }]}>
            <Feather name="shield" size={18} color={colors.primary} />
            <Text style={[styles.calloutText, { color: colors.foreground }]}>
              Face data is used only for AI analysis and is not stored or shared.
            </Text>
          </View>

          <Section title="What we process">
            <P>
              When you run a scan, M-Max captures front and side face photos using your camera. The images are processed
              on-device to compute your scores and tips. We do not upload your photos to any server, and we do not share
              them with any third party.
            </P>
          </Section>

          <Section title="What we store on your device">
            <P>
              Your scan history (scores, tips, timestamps), level, XP, streaks, badges, completed habits, and your
              chosen username are stored locally on your device only. You can clear all of this at any time from the
              Progress tab → Reset App Data.
            </P>
          </Section>

          <Section title="What we do NOT do">
            <P>• We do not upload your face photos.</P>
            <P>• We do not run face recognition or identity matching.</P>
            <P>• We do not sell, rent, or trade your personal data.</P>
            <P>• We do not include third-party advertising or tracking SDKs.</P>
            <P>• We do not request the App Tracking Transparency (ATT) prompt because we do not track you.</P>
          </Section>

          <Section title="Permissions we request">
            <P>
              Camera — to capture the photos used for on-device face analysis. You can revoke this any time in iOS
              Settings → M-Max → Camera. Without camera access you can still use simulated scoring on the web preview,
              but face scans on iPhone/iPad require camera permission.
            </P>
          </Section>

          <Section title="Purchases">
            <P>
              All purchases are processed by Apple. Receipts are validated through Apple's StoreKit. We do not see your
              payment details. You can manage or cancel subscriptions at any time in iOS Settings → your Apple ID →
              Subscriptions.
            </P>
          </Section>

          <Section title="Children">
            <P>
              M-Max is intended for users aged 13+ and is not directed to children under 13. We do not knowingly collect
              data from children under 13.
            </P>
          </Section>

          <Section title="Contact">
            <P>Questions or requests about your data:</P>
            <Pressable onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}>
              <Text style={[styles.link, { color: colors.primary }]}>{SUPPORT_EMAIL}</Text>
            </Pressable>
          </Section>

          <Section title="Terms">
            <Pressable onPress={() => Linking.openURL(TERMS_URL)}>
              <Text style={[styles.link, { color: colors.primary }]}>Read our Terms of Use</Text>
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
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  calloutText: { flex: 1, fontSize: 13.5, fontWeight: "600", lineHeight: 19 },
  section: { gap: 8 },
  sectionTitle: { fontSize: 16, fontWeight: "800" },
  body: { fontSize: 14, lineHeight: 21 },
  link: { fontSize: 14, fontWeight: "700", textDecorationLine: "underline" },
});
