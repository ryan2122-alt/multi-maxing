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
  const Sub = ({ children }: { children: React.ReactNode }) => (
    <Text style={[styles.subTitle, { color: colors.foreground }]}>{children}</Text>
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
              All face analysis runs entirely on your device. Photos are never uploaded, stored on our servers, or
              shared with anyone.
            </Text>
          </View>

          <Section title="Face Data — Required Disclosure">
            <P>This section answers, in order, the standard App Review questions about face data. The same information is repeated in greater detail in Section 1 below.</P>
            <Sub>What face data does the app collect?</Sub>
            <P>Two still photographs of your own face (one front-facing, one side-profile) captured via the device camera. No face geometry, face print, face mesh, ARKit face anchor, or any other biometric template is collected, derived, or stored.</P>
            <Sub>What is the face data used for?</Sub>
            <P>The two photographs are processed entirely on your device by an on-device cosmetic self-assessment routine. The routine returns numeric scores and short text tips that are displayed only inside the app, on the same device. Face data is never used for identity matching, authentication, advertising, model training, or any other purpose.</P>
            <Sub>Will the face data be shared with any third parties? Where will it be stored?</Sub>
            <P>No. Face data is never shared with any third party — not with the developer, advertisers, analytics providers, or cloud services. The captured photos are stored only in the app's local sandboxed storage on your own device. Nothing is transmitted off the device.</P>
            <Sub>How long will face data be retained?</Sub>
            <P>Until you delete it. Each photo can be removed individually from the scan history, wiped in bulk via Settings → Reset App Data, or removed entirely by uninstalling the app. There is no server-side copy because none is ever created.</P>
            <Sub>Where in the privacy policy is this explained?</Sub>
            <P>In Section 1 ("Face Data") of this Privacy Policy, which is also reachable from inside the app at Settings → Privacy Policy and from every paywall screen.</P>
          </Section>

          <Section title="1. Face Data">
            <Sub>What face data we collect</Sub>
            <P>
              When you choose to run a scan, M-Max uses your device camera to capture a front-facing photo and a
              side-profile photo of your own face. The photos themselves are the only "face data" the app handles.
            </P>

            <Sub>How we use face data</Sub>
            <P>
              The captured photos are processed entirely on your device by an on-device AI analysis routine that
              produces a personal self-assessment score across a small number of categories (e.g. skin clarity,
              hydration, jawline definition). The result is shown only to you, in the app, on your device.
            </P>

            <Sub>Third parties</Sub>
            <P>
              Face data is never shared with any third party. The photos and the analysis results are not sent to
              Multi-Max servers, to the developer, to advertisers, to analytics providers, or to anyone else.
            </P>

            <Sub>Where face data is stored and how long</Sub>
            <P>
              The captured photo file is stored in your device's local app storage so you can review the photo
              alongside its score in your scan history. It is referenced in the app's local database (AsyncStorage) by
              file path. The photo file and the analysis result remain on your device only — they are never uploaded
              to any server, never sent to the developer, and never shared with any third party. Both are removed when
              you delete the scan from inside the app, tap "Reset App Data" in the Progress tab, or uninstall the app.
            </P>

            <Sub>Biometric identification</Sub>
            <P>
              M-Max does not perform face recognition, identity matching, face-print extraction, or any other
              biometric identification. The analysis is purely cosmetic self-assessment and does not generate a
              unique identifier from your face.
            </P>
          </Section>

          <Section title="2. What we store on your device">
            <P>
              Your scan history (scores, tips, timestamps), level, XP, streaks, badges, completed habits, and your
              chosen username are stored locally on your device only. You can clear all of this at any time from the
              Progress tab → Reset App Data.
            </P>
          </Section>

          <Section title="3. What we do NOT do">
            <P>• We do not upload your face photos.</P>
            <P>• We do not run face recognition or identity matching.</P>
            <P>• We do not sell, rent, or trade your personal data.</P>
            <P>• We do not include third-party advertising or tracking SDKs.</P>
            <P>• We do not request the App Tracking Transparency (ATT) prompt because we do not track you.</P>
          </Section>

          <Section title="4. Permissions we request">
            <P>
              Camera — to capture the photos used for on-device face analysis. You can revoke this any time in iOS
              Settings → M-Max → Camera. Without camera access you can still use simulated scoring on the web preview,
              but face scans on iPhone/iPad require camera permission.
            </P>
          </Section>

          <Section title="5. Self-only use">
            <P>
              M-Max is intended for personal self-assessment of your own face. You agree not to use the app to
              capture, score, or evaluate other people without their explicit consent.
            </P>
          </Section>

          <Section title="6. Purchases">
            <P>
              All purchases are processed by Apple. Receipts are validated through Apple's StoreKit. We do not see
              your payment details. You can manage or cancel subscriptions at any time in iOS Settings → your Apple ID
              → Subscriptions.
            </P>
          </Section>

          <Section title="7. Children">
            <P>
              M-Max is intended for users aged 13+ and is not directed to children under 13. We do not knowingly
              collect data from children under 13.
            </P>
          </Section>

          <Section title="8. Contact">
            <P>Questions or requests about your data:</P>
            <Pressable onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}>
              <Text style={[styles.link, { color: colors.primary }]}>{SUPPORT_EMAIL}</Text>
            </Pressable>
          </Section>

          <Section title="9. Terms of Use">
            <Pressable onPress={() => Linking.openURL(TERMS_URL)}>
              <Text style={[styles.link, { color: colors.primary }]}>Read our Terms of Use (Apple Standard EULA)</Text>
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
  sectionTitle: { fontSize: 17, fontWeight: "800" },
  subTitle: { fontSize: 14, fontWeight: "700", marginTop: 4 },
  body: { fontSize: 14, lineHeight: 21 },
  link: { fontSize: 14, fontWeight: "700", textDecorationLine: "underline" },
});
