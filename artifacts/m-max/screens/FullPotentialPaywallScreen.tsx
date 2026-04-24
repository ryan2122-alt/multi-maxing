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
import { useProducts } from "@/hooks/useProducts";
import { IAPCancelledError, IAPUnavailableError, iapService, PRODUCT_IDS } from "@/services/iap";

const { height: SCREEN_H } = Dimensions.get("window");
const ACCENT = "#F59E0B";

const PLAN_PHASES = [
  {
    weeks: "Week 1–4",
    title: "Foundation",
    icon: "🧱",
    color: "#7C3AED",
    tasks: ["Mewing & jaw exercises daily", "SPF + double cleanse routine", "8h sleep + cold compress eyes"],
  },
  {
    weeks: "Week 5–8",
    title: "Acceleration",
    icon: "⚡",
    color: "#F59E0B",
    tasks: ["Add retinol 2× / week", "Hair texture + modern cut", "Posture correction routine"],
  },
  {
    weeks: "Week 9–12",
    title: "Peak Form",
    icon: "🏆",
    color: "#22C55E",
    tasks: ["Dermaplaning / skin treatment", "Style upgrade: wardrobe edit", "Re-scan & track your new score"],
  },
];

const FEATURES = [
  { icon: "trending-up" as const, text: "Your true ceiling score revealed" },
  { icon: "calendar" as const, text: "Full 90-day step-by-step roadmap" },
  { icon: "target" as const, text: "Category-by-category max scores" },
  { icon: "zap" as const, text: "Daily habit templates per phase" },
  { icon: "award" as const, text: "Benchmark vs top 10% globally" },
];

function PulseOrb() {
  const scale = useSharedValue(1);
  const glow = useSharedValue(0.5);
  useEffect(() => {
    scale.value = withRepeat(withTiming(1.15, { duration: 1400, easing: Easing.inOut(Easing.sin) }), -1, true);
    glow.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, []);
  const orbStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <View style={styles.orbWrap}>
      <Animated.View style={[styles.orbOuter, orbStyle]}>
        <View style={styles.orbInner}>
          <Text style={styles.orbEmoji}>🗓️</Text>
        </View>
      </Animated.View>
    </View>
  );
}

function PayButton({ onPress, purchasing, price }: { onPress: () => void; purchasing: boolean; price: string }) {
  const scale = useSharedValue(1);
  useEffect(() => {
    if (!purchasing) {
      scale.value = withRepeat(
        withSequence(withTiming(1.03, { duration: 800 }), withTiming(1, { duration: 800 })),
        -1, false
      );
    } else {
      scale.value = 1;
    }
  }, [purchasing]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[{ width: "100%" }, style]}>
      <Pressable
        style={({ pressed }) => [styles.cta, { opacity: pressed || purchasing ? 0.85 : 1 }]}
        onPress={onPress}
        disabled={purchasing}
      >
        {purchasing ? (
          <Text style={styles.ctaText}>Processing…</Text>
        ) : (
          <>
            <Feather name="unlock" size={18} color="#0D0B18" />
            <Text style={styles.ctaText}>Get My 90-Day Plan · {price}</Text>
          </>
        )}
      </Pressable>
    </Animated.View>
  );
}

interface Props {
  visible: boolean;
  onClose: () => void;
  currentScore: number;
}

export function FullPotentialPaywallScreen({ visible, onClose, currentScore }: Props) {
  const { applyEntitlements, restorePurchases } = useApp();
  const { display } = useProducts();
  const fullPotentialPrice = display(PRODUCT_IDS.fullPotentialLifetime).price;
  const [purchasing, setPurchasing] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [success, setSuccess] = useState(false);
  const slideY = useRef(new RNAnimated.Value(SCREEN_H)).current;
  const successScale = useRef(new RNAnimated.Value(0)).current;

  const potentialScore = Math.min(9.8, parseFloat((currentScore + 1.5).toFixed(1)));

  useEffect(() => {
    if (visible) {
      setSuccess(false);
      setPurchasing(false);
      RNAnimated.spring(slideY, { toValue: 0, useNativeDriver: true, tension: 60, friction: 10 }).start();
    } else {
      RNAnimated.timing(slideY, { toValue: SCREEN_H, duration: 250, useNativeDriver: true }).start();
    }
  }, [visible]);

  const handlePurchase = async () => {
    if (purchasing || restoring) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setPurchasing(true);
    try {
      const e = await iapService.purchase(PRODUCT_IDS.fullPotentialLifetime);
      applyEntitlements(e);
      setPurchasing(false);
      setSuccess(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      RNAnimated.spring(successScale, { toValue: 1, useNativeDriver: true, tension: 70, friction: 7 }).start();
      setTimeout(onClose, 2200);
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
      <Pressable style={styles.backdrop} onPress={purchasing ? undefined : onClose}>
        <RNAnimated.View
          style={[styles.sheet, { transform: [{ translateY: slideY }] }]}
          onStartShouldSetResponder={() => true}
        >
          {success ? (
            <View style={styles.successBox}>
              <RNAnimated.Text style={[styles.successEmoji, { transform: [{ scale: successScale }] }]}>🎉</RNAnimated.Text>
              <Text style={styles.successTitle}>90-Day Plan Unlocked!</Text>
              <Text style={styles.successSub}>Your personalised roadmap is ready in Results.</Text>
            </View>
          ) : (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.content}
              bounces={false}
            >
              <View style={styles.handle} />
              <PulseOrb />

              {/* badge */}
              <View style={styles.badge}>
                <Text style={styles.badgeEmoji}>⚡</Text>
                <Text style={styles.badgeLabel}>FULL POTENTIAL · 90-DAY PLAN</Text>
              </View>

              <Text style={styles.heroTitle}>Your True Ceiling Score</Text>
              <Text style={styles.heroSub}>
                Based on your scan, you have real room to grow. Here's exactly how to get there in 90 days.
              </Text>

              {/* score teaser */}
              <View style={styles.scoreTeaser}>
                <View style={styles.scoreSide}>
                  <Text style={styles.scoreLabel}>Today</Text>
                  <Text style={styles.scoreVal}>{currentScore.toFixed(1)}</Text>
                </View>
                <View style={styles.scoreArrow}>
                  <Feather name="arrow-right" size={22} color={ACCENT} />
                </View>
                <View style={styles.scoreSide}>
                  <Text style={[styles.scoreLabel, { color: ACCENT }]}>90 Days</Text>
                  <Text style={[styles.scorePotential]}>{potentialScore.toFixed(1)}+</Text>
                </View>
              </View>

              {/* 90-day phases */}
              <View style={styles.phasesWrap}>
                <Text style={styles.phasesTitle}>Your 90-Day Roadmap</Text>
                {PLAN_PHASES.map((phase, i) => (
                  <View key={i} style={[styles.phaseCard, { borderColor: phase.color + "44" }]}>
                    <View style={styles.phaseHeader}>
                      <View style={[styles.phaseIconWrap, { backgroundColor: phase.color + "22" }]}>
                        <Text style={styles.phaseIcon}>{phase.icon}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.phaseWeeks, { color: phase.color }]}>{phase.weeks}</Text>
                        <Text style={styles.phaseTitle}>{phase.title}</Text>
                      </View>
                      <View style={[styles.phaseBadge, { backgroundColor: phase.color + "22" }]}>
                        <Text style={[styles.phaseBadgeText, { color: phase.color }]}>Phase {i + 1}</Text>
                      </View>
                    </View>
                    {phase.tasks.map((task, j) => (
                      <View key={j} style={styles.phaseTask}>
                        <View style={[styles.phaseCheck, { backgroundColor: phase.color + "22", borderColor: phase.color + "44" }]}>
                          <Feather name="check" size={10} color={phase.color} />
                        </View>
                        <Text style={styles.phaseTaskText}>{task}</Text>
                      </View>
                    ))}
                  </View>
                ))}
              </View>

              {/* features */}
              <View style={styles.featureList}>
                {FEATURES.map((f, i) => (
                  <View key={i} style={[styles.featureRow, i < FEATURES.length - 1 && styles.featureBorder]}>
                    <View style={styles.featureIconWrap}>
                      <Feather name={f.icon} size={14} color={ACCENT} />
                    </View>
                    <Text style={styles.featureText}>{f.text}</Text>
                    <Feather name="check-circle" size={14} color={ACCENT} />
                  </View>
                ))}
              </View>

              {/* price */}
              <View style={styles.priceCard}>
                <Text style={styles.priceAmount}>{fullPotentialPrice}</Text>
                <Text style={styles.priceLabel}> · one-time, no subscription</Text>
              </View>

              <PayButton onPress={handlePurchase} purchasing={purchasing} price={fullPotentialPrice} />

              <Pressable onPress={handleRestore} disabled={purchasing || restoring}>
                <Text style={styles.restoreText}>{restoring ? "Restoring…" : "Restore Purchases"}</Text>
              </Pressable>

              <Text style={styles.fine}>One-time · No subscription · Instant access</Text>
              <SubscriptionDisclosure variant="oneTime" accentColor="#F59E0B" />
            </ScrollView>
          )}
        </RNAnimated.View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.80)", justifyContent: "flex-end" },
  sheet: { backgroundColor: "#0D0B18", borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: SCREEN_H * 0.92, overflow: "hidden" },
  content: { paddingBottom: 48, alignItems: "center", gap: 18, paddingHorizontal: 22 },
  handle: { width: 40, height: 4, backgroundColor: "#333", borderRadius: 2, marginTop: 14, marginBottom: 2 },

  orbWrap: { alignItems: "center", justifyContent: "center", width: 100, height: 100 },
  orbOuter: { width: 90, height: 90, borderRadius: 45, backgroundColor: "#F59E0B18", alignItems: "center", justifyContent: "center" },
  orbInner: { width: 64, height: 64, borderRadius: 32, backgroundColor: ACCENT, alignItems: "center", justifyContent: "center" },
  orbEmoji: { fontSize: 28 },

  badge: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: ACCENT + "1A", borderWidth: 1, borderColor: ACCENT + "55" },
  badgeEmoji: { fontSize: 12 },
  badgeLabel: { fontSize: 10, fontWeight: "900", letterSpacing: 1.2, color: ACCENT },

  heroTitle: { color: "#fff", fontSize: 26, fontWeight: "900", textAlign: "center", letterSpacing: -0.5 },
  heroSub: { color: "#888", fontSize: 14, textAlign: "center", lineHeight: 21 },

  scoreTeaser: { flexDirection: "row", alignItems: "center", width: "100%", borderRadius: 18, borderWidth: 1.5, borderColor: ACCENT + "44", backgroundColor: ACCENT + "0D", padding: 20 },
  scoreSide: { flex: 1, alignItems: "center", gap: 4 },
  scoreArrow: { paddingHorizontal: 12 },
  scoreLabel: { fontSize: 12, fontWeight: "700", letterSpacing: 0.5, color: "#888" },
  scoreVal: { fontSize: 38, fontWeight: "900", color: "#fff" },
  scorePotential: { fontSize: 38, fontWeight: "900", color: ACCENT },

  phasesWrap: { width: "100%", gap: 10 },
  phasesTitle: { color: "#fff", fontSize: 15, fontWeight: "900", letterSpacing: -0.2 },
  phaseCard: { borderRadius: 16, borderWidth: 1, backgroundColor: "#14121F", padding: 14, gap: 10 },
  phaseHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  phaseIconWrap: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  phaseIcon: { fontSize: 18 },
  phaseWeeks: { fontSize: 11, fontWeight: "800", letterSpacing: 0.3 },
  phaseTitle: { color: "#fff", fontSize: 15, fontWeight: "900" },
  phaseBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  phaseBadgeText: { fontSize: 10, fontWeight: "800" },
  phaseTask: { flexDirection: "row", alignItems: "center", gap: 10 },
  phaseCheck: { width: 20, height: 20, borderRadius: 10, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  phaseTaskText: { color: "#ccc", fontSize: 13, flex: 1, lineHeight: 18 },

  featureList: { width: "100%", borderRadius: 16, borderWidth: 1, borderColor: ACCENT + "33", backgroundColor: "#16122A", overflow: "hidden" },
  featureBorder: { borderBottomWidth: 1, borderBottomColor: "#231E35" },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 13 },
  featureIconWrap: { width: 28, height: 28, borderRadius: 14, backgroundColor: ACCENT + "18", alignItems: "center", justifyContent: "center" },
  featureText: { flex: 1, color: "#ddd", fontSize: 13, fontWeight: "500" },

  priceCard: { flexDirection: "row", alignItems: "baseline", justifyContent: "center", width: "100%", borderRadius: 16, borderWidth: 1.5, borderColor: ACCENT + "66", backgroundColor: ACCENT + "14", paddingVertical: 14 },
  priceAmount: { fontSize: 28, fontWeight: "900", color: "#fff" },
  priceLabel: { fontSize: 13, fontWeight: "600", color: "#888" },

  cta: { width: "100%", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 18, borderRadius: 30, backgroundColor: ACCENT },
  ctaText: { color: "#0D0B18", fontSize: 17, fontWeight: "900" },

  fine: { fontSize: 12, color: "#555" },

  successBox: { height: 340, alignItems: "center", justifyContent: "center", gap: 16, padding: 32 },
  restoreText: { color: "#F59E0B", fontSize: 13, fontWeight: "700", textAlign: "center", paddingVertical: 4 },
  successEmoji: { fontSize: 72 },
  successTitle: { color: "#fff", fontSize: 24, fontWeight: "900", textAlign: "center" },
  successSub: { color: "#888", fontSize: 15, textAlign: "center", lineHeight: 22 },
});
