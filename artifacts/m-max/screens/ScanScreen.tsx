import { Feather } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";

type FaceDetectorModule = typeof import("expo-face-detector");
let FaceDetector: FaceDetectorModule | null = null;
try {
  FaceDetector = require("expo-face-detector") as FaceDetectorModule;
} catch {
  FaceDetector = null;
}
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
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
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { generateCategories, useApp } from "@/context/AppContext";
import { PaywallScreen } from "@/screens/PaywallScreen";
import { useColors } from "@/hooks/useColors";

function ScanLine({ color }: { color: string }) {
  const translateY = useSharedValue(0);

  useEffect(() => {
    translateY.value = withRepeat(
      withSequence(
        withTiming(280, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 1600, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
  }, [translateY]);

  const lineStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));

  return (
    <Animated.View style={[styles.scanLine, { backgroundColor: color + "BB" }, lineStyle]}>
      <View style={[styles.scanGlow, { backgroundColor: color + "33" }]} />
    </Animated.View>
  );
}

function PulseRing({ color }: { color: string }) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.7);

  useEffect(() => {
    scale.value = withRepeat(withTiming(1.4, { duration: 1000, easing: Easing.out(Easing.ease) }), -1, true);
    opacity.value = withRepeat(withTiming(0, { duration: 1000 }), -1, true);
  }, [scale, opacity]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[styles.pulseRing, { borderColor: color }, style]}
      pointerEvents="none"
    />
  );
}

function FaceGuide({ cornerColor, scanLineColor }: { cornerColor: string; scanLineColor: string }) {
  return (
    <View style={styles.faceGuide} pointerEvents="none">
      <View style={[styles.corner, styles.tl, { borderColor: cornerColor }]} />
      <View style={[styles.corner, styles.tr, { borderColor: cornerColor }]} />
      <View style={[styles.corner, styles.bl, { borderColor: cornerColor }]} />
      <View style={[styles.corner, styles.br, { borderColor: cornerColor }]} />
      <ScanLine color={scanLineColor} />
    </View>
  );
}

function WebFallback({ onAnalyze, freeScansUsed, isPro }: { onAnalyze: () => void; freeScansUsed: number; isPro: boolean }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const scansLeft = isPro ? "∞" : Math.max(0, 1 - freeScansUsed);
  const outOfScans = !isPro && freeScansUsed >= 1;
  return (
    <View style={[styles.webFallback, { backgroundColor: colors.background, paddingTop: insets.top + 60, paddingBottom: insets.bottom + 100 }]}>
      <View style={[styles.webIcon, { backgroundColor: colors.primary + "20", borderColor: colors.primary + "40" }]}>
        <Feather name="camera" size={48} color={colors.primary} />
      </View>
      <Text style={[styles.webTitle, { color: colors.foreground }]}>Camera Preview</Text>
      <Text style={[styles.webSub, { color: colors.mutedForeground }]}>
        Camera access works on your phone via Expo Go.{"\n"}Tap below to simulate a scan.
      </Text>
      {!isPro && (
        <View style={[styles.freeBanner, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
          <Feather name={outOfScans ? "lock" : "gift"} size={14} color={outOfScans ? colors.destructive : colors.success} />
          <Text style={[styles.freeBannerText, { color: outOfScans ? colors.destructive : colors.success }]}>
            {outOfScans ? "Free scan used — upgrade to scan again" : `${scansLeft} free scan remaining`}
          </Text>
        </View>
      )}
      {isPro && (
        <View style={[styles.proBanner, { backgroundColor: colors.primary + "20", borderColor: colors.primary + "40" }]}>
          <Feather name="star" size={14} color={colors.primary} />
          <Text style={[styles.proBannerText, { color: colors.primary }]}>Pro · Unlimited Scans</Text>
        </View>
      )}
      <Pressable
        style={({ pressed }) => [styles.webBtn, { backgroundColor: outOfScans ? colors.secondary : colors.primary, opacity: pressed ? 0.8 : 1 }]}
        onPress={onAnalyze}
      >
        <Feather name={outOfScans ? "lock" : "cpu"} size={18} color={outOfScans ? colors.mutedForeground : "#fff"} />
        <Text style={[styles.webBtnText, { color: outOfScans ? colors.mutedForeground : "#fff" }]}>
          {outOfScans ? "Upgrade to Scan" : "Analyze Face"}
        </Text>
      </Pressable>
    </View>
  );
}

const FACE_CHECK_INTERVAL = 2000;

export function ScanScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addScan, canScan, state } = useApp();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [capturing, setCapturing] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeProgress, setAnalyzeProgress] = useState(0);
  const [showPaywall, setShowPaywall] = useState(false);
  const [noFaceError, setNoFaceError] = useState(false);

  const [faceInFrame, setFaceInFrame] = useState<boolean | null>(null);
  const faceCheckActive = useRef(true);
  const faceCheckTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const progressAnim = useSharedValue(0);
  const captureScale = useSharedValue(1);

  const progressStyle = useAnimatedStyle(() => ({ width: `${progressAnim.value * 100}%` }));
  const btnStyle = useAnimatedStyle(() => ({ transform: [{ scale: captureScale.value }] }));

  useEffect(() => {
    if (Platform.OS === "web" || !permission?.granted) return;

    faceCheckActive.current = true;

    const checkFace = async () => {
      if (!faceCheckActive.current || !cameraRef.current || analyzing || capturing) return;
      if (!FaceDetector) {
        setFaceInFrame(true);
        return;
      }
      try {
        const snap = await cameraRef.current.takePictureAsync({
          quality: 0.1,
          base64: false,
          skipProcessing: true,
        } as Parameters<CameraView["takePictureAsync"]>[0]);
        if (!snap?.uri || !faceCheckActive.current) return;
        const result = await FaceDetector.detectFacesAsync(snap.uri, {
          mode: FaceDetector.FaceDetectorMode.fast,
          detectLandmarks: FaceDetector.FaceDetectorLandmarks.none,
          runClassifications: FaceDetector.FaceDetectorClassifications.none,
        });
        if (faceCheckActive.current) {
          setFaceInFrame(result.faces.length > 0);
        }
      } catch {
        // camera may not be ready yet
      }
    };

    const initial = setTimeout(checkFace, 1200);
    faceCheckTimer.current = setInterval(checkFace, FACE_CHECK_INTERVAL);

    return () => {
      faceCheckActive.current = false;
      clearTimeout(initial);
      if (faceCheckTimer.current) clearInterval(faceCheckTimer.current);
    };
  }, [permission?.granted, analyzing, capturing]);

  const runAnalysis = (photoUri?: string) => {
    setNoFaceError(false);
    setAnalyzing(true);
    progressAnim.value = 0;
    progressAnim.value = withTiming(1, { duration: 2400, easing: Easing.out(Easing.cubic) });

    const interval = setInterval(() => {
      setAnalyzeProgress((p) => Math.min(p + 0.04, 0.95));
    }, 100);

    setTimeout(() => {
      clearInterval(interval);
      const categories = generateCategories(photoUri);
      const scan = addScan(photoUri, categories);
      setAnalyzing(false);
      setCapturing(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.push("/(tabs)/results");
    }, 2600);
  };

  const attemptScan = (photoUri?: string) => {
    if (!canScan()) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setShowPaywall(true);
      return;
    }
    runAnalysis(photoUri);
  };

  const handleCapture = async () => {
    if (capturing || analyzing) return;
    if (!canScan()) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setShowPaywall(true);
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    captureScale.value = withSequence(
      withTiming(0.88, { duration: 90 }),
      withTiming(1, { duration: 120 })
    );
    setCapturing(true);

    try {
      const photo = await cameraRef.current?.takePictureAsync({ quality: 0.8, base64: false });
      if (!photo?.uri) {
        runAnalysis(undefined);
        return;
      }

      if (FaceDetector) {
        const result = await FaceDetector.detectFacesAsync(photo.uri, {
          mode: FaceDetector.FaceDetectorMode.accurate,
          detectLandmarks: FaceDetector.FaceDetectorLandmarks.none,
          runClassifications: FaceDetector.FaceDetectorClassifications.none,
        });

        if (result.faces.length === 0) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          setCapturing(false);
          setFaceInFrame(false);
          setNoFaceError(true);
          setTimeout(() => setNoFaceError(false), 2800);
          return;
        }

        setFaceInFrame(true);
      }

      runAnalysis(photo.uri);
    } catch {
      runAnalysis(undefined);
    }
  };

  const topPad = Platform.OS === "web" ? 84 : insets.top;
  const botPad = Platform.OS === "web" ? 100 : insets.bottom + 20;

  const outOfScans = !state.isPro && state.freeScansUsed >= 1;

  const cornerColor = outOfScans
    ? "#555"
    : noFaceError
    ? "#EF4444"
    : faceInFrame === true
    ? "#22C55E"
    : faceInFrame === false
    ? "#F59E0B"
    : colors.primary;

  const scanLineColor = outOfScans
    ? "#555"
    : noFaceError
    ? "#EF4444"
    : faceInFrame === true
    ? "#22C55E"
    : colors.primary;

  const captureReady = !outOfScans && faceInFrame === true && !analyzing && !capturing && !noFaceError;

  if (Platform.OS === "web") {
    return (
      <>
        <WebFallback
          onAnalyze={() => attemptScan(undefined)}
          freeScansUsed={state.freeScansUsed}
          isPro={state.isPro}
        />
        <PaywallScreen visible={showPaywall} onClose={() => setShowPaywall(false)} />
      </>
    );
  }

  if (!permission) {
    return (
      <View style={[styles.permContainer, { backgroundColor: colors.background, paddingTop: topPad + 40 }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[styles.permContainer, { backgroundColor: colors.background, paddingTop: topPad + 60, paddingBottom: botPad }]}>
        <View style={[styles.permIcon, { backgroundColor: colors.primary + "20", borderColor: colors.primary + "40" }]}>
          <Feather name="camera" size={44} color={colors.primary} />
        </View>
        <Text style={[styles.permTitle, { color: colors.foreground }]}>Camera Access Needed</Text>
        <Text style={[styles.permBody, { color: colors.mutedForeground }]}>
          M-Max uses your front camera to analyze facial features. Your photos are processed on-device and never stored on servers.
        </Text>
        <View style={[styles.privacyNote, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
          <Feather name="shield" size={14} color={colors.success} />
          <Text style={[styles.privacyText, { color: colors.mutedForeground }]}>On-device processing · No cloud upload · 100% private</Text>
        </View>
        <Pressable
          style={({ pressed }) => [styles.permBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
          onPress={requestPermission}
        >
          <Text style={[styles.permBtnText, { color: colors.primaryForeground }]}>Allow Camera Access</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <>
      <View style={[styles.container, { backgroundColor: "#000" }]}>
        <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="front">
          <View style={[styles.topBar, { paddingTop: topPad + 12 }]}>
            <Text style={styles.topTitle}>M-MAX SCAN</Text>
            {state.isPro ? (
              <View style={styles.proPill}>
                <Feather name="star" size={10} color="#fff" />
                <Text style={styles.proPillText}>PRO</Text>
              </View>
            ) : (
              <View style={styles.privacyBadge}>
                <Feather name="shield" size={11} color="#22C55E" />
                <Text style={styles.privacyBadgeText}>On-device</Text>
              </View>
            )}
          </View>

          <View style={styles.guideArea}>
            <FaceGuide cornerColor={cornerColor} scanLineColor={scanLineColor} />
            {!outOfScans && <PulseRing color={faceInFrame === true ? "#22C55E" : colors.primary} />}
          </View>

          {outOfScans ? (
            <View style={styles.lockedInstruction}>
              <Feather name="lock" size={14} color="rgba(255,255,255,0.75)" />
              <Text style={styles.instruction}>Free scan used · Upgrade to continue</Text>
            </View>
          ) : noFaceError ? (
            <View style={styles.noFaceRow}>
              <Feather name="alert-circle" size={15} color="#EF4444" />
              <Text style={[styles.instruction, { color: "#EF4444" }]}>No face detected — move closer</Text>
            </View>
          ) : faceInFrame === true ? (
            <View style={styles.faceDetectedRow}>
              <Feather name="check-circle" size={15} color="#22C55E" />
              <Text style={[styles.instruction, { color: "#22C55E" }]}>Face detected — tap to scan</Text>
            </View>
          ) : faceInFrame === false ? (
            <View style={styles.noFaceRow}>
              <Feather name="alert-triangle" size={15} color="#F59E0B" />
              <Text style={[styles.instruction, { color: "#F59E0B" }]}>No face in frame — center your face</Text>
            </View>
          ) : (
            <Text style={styles.instruction}>
              Center your face · Good lighting · Neutral expression
            </Text>
          )}

          {!state.isPro && !outOfScans && (
            <View style={styles.freeScanBadge}>
              <Feather name="gift" size={12} color="#22C55E" />
              <Text style={styles.freeScanText}>1 free scan</Text>
            </View>
          )}

          <View style={[styles.bottomArea, { paddingBottom: botPad + 20 }]}>
            {analyzing ? (
              <View style={styles.analyzeContainer}>
                <Text style={styles.analyzeLabel}>Analyzing...</Text>
                <View style={styles.progressTrack}>
                  <Animated.View style={[styles.progressFill, { backgroundColor: colors.primary }, progressStyle]} />
                </View>
                <Text style={styles.analyzeSteps}>Symmetry · Jawline · Skin · Eyes · Hair</Text>
              </View>
            ) : outOfScans ? (
              <View style={styles.upgradeBlock}>
                <Pressable
                  style={({ pressed }) => [styles.upgradeBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
                  onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setShowPaywall(true); }}
                >
                  <Feather name="star" size={18} color="#fff" />
                  <Text style={styles.upgradeBtnText}>Upgrade to Pro</Text>
                </Pressable>
                <Text style={styles.upgradeHint}>Unlock unlimited scans</Text>
              </View>
            ) : (
              <View style={styles.captureRow}>
                <Animated.View style={btnStyle}>
                  <Pressable
                    style={[
                      styles.captureOuter,
                      {
                        borderColor: captureReady ? "#22C55E" : faceInFrame === false || noFaceError ? "#EF444466" : colors.primary + "88",
                        opacity: faceInFrame === null ? 0.5 : 1,
                      },
                    ]}
                    onPress={handleCapture}
                    disabled={capturing || faceInFrame === null}
                  >
                    <View
                      style={[
                        styles.captureInner,
                        {
                          backgroundColor: capturing
                            ? colors.muted
                            : captureReady
                            ? "#22C55E"
                            : noFaceError
                            ? "#EF444488"
                            : colors.primary + "88",
                        },
                      ]}
                    />
                  </Pressable>
                </Animated.View>
                <Text style={[styles.captureHint, { color: captureReady ? "#22C55E" : "rgba(255,255,255,0.55)" }]}>
                  {faceInFrame === null ? "Searching for face..." : captureReady ? "Ready — tap to scan" : "Position face in frame"}
                </Text>
              </View>
            )}
          </View>
        </CameraView>
      </View>
      <PaywallScreen visible={showPaywall} onClose={() => setShowPaywall(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  permContainer: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32, gap: 20 },
  permIcon: { width: 88, height: 88, borderRadius: 44, alignItems: "center", justifyContent: "center", borderWidth: 1.5 },
  permTitle: { fontSize: 22, fontWeight: "800", textAlign: "center" },
  permBody: { fontSize: 14, textAlign: "center", lineHeight: 22 },
  privacyNote: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, borderWidth: 1 },
  privacyText: { fontSize: 12, fontWeight: "600" },
  permBtn: { paddingHorizontal: 36, paddingVertical: 16, borderRadius: 30, marginTop: 8 },
  permBtnText: { fontSize: 16, fontWeight: "700" },
  topBar: { alignItems: "center", gap: 8, paddingBottom: 12 },
  topTitle: { color: "#fff", fontSize: 13, fontWeight: "800", letterSpacing: 3 },
  privacyBadge: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "rgba(0,0,0,0.5)", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  privacyBadgeText: { color: "#22C55E", fontSize: 11, fontWeight: "700" },
  proPill: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#7C3AED", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  proPillText: { color: "#fff", fontSize: 11, fontWeight: "800", letterSpacing: 0.5 },
  guideArea: { flex: 1, alignItems: "center", justifyContent: "center" },
  faceGuide: { width: 240, height: 300, position: "relative" },
  corner: { position: "absolute", width: 28, height: 28, borderWidth: 3 },
  tl: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0 },
  tr: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0 },
  bl: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0 },
  br: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0 },
  scanLine: { position: "absolute", left: 0, right: 0, height: 2 },
  scanGlow: { position: "absolute", top: -8, left: 0, right: 0, height: 18 },
  pulseRing: { position: "absolute", width: 280, height: 340, borderRadius: 140, borderWidth: 2 },
  instruction: { color: "rgba(255,255,255,0.75)", fontSize: 13, fontWeight: "600", textAlign: "center", paddingHorizontal: 24, paddingBottom: 8, paddingTop: 8, backgroundColor: "rgba(0,0,0,0.4)", marginHorizontal: 40, borderRadius: 12 },
  lockedInstruction: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingHorizontal: 24, paddingVertical: 10, backgroundColor: "rgba(0,0,0,0.5)", marginHorizontal: 40, borderRadius: 12 },
  noFaceRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingHorizontal: 20, paddingVertical: 10, backgroundColor: "rgba(0,0,0,0.5)", marginHorizontal: 40, borderRadius: 12 },
  faceDetectedRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingHorizontal: 20, paddingVertical: 10, backgroundColor: "rgba(34,197,94,0.12)", marginHorizontal: 40, borderRadius: 12 },
  freeScanBadge: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 6, backgroundColor: "rgba(34,197,94,0.15)", marginHorizontal: 40, borderRadius: 8 },
  freeScanText: { color: "#22C55E", fontSize: 12, fontWeight: "700" },
  bottomArea: { alignItems: "center", gap: 20, paddingTop: 20 },
  captureRow: { alignItems: "center", gap: 12 },
  captureOuter: { width: 80, height: 80, borderRadius: 40, borderWidth: 3, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,0,0,0.3)" },
  captureInner: { width: 62, height: 62, borderRadius: 31 },
  captureHint: { fontSize: 13, fontWeight: "600" },
  upgradeBlock: { alignItems: "center", gap: 10 },
  upgradeBtn: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 32, paddingVertical: 16, borderRadius: 30 },
  upgradeBtnText: { color: "#fff", fontSize: 17, fontWeight: "800" },
  upgradeHint: { color: "rgba(255,255,255,0.6)", fontSize: 13, fontWeight: "600" },
  analyzeContainer: { alignItems: "center", gap: 12, paddingHorizontal: 32, width: "100%" },
  analyzeLabel: { color: "#fff", fontSize: 17, fontWeight: "800" },
  progressTrack: { width: "100%", height: 6, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 3, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 3 },
  analyzeSteps: { color: "rgba(255,255,255,0.6)", fontSize: 12, fontWeight: "600" },
  webFallback: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32, gap: 20 },
  webIcon: { width: 100, height: 100, borderRadius: 50, alignItems: "center", justifyContent: "center", borderWidth: 1.5 },
  webTitle: { fontSize: 22, fontWeight: "800" },
  webSub: { fontSize: 14, textAlign: "center", lineHeight: 22 },
  webBtn: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 32, paddingVertical: 16, borderRadius: 30, marginTop: 8 },
  webBtnText: { fontSize: 16, fontWeight: "700" },
  freeBanner: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, borderWidth: 1 },
  freeBannerText: { fontSize: 13, fontWeight: "700" },
  proBanner: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, borderWidth: 1 },
  proBannerText: { fontSize: 13, fontWeight: "700" },
});
