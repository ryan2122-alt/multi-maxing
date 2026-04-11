import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Modal,
  Platform,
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
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const PLANS = [
  {
    id: "weekly",
    label: "Weekly",
    price: "$6.99",
    per: "/ week",
    badge: null,
    color: "#7C3AED",
    allAccess: false,
  },
  {
    id: "monthly",
    label: "Monthly",
    price: "$14.99",
    per: "/ month",
    badge: "POPULAR",
    color: "#A78BFA",
    allAccess: false,
  },
  {
    id: "yearly",
    label: "All Access",
    price: "$59.99",
    per: "/ year",
    badge: "EVERYTHING",
    color: "#F59E0B",
    allAccess: true,
  },
];

const PRO_FEATURES = [
  { icon: "camera" as const, label: "Unlimited face scans", sub: "Scan as often as you like" },
  { icon: "bar-chart-2" as const, label: "Full category analysis", sub: "Symmetry, Jawline, Skin, Eyes, Hair" },
  { icon: "trending-up" as const, label: "Progress tracking", sub: "View your glow-up over time" },
  { icon: "star" as const, label: "Personalized glow-up plan", sub: "AI-matched daily tips for your scores" },
  { icon: "award" as const, label: "All badges & achievements", sub: "Full gamification unlocked" },
  { icon: "zap" as const, label: "Priority improvements", sub: "Weekly updated tip library" },
];

function GlowOrb({ color }: { color: string }) {
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.value = withRepeat(withTiming(1.15, { duration: 2000, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [scale]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return <Animated.View style={[styles.glowOrb, { backgroundColor: color + "30" }, style]} pointerEvents="none" />;
}

interface PaywallScreenProps {
  visible: boolean;
  onClose: () => void;
}

export function PaywallScreen({ visible, onClose }: PaywallScreenProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { unlockPro, unlockAllAccess } = useApp();
  const [selected, setSelected] = useState("monthly");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const slideY = useSharedValue(800);
  const successScale = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      slideY.value = withSpring(0, { damping: 22, stiffness: 180 });
    } else {
      slideY.value = 800;
      setSuccess(false);
    }
  }, [visible, slideY]);

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: slideY.value }] }));
  const successStyle = useAnimatedStyle(() => ({ transform: [{ scale: successScale.value }], opacity: successScale.value }));

  const handleSubscribe = () => {
    if (loading) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      successScale.value = withSpring(1, { damping: 12 });
      if (selected === "yearly") {
        unlockAllAccess();
      } else {
        unlockPro();
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTimeout(() => {
        onClose();
        router.push("/(tabs)/scan");
      }, 1800);
    }, 1400);
  };

  const selectedPlan = PLANS.find((p) => p.id === selected) ?? PLANS[1];

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <Animated.View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.background,
              paddingBottom: Platform.OS === "web" ? 40 : insets.bottom + 24,
            },
            sheetStyle,
          ]}
        >
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          <Pressable style={styles.closeBtn} onPress={onClose}>
            <Feather name="x" size={20} color={colors.mutedForeground} />
          </Pressable>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 24 }}>
            <View style={styles.hero}>
              <GlowOrb color={colors.primary} />
              <View style={[styles.crownWrap, { backgroundColor: colors.primary + "20", borderColor: colors.primary + "40" }]}>
                <Feather name="star" size={36} color={colors.primary} />
              </View>
              <Text style={[styles.heroTitle, { color: colors.foreground }]}>Unlock M-Max Pro</Text>
              <Text style={[styles.heroSub, { color: colors.mutedForeground }]}>
                You've used your free scan. Upgrade to keep improving.
              </Text>
            </View>

            <View style={styles.features}>
              {PRO_FEATURES.map((f, i) => (
                <View key={i} style={styles.featureRow}>
                  <View style={[styles.featureIcon, { backgroundColor: colors.primary + "20" }]}>
                    <Feather name={f.icon} size={16} color={colors.primary} />
                  </View>
                  <View style={styles.featureMeta}>
                    <Text style={[styles.featureLabel, { color: colors.foreground }]}>{f.label}</Text>
                    <Text style={[styles.featureSub, { color: colors.mutedForeground }]}>{f.sub}</Text>
                  </View>
                  <Feather name="check" size={16} color={colors.success} />
                </View>
              ))}
            </View>

            <View style={styles.plans}>
              {PLANS.map((plan) => {
                const isSelected = plan.id === selected;
                return (
                  <Pressable
                    key={plan.id}
                    style={[
                      styles.planCard,
                      {
                        backgroundColor: isSelected ? plan.color + "18" : colors.card,
                        borderColor: isSelected ? plan.color : colors.border,
                        borderWidth: isSelected ? 2 : 1,
                      },
                    ]}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setSelected(plan.id);
                    }}
                  >
                    {plan.badge && (
                      <View style={[styles.planBadge, { backgroundColor: plan.color }]}>
                        <Text style={styles.planBadgeText}>{plan.badge}</Text>
                      </View>
                    )}
                    <Text style={[styles.planLabel, { color: isSelected ? plan.color : colors.mutedForeground }]}>{plan.label}</Text>
                    <View style={styles.planPriceRow}>
                      <Text style={[styles.planPrice, { color: isSelected ? plan.color : colors.foreground }]}>{plan.price}</Text>
                      <Text style={[styles.planPer, { color: colors.mutedForeground }]}>{plan.per}</Text>
                    </View>
                    {isSelected && (
                      <View style={[styles.planCheck, { backgroundColor: plan.color }]}>
                        <Feather name="check" size={11} color="#fff" />
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.ctaBlock}>
              {success ? (
                <Animated.View style={[styles.successBanner, { backgroundColor: colors.success + "20", borderColor: colors.success + "40" }, successStyle]}>
                  <Feather name="check-circle" size={28} color={colors.success} />
                  <Text style={[styles.successText, { color: colors.success }]}>
                    {selected === "yearly" ? "All Access Unlocked! 🎉" : "Pro Unlocked!"}
                  </Text>
                </Animated.View>
              ) : (
                <>
                  {selected === "yearly" && (
                    <View style={[styles.allAccessNote, { backgroundColor: "#F59E0B18", borderColor: "#F59E0B44" }]}>
                      <Text style={[styles.allAccessText, { color: "#F59E0B" }]}>
                        ✨ Includes Scan Pro + AI Coach + Glow-Up Plan + Full Potential
                      </Text>
                    </View>
                  )}
                  <Pressable
                    style={({ pressed }) => [
                      styles.subscribeBtn,
                      { backgroundColor: selectedPlan.color, opacity: (pressed || loading) ? 0.85 : 1 },
                    ]}
                    onPress={handleSubscribe}
                    disabled={loading}
                  >
                    {loading ? (
                      <Text style={styles.subscribeBtnText}>Processing...</Text>
                    ) : (
                      <>
                        <Feather name="zap" size={18} color={selected === "yearly" ? "#0D0B18" : "#fff"} />
                        <Text style={[styles.subscribeBtnText, selected === "yearly" && { color: "#0D0B18" }]}>
                          {selected === "yearly" ? `Unlock Everything — $59.99/yr` : `Start ${selectedPlan.label} — ${selectedPlan.price}`}
                        </Text>
                      </>
                    )}
                  </Pressable>
                </>
              )}

              <Text style={[styles.trialNote, { color: colors.mutedForeground }]}>
                Cancel anytime · No commitment · Secure payment
              </Text>

              <Pressable onPress={onClose}>
                <Text style={[styles.skipText, { color: colors.mutedForeground }]}>Maybe later</Text>
              </Pressable>
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.75)", justifyContent: "flex-end" },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 16, paddingHorizontal: 24, maxHeight: "92%" },
  handle: { width: 44, height: 4, borderRadius: 2, alignSelf: "center", marginBottom: 16 },
  closeBtn: { position: "absolute", top: 20, right: 20, padding: 8, zIndex: 10 },
  hero: { alignItems: "center", gap: 14, paddingTop: 8, position: "relative" },
  glowOrb: { position: "absolute", width: 180, height: 180, borderRadius: 90, top: -20 },
  crownWrap: { width: 80, height: 80, borderRadius: 40, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  heroTitle: { fontSize: 26, fontWeight: "900", letterSpacing: -0.5, textAlign: "center" },
  heroSub: { fontSize: 15, textAlign: "center", lineHeight: 22 },
  features: { gap: 14 },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  featureIcon: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  featureMeta: { flex: 1 },
  featureLabel: { fontSize: 15, fontWeight: "700" },
  featureSub: { fontSize: 12, marginTop: 2 },
  plans: { flexDirection: "row", gap: 10 },
  planCard: { flex: 1, borderRadius: 16, padding: 14, gap: 4, alignItems: "center", position: "relative", overflow: "hidden" },
  planBadge: { position: "absolute", top: 0, left: 0, right: 0, paddingVertical: 4, alignItems: "center" },
  planBadgeText: { color: "#fff", fontSize: 9, fontWeight: "800", letterSpacing: 0.5 },
  planLabel: { fontSize: 12, fontWeight: "700", marginTop: 18 },
  planPriceRow: { flexDirection: "column", alignItems: "center" },
  planPrice: { fontSize: 20, fontWeight: "900" },
  planPer: { fontSize: 11, fontWeight: "600" },
  planCheck: { width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center", marginTop: 4 },
  ctaBlock: { gap: 14, alignItems: "center", paddingBottom: 8 },
  subscribeBtn: { width: "100%", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 18, borderRadius: 18 },
  subscribeBtnText: { color: "#fff", fontSize: 17, fontWeight: "800" },
  successBanner: { width: "100%", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 12, paddingVertical: 20, borderRadius: 18, borderWidth: 1 },
  successText: { fontSize: 20, fontWeight: "800" },
  trialNote: { fontSize: 12, textAlign: "center" },
  skipText: { fontSize: 14, fontWeight: "600", textDecorationLine: "underline", textDecorationStyle: "dotted" },
  allAccessNote: { width: "100%", borderRadius: 12, borderWidth: 1, padding: 12, alignItems: "center" },
  allAccessText: { fontSize: 13, fontWeight: "700", textAlign: "center" },
});
