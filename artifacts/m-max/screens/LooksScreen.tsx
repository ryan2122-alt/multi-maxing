import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withSequence, withTiming } from "react-native-reanimated";

import { ScoreBar } from "@/components/ScoreBar";
import { SectionHeader } from "@/components/SectionHeader";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface AnalysisResult {
  overall: number;
  jawline: number;
  skin: number;
  symmetry: number;
  hairStyle: number;
  suggestions: string[];
}

function generateAnalysis(): AnalysisResult {
  const base = 5.5 + Math.random() * 3;
  return {
    overall: parseFloat(base.toFixed(1)),
    jawline: parseFloat((base - 0.5 + Math.random()).toFixed(1)),
    skin: parseFloat((base - 0.3 + Math.random()).toFixed(1)),
    symmetry: parseFloat((base + Math.random() * 0.5).toFixed(1)),
    hairStyle: parseFloat((base - 0.8 + Math.random()).toFixed(1)),
    suggestions: [
      "Maintain consistent skincare routine with SPF",
      "Consider a tighter fade on the sides for a sharper look",
      "Improve jawline definition with mewing and jaw exercises",
      "Ensure adequate sleep for skin recovery",
      "Stay hydrated — 2L minimum daily for skin clarity",
    ].sort(() => Math.random() - 0.5).slice(0, 3),
  };
}

export function LooksScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { state, updateLooksScore } = useApp();
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(
    state.looksScore > 0
      ? {
          overall: state.looksScore,
          jawline: state.looksScore - 0.3,
          skin: state.looksScore + 0.2,
          symmetry: state.looksScore + 0.5,
          hairStyle: state.looksScore - 0.6,
          suggestions: [
            "Maintain consistent skincare routine with SPF",
            "Consider a tighter fade for a sharper look",
            "Jaw exercises for definition",
          ],
        }
      : null
  );

  const scanScale = useSharedValue(1);
  const scanOpacity = useSharedValue(1);

  const scanAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scanScale.value }],
    opacity: scanOpacity.value,
  }));

  const topPad = Platform.OS === "web" ? 84 : insets.top + 16;
  const botPad = Platform.OS === "web" ? 100 : insets.bottom + 80;

  const handleScan = () => {
    if (scanning) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setScanning(true);
    scanScale.value = withSequence(withTiming(0.95, { duration: 100 }), withSpring(1));

    setTimeout(() => {
      const analysis = generateAnalysis();
      setResult(analysis);
      updateLooksScore(analysis.overall);
      setScanning(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, 2800);
  };

  const scoreColor = result
    ? result.overall >= 8
      ? colors.success
      : result.overall >= 6
      ? colors.gold
      : colors.warning
    : colors.gold;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: topPad, paddingBottom: botPad, gap: 28, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}
    >
      <SectionHeader title="Looks Max" subtitle="AI Face Analysis" />

      <View style={[styles.scanArea, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {scanning ? (
          <View style={styles.scanningState}>
            <ActivityIndicator size="large" color={colors.gold} />
            <Text style={[styles.scanningText, { color: colors.foreground }]}>Analyzing...</Text>
            <Text style={[styles.scanningSubText, { color: colors.mutedForeground }]}>
              Detecting facial structure
            </Text>
          </View>
        ) : result ? (
          <View style={styles.scoreDisplay}>
            <View style={[styles.scoreCircle, { borderColor: scoreColor }]}>
              <Text style={[styles.scoreNumber, { color: scoreColor }]}>{result.overall.toFixed(1)}</Text>
              <Text style={[styles.scoreDivider, { color: colors.mutedForeground }]}>/10</Text>
            </View>
            <Text style={[styles.scoreLabel, { color: colors.foreground }]}>Overall Score</Text>
            <Text style={[styles.scoreGrade, { color: colors.mutedForeground }]}>
              {result.overall >= 8 ? "Elite" : result.overall >= 7 ? "Above Average" : result.overall >= 6 ? "Average" : "Below Average"}
            </Text>
          </View>
        ) : (
          <View style={styles.emptyState}>
            <View style={[styles.cameraIcon, { backgroundColor: colors.gold + "22" }]}>
              <Feather name="camera" size={40} color={colors.gold} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Run Face Analysis</Text>
            <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
              Get your objective looks score and improvement tips
            </Text>
          </View>
        )}

        <Animated.View style={scanAnimStyle}>
          <Pressable
            style={({ pressed }) => [
              styles.scanBtn,
              { backgroundColor: scanning ? colors.secondary : colors.gold, opacity: pressed ? 0.85 : 1 },
            ]}
            onPress={handleScan}
            disabled={scanning}
          >
            <Feather name={scanning ? "loader" : "camera"} size={18} color={scanning ? colors.mutedForeground : colors.primaryForeground} />
            <Text style={[styles.scanBtnText, { color: scanning ? colors.mutedForeground : colors.primaryForeground }]}>
              {scanning ? "Scanning..." : result ? "Rescan" : "Scan My Face"}
            </Text>
          </Pressable>
        </Animated.View>
      </View>

      {result && (
        <>
          <View style={[styles.breakdownCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.breakdownTitle, { color: colors.foreground }]}>Breakdown</Text>
            <View style={styles.bars}>
              <ScoreBar label="Jawline" score={Math.min(10, Math.max(0, result.jawline))} color={colors.gold} />
              <ScoreBar label="Skin" score={Math.min(10, Math.max(0, result.skin))} color="#60A5FA" />
              <ScoreBar label="Symmetry" score={Math.min(10, Math.max(0, result.symmetry))} color={colors.success} />
              <ScoreBar label="Hair" score={Math.min(10, Math.max(0, result.hairStyle))} color="#A78BFA" />
            </View>
          </View>

          <View style={styles.suggestionsSection}>
            <SectionHeader title="Improvement Tips" subtitle="+100 XP earned" />
            <View style={styles.suggestions}>
              {result.suggestions.map((tip, i) => (
                <View key={i} style={[styles.tipCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={[styles.tipNum, { backgroundColor: colors.gold }]}>
                    <Text style={[styles.tipNumText, { color: colors.primaryForeground }]}>{i + 1}</Text>
                  </View>
                  <Text style={[styles.tipText, { color: colors.foreground }]}>{tip}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={[styles.infoCard, { backgroundColor: colors.gold + "12", borderColor: colors.gold + "33" }]}>
            <Feather name="info" size={16} color={colors.gold} />
            <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
              Premium: Unlock full AI report, personalized regimen & weekly tracking
            </Text>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scanArea: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 28,
    alignItems: "center",
    gap: 24,
  },
  scanningState: { alignItems: "center", gap: 12, paddingVertical: 20 },
  scanningText: { fontSize: 18, fontWeight: "700" },
  scanningSubText: { fontSize: 13 },
  scoreDisplay: { alignItems: "center", gap: 8, paddingVertical: 12 },
  scoreCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 2,
  },
  scoreNumber: { fontSize: 38, fontWeight: "900" },
  scoreDivider: { fontSize: 16, alignSelf: "flex-end", paddingBottom: 6 },
  scoreLabel: { fontSize: 16, fontWeight: "700" },
  scoreGrade: { fontSize: 13 },
  emptyState: { alignItems: "center", gap: 12, paddingVertical: 12 },
  cameraIcon: { width: 80, height: 80, borderRadius: 40, alignItems: "center", justifyContent: "center" },
  emptyTitle: { fontSize: 18, fontWeight: "700" },
  emptySubtitle: { fontSize: 13, textAlign: "center", maxWidth: 220 },
  scanBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 30,
  },
  scanBtnText: { fontSize: 16, fontWeight: "700" },
  breakdownCard: { borderRadius: 16, borderWidth: 1, padding: 18, gap: 16 },
  breakdownTitle: { fontSize: 17, fontWeight: "700" },
  bars: { gap: 14 },
  suggestionsSection: { gap: 14 },
  suggestions: { gap: 10 },
  tipCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  tipNum: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  tipNumText: { fontSize: 13, fontWeight: "800" },
  tipText: { flex: 1, fontSize: 14, fontWeight: "500", lineHeight: 20 },
  infoCard: {
    flexDirection: "row",
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    alignItems: "flex-start",
  },
  infoText: { flex: 1, fontSize: 13, lineHeight: 18 },
});
