import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PRIVACY_URL, TERMS_URL } from "@/config/legal";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export function TermsGate({ children }: { children: React.ReactNode }) {
  const { state, acceptTerms } = useApp();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [agreed, setAgreed] = useState(false);

  const isOpen = !state.termsAcceptedAt;

  const handleAccept = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    acceptTerms();
  };

  return (
    <>
      {children}
      <Modal visible={isOpen} animationType="fade" transparent={false} statusBarTranslucent>
        <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 }]}>
          <ScrollView contentContainerStyle={{ padding: 24, gap: 14 }} showsVerticalScrollIndicator={false}>
            <View style={styles.iconWrap}>
              <View style={[styles.iconCircle, { backgroundColor: colors.primary + "22", borderColor: colors.primary + "55" }]}>
                <Feather name="shield" size={28} color={colors.primary} />
              </View>
            </View>

            <Text style={[styles.title, { color: colors.foreground }]}>Welcome to Multi-Max</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              Before you start, please review and agree to the rules below. They keep the app safe and respectful.
            </Text>

            <View style={[styles.legalBanner, { backgroundColor: colors.primary + "14", borderColor: colors.primary + "44" }]}>
              <View style={[styles.legalBannerIcon, { backgroundColor: colors.primary + "22" }]}>
                <Feather name="file-text" size={16} color={colors.primary} />
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={[styles.legalBannerTitle, { color: colors.foreground }]}>Terms of Service & Privacy</Text>
                <Text style={[styles.legalBannerBody, { color: colors.mutedForeground }]}>
                  Tap to read the full Terms of Use (Apple Standard EULA) and our Privacy Policy before you continue.
                </Text>
                <View style={styles.legalBannerLinks}>
                  <Pressable hitSlop={10} onPress={() => Linking.openURL(TERMS_URL)}>
                    <Text style={[styles.legalBannerLink, { color: colors.primary }]}>Terms of Service</Text>
                  </Pressable>
                  <Text style={{ color: colors.mutedForeground }}>·</Text>
                  <Pressable hitSlop={10} onPress={() => Linking.openURL(PRIVACY_URL)}>
                    <Text style={[styles.legalBannerLink, { color: colors.primary }]}>Privacy Policy</Text>
                  </Pressable>
                </View>
              </View>
            </View>

            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Bullet color={colors.primary} icon="user" title="Use only on yourself">
                M-Max is for personal self-assessment of your own face. Do not use the app to capture, score, or
                evaluate other people without their explicit consent.
              </Bullet>
              <Divider color={colors.border} />
              <Bullet color={colors.primary} icon="lock" title="Your data stays on your device">
                Photos and analysis results are processed and stored on your device only. Nothing is uploaded or shared.
              </Bullet>
              <Divider color={colors.border} />
              <Bullet color={colors.primary} icon="alert-circle" title="No social features">
                Multi-Max has no chat, no social feed, no profiles, and no user-to-user content. Your username is a
                local nickname only and is never sent off your device.
              </Bullet>
              <Divider color={colors.border} />
              <Bullet color={colors.primary} icon="flag" title="Report & remove content">
                If any AI-generated tip, recommendation, or content feels harmful or inappropriate, you can report it
                from inside the app and we will review it within 24 hours.
              </Bullet>
              <Divider color={colors.border} />
              <Bullet color={colors.primary} icon="heart" title="Wellness, not medical advice">
                Tips and recommendations are general wellness guidance only and are not a substitute for advice from a
                qualified medical or dermatology professional.
              </Bullet>
            </View>

            <View style={styles.linksRow}>
              <Pressable hitSlop={10} onPress={() => Linking.openURL(TERMS_URL)}>
                <Text style={[styles.link, { color: colors.primary }]}>Terms of Use</Text>
              </Pressable>
              <Text style={{ color: colors.mutedForeground }}>·</Text>
              <Pressable hitSlop={10} onPress={() => Linking.openURL(PRIVACY_URL)}>
                <Text style={[styles.link, { color: colors.primary }]}>Privacy Policy</Text>
              </Pressable>
            </View>

            <Pressable
              onPress={() => { Haptics.selectionAsync(); setAgreed((v) => !v); }}
              style={({ pressed }) => [styles.checkRow, { borderColor: agreed ? colors.primary : colors.border, backgroundColor: agreed ? colors.primary + "12" : "transparent", opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: agreed }}
            >
              <View style={[styles.checkBox, { borderColor: agreed ? colors.primary : colors.border, backgroundColor: agreed ? colors.primary : "transparent" }]}>
                {agreed && <Feather name="check" size={14} color="#fff" />}
              </View>
              <Text style={[styles.checkText, { color: colors.foreground }]}>
                I am 13+ and I agree to the Terms of Service and Privacy Policy. I will use M-Max only for personal
                self-assessment.
              </Text>
            </Pressable>

            <Pressable
              onPress={handleAccept}
              disabled={!agreed}
              style={({ pressed }) => [
                styles.cta,
                { backgroundColor: agreed ? colors.primary : colors.secondary, opacity: pressed && agreed ? 0.85 : 1 },
              ]}
            >
              <Text style={[styles.ctaText, { color: agreed ? "#fff" : colors.mutedForeground }]}>
                {agreed ? "Continue" : "Agree to continue"}
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

function Bullet({
  icon, title, color, children,
}: { icon: keyof typeof Feather.glyphMap; title: string; color: string; children: React.ReactNode }) {
  const colors = useColors();
  return (
    <View style={styles.bullet}>
      <View style={[styles.bulletIcon, { backgroundColor: color + "22" }]}>
        <Feather name={icon} size={16} color={color} />
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={[styles.bulletTitle, { color: colors.foreground }]}>{title}</Text>
        <Text style={[styles.bulletBody, { color: colors.mutedForeground }]}>{children}</Text>
      </View>
    </View>
  );
}

function Divider({ color }: { color: string }) {
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: color, marginLeft: 50 }} />;
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  iconWrap: { alignItems: "center", marginBottom: 4, marginTop: 8 },
  iconCircle: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  title: { fontSize: 26, fontWeight: "900", textAlign: "center", letterSpacing: -0.5 },
  subtitle: { fontSize: 14, textAlign: "center", lineHeight: 20, paddingHorizontal: 12, marginBottom: 8 },
  card: { borderRadius: 16, borderWidth: 1, paddingVertical: 4 },
  bullet: { flexDirection: "row", gap: 12, padding: 14, alignItems: "flex-start" },
  bulletIcon: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  bulletTitle: { fontSize: 14, fontWeight: "800" },
  bulletBody: { fontSize: 13, lineHeight: 18 },
  linksRow: { flexDirection: "row", gap: 10, justifyContent: "center", alignItems: "center" },
  link: { fontSize: 13, fontWeight: "700", textDecorationLine: "underline" },
  legalBanner: { flexDirection: "row", gap: 12, padding: 14, borderRadius: 14, borderWidth: 1, alignItems: "flex-start" },
  legalBannerIcon: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  legalBannerTitle: { fontSize: 14, fontWeight: "800" },
  legalBannerBody: { fontSize: 12, lineHeight: 17 },
  legalBannerLinks: { flexDirection: "row", gap: 8, alignItems: "center", marginTop: 4 },
  legalBannerLink: { fontSize: 13, fontWeight: "800", textDecorationLine: "underline" },
  checkRow: {
    flexDirection: "row", alignItems: "flex-start", gap: 12, padding: 14, borderWidth: 1, borderRadius: 12,
  },
  checkBox: {
    width: 22, height: 22, borderRadius: 6, borderWidth: 2, alignItems: "center", justifyContent: "center", marginTop: 1,
  },
  checkText: { flex: 1, fontSize: 13, lineHeight: 18, fontWeight: "600" },
  cta: { borderRadius: 14, paddingVertical: 16, alignItems: "center", marginTop: 4 },
  ctaText: { fontSize: 16, fontWeight: "800" },
});
