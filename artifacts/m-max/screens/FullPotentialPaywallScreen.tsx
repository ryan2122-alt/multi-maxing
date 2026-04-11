import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import {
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
  withTiming,
} from "react-native-reanimated";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const { height: SCREEN_H } = Dimensions.get("window");
const ACCENT = "#F59E0B";

const POTENTIAL_FEATURES = [
  { icon: "📈", text: "See your true potential score (8.5+)" },
  { icon: "🎯", text: "Targeted improvement roadmap for each feature" },
  { icon: "💡", text: "Advanced tips to reach your peak look" },
  { icon: "🔬", text: "Deep analysis: bone structure & proportions" },
  { icon: "⭐", text: "Compared against top 10% benchmarks" },
];

function PulseOrb() {
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.value = withRepeat(withTiming(1.2, { duration: 1600, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [scale]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <View style={styles.orbWrap}>
      <Animated.View style={[styles.orbOuter, style]}>
        <View style={styles.orbInner}>
          <Text style={styles.orbEmoji}>🔓</Text>
        </View>
      </Animated.View>
    </View>
  );
}

interface Props {
  visible: boolean;
  onClose: () => void;
  currentScore: number;
}

export function FullPotentialPaywallScreen({ visible, onClose, currentScore }: Props) {
  const colors = useColors();
  const { unlockFullPotential } = useApp();
  const [purchasing, setPurchasing] = useState(false);
  const [success, setSuccess] = useState(false);
  const slideY = useRef(new RNAnimated.Value(SCREEN_H)).current;
  const successScale = useRef(new RNAnimated.Value(0)).current;

  const potentialScore = Math.min(9.8, parseFloat((currentScore + 1.3 + Math.random() * 0.5).toFixed(1)));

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
      RNAnimated.timing(slideY, { toValue: SCREEN_H, duration: 280, useNativeDriver: true }).start();
    }
  }, [visible, slideY]);

  const handlePurchase = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setPurchasing(true);
    setTimeout(() => {
      unlockFullPotential();
      setPurchasing(false);
      setSuccess(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      RNAnimated.spring(successScale, { toValue: 1, useNativeDriver: true, tension: 70, friction: 7 }).start();
      setTimeout(onClose, 1800);
    }, 1500);
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <RNAnimated.View
          style={[styles.sheet, { backgroundColor: "#0D0B18" }, { transform: [{ translateY: slideY }] }]}
          onStartShouldSetResponder={() => true}
        >
          {success ? (
            <View style={styles.successBox}>
              <RNAnimated.Text style={[styles.successEmoji, { transform: [{ scale: successScale }] }]}>🎉</RNAnimated.Text>
              <Text style={[styles.successTitle, { color: "#fff" }]}>Full Potential Unlocked!</Text>
              <Text style={[styles.successSub, { color: "#aaa" }]}>Your true score and full analysis are ready.</Text>
            </View>
          ) : (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.content}
              bounces={false}
            >
              <View style={styles.handle} />
              <PulseOrb />

              <View style={[styles.badge, { backgroundColor: ACCENT + "22", borderColor: ACCENT + "55" }]}>
                <Text style={styles.badgeEmoji}>⭐</Text>
                <Text style={[styles.badgeLabel, { color: ACCENT }]}>UNLOCK FULL POTENTIAL</Text>
              </View>

              <Text style={[styles.heroTitle, { color: "#fff" }]}>See Your True Score</Text>
              <Text style={[styles.heroSub, { color: "#999" }]}>
                Your scan shows you can reach significantly higher. Unlock the full analysis to see exactly how.
              </Text>

              <View style={[styles.scoreTeaser, { borderColor: ACCENT + "44", backgroundColor: ACCENT + "0D" }]}>
                <View style={styles.scoreSide}>
                  <Text style={[styles.scoreLabel, { color: "#888" }]}>Current</Text>
                  <Text style={[styles.scoreVal, { color: "#fff" }]}>{currentScore.toFixed(1)}</Text>
                </View>
                <View style={styles.scoreArrow}>
                  <Feather name="arrow-right" size={22} color={ACCENT} />
                </View>
                <View style={styles.scoreSide}>
                  <Text style={[styles.scoreLabel, { color: ACCENT }]}>Potential</Text>
                  <Text style={[styles.scorePotential, { color: ACCENT }]}>{potentialScore.toFixed(1)}+</Text>
                </View>
              </View>

              <View style={[styles.featureList, { backgroundColor: "#16122A", borderColor: ACCENT + "33" }]}>
                {POTENTIAL_FEATURES.map((f, i) => (
                  <View
                    key={i}
                    style={[styles.featureRow, i < POTENTIAL_FEATURES.length - 1 && { borderBottomWidth: 1, borderBottomColor: "#231E35" }]}
                  >
                    <Text style={styles.featureEmoji}>{f.icon}</Text>
                    <Text style={[styles.featureText, { color: "#e0e0e0" }]}>{f.text}</Text>
                    <Feather name="check" size={14} color={ACCENT} />
                  </View>
                ))}
              </View>

              <View style={[styles.priceCard, { backgroundColor: ACCENT + "18", borderColor: ACCENT + "66" }]}>
                <Text style={[styles.priceAmount, { color: "#fff" }]}>$5.99</Text>
                <Text style={[styles.priceLabel, { color: "#888" }]}> one-time purchase</Text>
              </View>

              <Pressable
                style={({ pressed }) => [styles.cta, { backgroundColor: ACCENT, opacity: pressed || purchasing ? 0.85 : 1 }]}
                onPress={handlePurchase}
                disabled={purchasing}
              >
                <Text style={styles.ctaText}>{purchasing ? "Unlocking..." : "Unlock Full Potential · $5.99"}</Text>
              </Pressable>

              <Text style={[styles.fine, { color: "#555" }]}>One-time · No subscription · Instant access</Text>
            </ScrollView>
          )}
        </RNAnimated.View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.78)", justifyContent: "flex-end" },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: SCREEN_H * 0.88, overflow: "hidden" },
  content: { paddingBottom: 44, alignItems: "center", gap: 20, paddingHorizontal: 24 },
  handle: { width: 40, height: 4, backgroundColor: "#333", borderRadius: 2, marginTop: 12, marginBottom: 4 },
  orbWrap: { alignItems: "center", justifyContent: "center", width: 110, height: 110, marginTop: 4 },
  orbOuter: { width: 100, height: 100, borderRadius: 50, backgroundColor: "#F59E0B18", alignItems: "center", justifyContent: "center" },
  orbInner: { width: 68, height: 68, borderRadius: 34, backgroundColor: "#F59E0B", alignItems: "center", justifyContent: "center" },
  orbEmoji: { fontSize: 32 },
  badge: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  badgeEmoji: { fontSize: 13 },
  badgeLabel: { fontSize: 11, fontWeight: "800", letterSpacing: 1.2 },
  heroTitle: { fontSize: 26, fontWeight: "900", textAlign: "center", letterSpacing: -0.5 },
  heroSub: { fontSize: 14, textAlign: "center", lineHeight: 21 },
  scoreTeaser: { flexDirection: "row", alignItems: "center", width: "100%", borderRadius: 18, borderWidth: 1.5, padding: 20, gap: 0 },
  scoreSide: { flex: 1, alignItems: "center", gap: 4 },
  scoreArrow: { paddingHorizontal: 12 },
  scoreLabel: { fontSize: 12, fontWeight: "700", letterSpacing: 0.5 },
  scoreVal: { fontSize: 36, fontWeight: "900" },
  scorePotential: { fontSize: 36, fontWeight: "900" },
  featureList: { width: "100%", borderRadius: 18, borderWidth: 1, overflow: "hidden" },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 18, paddingVertical: 14 },
  featureEmoji: { fontSize: 18, width: 24, textAlign: "center" },
  featureText: { flex: 1, fontSize: 14, fontWeight: "500" },
  priceCard: { flexDirection: "row", alignItems: "baseline", justifyContent: "center", width: "100%", borderRadius: 16, borderWidth: 1.5, paddingVertical: 16 },
  priceAmount: { fontSize: 30, fontWeight: "900" },
  priceLabel: { fontSize: 14, fontWeight: "600" },
  cta: { width: "100%", paddingVertical: 18, borderRadius: 30, alignItems: "center" },
  ctaText: { color: "#fff", fontSize: 17, fontWeight: "800" },
  fine: { fontSize: 12 },
  successBox: { height: 320, alignItems: "center", justifyContent: "center", gap: 16, padding: 32 },
  successEmoji: { fontSize: 64 },
  successTitle: { fontSize: 22, fontWeight: "900", textAlign: "center" },
  successSub: { fontSize: 15, textAlign: "center" },
});
