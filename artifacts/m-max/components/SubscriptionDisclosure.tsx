import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { openPrivacy, openTerms } from "@/config/legal";

interface Props {
  variant?: "subscription" | "oneTime";
  accentColor?: string;
  textColor?: string;
}

export function SubscriptionDisclosure({
  variant = "subscription",
  accentColor = "rgba(255,255,255,0.6)",
  textColor = "rgba(255,255,255,0.45)",
}: Props) {
  return (
    <View style={styles.wrap}>
      {variant === "subscription" ? (
        <Text style={[styles.text, { color: textColor }]}>
          Payment will be charged to your Apple ID at confirmation of purchase. Subscriptions auto-renew at the price
          shown unless auto-renew is turned off at least 24 hours before the end of the current period. Your account
          will be charged for renewal within 24 hours of the end of the current period. You can manage and cancel
          subscriptions in your Apple ID Settings → Subscriptions. Face data is used only for AI analysis and is not
          stored or shared.
        </Text>
      ) : (
        <Text style={[styles.text, { color: textColor }]}>
          One-time purchase. Payment will be charged to your Apple ID at confirmation. No subscription, no recurring
          charges. Face data is used only for AI analysis and is not stored or shared.
        </Text>
      )}

      <View style={styles.linksRow}>
        <Pressable hitSlop={8} onPress={openTerms}>
          <Text style={[styles.link, { color: accentColor }]}>Terms of Use</Text>
        </Pressable>
        <Text style={[styles.dot, { color: textColor }]}>·</Text>
        <Pressable hitSlop={8} onPress={openPrivacy}>
          <Text style={[styles.link, { color: accentColor }]}>Privacy Policy</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8, paddingHorizontal: 4 },
  text: { fontSize: 10.5, lineHeight: 14, textAlign: "center" },
  linksRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  link: { fontSize: 12, fontWeight: "700", textDecorationLine: "underline" },
  dot: { fontSize: 12 },
});
