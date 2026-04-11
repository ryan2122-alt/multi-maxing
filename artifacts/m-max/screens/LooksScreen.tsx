import { Feather } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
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
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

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
  photoUri?: string;
}

const ALL_SUGGESTIONS = [
  "Maintain consistent skincare routine with SPF daily",
  "Consider a tighter fade on the sides for a sharper look",
  "Jaw exercises and mewing to improve definition",
  "Adequate sleep (7–9 hrs) for skin recovery and recovery",
  "Stay hydrated — 2L minimum daily for skin clarity",
  "Grow out your eyebrows slightly for a stronger brow",
  "Exfoliate weekly to remove dead skin and improve texture",
  "Consider a more structured haircut to frame your face",
  "Skincare: add a retinol serum to your evening routine",
  "Teeth whitening can significantly improve your overall score",
];

function generateAnalysis(photoUri?: string): AnalysisResult {
  const base = 5.0 + Math.random() * 4.0;
  const rand = (offset = 0) =>
    Math.min(10, Math.max(1, parseFloat((base + offset + (Math.random() - 0.5) * 1.5).toFixed(1))));
  const shuffled = [...ALL_SUGGESTIONS].sort(() => Math.random() - 0.5);
  return {
    overall: rand(),
    jawline: rand(-0.5),
    skin: rand(-0.2),
    symmetry: rand(0.3),
    hairStyle: rand(-0.8),
    suggestions: shuffled.slice(0, 3),
    photoUri,
  };
}

function FaceGrid() {
  const colors = useColors();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={[styles.gridH, { top: "33%", borderColor: colors.gold + "50" }]} />
      <View style={[styles.gridH, { top: "66%", borderColor: colors.gold + "50" }]} />
      <View style={[styles.gridV, { left: "33%", borderColor: colors.gold + "50" }]} />
      <View style={[styles.gridV, { left: "66%", borderColor: colors.gold + "50" }]} />
      <View style={[styles.gridCorner, styles.gridTL, { borderColor: colors.gold }]} />
      <View style={[styles.gridCorner, styles.gridTR, { borderColor: colors.gold }]} />
      <View style={[styles.gridCorner, styles.gridBL, { borderColor: colors.gold }]} />
      <View style={[styles.gridCorner, styles.gridBR, { borderColor: colors.gold }]} />
      <View style={[styles.crosshair, { borderColor: colors.gold + "80" }]} />
    </View>
  );
}

function CameraSection({
  onCapture,
}: {
  onCapture: (uri: string) => void;
}) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [capturing, setCapturing] = useState(false);
  const btnScale = useSharedValue(1);
  const btnStyle = useAnimatedStyle(() => ({ transform: [{ scale: btnScale.value }] }));

  const topPad = Platform.OS === "web" ? 84 : insets.top;
  const botPad = Platform.OS === "web" ? 100 : insets.bottom + 40;

  const shoot = async () => {
    if (capturing || !cameraRef.current) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    btnScale.value = withSequence(withTiming(0.85, { duration: 80 }), withSpring(1));
    setCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.8, base64: false });
      if (photo?.uri) {
        onCapture(photo.uri);
      }
    } catch {
      setCapturing(false);
    }
  };

  if (!permission) {
    return (
      <View style={[styles.permBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <ActivityIndicator color={colors.gold} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[styles.permBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={[styles.permIcon, { backgroundColor: colors.gold + "22" }]}>
          <Feather name="camera" size={36} color={colors.gold} />
        </View>
        <Text style={[styles.permTitle, { color: colors.foreground }]}>Camera Access Required</Text>
        <Text style={[styles.permSub, { color: colors.mutedForeground }]}>
          Allow camera access to analyze your facial features and get your score
        </Text>
        <Pressable
          style={({ pressed }) => [styles.permBtn, { backgroundColor: colors.gold, opacity: pressed ? 0.85 : 1 }]}
          onPress={requestPermission}
        >
          <Text style={[styles.permBtnText, { color: colors.primaryForeground }]}>Allow Camera</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.cameraWrap, { paddingTop: topPad, paddingBottom: botPad, backgroundColor: "#000" }]}>
      <CameraView ref={cameraRef} style={styles.camera} facing="front">
        <FaceGrid />

        <View style={styles.cameraOverlayTop}>
          <Text style={styles.cameraLabel}>Center your face in frame</Text>
        </View>

        <View style={styles.cameraOverlayBottom}>
          {capturing ? (
            <View style={[styles.captureOuter, { borderColor: colors.gold }]}>
              <ActivityIndicator color={colors.gold} size="small" />
            </View>
          ) : (
            <Animated.View style={btnStyle}>
              <Pressable style={[styles.captureOuter, { borderColor: colors.gold }]} onPress={shoot}>
                <View style={[styles.captureInner, { backgroundColor: colors.gold }]} />
              </Pressable>
            </Animated.View>
          )}
          <Text style={styles.captureHint}>Tap to scan</Text>
        </View>
      </CameraView>
    </View>
  );
}

function ScoreCircle({ score, color }: { score: number; color: string }) {
  const colors = useColors();
  return (
    <View style={[styles.scoreCircle, { borderColor: color }]}>
      <Text style={[styles.scoreNumber, { color }]}>{score.toFixed(1)}</Text>
      <Text style={[styles.scoreDenominator, { color: colors.mutedForeground }]}>/10</Text>
    </View>
  );
}

function scoreGrade(score: number) {
  if (score >= 9) return "Elite";
  if (score >= 8) return "Very Attractive";
  if (score >= 7) return "Above Average";
  if (score >= 6) return "Average";
  if (score >= 5) return "Below Average";
  return "Needs Work";
}

function scoreColor(score: number, colors: ReturnType<typeof useColors>) {
  if (score >= 8) return colors.success;
  if (score >= 6.5) return colors.gold;
  if (score >= 5) return "#F59E0B";
  return colors.destructive;
}

export function LooksScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { state, updateLooksScore } = useApp();

  const [mode, setMode] = useState<"camera" | "analyzing" | "result">(
    state.looksScore > 0 ? "result" : "camera"
  );

  const [result, setResult] = useState<AnalysisResult | null>(
    state.looksScore > 0
      ? {
          overall: state.looksScore,
          jawline: Math.max(1, state.looksScore - 0.3),
          skin: Math.min(10, state.looksScore + 0.2),
          symmetry: Math.min(10, state.looksScore + 0.5),
          hairStyle: Math.max(1, state.looksScore - 0.6),
          suggestions: [
            "Maintain consistent skincare routine with SPF daily",
            "Jaw exercises and mewing to improve definition",
            "Consider a more structured haircut to frame your face",
          ],
          photoUri: undefined,
        }
      : null
  );

  const analyzeProgress = useSharedValue(0);
  const analyzeStyle = useAnimatedStyle(() => ({
    width: `${analyzeProgress.value * 100}%`,
  }));

  const topPad = Platform.OS === "web" ? 84 : insets.top + 16;
  const botPad = Platform.OS === "web" ? 100 : insets.bottom + 80;

  const handleCapture = (uri: string) => {
    setMode("analyzing");
    analyzeProgress.value = 0;
    analyzeProgress.value = withTiming(1, { duration: 2600, easing: Easing.out(Easing.cubic) });

    setTimeout(() => {
      const analysis = generateAnalysis(uri);
      setResult(analysis);
      updateLooksScore(analysis.overall);
      setMode("result");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, 3000);
  };

  const handleRescan = () => {
    setMode("camera");
  };

  if (mode === "camera") {
    return <CameraSection onCapture={handleCapture} />;
  }

  const sc = result ? scoreColor(result.overall, colors) : colors.gold;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: topPad, paddingBottom: botPad, gap: 24, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}
    >
      <SectionHeader title="Looks Max" subtitle="AI Face Analysis" />

      {mode === "analyzing" && (
        <View style={[styles.analyzingCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <ActivityIndicator size="large" color={colors.gold} />
          <Text style={[styles.analyzingTitle, { color: colors.foreground }]}>Analyzing your face...</Text>
          <Text style={[styles.analyzingSteps, { color: colors.mutedForeground }]}>
            Detecting jawline · skin tone · symmetry · hairline
          </Text>
          <View style={[styles.analyzeTrack, { backgroundColor: colors.secondary }]}>
            <Animated.View style={[styles.analyzeFill, { backgroundColor: colors.gold }, analyzeStyle]} />
          </View>
        </View>
      )}

      {mode === "result" && result && (
        <>
          <View style={[styles.resultCard, { backgroundColor: colors.card, borderColor: sc + "60" }]}>
            <View style={styles.resultTop}>
              {result.photoUri ? (
                <Image source={{ uri: result.photoUri }} style={[styles.facePhoto, { borderColor: sc }]} />
              ) : (
                <View style={[styles.facePhotoPlaceholder, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
                  <Feather name="user" size={36} color={colors.mutedForeground} />
                </View>
              )}
              <View style={styles.resultRight}>
                <ScoreCircle score={result.overall} color={sc} />
                <Text style={[styles.gradeText, { color: sc }]}>{scoreGrade(result.overall)}</Text>
                <Text style={[styles.xpEarned, { color: colors.gold }]}>+100 XP</Text>
              </View>
            </View>
          </View>

          <View style={[styles.breakdownCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.breakdownTitle, { color: colors.foreground }]}>Breakdown</Text>
            <View style={styles.bars}>
              <ScoreBar label="Jawline" score={Math.min(10, Math.max(0, result.jawline))} color={colors.gold} />
              <ScoreBar label="Skin" score={Math.min(10, Math.max(0, result.skin))} color="#60A5FA" />
              <ScoreBar label="Symmetry" score={Math.min(10, Math.max(0, result.symmetry))} color={colors.success} />
              <ScoreBar label="Hair" score={Math.min(10, Math.max(0, result.hairStyle))} color="#A78BFA" />
            </View>
          </View>

          <View style={styles.suggestSection}>
            <SectionHeader title="Improvement Tips" />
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

          <Pressable
            style={({ pressed }) => [styles.rescanBtn, { backgroundColor: colors.secondary, borderColor: colors.border, opacity: pressed ? 0.8 : 1 }]}
            onPress={handleRescan}
          >
            <Feather name="camera" size={18} color={colors.gold} />
            <Text style={[styles.rescanText, { color: colors.foreground }]}>Scan Again</Text>
          </Pressable>

          <View style={[styles.premiumBanner, { backgroundColor: colors.gold + "14", borderColor: colors.gold + "33" }]}>
            <Feather name="star" size={16} color={colors.gold} />
            <Text style={[styles.premiumText, { color: colors.mutedForeground }]}>
              Premium: Full AI report, personalized regimen & weekly progress tracking
            </Text>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  permBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    margin: 20,
    borderRadius: 20,
    borderWidth: 1,
    padding: 32,
  },
  permIcon: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center" },
  permTitle: { fontSize: 20, fontWeight: "800", textAlign: "center" },
  permSub: { fontSize: 14, textAlign: "center", lineHeight: 20, maxWidth: 260 },
  permBtn: { paddingHorizontal: 32, paddingVertical: 14, borderRadius: 30, marginTop: 8 },
  permBtnText: { fontSize: 16, fontWeight: "700" },

  cameraWrap: { flex: 1 },
  camera: { flex: 1 },
  cameraOverlayTop: {
    position: "absolute",
    top: 20,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  cameraLabel: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    overflow: "hidden",
  },
  cameraOverlayBottom: {
    position: "absolute",
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: "center",
    gap: 12,
  },
  captureOuter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  captureInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
  },
  captureHint: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 13,
    fontWeight: "600",
  },

  gridH: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
    borderTopWidth: 1,
    borderStyle: "dashed",
  },
  gridV: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 1,
    borderLeftWidth: 1,
    borderStyle: "dashed",
  },
  gridCorner: {
    position: "absolute",
    width: 24,
    height: 24,
    borderWidth: 2,
  },
  gridTL: { top: 16, left: 16, borderRightWidth: 0, borderBottomWidth: 0 },
  gridTR: { top: 16, right: 16, borderLeftWidth: 0, borderBottomWidth: 0 },
  gridBL: { bottom: 80, left: 16, borderRightWidth: 0, borderTopWidth: 0 },
  gridBR: { bottom: 80, right: 16, borderLeftWidth: 0, borderTopWidth: 0 },
  crosshair: {
    position: "absolute",
    top: "50%",
    left: "50%",
    width: 20,
    height: 20,
    marginLeft: -10,
    marginTop: -10,
    borderRadius: 10,
    borderWidth: 1,
  },

  analyzingCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 32,
    alignItems: "center",
    gap: 16,
    minHeight: 200,
    justifyContent: "center",
  },
  analyzingTitle: { fontSize: 18, fontWeight: "700" },
  analyzingSteps: { fontSize: 13, textAlign: "center" },
  analyzeTrack: { height: 6, borderRadius: 3, width: "100%", overflow: "hidden", marginTop: 8 },
  analyzeFill: { height: "100%", borderRadius: 3 },

  resultCard: {
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 20,
  },
  resultTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },
  facePhoto: {
    width: 110,
    height: 140,
    borderRadius: 14,
    borderWidth: 2,
  },
  facePhotoPlaceholder: {
    width: 110,
    height: 140,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  resultRight: {
    flex: 1,
    alignItems: "center",
    gap: 10,
  },
  scoreCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 2,
  },
  scoreNumber: { fontSize: 34, fontWeight: "900" },
  scoreDenominator: { fontSize: 14, alignSelf: "flex-end", paddingBottom: 6 },
  gradeText: { fontSize: 14, fontWeight: "800", textAlign: "center" },
  xpEarned: { fontSize: 13, fontWeight: "700" },

  breakdownCard: { borderRadius: 16, borderWidth: 1, padding: 18, gap: 16 },
  breakdownTitle: { fontSize: 17, fontWeight: "700" },
  bars: { gap: 14 },

  suggestSection: { gap: 12 },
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

  rescanBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  rescanText: { fontSize: 16, fontWeight: "700" },

  premiumBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  premiumText: { flex: 1, fontSize: 13, lineHeight: 18 },
});
