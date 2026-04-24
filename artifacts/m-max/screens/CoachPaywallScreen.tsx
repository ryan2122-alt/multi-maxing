import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated as RNAnimated,
  Dimensions,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { SubscriptionDisclosure } from "@/components/SubscriptionDisclosure";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { useProducts } from "@/hooks/useProducts";
import { IAPCancelledError, IAPUnavailableError, iapService, PRODUCT_IDS } from "@/services/iap";

const { height: SCREEN_H } = Dimensions.get("window");

const FEATURES = [
  { icon: "🧠", text: "AI Coach for all 5 goals" },
  { icon: "📅", text: "Daily habit tracker with streaks & XP" },
  { icon: "📋", text: "7-day personalized glow-up schedule" },
  { icon: "💪", text: "Muscle gain & fat loss blueprints" },
  { icon: "✨", text: "Clear skin & jawline protocols" },
  { icon: "⚡", text: "New plans & coach sessions weekly" },
];

function GlowOrb() {
  const pulse = useSharedValue(1);
  const rotate = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(withTiming(1.18, { duration: 1800, easing: Easing.inOut(Easing.sin) }), -1, true);
    rotate.value = withRepeat(withTiming(360, { duration: 8000, easing: Easing.linear }), -1, false);
  }, [pulse, rotate]);

  const outerStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));
  const innerStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotate.value}deg` }] }));

  return (
    <View style={styles.orbContainer}>
      <Animated.View style={[styles.orbOuter, outerStyle]}>
        <Animated.View style={[styles.orbInner, innerStyle]}>
          <View style={styles.orbCore}>
            <Text style={styles.orbEmoji}>🧠</Text>
          </View>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

interface Props {
  visible: boolean;
  onClose: () => void;
}

export function CoachPaywallScreen({ visible, onClose }: Props) {
  const colors = useColors();
  const { applyEntitlements, restorePurchases } = useApp();
  const { display } = useProducts();
  const coachPrice = display(PRODUCT_IDS.coachPlanMonthly).price;
  const [purchasing, setPurchasing] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [success, setSuccess] = useState(false);
  const slideY = useRef(new RNAnimated.Value(SCREEN_H)).current;
  const successScale = useRef(new RNAnimated.Value(0)).current;

  const ACCENT = "#A855F7";
  const GOLD = "#F59E0B";

  useEffect(() => {
    if (visible) {
      setSuccess(false);
      setPurchasing(false);
      RNAnimated.spring(slideY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 60,
        friction: 10,
      }).start();
    } else {
      RNAnimated.timing(slideY, {
        toValue: SCREEN_H,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, slideY]);

  const handleSubscribe = async () => {
    if (purchasing || restoring) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setPurchasing(true);
    try {
      const e = await iapService.purchase(PRODUCT_IDS.coachPlanMonthly);
      applyEntitlements(e);
      setPurchasing(false);
      setSuccess(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      RNAnimated.spring(successScale, { toValue: 1, useNativeDriver: true, tension: 70, friction: 7 }).start();
      setTimeout(onClose, 1800);
    } catch (err: any) {
      setPurchasing(false);
      if (err instanceof IAPCancelledError) return;
      if (err instanceof IAPUnavailableError) Alert.alert("Not available", err.message);
      else Alert.alert("Purchase failed", err?.message ?? "Please try again later.");
    }
  };

  const handleRestore = async () => {
    if (purchasing || restoring) return;
    setRestoring(true);
    try {
      const e = await restorePurchases();
      setRestoring(false);
      const any = e.isPro || e.isMultiMaxPro || e.isFullPotential;
      if (any) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert("Purchases restored", "Your previous purchases have been restored.", [
          { text: "OK", onPress: onClose },
        ]);
      } else {
        Alert.alert("Nothing to restore", "We couldn't find any previous purchases on this Apple ID.");
      }
    } catch (err: any) {
      setRestoring(false);
      if (err instanceof IAPUnavailableError) Alert.alert("Not available", err.message);
      else Alert.alert("Restore failed", err?.message ?? "Please try again later.");
    }
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <RNAnimated.View
          style={[styles.sheet, { backgroundColor: "#0D0B18" }, { transform: [{ translateY: slideY }] }]}
          onStartShouldSetResponder={() => true}
        >
          {success ? (
            <View style={styles.successContainer}>
              <RNAnimated.Text style={[styles.successEmoji, { transform: [{ scale: successScale }] }]}>🎉</RNAnimated.Text>
              <Text style={[styles.successTitle, { color: "#fff" }]}>Coach + Plan Unlocked!</Text>
              <Text style={[styles.successSub, { color: "#aaa" }]}>Your AI Coach and glow-up plan are ready. Let's get to work.</Text>
            </View>
          ) : (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.content}
              bounces={false}
            >
              <View style={styles.handle} />

              <GlowOrb />

              <View style={styles.heroText}>
                <View style={[styles.badge, { backgroundColor: ACCENT + "22", borderColor: ACCENT + "55" }]}>
                  <Text style={styles.badgeEmoji}>⚡</Text>
                  <Text style={[styles.badgeLabel, { color: ACCENT }]}>COACH + PLAN BUNDLE</Text>
                </View>
                <Text style={[styles.heroTitle, { color: "#fff" }]}>Coach & Plan — Together</Text>
                <Text style={[styles.heroSub, { color: "#999" }]}>
                  Your AI Coach plus the full 7-day glow-up plan, habit tracking, and personalized blueprints — all in one.
                </Text>
              </View>

              <View style={[styles.featuresCard, { backgroundColor: "#16122A", borderColor: ACCENT + "33" }]}>
                {FEATURES.map((f, i) => (
                  <View key={i} style={[styles.featureRow, i < FEATURES.length - 1 && { borderBottomWidth: 1, borderBottomColor: "#231E35" }]}>
                    <Text style={styles.featureEmoji}>{f.icon}</Text>
                    <Text style={[styles.featureText, { color: "#e0e0e0" }]}>{f.text}</Text>
                    <Feather name="check" size={15} color={ACCENT} />
                  </View>
                ))}
              </View>

              <View style={[styles.priceCard, { backgroundColor: ACCENT + "18", borderColor: ACCENT + "66" }]}>
                <View style={styles.priceLeft}>
                  <Text style={[styles.priceAmount, { color: "#fff" }]}>{coachPrice}</Text>
                  <Text style={[styles.pricePer, { color: "#999" }]}> / month</Text>
                </View>
                <View style={[styles.bestValueTag, { backgroundColor: GOLD + "22", borderColor: GOLD + "55" }]}>
                  <Text style={[styles.bestValueText, { color: GOLD }]}>BEST VALUE</Text>
                </View>
              </View>

              <Pressable
                style={({ pressed }) => [
                  styles.cta,
                  { backgroundColor: ACCENT, opacity: pressed || purchasing ? 0.85 : 1 },
                ]}
                onPress={handleSubscribe}
                disabled={purchasing}
              >
                {purchasing ? (
                  <Text style={styles.ctaText}>Processing...</Text>
                ) : (
                  <>
                    <Text style={styles.ctaEmoji}>⚡</Text>
                    <Text style={styles.ctaText}>Get Coach + Plan · {coachPrice}/mo</Text>
                  </>
                )}
              </Pressable>

              <Text style={[styles.fine, { color: "#666" }]}>
                Cancel anytime · Billed monthly · Secure payment
              </Text>
            </ScrollView>
          )}
        </RNAnimated.View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.75)", justifyContent: "flex-end" },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: SCREEN_H * 0.9, overflow: "hidden" },
  content: { paddingBottom: 48, alignItems: "center", gap: 22, paddingHorizontal: 24 },
  handle: { width: 40, height: 4, backgroundColor: "#333", borderRadius: 2, marginTop: 12, marginBottom: 4 },
  orbContainer: { alignItems: "center", justifyContent: "center", width: 120, height: 120, marginTop: 8 },
  orbOuter: { width: 110, height: 110, borderRadius: 55, backgroundColor: "#A855F720", alignItems: "center", justifyContent: "center" },
  orbInner: { width: 80, height: 80, borderRadius: 40, backgroundColor: "#A855F740", alignItems: "center", justifyContent: "center" },
  orbCore: { width: 56, height: 56, borderRadius: 28, backgroundColor: "#A855F7", alignItems: "center", justifyContent: "center" },
  orbEmoji: { fontSize: 28 },
  heroText: { alignItems: "center", gap: 10 },
  badge: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  badgeEmoji: { fontSize: 13 },
  badgeLabel: { fontSize: 11, fontWeight: "800", letterSpacing: 1.2 },
  heroTitle: { fontSize: 26, fontWeight: "900", textAlign: "center", letterSpacing: -0.5 },
  heroSub: { fontSize: 14, textAlign: "center", lineHeight: 21 },
  featuresCard: { width: "100%", borderRadius: 18, borderWidth: 1, overflow: "hidden" },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 18, paddingVertical: 14 },
  featureEmoji: { fontSize: 18, width: 24, textAlign: "center" },
  featureText: { flex: 1, fontSize: 14, fontWeight: "500" },
  priceCard: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", width: "100%", borderRadius: 16, borderWidth: 1.5, padding: 18 },
  priceLeft: { flexDirection: "row", alignItems: "baseline" },
  priceAmount: { fontSize: 32, fontWeight: "900" },
  pricePer: { fontSize: 15, fontWeight: "600" },
  bestValueTag: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 10, borderWidth: 1 },
  bestValueText: { fontSize: 11, fontWeight: "800", letterSpacing: 0.8 },
  cta: { width: "100%", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 18, borderRadius: 30 },
  ctaEmoji: { fontSize: 18 },
  ctaText: { color: "#fff", fontSize: 17, fontWeight: "800" },
  fine: { fontSize: 12, textAlign: "center" },
  successContainer: { height: 340, alignItems: "center", justifyContent: "center", gap: 16, padding: 32 },
  successEmoji: { fontSize: 64 },
  successTitle: { fontSize: 22, fontWeight: "900", textAlign: "center" },
  successSub: { fontSize: 15, textAlign: "center" },
});
