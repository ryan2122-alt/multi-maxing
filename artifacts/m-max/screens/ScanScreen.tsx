import { Feather } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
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
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { generateCategories, useApp } from "@/context/AppContext";
import { PaywallScreen } from "@/screens/PaywallScreen";
import { useColors } from "@/hooks/useColors";

type ScanStep = "front" | "side";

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
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }], opacity: opacity.value }));
  return <Animated.View style={[styles.pulseRing, { borderColor: color }, style]} pointerEvents="none" />;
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

const STEP_META = {
  front: {
    emoji: "👤",
    label: "Front Face",
    hint: "Face camera straight on · Neutral expression · Good lighting",
    btnLabel: "Capture Front",
    doneLabel: "Front captured ✓",
    icon: "user" as const,
  },
  side: {
    emoji: "↩️",
    label: "Side Profile",
    hint: "Turn 90° to your left · Keep chin level · Same lighting",
    btnLabel: "Capture Side",
    doneLabel: "Side captured ✓",
    icon: "rotate-ccw" as const,
  },
};

type SimPhase = "idle" | "countdown" | "review";

function CountdownNum({ n, color }: { n: number; color: string }) {
  const scale = useSharedValue(1.6);
  const opacity = useSharedValue(0);
  useEffect(() => {
    scale.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) });
    opacity.value = withSequence(
      withTiming(1, { duration: 100 }),
      withTiming(1, { duration: 700 }),
      withTiming(0, { duration: 200 })
    );
  }, [n]);
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));
  return (
    <Animated.Text style={[styles.countdownNum, { color }, style]}>{n}</Animated.Text>
  );
}

interface SimProps {
  isPro: boolean;
  onShowPaywall: () => void;
  onBothCaptured: () => void;
}

function SimulateScan({ isPro, onShowPaywall, onBothCaptured }: SimProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<ScanStep>("front");
  const [frontDone, setFrontDone] = useState(false);
  const [phase, setPhase] = useState<SimPhase>("idle");
  const [countdownVal, setCountdownVal] = useState(3);
  const countdownRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const topPad = Platform.OS === "web" ? 84 : insets.top + 16;
  const botPad = Platform.OS === "web" ? 100 : insets.bottom + 80;

  const startCountdown = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setPhase("countdown");
    setCountdownVal(3);
    let current = 3;
    const tick = () => {
      current -= 1;
      if (current > 0) {
        setCountdownVal(current);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        countdownRef.current = setTimeout(tick, 1000);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setPhase("review");
      }
    };
    countdownRef.current = setTimeout(tick, 1000);
  };

  useEffect(() => () => { if (countdownRef.current) clearTimeout(countdownRef.current); }, []);

  const handleRetake = () => {
    setPhase("idle");
    setCountdownVal(3);
  };

  const handleAccept = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (step === "front") {
      setFrontDone(true);
      setPhase("idle");
      setCountdownVal(3);
      setTimeout(() => setStep("side"), 300);
    } else {
      onBothCaptured();
    }
  };

  const meta = STEP_META[step];
  const stepNum = step === "front" ? 1 : 2;

  const StepIndicator = () => (
    <View style={styles.stepRow}>
      {(["front", "side"] as ScanStep[]).map((s, i) => {
        const done = s === "front" ? frontDone : false;
        const active = s === step;
        return (
          <View key={s} style={styles.stepItem}>
            <View style={[styles.stepDot, { backgroundColor: done ? "#22C55E" : active ? colors.primary : colors.border }]}>
              {done ? <Feather name="check" size={14} color="#fff" /> : <Text style={styles.stepNum}>{i + 1}</Text>}
            </View>
            <Text style={[styles.stepLabel, { color: done ? "#22C55E" : active ? colors.foreground : colors.mutedForeground, fontWeight: active ? "700" : "500" }]}>
              {STEP_META[s].label}
            </Text>
            {i < 1 && <View style={[styles.stepLine, { backgroundColor: frontDone ? "#22C55E" : colors.border }]} />}
          </View>
        );
      })}
    </View>
  );

  if (!isPro) {
    return (
      <ScrollView
        style={[styles.simContainer, { backgroundColor: colors.background }]}
        contentContainerStyle={{ paddingTop: topPad, paddingBottom: botPad, alignItems: "center", gap: 24, paddingHorizontal: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.simTitle, { color: colors.foreground }]}>M-MAX SCAN</Text>
        <StepIndicator />
        <View style={[styles.lockedCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.lockedOrbSm, { backgroundColor: colors.primary + "20" }]}>
            <Feather name="lock" size={32} color={colors.primary} />
          </View>
          <Text style={[styles.lockedCardTitle, { color: colors.foreground }]}>Pro Required to Scan</Text>
          <Text style={[styles.lockedCardSub, { color: colors.mutedForeground }]}>
            Unlock unlimited two-photo face scans, full category analysis, progress tracking, and more.
          </Text>
          <Pressable
            style={({ pressed }) => [styles.unlockBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); onShowPaywall(); }}
          >
            <Feather name="star" size={18} color="#fff" />
            <Text style={styles.unlockBtnText}>Unlock M-Max Pro</Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  if (phase === "countdown") {
    return (
      <View style={[styles.countdownScreen, { backgroundColor: colors.background }]}>
        <Text style={[styles.simTitle, { color: colors.foreground, marginBottom: 8 }]}>M-MAX SCAN</Text>
        <Text style={[styles.countdownLabel, { color: colors.mutedForeground }]}>
          Step {stepNum} of 2 — {meta.label}
        </Text>
        <View style={[styles.countdownOrb, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "55" }]}>
          <Text style={styles.countdownOrbEmoji}>{meta.emoji}</Text>
          <View style={styles.countdownNumWrap}>
            <CountdownNum key={countdownVal} n={countdownVal} color={colors.primary} />
          </View>
        </View>
        <Text style={[styles.countdownHint, { color: colors.mutedForeground }]}>{meta.hint}</Text>
        <Pressable onPress={handleRetake} style={[styles.countdownCancel, { borderColor: colors.border }]}>
          <Text style={[styles.countdownCancelText, { color: colors.mutedForeground }]}>Cancel</Text>
        </Pressable>
      </View>
    );
  }

  if (phase === "review") {
    return (
      <View style={[styles.countdownScreen, { backgroundColor: colors.background }]}>
        <Text style={[styles.simTitle, { color: colors.foreground, marginBottom: 8 }]}>M-MAX SCAN</Text>
        <Text style={[styles.countdownLabel, { color: "#22C55E" }]}>
          ✓ {meta.label} captured!
        </Text>

        <View style={[styles.reviewPhotoBox, { backgroundColor: colors.card, borderColor: "#22C55E55" }]}>
          <View style={[styles.reviewPhotoInner, { backgroundColor: colors.primary + "10" }]}>
            <Text style={styles.reviewPhotoEmoji}>{meta.emoji}</Text>
            <Text style={[styles.reviewPhotoLabel, { color: colors.mutedForeground }]}>
              {step === "front" ? "Front face photo" : "Side profile photo"}
            </Text>
          </View>
          <View style={[styles.reviewFlash, { backgroundColor: "#22C55E" }]}>
            <Feather name="check" size={16} color="#fff" />
            <Text style={styles.reviewFlashText}>Photo taken</Text>
          </View>
        </View>

        <View style={styles.reviewBtns}>
          <Pressable
            style={({ pressed }) => [styles.retakeBtn, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.8 : 1 }]}
            onPress={handleRetake}
          >
            <Feather name="refresh-cw" size={16} color={colors.foreground} />
            <Text style={[styles.retakeBtnText, { color: colors.foreground }]}>Retake</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.acceptBtn, { backgroundColor: "#22C55E", opacity: pressed ? 0.85 : 1 }]}
            onPress={handleAccept}
          >
            <Feather name="check" size={18} color="#fff" />
            <Text style={styles.acceptBtnText}>
              {step === "front" ? "Use This · Next →" : "Use This · Analyze"}
            </Text>
          </Pressable>
        </View>

        <Text style={[styles.reviewHint, { color: colors.mutedForeground }]}>
          Not happy with it? Tap Retake to try again.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.simContainer, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: topPad, paddingBottom: botPad, alignItems: "center", gap: 24, paddingHorizontal: 24 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.simTitle, { color: colors.foreground }]}>M-MAX SCAN</Text>
      <StepIndicator />

      <View style={[styles.captureCard, { backgroundColor: colors.card, borderColor: colors.primary + "55" }]}>
        <View style={[styles.captureCardOrb, { backgroundColor: colors.primary + "18", borderColor: colors.primary + "44" }]}>
          <Text style={styles.captureCardEmoji}>{meta.emoji}</Text>
        </View>
        <Text style={[styles.captureCardLabel, { color: colors.foreground }]}>
          Step {stepNum} of 2 — {meta.label}
        </Text>
        <Text style={[styles.captureCardHint, { color: colors.mutedForeground }]}>{meta.hint}</Text>

        {frontDone && step === "side" && (
          <View style={[styles.donePill, { backgroundColor: "#22C55E22", borderColor: "#22C55E55" }]}>
            <Feather name="check-circle" size={14} color="#22C55E" />
            <Text style={[styles.donePillText, { color: "#22C55E" }]}>Front face captured ✓</Text>
          </View>
        )}

        <Pressable
          style={({ pressed }) => [styles.captureBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
          onPress={startCountdown}
        >
          <Feather name="camera" size={20} color="#fff" />
          <Text style={styles.captureBtnText}>{meta.btnLabel}</Text>
        </Pressable>

        <View style={styles.countdownHintRow}>
          <Feather name="clock" size={12} color={colors.mutedForeground} />
          <Text style={[styles.countdownHintText, { color: colors.mutedForeground }]}>3-second countdown before capture</Text>
        </View>
      </View>

      <View style={[styles.privacyBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Feather name="shield" size={13} color="#22C55E" />
        <Text style={[styles.privacyBarText, { color: colors.mutedForeground }]}>
          On-device · No cloud upload · 100% private
        </Text>
      </View>
    </ScrollView>
  );
}

export function ScanScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addScan, canScan, state } = useApp();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [capturing, setCapturing] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [scanStep, setScanStep] = useState<ScanStep>("front");
  const [frontPhotoUri, setFrontPhotoUri] = useState<string | undefined>(undefined);
  const [faceInFrame, setFaceInFrame] = useState<boolean | null>(null);
  const faceCheckActive = useRef(true);
  const [cameraPhase, setCameraPhase] = useState<"idle" | "countdown" | "review">("idle");
  const [cdVal, setCdVal] = useState(3);
  const [reviewPhotoUri, setReviewPhotoUri] = useState<string | undefined>(undefined);
  const cdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const progressAnim = useSharedValue(0);
  const captureScale = useSharedValue(1);
  const progressStyle = useAnimatedStyle(() => ({ width: `${progressAnim.value * 100}%` }));
  const btnStyle = useAnimatedStyle(() => ({ transform: [{ scale: captureScale.value }] }));

  useEffect(() => {
    if (Platform.OS === "web" || !permission?.granted) return;
    faceCheckActive.current = true;
    const t = setTimeout(() => { if (faceCheckActive.current) setFaceInFrame(true); }, 1400);
    return () => { faceCheckActive.current = false; clearTimeout(t); };
  }, [permission?.granted, scanStep]);

  const runAnalysis = (photoUri?: string) => {
    setAnalyzing(true);
    progressAnim.value = 0;
    progressAnim.value = withTiming(1, { duration: 2800, easing: Easing.out(Easing.cubic) });
    setTimeout(() => {
      const categories = generateCategories(photoUri);
      addScan(photoUri, categories);
      setAnalyzing(false);
      setCapturing(false);
      setScanStep("front");
      setFrontPhotoUri(undefined);
      setFaceInFrame(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.push("/(tabs)/results");
    }, 3000);
  };

  const handleSimBothCaptured = () => {
    if (!canScan()) { setShowPaywall(true); return; }
    runAnalysis(undefined);
  };

  const startCameraCountdown = () => {
    if (capturing || analyzing) return;
    if (!canScan()) { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setShowPaywall(true); return; }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    captureScale.value = withSequence(withTiming(0.88, { duration: 90 }), withTiming(1, { duration: 120 }));
    setCdVal(3);
    setCameraPhase("countdown");

    let current = 3;
    const tick = async () => {
      current -= 1;
      if (current > 0) {
        setCdVal(current);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        cdTimerRef.current = setTimeout(tick, 1000);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        try {
          const photo = await cameraRef.current?.takePictureAsync({ quality: 0.85, base64: false });
          setReviewPhotoUri(photo?.uri);
        } catch {
          setReviewPhotoUri(undefined);
        }
        setCameraPhase("review");
      }
    };
    cdTimerRef.current = setTimeout(tick, 1000);
  };

  const cancelCameraCountdown = () => {
    if (cdTimerRef.current) clearTimeout(cdTimerRef.current);
    setCameraPhase("idle");
    setCdVal(3);
  };

  const acceptCameraPhoto = () => {
    if (scanStep === "front") {
      setFrontPhotoUri(reviewPhotoUri);
      setScanStep("side");
      setCameraPhase("idle");
      setReviewPhotoUri(undefined);
      setFaceInFrame(null);
    } else {
      runAnalysis(frontPhotoUri ?? reviewPhotoUri);
      setCameraPhase("idle");
      setReviewPhotoUri(undefined);
    }
  };

  const retakeCameraPhoto = () => {
    setCameraPhase("idle");
    setReviewPhotoUri(undefined);
  };

  const topPad = Platform.OS === "web" ? 84 : insets.top;
  const botPad = Platform.OS === "web" ? 100 : insets.bottom + 20;
  const cornerColor = faceInFrame === true ? "#22C55E" : colors.primary;
  const captureReady = faceInFrame === true && !analyzing && !capturing;

  if (Platform.OS === "web") {
    return (
      <>
        {analyzing ? (
          <View style={[styles.analyzingOverlay, { backgroundColor: colors.background }]}>
            <View style={[styles.analyzeCard, { backgroundColor: colors.card, borderColor: colors.primary + "44" }]}>
              <Text style={[styles.analyzeTitle, { color: colors.foreground }]}>Analyzing your scan...</Text>
              <View style={[styles.progressTrackSim, { backgroundColor: colors.border }]}>
                <Animated.View style={[styles.progressFillSim, { backgroundColor: colors.primary }, progressStyle]} />
              </View>
              <Text style={[styles.analyzeSteps, { color: colors.mutedForeground }]}>
                Symmetry · Jawline · Skin · Eyes · Hair
              </Text>
            </View>
          </View>
        ) : (
          <SimulateScan
            isPro={canScan()}
            onShowPaywall={() => setShowPaywall(true)}
            onBothCaptured={handleSimBothCaptured}
          />
        )}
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
          M-Max uses your camera for the front face and side profile photos. Photos are processed on-device and never uploaded.
        </Text>
        <View style={[styles.privacyNote, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
          <Feather name="shield" size={14} color={colors.success} />
          <Text style={[styles.privacyText, { color: colors.mutedForeground }]}>On-device · No cloud upload · 100% private</Text>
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

  if (!canScan()) {
    return (
      <>
        <View style={[styles.permContainer, { backgroundColor: colors.background, paddingTop: topPad + 60, paddingBottom: botPad }]}>
          <View style={[styles.permIcon, { backgroundColor: colors.primary + "20", borderColor: colors.primary + "40" }]}>
            <Feather name="lock" size={44} color={colors.primary} />
          </View>
          <Text style={[styles.permTitle, { color: colors.foreground }]}>Pro Required to Scan</Text>
          <Text style={[styles.permBody, { color: colors.mutedForeground }]}>
            Unlock unlimited two-photo face scans and full analysis with M-Max Pro.
          </Text>
          <Pressable
            style={({ pressed }) => [styles.permBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setShowPaywall(true); }}
          >
            <Text style={[styles.permBtnText, { color: "#fff" }]}>Unlock M-Max Pro</Text>
          </Pressable>
        </View>
        <PaywallScreen visible={showPaywall} onClose={() => setShowPaywall(false)} />
      </>
    );
  }

  if (cameraPhase === "review") {
    return (
      <>
        <View style={[styles.container, { backgroundColor: colors.background }]}>
          <View style={[styles.overlay, { paddingTop: topPad + 16, paddingHorizontal: 20, paddingBottom: botPad + 20, gap: 16 }]}>
            <View style={[styles.topBar]}>
              <Text style={[styles.topTitle, { color: colors.foreground }]}>M-MAX SCAN</Text>
              <View style={styles.stepPills}>
                {(["front", "side"] as ScanStep[]).map((s, i) => (
                  <View key={s} style={[styles.stepPill, { backgroundColor: s === scanStep ? "#fff" : scanStep === "side" && s === "front" ? "#22C55E" : "rgba(255,255,255,0.25)" }]}>
                    <Text style={[styles.stepPillText, { color: s === scanStep ? "#000" : "#fff" }]}>
                      {scanStep === "side" && s === "front" ? "✓" : `${i + 1}`}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={[styles.reviewPhotoBox, { borderColor: colors.primary + "60", flex: 1 }]}>
              {reviewPhotoUri ? (
                <Image source={{ uri: reviewPhotoUri }} style={{ flex: 1, borderRadius: 22 }} resizeMode="cover" />
              ) : (
                <View style={[styles.reviewPhotoInner, { flex: 1 }]}>
                  <Text style={styles.reviewPhotoEmoji}>{scanStep === "front" ? "🤳" : "👤"}</Text>
                  <Text style={[styles.reviewPhotoLabel, { color: colors.mutedForeground }]}>Photo captured</Text>
                </View>
              )}
              <View style={[styles.reviewFlash, { backgroundColor: "#22C55E" + "22" }]}>
                <Feather name="check-circle" size={16} color="#22C55E" />
                <Text style={[styles.reviewFlashText, { color: "#22C55E" }]}>
                  {scanStep === "front" ? "Front face captured!" : "Side profile captured!"}
                </Text>
              </View>
            </View>

            <View style={styles.reviewBtns}>
              <Pressable
                style={({ pressed }) => [styles.retakeBtn, { borderColor: colors.border, backgroundColor: colors.card, opacity: pressed ? 0.8 : 1 }]}
                onPress={retakeCameraPhoto}
              >
                <Feather name="refresh-ccw" size={16} color={colors.foreground} />
                <Text style={[styles.retakeBtnText, { color: colors.foreground }]}>Retake</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.acceptBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
                onPress={acceptCameraPhoto}
              >
                <Feather name="check" size={18} color="#fff" />
                <Text style={styles.acceptBtnText}>
                  {scanStep === "front" ? "Use This · Next →" : "Use This · Analyze →"}
                </Text>
              </Pressable>
            </View>

            <Text style={[styles.reviewHint, { color: colors.mutedForeground }]}>
              Make sure your {scanStep === "front" ? "full face is visible and well-lit" : "side profile is clearly visible"}
            </Text>
          </View>
        </View>
        <PaywallScreen visible={showPaywall} onClose={() => setShowPaywall(false)} />
      </>
    );
  }

  return (
    <>
      <View style={[styles.container, { backgroundColor: "#000" }]}>
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing={scanStep === "front" ? "front" : "back"}
        />

        {cameraPhase === "countdown" && (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(0,0,0,0.55)", alignItems: "center", justifyContent: "center", gap: 24 }]}>
            <Text style={{ color: "rgba(255,255,255,0.7)", fontSize: 14, fontWeight: "700", letterSpacing: 2 }}>
              {scanStep === "front" ? "FRONT FACE" : "SIDE PROFILE"}
            </Text>
            <View style={[styles.countdownOrb, { borderColor: colors.primary }]}>
              <Text style={styles.countdownOrbEmoji}>{scanStep === "front" ? "🤳" : "👤"}</Text>
              <View style={styles.countdownNumWrap}>
                <Text style={[styles.countdownNum, { color: colors.primary }]}>{cdVal}</Text>
              </View>
            </View>
            <Text style={{ color: "rgba(255,255,255,0.6)", fontSize: 13, textAlign: "center" }}>Hold still…</Text>
            <Pressable
              style={({ pressed }) => [styles.countdownCancel, { borderColor: "rgba(255,255,255,0.3)", opacity: pressed ? 0.7 : 1 }]}
              onPress={cancelCameraCountdown}
            >
              <Text style={[styles.countdownCancelText, { color: "rgba(255,255,255,0.7)" }]}>Cancel</Text>
            </Pressable>
          </View>
        )}

        {cameraPhase === "idle" && (
          <View style={[StyleSheet.absoluteFill, styles.overlay]} pointerEvents="box-none">
            <View style={[styles.topBar, { paddingTop: topPad + 12 }]}>
              <Text style={styles.topTitle}>M-MAX SCAN</Text>
              <View style={styles.stepPills}>
                {(["front", "side"] as ScanStep[]).map((s, i) => (
                  <View
                    key={s}
                    style={[styles.stepPill, { backgroundColor: s === scanStep ? "#fff" : scanStep === "side" && s === "front" ? "#22C55E" : "rgba(255,255,255,0.25)" }]}
                  >
                    <Text style={[styles.stepPillText, { color: s === scanStep ? "#000" : "#fff" }]}>
                      {scanStep === "side" && s === "front" ? "✓" : `${i + 1}`}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.guideArea} pointerEvents="none">
              <FaceGuide cornerColor={cornerColor} scanLineColor={cornerColor} />
              <PulseRing color={faceInFrame === true ? "#22C55E" : colors.primary} />
            </View>

            <View style={styles.stepLabelRow} pointerEvents="none">
              <Feather name={scanStep === "front" ? "user" : "rotate-ccw"} size={15} color="#fff" />
              <Text style={styles.stepLabelTxt}>
                {scanStep === "front" ? "Step 1 of 2 — Face camera directly" : "Step 2 of 2 — Turn to your side profile"}
              </Text>
            </View>

            <View style={[styles.bottomArea, { paddingBottom: botPad + 20 }]}>
              {analyzing ? (
                <View style={styles.analyzeContainer} pointerEvents="none">
                  <Text style={styles.analyzeLabel}>Analyzing...</Text>
                  <View style={styles.progressTrack}>
                    <Animated.View style={[styles.progressFill, { backgroundColor: colors.primary }, progressStyle]} />
                  </View>
                  <Text style={styles.analyzeSteps}>Symmetry · Jawline · Skin · Eyes · Hair</Text>
                </View>
              ) : (
                <View style={styles.captureRow}>
                  <Animated.View style={btnStyle}>
                    <Pressable
                      style={[styles.captureOuter, { borderColor: captureReady ? "#22C55E" : colors.primary + "88", opacity: faceInFrame === null ? 0.5 : 1 }]}
                      onPress={startCameraCountdown}
                      disabled={faceInFrame === null}
                    >
                      <View style={[styles.captureInner, { backgroundColor: captureReady ? "#22C55E" : colors.primary + "88" }]} />
                    </Pressable>
                  </Animated.View>
                  <Text style={[styles.captureHint, { color: captureReady ? "#22C55E" : "rgba(255,255,255,0.55)" }]}>
                    {faceInFrame === null
                      ? "Searching for face..."
                      : captureReady
                      ? scanStep === "front" ? "Ready — tap to capture front" : "Ready — tap to capture side"
                      : "Position face in frame"}
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}
      </View>
      <PaywallScreen visible={showPaywall} onClose={() => setShowPaywall(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay: { flex: 1, flexDirection: "column" },
  permContainer: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32, gap: 20 },
  permIcon: { width: 88, height: 88, borderRadius: 44, alignItems: "center", justifyContent: "center", borderWidth: 1.5 },
  permTitle: { fontSize: 22, fontWeight: "800", textAlign: "center" },
  permBody: { fontSize: 14, textAlign: "center", lineHeight: 22 },
  privacyNote: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, borderWidth: 1 },
  privacyText: { fontSize: 12, fontWeight: "600" },
  permBtn: { paddingHorizontal: 36, paddingVertical: 16, borderRadius: 30, marginTop: 8 },
  permBtnText: { fontSize: 16, fontWeight: "700" },
  topBar: { alignItems: "center", gap: 10, paddingBottom: 12 },
  topTitle: { color: "#fff", fontSize: 13, fontWeight: "800", letterSpacing: 3 },
  stepPills: { flexDirection: "row", gap: 8 },
  stepPill: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  stepPillText: { fontSize: 12, fontWeight: "800" },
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
  stepLabelRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingHorizontal: 24, paddingVertical: 10, backgroundColor: "rgba(0,0,0,0.5)", marginHorizontal: 40, borderRadius: 12 },
  stepLabelTxt: { color: "rgba(255,255,255,0.85)", fontSize: 13, fontWeight: "600" },
  bottomArea: { alignItems: "center", gap: 20, paddingTop: 20 },
  captureRow: { alignItems: "center", gap: 12 },
  captureOuter: { width: 80, height: 80, borderRadius: 40, borderWidth: 3, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,0,0,0.3)" },
  captureInner: { width: 62, height: 62, borderRadius: 31 },
  captureHint: { fontSize: 13, fontWeight: "600" },
  analyzeContainer: { alignItems: "center", gap: 12, paddingHorizontal: 32, width: "100%" },
  analyzeLabel: { color: "#fff", fontSize: 17, fontWeight: "800" },
  progressTrack: { width: "100%", height: 6, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 3, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 3 },
  analyzeSteps: { color: "rgba(255,255,255,0.6)", fontSize: 12, fontWeight: "600" },
  simContainer: { flex: 1 },
  simTitle: { fontSize: 14, fontWeight: "900", letterSpacing: 3, textAlign: "center" },
  stepRow: { flexDirection: "row", alignItems: "center", width: "100%", justifyContent: "center", gap: 0 },
  stepItem: { flexDirection: "row", alignItems: "center", gap: 8 },
  stepDot: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  stepNum: { color: "#fff", fontSize: 14, fontWeight: "800" },
  stepLabel: { fontSize: 13 },
  stepLine: { width: 40, height: 2, marginHorizontal: 8 },
  lockedCard: { width: "100%", borderRadius: 24, borderWidth: 1, padding: 28, alignItems: "center", gap: 16 },
  lockedOrbSm: { width: 80, height: 80, borderRadius: 40, alignItems: "center", justifyContent: "center" },
  lockedCardTitle: { fontSize: 20, fontWeight: "900", textAlign: "center" },
  lockedCardSub: { fontSize: 14, textAlign: "center", lineHeight: 21 },
  unlockBtn: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 32, paddingVertical: 16, borderRadius: 30, marginTop: 4 },
  unlockBtnText: { color: "#fff", fontSize: 16, fontWeight: "800" },
  captureCard: { width: "100%", borderRadius: 24, borderWidth: 1.5, padding: 28, alignItems: "center", gap: 18 },
  captureCardOrb: { width: 100, height: 100, borderRadius: 50, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  captureCardEmoji: { fontSize: 46 },
  captureCardLabel: { fontSize: 18, fontWeight: "800", textAlign: "center" },
  captureCardHint: { fontSize: 13, textAlign: "center", lineHeight: 20 },
  donePill: { flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1 },
  donePillText: { fontSize: 13, fontWeight: "700" },
  captureBtn: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 36, paddingVertical: 17, borderRadius: 30, marginTop: 4 },
  captureBtnText: { color: "#fff", fontSize: 16, fontWeight: "800" },
  privacyBar: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, borderWidth: 1 },
  privacyBarText: { fontSize: 12, fontWeight: "600" },
  analyzingOverlay: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32 },
  analyzeCard: { width: "100%", borderRadius: 24, borderWidth: 1, padding: 32, alignItems: "center", gap: 20 },
  analyzeTitle: { fontSize: 20, fontWeight: "800", textAlign: "center" },
  progressTrackSim: { width: "100%", height: 8, borderRadius: 4, overflow: "hidden" },
  progressFillSim: { height: "100%", borderRadius: 4 },
  countdownScreen: { flex: 1, alignItems: "center", justifyContent: "center", gap: 20, paddingHorizontal: 28, paddingTop: 60, paddingBottom: 80 },
  countdownLabel: { fontSize: 15, fontWeight: "700", textAlign: "center" },
  countdownOrb: { width: 220, height: 220, borderRadius: 110, borderWidth: 2, alignItems: "center", justifyContent: "center", position: "relative" },
  countdownOrbEmoji: { fontSize: 64 },
  countdownNumWrap: { position: "absolute", bottom: 16, right: 16, width: 48, height: 48, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,0,0,0.5)", borderRadius: 24 },
  countdownNum: { fontSize: 30, fontWeight: "900" },
  countdownHint: { fontSize: 13, textAlign: "center", lineHeight: 20 },
  countdownCancel: { paddingHorizontal: 24, paddingVertical: 10, borderRadius: 20, borderWidth: 1 },
  countdownCancelText: { fontSize: 14, fontWeight: "600" },
  reviewPhotoBox: { width: "100%", borderRadius: 24, borderWidth: 1.5, overflow: "hidden" },
  reviewPhotoInner: { height: 220, alignItems: "center", justifyContent: "center", gap: 12 },
  reviewPhotoEmoji: { fontSize: 64 },
  reviewPhotoLabel: { fontSize: 14, fontWeight: "600" },
  reviewFlash: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 12, paddingHorizontal: 20 },
  reviewFlashText: { color: "#fff", fontSize: 14, fontWeight: "700" },
  reviewBtns: { flexDirection: "row", gap: 12, width: "100%" },
  retakeBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 16, borderRadius: 24, borderWidth: 1 },
  retakeBtnText: { fontSize: 15, fontWeight: "700" },
  acceptBtn: { flex: 2, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 16, borderRadius: 24 },
  acceptBtnText: { color: "#fff", fontSize: 15, fontWeight: "800" },
  reviewHint: { fontSize: 12, textAlign: "center" },
  countdownHintRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  countdownHintText: { fontSize: 12, fontWeight: "500" },
});
