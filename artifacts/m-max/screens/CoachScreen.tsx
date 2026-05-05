import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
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
import { CoachPaywallScreen } from "@/screens/CoachPaywallScreen";
import { PaySheet } from "@/components/PaySheet";
import { useProducts } from "@/hooks/useProducts";
import { PRODUCT_IDS } from "@/services/iap";
import { QuoteCard } from "@/components/QuoteCard";
import { SlideToUnlock } from "@/components/SlideToUnlock";
import { useColors } from "@/hooks/useColors";

const GOAL_IMAGES: Record<string, number> = {
  score: require("@/assets/images/goal_score.png"),
  muscle: require("@/assets/images/goal_muscle.png"),
  fat: require("@/assets/images/goal_fat.png"),
  skin: require("@/assets/images/goal_skin.png"),
  jawline: require("@/assets/images/goal_jawline.png"),
};

type Goal = {
  id: string;
  emoji: string;
  title: string;
  tagline: string;
  accentColor: string;
  tips: { icon: keyof typeof Feather.glyphMap; emoji: string; title: string; body: string; time: string }[];
};

const GOALS: Goal[] = [
  {
    id: "score",
    emoji: "🏆",
    title: "Overall Score",
    tagline: "Maximize attractiveness across all 5 categories",
    accentColor: "#F59E0B",
    tips: [
      { icon: "camera", emoji: "📸", title: "Scan Weekly", body: "Track your score every 7 days. Consistency reveals trends that motivate real change.", time: "5 min" },
      { icon: "sun", emoji: "☀️", title: "Improve Lighting & Skin", body: "Great skin adds 1–2 points instantly. Start a simple 3-step routine: cleanser, SPF, moisturiser.", time: "10 min" },
      { icon: "target", emoji: "🎯", title: "Attack Your Lowest Category", body: "Bring your weakest score up — symmetry gains are permanent, others compound fast.", time: "15 min" },
      { icon: "moon", emoji: "😴", title: "Prioritize Sleep", body: "8 hours reduces puffiness, dark circles, and cortisol — the single biggest free upgrade.", time: "Ongoing" },
    ],
  },
  {
    id: "muscle",
    emoji: "💪",
    title: "Gain Muscle",
    tagline: "Build a physique that enhances your facial structure",
    accentColor: "#7C3AED",
    tips: [
      { icon: "activity", emoji: "🏋️", title: "Train 4× Per Week", body: "Upper/lower split. Focus on chest, shoulders, and back — muscles that widen your frame.", time: "60 min" },
      { icon: "coffee", emoji: "🥩", title: "Hit 0.8g Protein Per Pound", body: "Track macros for at least 4 weeks. Protein is non-negotiable for muscle synthesis.", time: "Ongoing" },
      { icon: "zap", emoji: "⚡", title: "Progressive Overload", body: "Add weight or reps every week. The muscle doesn't grow from comfort — push the last rep.", time: "Each session" },
      { icon: "moon", emoji: "🌙", title: "Sleep Is When You Grow", body: "Growth hormone peaks during deep sleep. 7–9 hours is mandatory, not optional.", time: "Ongoing" },
    ],
  },
  {
    id: "fat",
    emoji: "🔥",
    title: "Lose Body Fat",
    tagline: "Reveal your bone structure and sharpen every feature",
    accentColor: "#EF4444",
    tips: [
      { icon: "trending-down", emoji: "📉", title: "250–500 Cal Deficit Daily", body: "Slow cuts preserve muscle. Aim for 0.5–1 lb per week. Use a calorie tracking app for 30 days.", time: "Ongoing" },
      { icon: "droplet", emoji: "💧", title: "Drink 3L of Water Daily", body: "Water suppresses appetite, reduces face puffiness, and improves skin clarity simultaneously.", time: "All day" },
      { icon: "activity", emoji: "🚶", title: "Add 7,000 Steps/Day", body: "Walking is underrated fat loss. It doesn't spike cortisol like intense cardio.", time: "60 min" },
      { icon: "coffee", emoji: "🥤", title: "Cut Liquid Calories First", body: "Juice, soda, alcohol — eliminate these first. They add hundreds of empty calories.", time: "Ongoing" },
    ],
  },
  {
    id: "skin",
    emoji: "✨",
    title: "Get Clear Skin",
    tagline: "Perfect your complexion for a polished, healthy look",
    accentColor: "#60A5FA",
    tips: [
      { icon: "droplet", emoji: "🧴", title: "Double Cleanse Every Night", body: "Oil cleanser first, then water-based cleanser. Removes SPF, sebum, and pollutants.", time: "5 min" },
      { icon: "sun", emoji: "☀️", title: "SPF 50 Every Morning", body: "UV damage is the #1 cause of uneven skin tone and aging. Apply even on cloudy days.", time: "2 min" },
      { icon: "star", emoji: "⭐", title: "Add Retinol (3× Per Week)", body: "Start low (0.025%). Retinol accelerates cell turnover, clears acne, reduces fine lines.", time: "PM only" },
      { icon: "moon", emoji: "🛏️", title: "Silk Pillowcase + Clean Phone", body: "Friction and bacteria cause breakouts overnight. Two simple changes with outsized results.", time: "One-time" },
    ],
  },
  {
    id: "jawline",
    emoji: "💎",
    title: "Sharp Jawline",
    tagline: "Define your jaw and facial structure for a chiselled look",
    accentColor: "#22C55E",
    tips: [
      { icon: "triangle", emoji: "👅", title: "Mew Daily", body: "Rest your tongue flat on the roof of your mouth at all times. Foundation of long-term jaw development.", time: "All day" },
      { icon: "trending-down", emoji: "📉", title: "Lose Face Fat First", body: "You cannot spot-reduce, but a 500 cal deficit reveals the jaw you already have.", time: "Ongoing" },
      { icon: "activity", emoji: "🥕", title: "Chew Hard Foods", body: "Carrots, hard bread, mastic gum — daily chewing exercises the masseter and widens the jaw.", time: "Meals" },
      { icon: "moon", emoji: "🪞", title: "Fix Your Head Posture", body: "Forward head posture weakens jaw appearance. Pull your chin back — hold all day.", time: "All day" },
    ],
  },
];

const PLAN_PREVIEW = [
  { emoji: "📅", title: "Daily Habit Tracker", sub: "6 daily habits with streaks & XP" },
  { emoji: "📋", title: "Weekly Schedule", sub: "7-day glow-up task calendar" },
  { emoji: "🧠", title: "Know Your Face", sub: "Science-backed improvement tips" },
  { emoji: "⚡", title: "Focus Tip of the Day", sub: "Daily action based on your goals" },
];

const ELITE_FEATURES = [
  { icon: "layers" as const, title: "Elite Coach Mode", sub: "Celebrity-level personalized plan" },
  { icon: "user-check" as const, title: "Face-Match Analysis", sub: "Compare to elite facial structures" },
  { icon: "scissors" as const, title: "AI Hairstyle Simulator", sub: "See your best looks instantly" },
  { icon: "trending-up" as const, title: "30-Day Glow-Up System", sub: "Full transformation blueprint" },
];

function PulsingOrb() {
  const scale1 = useSharedValue(1);
  const scale2 = useSharedValue(1);
  const opacity1 = useSharedValue(0.6);
  const opacity2 = useSharedValue(0.4);

  useEffect(() => {
    scale1.value = withRepeat(withTiming(1.3, { duration: 1800, easing: Easing.inOut(Easing.sin) }), -1, true);
    opacity1.value = withRepeat(withTiming(0.15, { duration: 1800 }), -1, true);
    scale2.value = withRepeat(withSequence(withTiming(1, { duration: 0 }), withTiming(1.6, { duration: 2400, easing: Easing.out(Easing.ease) })), -1, false);
    opacity2.value = withRepeat(withSequence(withTiming(0.35, { duration: 0 }), withTiming(0, { duration: 2400 })), -1, false);
  }, []);

  const ring1Style = useAnimatedStyle(() => ({ transform: [{ scale: scale1.value }], opacity: opacity1.value }));
  const ring2Style = useAnimatedStyle(() => ({ transform: [{ scale: scale2.value }], opacity: opacity2.value }));

  return (
    <View style={styles.orbWrap}>
      <Animated.View style={[styles.orbRing, ring1Style]} />
      <Animated.View style={[styles.orbRing2, ring2Style]} />
      <View style={styles.orbCore}>
        <Text style={styles.orbEmoji}>🧠</Text>
      </View>
    </View>
  );
}

function TipCard({ tip, accent, index }: { tip: Goal["tips"][0]; accent: string; index: number }) {
  const [done, setDone] = useState(false);
  const scale = useSharedValue(1);

  const handleMark = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    scale.value = withSequence(withTiming(0.95, { duration: 80 }), withSpring(1));
    setDone(true);
  };

  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={[animStyle, styles.tipCard, { borderColor: done ? accent + "55" : "#1E1E26", backgroundColor: done ? accent + "0A" : "#14141A" }]}>
      <View style={styles.tipCardTop}>
        <View style={[styles.tipIndex, { backgroundColor: accent + "20" }]}>
          <Text style={[styles.tipIndexText, { color: accent }]}>{index + 1}</Text>
        </View>
        <Text style={styles.tipEmoji}>{tip.emoji}</Text>
        <View style={styles.tipMeta}>
          <Text style={[styles.tipTitle, { color: done ? accent : "#fff" }]}>{tip.title}</Text>
          <View style={styles.tipTimeRow}>
            <Feather name="clock" size={10} color="#555" />
            <Text style={styles.tipTime}>{tip.time}</Text>
          </View>
        </View>
        {done ? (
          <View style={[styles.doneTag, { backgroundColor: accent + "22" }]}>
            <Feather name="check" size={12} color={accent} />
            <Text style={[styles.doneTagText, { color: accent }]}>Done</Text>
          </View>
        ) : (
          <Pressable onPress={handleMark} style={({ pressed }) => [styles.markBtn, { backgroundColor: accent, opacity: pressed ? 0.8 : 1 }]}>
            <Text style={styles.markBtnText}>Mark done</Text>
          </Pressable>
        )}
      </View>
      <Text style={styles.tipBody}>{tip.body}</Text>
    </Animated.View>
  );
}

export function CoachScreen(props?: { extraTopPad?: number; hidePaywall?: boolean }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { state, getLatestScan } = useApp();
  const { display } = useProducts();
  const coachPrice = display(PRODUCT_IDS.coachPlanMonthly).price;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showPaywall, setShowPaywall] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatHistory, setChatHistory] = useState<{ from: "user" | "coach"; text: string }[]>([]);

  const topPad = (Platform.OS === "web" ? 84 : insets.top + 16) + (props?.extraTopPad ?? 0);
  const botPad = Platform.OS === "web" ? 100 : insets.bottom + 80;

  const scan = getLatestScan();
  const selected = GOALS.find((g) => g.id === selectedId) ?? null;

  const streak = state.streak ?? 0;
  const totalHabits = state.habits?.length ?? 0;
  const completedToday = state.habits?.filter((h) => h.completedToday).length ?? 0;

  const coachStatus =
    !scan ? "Waiting for your first scan…"
    : streak >= 7 ? `You are ahead of ${Math.min(85, 55 + streak * 2)}% of users`
    : streak >= 3 ? "You are improving faster than average"
    : "Your Coach is analyzing your progress…";

  const weakCategory = scan
    ? (Object.entries(scan.categories) as [string, number][])
        .sort((a, b) => a[1] - b[1])[0]
    : null;

  const coachInsight = scan
    ? weakCategory
      ? `Based on your last scan, your biggest weakness is ${weakCategory[0].charAt(0).toUpperCase() + weakCategory[0].slice(1)} (${weakCategory[1].toFixed(1)}/10). Focus on this first.`
      : `Your overall score is ${scan.overall.toFixed(1)}. Keep up the daily habits for compounding gains.`
    : "Complete your first face scan to receive personalized coaching insights.";

  const coachTone =
    completedToday === 0 && streak === 0 ? "strict"
    : completedToday >= totalHabits ? "supportive"
    : "motivational";

  const coachToneMessage =
    coachTone === "strict" ? "You skipped yesterday. Fix this today. Every day you delay costs you."
    : coachTone === "supportive" ? "Good work. All habits done. This is building real discipline."
    : "You are 3 weeks away from visible change. Stay consistent.";

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatInput("");
    setChatHistory(prev => [...prev, { from: "user", text: userMsg }]);
    setTimeout(() => {
      const responses = [
        "Focus on your weakest category first. Small consistent improvements compound fast.",
        "Track your habits daily. Consistency over 21 days creates visible change.",
        "Sleep is your biggest free upgrade. Prioritize 8 hours tonight.",
        "Your potential is higher than your current score. Keep executing.",
        "Stop looking for shortcuts. The compound habits are the shortcut.",
      ];
      const reply = responses[Math.floor(Math.random() * responses.length)];
      setChatHistory(prev => [...prev, { from: "coach", text: reply }]);
    }, 800);
  };

  const enterOpacity = useSharedValue(0);
  const enterY = useSharedValue(36);

  useEffect(() => {
    if (!state.isMultiMaxPro) {
      enterOpacity.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) });
      enterY.value = withTiming(0, { duration: 500, easing: Easing.out(Easing.cubic) });
    }
  }, [state.isMultiMaxPro]);

  const enterStyle = useAnimatedStyle(() => ({
    opacity: enterOpacity.value,
    transform: [{ translateY: enterY.value }],
  }));

  if (!state.isMultiMaxPro) {
    return (
      <>
        <View style={[styles.lockedContainer, { backgroundColor: "#0B0B0F", paddingTop: topPad, paddingBottom: botPad }]}>
          <Animated.View style={[styles.lockedContent, enterStyle]}>
            <PulsingOrb />
            <View style={styles.lockedBadge}>
              <Text style={styles.lockedBadgeEmoji}>⚡</Text>
              <Text style={styles.lockedBadgeText}>COACH + PLAN BUNDLE</Text>
            </View>
            <Text style={styles.lockedTitle}>AI Coach is Locked</Text>
            <Text style={styles.lockedSub}>
              Unlock personalized coaching for all 5 goals, the full glow-up roadmap, and habit tracker.
            </Text>
            <View style={styles.lockedPreviewList}>
              {PLAN_PREVIEW.map((p, i) => (
                <View key={i} style={styles.lockedPreviewRow}>
                  <Text style={styles.lockedPreviewEmoji}>{p.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.lockedPreviewTitle}>{p.title}</Text>
                    <Text style={styles.lockedPreviewSub}>{p.sub}</Text>
                  </View>
                  <Feather name="lock" size={13} color="#333" />
                </View>
              ))}
            </View>
            <SlideToUnlock
              label={`Slide to unlock · ${coachPrice}/wk`}
              accentColor="#A855F7"
              onSlideComplete={() => setShowConfirm(true)}
            />
            <Text style={styles.lockedFine}>Coach + Plan bundle · Cancel anytime</Text>
          </Animated.View>
        </View>
        <PaySheet
          visible={showConfirm}
          price={coachPrice}
          label="Coach + Plan Bundle"
          accentColor="#A855F7"
          productId={PRODUCT_IDS.coachPlanMonthly}
          onConfirm={() => setShowConfirm(false)}
          onCancel={() => setShowConfirm(false)}
        />
        <CoachPaywallScreen visible={showPaywall} onClose={() => setShowPaywall(false)} />
      </>
    );
  }

  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingTop: topPad, paddingBottom: botPad, gap: 20, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── HEADER ── */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>AI Coach</Text>
            <Text style={styles.subtitle}>Your personal transformation guide</Text>
          </View>
          <View style={styles.coachBadge}>
            <View style={styles.coachBadgeDot} />
            <Text style={styles.coachBadgeText}>LIVE</Text>
          </View>
        </View>

        {/* ── COACH HERO ── */}
        <View style={styles.coachHero}>
          <PulsingOrb />
          <View style={styles.coachHeroText}>
            <View style={styles.statusRow}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>{coachStatus}</Text>
            </View>
            <View style={styles.insightCard}>
              <Text style={styles.insightText}>{coachInsight}</Text>
            </View>
            <View style={[styles.toneCard, {
              backgroundColor: coachTone === "strict" ? "#EF444415" : coachTone === "supportive" ? "#22C55E15" : "#7C3AED15",
              borderColor: coachTone === "strict" ? "#EF444430" : coachTone === "supportive" ? "#22C55E30" : "#7C3AED30",
            }]}>
              <Feather
                name={coachTone === "strict" ? "alert-circle" : coachTone === "supportive" ? "check-circle" : "zap"}
                size={13}
                color={coachTone === "strict" ? "#EF4444" : coachTone === "supportive" ? "#22C55E" : "#A855F7"}
              />
              <Text style={[styles.toneText, {
                color: coachTone === "strict" ? "#EF4444" : coachTone === "supportive" ? "#22C55E" : "#A855F7"
              }]}>{coachToneMessage}</Text>
            </View>
          </View>
        </View>

        {/* ── GOAL SELECTOR ── */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>I WANT TO</Text>
          <View style={styles.goalList}>
            {GOALS.map((goal) => {
              const isSelected = selectedId === goal.id;
              const img = GOAL_IMAGES[goal.id];
              return (
                <Pressable
                  key={goal.id}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setSelectedId(prev => prev === goal.id ? null : goal.id);
                  }}
                  style={[styles.goalCard, {
                    backgroundColor: isSelected ? goal.accentColor + "15" : "#14141A",
                    borderColor: isSelected ? goal.accentColor + "80" : "#1E1E26",
                    borderWidth: isSelected ? 1.5 : 1,
                  }]}
                >
                  <View style={[styles.goalImgWrap, { borderColor: isSelected ? goal.accentColor + "55" : "#222" }]}>
                    {img ? <Image source={img} style={styles.goalImg} resizeMode="cover" /> : <Text style={styles.goalEmoji}>{goal.emoji}</Text>}
                  </View>
                  <View style={styles.goalInfo}>
                    <Text style={[styles.goalTitle, { color: isSelected ? goal.accentColor : "#fff" }]}>{goal.title}</Text>
                    <Text style={styles.goalTagline} numberOfLines={1}>{goal.tagline}</Text>
                  </View>
                  <Feather name={isSelected ? "chevron-up" : "chevron-right"} size={16} color={isSelected ? goal.accentColor : "#444"} />
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* ── TIPS ── */}
        {selected && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.tipHeaderEmoji}>{selected.emoji}</Text>
              <View>
                <Text style={styles.tipHeaderTitle}>{selected.title} Plan</Text>
                <Text style={styles.tipHeaderSub}>4 evidence-based actions</Text>
              </View>
            </View>
            {selected.tips.map((tip, i) => (
              <TipCard key={i} tip={tip} accent={selected.accentColor} index={i} />
            ))}
          </View>
        )}

        {!selected && (
          <>
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>👆</Text>
              <Text style={styles.emptyText}>Tap a goal above to get your personalized action plan</Text>
            </View>
            <QuoteCard mode="coach" seed={new Date().getDay()} />
          </>
        )}

        {/* ── ASK COACH ── */}
        <View style={styles.chatSection}>
          <View style={styles.sectionHeader}>
            <Feather name="message-circle" size={15} color="#A855F7" />
            <Text style={styles.sectionTitle}>Ask Your Coach</Text>
          </View>
          {chatHistory.length > 0 && (
            <View style={styles.chatHistory}>
              {chatHistory.slice(-4).map((msg, i) => (
                <View key={i} style={[styles.chatBubble, msg.from === "user" ? styles.chatBubbleUser : styles.chatBubbleCoach]}>
                  {msg.from === "coach" && <Text style={styles.chatCoachLabel}>Coach</Text>}
                  <Text style={[styles.chatText, { color: msg.from === "coach" ? "#ddd" : "#fff" }]}>{msg.text}</Text>
                </View>
              ))}
            </View>
          )}
          <View style={styles.chatInputRow}>
            <TextInput
              style={styles.chatInput}
              placeholder="Ask anything… e.g. 'How do I fix my jawline?'"
              placeholderTextColor="#444"
              value={chatInput}
              onChangeText={setChatInput}
              onSubmitEditing={handleSendChat}
              returnKeyType="send"
            />
            <Pressable
              onPress={handleSendChat}
              style={({ pressed }) => [styles.chatSendBtn, { opacity: pressed ? 0.75 : 1, backgroundColor: chatInput.trim() ? "#A855F7" : "#1E1E26" }]}
            >
              <Feather name="send" size={16} color={chatInput.trim() ? "#fff" : "#444"} />
            </Pressable>
          </View>
        </View>

        {/* ── ELITE LOCK ── */}
        <View style={styles.eliteSection}>
          <View style={styles.sectionHeader}>
            <Feather name="lock" size={14} color="#F59E0B" />
            <Text style={[styles.sectionTitle, { color: "#F59E0B" }]}>Elite Coach Features</Text>
          </View>
          <View style={styles.eliteGrid}>
            {ELITE_FEATURES.map((f, i) => (
              <View key={i} style={styles.eliteCard}>
                <View style={styles.eliteBlur} />
                <View style={[styles.eliteIcon, { backgroundColor: "#F59E0B20" }]}>
                  <Feather name={f.icon} size={20} color="#F59E0B" />
                </View>
                <Text style={styles.eliteTitle}>{f.title}</Text>
                <Text style={styles.eliteSub}>{f.sub}</Text>
                <Feather name="lock" size={12} color="#F59E0B55" style={{ marginTop: 4 }} />
              </View>
            ))}
          </View>
          <Pressable
            style={({ pressed }) => [styles.eliteCta, { opacity: pressed ? 0.85 : 1 }]}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setShowPaywall(true); }}
          >
            <Feather name="unlock" size={16} color="#0D0B18" />
            <Text style={styles.eliteCtaText}>Unlock Elite Coach</Text>
          </Pressable>
        </View>
      </ScrollView>
      <CoachPaywallScreen visible={showPaywall} onClose={() => setShowPaywall(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0B0B0F" },

  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 26, fontWeight: "900", letterSpacing: -0.5, color: "#fff" },
  subtitle: { fontSize: 13, marginTop: 2, color: "#555" },
  coachBadge: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#22C55E18", borderRadius: 20, borderWidth: 1, borderColor: "#22C55E33", paddingHorizontal: 10, paddingVertical: 5 },
  coachBadgeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#22C55E" },
  coachBadgeText: { fontSize: 11, fontWeight: "800", color: "#22C55E", letterSpacing: 1 },

  orbWrap: { width: 100, height: 100, alignItems: "center", justifyContent: "center" },
  orbRing: { position: "absolute", width: 100, height: 100, borderRadius: 50, backgroundColor: "#A855F7" },
  orbRing2: { position: "absolute", width: 100, height: 100, borderRadius: 50, backgroundColor: "#A855F7" },
  orbCore: { width: 70, height: 70, borderRadius: 35, backgroundColor: "#1A1025", borderWidth: 2, borderColor: "#A855F755", alignItems: "center", justifyContent: "center" },
  orbEmoji: { fontSize: 30 },

  coachHero: { flexDirection: "row", alignItems: "flex-start", gap: 16 },
  coachHeroText: { flex: 1, gap: 10, paddingTop: 4 },
  statusRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#22C55E" },
  statusText: { color: "#aaa", fontSize: 12, fontWeight: "600" },
  insightCard: { backgroundColor: "#14141A", borderRadius: 12, borderWidth: 1, borderColor: "#A855F730", padding: 12 },
  insightText: { color: "#ddd", fontSize: 13, lineHeight: 19 },
  toneCard: { flexDirection: "row", alignItems: "flex-start", gap: 8, borderRadius: 10, borderWidth: 1, padding: 10 },
  toneText: { flex: 1, fontSize: 12, fontWeight: "600", lineHeight: 17 },

  section: { gap: 12 },
  sectionLabel: { fontSize: 11, fontWeight: "800", letterSpacing: 1.2, color: "#555" },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: "#fff" },

  goalList: { gap: 8 },
  goalCard: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 14, padding: 14 },
  goalImgWrap: { width: 46, height: 46, borderRadius: 12, overflow: "hidden", borderWidth: 1 },
  goalImg: { width: 46, height: 46 },
  goalEmoji: { fontSize: 24, textAlign: "center", lineHeight: 46 },
  goalInfo: { flex: 1 },
  goalTitle: { fontSize: 15, fontWeight: "700" },
  goalTagline: { fontSize: 12, color: "#555", marginTop: 1 },

  tipCard: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 8 },
  tipCardTop: { flexDirection: "row", alignItems: "center", gap: 10 },
  tipIndex: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  tipIndexText: { fontSize: 12, fontWeight: "900" },
  tipEmoji: { fontSize: 22, lineHeight: 26 },
  tipMeta: { flex: 1 },
  tipTitle: { fontSize: 14, fontWeight: "700" },
  tipTimeRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 },
  tipTime: { fontSize: 11, color: "#555" },
  tipBody: { fontSize: 13, color: "#888", lineHeight: 18 },
  doneTag: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 5 },
  doneTagText: { fontSize: 11, fontWeight: "700" },
  markBtn: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  markBtnText: { color: "#fff", fontSize: 11, fontWeight: "700" },

  tipHeaderEmoji: { fontSize: 28 },
  tipHeaderTitle: { fontSize: 17, fontWeight: "800", color: "#fff" },
  tipHeaderSub: { fontSize: 12, color: "#555", marginTop: 2 },

  emptyState: { backgroundColor: "#14141A", borderRadius: 16, borderWidth: 1, borderColor: "#1E1E26", padding: 32, alignItems: "center", gap: 10 },
  emptyEmoji: { fontSize: 28 },
  emptyText: { fontSize: 14, color: "#555", textAlign: "center", lineHeight: 20 },

  chatSection: { gap: 12 },
  chatHistory: { gap: 8 },
  chatBubble: { borderRadius: 12, padding: 12, maxWidth: "90%" },
  chatBubbleCoach: { backgroundColor: "#1A1025", borderWidth: 1, borderColor: "#A855F730", alignSelf: "flex-start" },
  chatBubbleUser: { backgroundColor: "#7C3AED22", borderWidth: 1, borderColor: "#7C3AED44", alignSelf: "flex-end" },
  chatCoachLabel: { color: "#A855F7", fontSize: 10, fontWeight: "800", marginBottom: 4, letterSpacing: 0.5 },
  chatText: { fontSize: 13, lineHeight: 19 },
  chatInputRow: { flexDirection: "row", gap: 10, alignItems: "center" },
  chatInput: { flex: 1, backgroundColor: "#14141A", borderRadius: 14, borderWidth: 1, borderColor: "#1E1E26", color: "#fff", fontSize: 14, paddingHorizontal: 14, paddingVertical: 12 },
  chatSendBtn: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },

  eliteSection: { gap: 12 },
  eliteGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  eliteCard: { width: "47%", backgroundColor: "#14141A", borderRadius: 14, borderWidth: 1, borderColor: "#F59E0B22", padding: 14, gap: 6, overflow: "hidden", alignItems: "flex-start" },
  eliteBlur: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "#0B0B0F55" },
  eliteIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  eliteTitle: { color: "#ddd", fontSize: 13, fontWeight: "700" },
  eliteSub: { color: "#555", fontSize: 11, lineHeight: 15 },
  eliteCta: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: "#F59E0B", borderRadius: 14, paddingVertical: 14 },
  eliteCtaText: { color: "#0D0B18", fontSize: 14, fontWeight: "900" },

  lockedContainer: { flex: 1, justifyContent: "center" },
  lockedContent: { alignItems: "center", gap: 18, paddingHorizontal: 28 },
  lockedBadge: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#A855F722", borderWidth: 1, borderColor: "#A855F755", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6 },
  lockedBadgeEmoji: { fontSize: 13 },
  lockedBadgeText: { color: "#A855F7", fontSize: 11, fontWeight: "800", letterSpacing: 1.2 },
  lockedTitle: { fontSize: 26, fontWeight: "900", textAlign: "center", letterSpacing: -0.5, color: "#fff" },
  lockedSub: { fontSize: 14, textAlign: "center", lineHeight: 21, color: "#555" },
  lockedPreviewList: { width: "100%", gap: 8 },
  lockedPreviewRow: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#14141A", borderRadius: 12, borderWidth: 1, borderColor: "#1E1E26", padding: 12 },
  lockedPreviewEmoji: { fontSize: 20 },
  lockedPreviewTitle: { color: "#888", fontSize: 14, fontWeight: "700" },
  lockedPreviewSub: { color: "#444", fontSize: 11, marginTop: 1 },
  lockedFine: { fontSize: 12, color: "#444", textAlign: "center" },
});
