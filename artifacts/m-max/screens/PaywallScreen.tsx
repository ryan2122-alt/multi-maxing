import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SubscriptionDisclosure } from "@/components/SubscriptionDisclosure";
import { openPrivacy, openTerms } from "@/config/legal";
import { useApp } from "@/context/AppContext";
import { useProducts } from "@/hooks/useProducts";
import { IAPCancelledError, IAPUnavailableError, iapService, PRODUCT_IDS } from "@/services/iap";

const SCAN_FEATURES = [
  { icon: "camera" as const, text: "Unlimited face scans" },
  { icon: "bar-chart-2" as const, text: "5-category AI analysis" },
  { icon: "trending-up" as const, text: "Progress tracking over time" },
  { icon: "award" as const, text: "Badges & achievements" },
];

const ALL_ACCESS_EXTRAS = [
  { icon: "cpu" as const, text: "AI Coach with personalised tips" },
  { icon: "clipboard" as const, text: "Full Glow-Up Plan roadmap" },
  { icon: "star" as const, text: "Full Potential unlock" },
  { icon: "zap" as const, text: "Priority feature updates" },
];

interface PaywallScreenProps {
  visible: boolean;
  onClose: () => void;
}

export function PaywallScreen({ visible, onClose }: PaywallScreenProps) {
  const insets = useSafeAreaInsets();
  const { applyEntitlements, restorePurchases } = useApp();
  const [selected, setSelected] = useState<"scan" | "all">("all");
  const [loading, setLoading] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [success, setSuccess] = useState(false);

  const slideY = useSharedValue(900);
  const successScale = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      slideY.value = withSpring(0, { damping: 22, stiffness: 180 });
      setSelected("all");
      setSuccess(false);
      setLoading(false);
    } else {
      slideY.value = 900;
    }
  }, [visible]);

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: slideY.value }] }));
  const successStyle = useAnimatedStyle(() => ({ transform: [{ scale: successScale.value }], opacity: successScale.value }));

  const handlePurchase = async () => {
    if (loading || restoring) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setLoading(true);
    const productId = selected === "all" ? PRODUCT_IDS.allAccessYearly : PRODUCT_IDS.scanWeekly;
    try {
      const entitlements = await iapService.purchase(productId);
      applyEntitlements(entitlements);
      setLoading(false);
      setSuccess(true);
      successScale.value = withSpring(1, { damping: 12 });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTimeout(() => {
        onClose();
        router.push("/(tabs)/scan");
      }, 1800);
    } catch (err: any) {
      setLoading(false);
      if (err instanceof IAPCancelledError) return;
      if (err instanceof IAPUnavailableError) {
        Alert.alert("Not available", err.message);
      } else {
        Alert.alert("Purchase failed", err?.message ?? "Please try again later.");
      }
    }
  };

  const handleRestore = async () => {
    if (loading || restoring) return;
    setRestoring(true);
    try {
      const e = await restorePurchases();
      setRestoring(false);
      const any = e.isPro || e.isMultiMaxPro || e.isFullPotential;
      if (any) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert("Purchases restored", "Your previous purchases have been restored.", [
          { text: "OK", onPress: () => { onClose(); router.push("/(tabs)/scan"); } },
        ]);
      } else {
        Alert.alert("Nothing to restore", "We couldn't find any previous purchases on this Apple ID.");
      }
    } catch (err: any) {
      setRestoring(false);
      if (err instanceof IAPUnavailableError) {
        Alert.alert("Not available", err.message);
      } else {
        Alert.alert("Restore failed", err?.message ?? "Please try again later.");
      }
    }
  };

  const { display } = useProducts();
  const scanPriceInfo = display(PRODUCT_IDS.scanWeekly);
  const allPriceInfo = display(PRODUCT_IDS.allAccessYearly);

  const isAll = selected === "all";
  const accentColor = isAll ? "#F59E0B" : "#7C3AED";
  const btnLabel = loading
    ? "Processing..."
    : isAll
    ? `Unlock Everything — ${allPriceInfo.price}/yr`
    : `Unlock Scan Pro — ${scanPriceInfo.price}/wk`;

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <Animated.View
          style={[
            styles.sheet,
            { backgroundColor: "#0D0B18", paddingBottom: Platform.OS === "web" ? 36 : insets.bottom + 20 },
            sheetStyle,
          ]}
        >
          <View style={[styles.handle, { backgroundColor: "#2A2544" }]} />

          <Pressable style={styles.closeBtn} onPress={onClose}>
            <Feather name="x" size={20} color="rgba(255,255,255,0.4)" />
          </Pressable>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 22, paddingTop: 8 }}>

            <View style={styles.hero}>
              <View style={[styles.heroIcon, { backgroundColor: "#7C3AED22", borderColor: "#7C3AED44" }]}>
                <Feather name="camera" size={34} color="#7C3AED" />
              </View>
              <Text style={styles.heroTitle}>Start Your Glow-Up</Text>
              <Text style={styles.heroSub}>
                Choose your plan to unlock AI face scanning and start maximising your looks today.
              </Text>
            </View>

            <View style={styles.cards}>
              <Pressable
                style={[
                  styles.card,
                  {
                    borderColor: selected === "scan" ? "#7C3AED" : "#231E35",
                    backgroundColor: selected === "scan" ? "#7C3AED12" : "#12101A",
                    borderWidth: selected === "scan" ? 2 : 1.5,
                  },
                ]}
                onPress={() => { Haptics.selectionAsync(); setSelected("scan"); }}
              >
                <View style={styles.cardTop}>
                  <View style={[styles.cardIconWrap, { backgroundColor: "#7C3AED20" }]}>
                    <Feather name="camera" size={20} color="#7C3AED" />
                  </View>
                  <View style={styles.cardMeta}>
                    <Text style={styles.cardName}>Scan Pro</Text>
                    <Text style={styles.cardDesc}>Unlimited scans, cancel anytime</Text>
                  </View>
                  <View style={styles.cardPriceCol}>
                    <Text style={[styles.cardPrice, { color: selected === "scan" ? "#7C3AED" : "#fff" }]}>{scanPriceInfo.price}</Text>
                    <Text style={styles.cardPricePer}>/ week</Text>
                  </View>
                </View>

                <View style={styles.cardFeatures}>
                  {SCAN_FEATURES.map((f, i) => (
                    <View key={i} style={styles.featureRow}>
                      <Feather name="check" size={13} color="#7C3AED" />
                      <Text style={styles.featureText}>{f.text}</Text>
                    </View>
                  ))}
                </View>

                {selected === "scan" && (
                  <View style={[styles.selectedDot, { backgroundColor: "#7C3AED" }]}>
                    <Feather name="check" size={12} color="#fff" />
                  </View>
                )}
              </Pressable>

              <Pressable
                style={[
                  styles.card,
                  {
                    borderColor: selected === "all" ? "#F59E0B" : "#231E35",
                    backgroundColor: selected === "all" ? "#F59E0B0D" : "#12101A",
                    borderWidth: selected === "all" ? 2 : 1.5,
                  },
                ]}
                onPress={() => { Haptics.selectionAsync(); setSelected("all"); }}
              >
                <View style={[styles.bestValueBadge, { backgroundColor: "#F59E0B" }]}>
                  <Text style={styles.bestValueText}>⚡ BEST VALUE</Text>
                </View>

                <View style={[styles.cardTop, { marginTop: 10 }]}>
                  <View style={[styles.cardIconWrap, { backgroundColor: "#F59E0B20" }]}>
                    <Feather name="star" size={20} color="#F59E0B" />
                  </View>
                  <View style={styles.cardMeta}>
                    <Text style={styles.cardName}>All Access</Text>
                    <Text style={styles.cardDesc}>Everything, for a full year</Text>
                  </View>
                  <View style={styles.cardPriceCol}>
                    <Text style={[styles.cardPrice, { color: selected === "all" ? "#F59E0B" : "#fff" }]}>{allPriceInfo.price}</Text>
                    <Text style={styles.cardPricePer}>/ year</Text>
                  </View>
                </View>

                <View style={[styles.cardDivider, { backgroundColor: "#F59E0B22" }]} />

                <View style={styles.cardFeatures}>
                  <Text style={[styles.cardSectionLabel, { color: "#7C3AED" }]}>Everything in Scan Pro, plus:</Text>
                  {ALL_ACCESS_EXTRAS.map((f, i) => (
                    <View key={i} style={styles.featureRow}>
                      <Feather name="check" size={13} color="#F59E0B" />
                      <Text style={styles.featureText}>{f.text}</Text>
                    </View>
                  ))}
                </View>

                <View style={[styles.savingsPill, { backgroundColor: "#F59E0B22", borderColor: "#F59E0B44" }]}>
                  <Text style={[styles.savingsText, { color: "#F59E0B" }]}>Best value vs weekly</Text>
                </View>

                {selected === "all" && (
                  <View style={[styles.selectedDot, { backgroundColor: "#F59E0B" }]}>
                    <Feather name="check" size={12} color="#0D0B18" />
                  </View>
                )}
              </Pressable>
            </View>

            <View style={styles.cta}>
              {!success && (
                <View style={[styles.priceSummary, { borderColor: accentColor + "55", backgroundColor: accentColor + "10" }]}>
                  <Text style={[styles.priceSummaryTitle, { color: "#fff" }]}>
                    {isAll
                      ? `${allPriceInfo.price} per year, billed annually`
                      : `${scanPriceInfo.price} per week, billed weekly`}
                  </Text>
                  <Text style={styles.priceSummarySub}>
                    Auto-renews unless cancelled at least 24 hours before the period ends. Manage or cancel anytime in
                    your Apple ID Subscriptions settings.
                  </Text>
                  <View style={styles.priceLinkRow}>
                    <Pressable onPress={openTerms} hitSlop={8}>
                      <Text style={[styles.priceLink, { color: accentColor }]}>Terms of Service</Text>
                    </Pressable>
                    <Text style={styles.priceLinkDot}>·</Text>
                    <Pressable onPress={openPrivacy} hitSlop={8}>
                      <Text style={[styles.priceLink, { color: accentColor }]}>Privacy Policy</Text>
                    </Pressable>
                  </View>
                </View>
              )}

              {success ? (
                <Animated.View style={[styles.successBanner, successStyle]}>
                  <Feather name="check-circle" size={28} color="#22C55E" />
                  <Text style={styles.successText}>
                    {isAll ? "All Access Unlocked! 🎉" : "Scan Pro Unlocked! 🎉"}
                  </Text>
                </Animated.View>
              ) : (
                <Pressable
                  style={({ pressed }) => [
                    styles.purchaseBtn,
                    { backgroundColor: accentColor, opacity: (pressed || loading) ? 0.85 : 1 },
                  ]}
                  onPress={handlePurchase}
                  disabled={loading}
                >
                  <Feather name="zap" size={18} color={isAll ? "#0D0B18" : "#fff"} />
                  <Text style={[styles.purchaseBtnText, { color: isAll ? "#0D0B18" : "#fff" }]}>
                    {btnLabel}
                  </Text>
                </Pressable>
              )}

              <View style={styles.trustRow}>
                <View style={styles.trustItem}>
                  <Feather name="shield" size={13} color="rgba(255,255,255,0.35)" />
                  <Text style={styles.trustText}>Secure</Text>
                </View>
                <Text style={styles.trustDot}>·</Text>
                <View style={styles.trustItem}>
                  <Feather name="refresh-cw" size={13} color="rgba(255,255,255,0.35)" />
                  <Text style={styles.trustText}>Cancel anytime</Text>
                </View>
                <Text style={styles.trustDot}>·</Text>
                <View style={styles.trustItem}>
                  <Feather name="lock" size={13} color="rgba(255,255,255,0.35)" />
                  <Text style={styles.trustText}>Private</Text>
                </View>
              </View>

              <Pressable onPress={handleRestore} disabled={loading || restoring}>
                <Text style={styles.restoreText}>{restoring ? "Restoring…" : "Restore Purchases"}</Text>
              </Pressable>

              <SubscriptionDisclosure variant="subscription" accentColor="#A855F7" />

              <Pressable onPress={onClose}>
                <Text style={styles.skipText}>Maybe later</Text>
              </Pressable>
            </View>

          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.8)", justifyContent: "flex-end" },
  sheet: { borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingTop: 14, paddingHorizontal: 20, maxHeight: "94%" },
  handle: { width: 44, height: 4, borderRadius: 2, alignSelf: "center", marginBottom: 14 },
  closeBtn: { position: "absolute", top: 18, right: 18, padding: 8, zIndex: 10 },

  hero: { alignItems: "center", gap: 12, paddingTop: 4 },
  heroIcon: { width: 76, height: 76, borderRadius: 38, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  heroTitle: { fontSize: 26, fontWeight: "900", color: "#fff", letterSpacing: -0.5, textAlign: "center" },
  heroSub: { fontSize: 14, color: "rgba(255,255,255,0.5)", textAlign: "center", lineHeight: 21, maxWidth: 300 },

  cards: { gap: 14 },
  card: { borderRadius: 20, padding: 16, gap: 12, position: "relative", overflow: "hidden" },
  bestValueBadge: { position: "absolute", top: 0, left: 0, right: 0, paddingVertical: 5, alignItems: "center" },
  bestValueText: { color: "#0D0B18", fontSize: 10, fontWeight: "900", letterSpacing: 1 },
  cardTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  cardIconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  cardMeta: { flex: 1 },
  cardName: { color: "#fff", fontSize: 16, fontWeight: "800" },
  cardDesc: { color: "rgba(255,255,255,0.45)", fontSize: 12, marginTop: 2 },
  cardPriceCol: { alignItems: "flex-end" },
  cardPrice: { fontSize: 22, fontWeight: "900" },
  cardPricePer: { color: "rgba(255,255,255,0.4)", fontSize: 11, fontWeight: "600" },
  cardDivider: { height: 1 },
  cardSectionLabel: { fontSize: 11, fontWeight: "800", letterSpacing: 0.5, marginBottom: 4 },
  cardFeatures: { gap: 8 },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  featureText: { color: "rgba(255,255,255,0.7)", fontSize: 13, fontWeight: "500", flex: 1 },
  savingsPill: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6, alignSelf: "flex-start" },
  savingsText: { fontSize: 11, fontWeight: "700" },
  selectedDot: { position: "absolute", top: 12, right: 12, width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center" },

  cta: { gap: 14, alignItems: "center", paddingBottom: 4 },
  priceSummary: { width: "100%", borderRadius: 16, borderWidth: 1.5, padding: 14, gap: 6, alignItems: "center" },
  priceSummaryTitle: { fontSize: 14, fontWeight: "800", textAlign: "center" },
  priceSummarySub: { color: "rgba(255,255,255,0.55)", fontSize: 11.5, lineHeight: 16, textAlign: "center" },
  priceLinkRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
  priceLink: { fontSize: 12, fontWeight: "800", textDecorationLine: "underline" },
  priceLinkDot: { color: "rgba(255,255,255,0.35)", fontSize: 12 },
  purchaseBtn: { width: "100%", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 18, borderRadius: 18 },
  purchaseBtnText: { fontSize: 17, fontWeight: "900" },
  successBanner: { width: "100%", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 12, paddingVertical: 20, borderRadius: 18, backgroundColor: "#22C55E20", borderWidth: 1, borderColor: "#22C55E44" },
  successText: { color: "#22C55E", fontSize: 20, fontWeight: "800" },
  trustRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  trustItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  trustText: { color: "rgba(255,255,255,0.35)", fontSize: 11, fontWeight: "600" },
  trustDot: { color: "rgba(255,255,255,0.2)", fontSize: 12 },
  skipText: { color: "rgba(255,255,255,0.3)", fontSize: 13, fontWeight: "600", textDecorationLine: "underline" },
  restoreText: { color: "#A855F7", fontSize: 13, fontWeight: "700" },
  legalText: { color: "rgba(255,255,255,0.35)", fontSize: 10, lineHeight: 14, textAlign: "center", paddingHorizontal: 8 },
});
