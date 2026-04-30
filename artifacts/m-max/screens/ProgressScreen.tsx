import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  APP_BUILD,
  APP_NAME,
  APP_VERSION,
  DEVELOPER_NAME,
  SUPPORT_EMAIL,
  openContact,
  openContactEmail,
  openManageSubscriptions,
  openPrivacy,
  openReportEmail,
  openSafety,
  openSupport,
  openTerms,
} from "@/config/legal";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { XPBar } from "@/components/XPBar";
import { PaywallScreen } from "@/screens/PaywallScreen";

function MiniBar({ value, max, color }: { value: number; max: number; color: string }) {
  const colors = useColors();
  const pct = Math.min(value / max, 1);
  return (
    <View style={[mbs.track, { backgroundColor: colors.secondary }]}>
      <View style={[mbs.fill, { backgroundColor: color, width: `${pct * 100}%` }]} />
    </View>
  );
}
const mbs = StyleSheet.create({
  track: { height: 4, borderRadius: 2, overflow: "hidden", flex: 1 },
  fill: { height: "100%", borderRadius: 2 },
});

export function ProgressScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { state, restorePurchases, resetState, deleteScan } = useApp();
  const [showPaywall, setShowPaywall] = useState(false);
  const [restoring, setRestoring] = useState(false);

  const handleRestore = async () => {
    if (restoring) return;
    setRestoring(true);
    try {
      const e = await restorePurchases();
      const any = e.isPro || e.isMultiMaxPro || e.isFullPotential;
      Alert.alert(
        any ? "Purchases Restored" : "Nothing to Restore",
        any ? "Your previous purchases have been restored." : "We couldn't find any previous purchases on this Apple ID."
      );
    } catch {
      Alert.alert("Restore Failed", "Please check your connection and try again.");
    } finally {
      setRestoring(false);
    }
  };

  const handleDeleteScan = (scanId: string, dateLabel: string) => {
    Alert.alert(
      "Delete this scan?",
      `Permanently remove your scan from ${dateLabel}. This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => deleteScan(scanId) },
      ]
    );
  };

  const handleResetData = () => {
    Alert.alert(
      "Reset App Data?",
      "This permanently clears your scan history, level, XP, streaks, badges, and habits stored on this device. Your purchases are kept (managed by Apple).",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            await resetState?.();
            Alert.alert("Done", "Your local data has been cleared.");
          },
        },
      ]
    );
  };

  const topPad = Platform.OS === "web" ? 84 : insets.top + 16;
  const botPad = Platform.OS === "web" ? 100 : insets.bottom + 80;

  const earnedBadges = state.badges.filter((b) => b.earned);
  const lockedBadges = state.badges.filter((b) => !b.earned);

  const avgOverall = state.scanHistory.length
    ? (state.scanHistory.reduce((s, r) => s + r.overall, 0) / state.scanHistory.length).toFixed(1)
    : "—";
  const bestScan = state.scanHistory.reduce((best, r) => (!best || r.overall > best.overall ? r : best), state.scanHistory[0] ?? null);

  return (
    <>
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: topPad, paddingBottom: botPad, gap: 28, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.foreground }]}>Progress</Text>
        <View style={styles.headerRight}>
          {state.isPro && (
            <View style={[styles.proBadge, { backgroundColor: colors.primary + "25", borderColor: colors.primary + "50" }]}>
              <Feather name="star" size={12} color={colors.primary} />
              <Text style={[styles.proBadgeText, { color: colors.primary }]}>PRO</Text>
            </View>
          )}
          <View style={[styles.streakBadge, { backgroundColor: "#F59E0B22", borderColor: "#F59E0B44" }]}>
            <Feather name="zap" size={14} color="#F59E0B" />
            <Text style={[styles.streakText, { color: "#F59E0B" }]}>{state.streak}d streak</Text>
          </View>
        </View>
      </View>

      {!state.isPro && (
        <Pressable
          style={({ pressed }) => [styles.upgradeCard, { backgroundColor: colors.primary + "12", borderColor: colors.primary + "40", opacity: pressed ? 0.85 : 1 }]}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowPaywall(true); }}
        >
          <View style={[styles.upgradeIcon, { backgroundColor: colors.primary + "25" }]}>
            <Feather name="star" size={20} color={colors.primary} />
          </View>
          <View style={styles.upgradeMeta}>
            <Text style={[styles.upgradeTitle, { color: colors.foreground }]}>Upgrade to Pro</Text>
            <Text style={[styles.upgradeSub, { color: colors.mutedForeground }]}>
              {state.freeScansUsed >= 1 ? "Free scan used · Unlock unlimited scans" : "Unlimited scans + full analysis"}
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color={colors.primary} />
        </Pressable>
      )}

      <View style={[styles.levelCard, { backgroundColor: colors.card, borderColor: state.isPro ? colors.primary + "40" : colors.border }]}>
        <View style={styles.levelTop}>
          <View>
            <Text style={[styles.username, { color: colors.foreground }]}>{state.username}</Text>
            <Text style={[styles.levelSub, { color: colors.mutedForeground }]}>{state.totalScans} scans completed</Text>
          </View>
          <View style={[styles.levelCircle, { borderColor: colors.primary }]}>
            <Text style={[styles.levelNum, { color: colors.primary }]}>{state.level}</Text>
            <Text style={[styles.levelLbl, { color: colors.mutedForeground }]}>LVL</Text>
          </View>
        </View>
        <XPBar xp={state.xp} level={state.level} />
      </View>

      <View style={styles.statsRow}>
        {[
          { label: "Avg Score", value: avgOverall, icon: "bar-chart-2" as const, color: colors.primary },
          { label: "Best Score", value: bestScan ? bestScan.overall.toFixed(1) : "—", icon: "star" as const, color: "#F59E0B" },
          { label: "Total Scans", value: String(state.totalScans), icon: "camera" as const, color: colors.success },
        ].map((s, i) => (
          <View key={i} style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.statIcon, { backgroundColor: s.color + "20" }]}>
              <Feather name={s.icon} size={16} color={s.color} />
            </View>
            <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
          </View>
        ))}
      </View>

      {state.scanHistory.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Score History</Text>
          <View style={[styles.historyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {state.scanHistory.slice(0, 8).map((scan, i) => {
              const c = scan.overall >= 8 ? colors.success : scan.overall >= 6.5 ? colors.primary : "#F59E0B";
              const dateLabel = new Date(scan.timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric" });
              return (
                <View key={scan.scanId} style={[styles.histRow, i < Math.min(state.scanHistory.length, 8) - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
                  <View style={[styles.histDot, { backgroundColor: c }]} />
                  <View style={styles.histMeta}>
                    <Text style={[styles.histDate, { color: colors.foreground }]}>
                      {dateLabel}
                    </Text>
                    <MiniBar value={scan.overall} max={10} color={c} />
                  </View>
                  <Text style={[styles.histScore, { color: c }]}>{scan.overall.toFixed(1)}</Text>
                  <Pressable
                    onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); handleDeleteScan(scan.scanId, dateLabel); }}
                    hitSlop={10}
                    style={({ pressed }) => [styles.histDeleteBtn, { opacity: pressed ? 0.5 : 1 }]}
                    accessibilityLabel={`Delete scan from ${dateLabel}`}
                  >
                    <Feather name="trash-2" size={15} color={colors.mutedForeground} />
                  </Pressable>
                </View>
              );
            })}
          </View>
        </View>
      )}

      {earnedBadges.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Earned Badges</Text>
          <View style={styles.badgesGrid}>
            {earnedBadges.map((badge) => (
              <View key={badge.id} style={[styles.badgeCard, { backgroundColor: badge.color + "18", borderColor: badge.color + "44" }]}>
                <View style={[styles.badgeIcon, { backgroundColor: badge.color + "30" }]}>
                  <Feather name={badge.icon as keyof typeof Feather.glyphMap} size={22} color={badge.color} />
                </View>
                <Text style={[styles.badgeName, { color: colors.foreground }]}>{badge.name}</Text>
                <Text style={[styles.badgeDesc, { color: colors.mutedForeground }]}>{badge.description}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Locked Badges</Text>
        <View style={styles.badgesGrid}>
          {lockedBadges.map((badge) => (
            <View key={badge.id} style={[styles.badgeCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.badgeIcon, { backgroundColor: colors.secondary }]}>
                <Feather name="lock" size={18} color={colors.mutedForeground} />
              </View>
              <Text style={[styles.badgeName, { color: colors.mutedForeground }]}>{badge.name}</Text>
              <Text style={[styles.badgeDesc, { color: colors.mutedForeground }]}>{badge.description}</Text>
            </View>
          ))}
        </View>
      </View>

      {state.scanHistory.length === 0 && (
        <Pressable
          style={({ pressed }) => [styles.firstScanBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/(tabs)/scan"); }}
        >
          <Feather name="camera" size={18} color="#fff" />
          <Text style={styles.firstScanText}>Start Your First Scan</Text>
        </Pressable>
      )}

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Settings</Text>

        <View style={[styles.settingsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <SettingsRow icon="refresh-cw" label={restoring ? "Restoring…" : "Restore Purchases"} onPress={handleRestore} disabled={restoring} colors={colors} />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingsRow icon="credit-card" label="Manage Subscription" onPress={openManageSubscriptions} colors={colors} />
        </View>

        <Text style={[styles.subSectionLabel, { color: colors.mutedForeground }]}>Support & Contact</Text>
        <View style={[styles.settingsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <SettingsRow icon="message-circle" label="Contact & Help Center" sub="Email us, report content, get help" onPress={openContact} colors={colors} />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingsRow icon="mail" label="Email Support" sub={SUPPORT_EMAIL} onPress={() => openContactEmail()} colors={colors} />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingsRow icon="globe" label="Support Website" onPress={openSupport} colors={colors} />
        </View>

        <Text style={[styles.subSectionLabel, { color: colors.mutedForeground }]}>Safety & Reporting</Text>
        <View style={[styles.settingsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <SettingsRow icon="shield" label="Safety & Content Policy" sub="No user-to-user content. Report anything." onPress={openSafety} colors={colors} />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingsRow icon="flag" label="Report Inappropriate Content" onPress={() => openReportEmail("content")} colors={colors} />
        </View>

        <Text style={[styles.subSectionLabel, { color: colors.mutedForeground }]}>Legal</Text>
        <View style={[styles.settingsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <SettingsRow icon="lock" label="Privacy Policy" onPress={openPrivacy} colors={colors} />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingsRow icon="file-text" label="Terms of Service (EULA)" onPress={openTerms} colors={colors} />
        </View>

        <Text style={[styles.subSectionLabel, { color: colors.mutedForeground }]}>Data</Text>
        <View style={[styles.settingsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <SettingsRow icon="trash-2" label="Reset App Data" sub="Clears scans, history, and progress" onPress={handleResetData} colors={colors} destructive />
        </View>

        <Text style={[styles.subSectionLabel, { color: colors.mutedForeground }]}>About</Text>
        <View style={[styles.aboutCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.aboutRow}>
            <Text style={[styles.aboutKey, { color: colors.mutedForeground }]}>App</Text>
            <Text style={[styles.aboutVal, { color: colors.foreground }]}>{APP_NAME}</Text>
          </View>
          <View style={styles.aboutRow}>
            <Text style={[styles.aboutKey, { color: colors.mutedForeground }]}>Version</Text>
            <Text style={[styles.aboutVal, { color: colors.foreground }]}>{APP_VERSION} (build {APP_BUILD})</Text>
          </View>
          <View style={styles.aboutRow}>
            <Text style={[styles.aboutKey, { color: colors.mutedForeground }]}>Developer</Text>
            <Text style={[styles.aboutVal, { color: colors.foreground }]}>{DEVELOPER_NAME}</Text>
          </View>
          <View style={styles.aboutRow}>
            <Text style={[styles.aboutKey, { color: colors.mutedForeground }]}>Support</Text>
            <Pressable onPress={() => openContactEmail()} hitSlop={6}>
              <Text style={[styles.aboutLink, { color: colors.primary }]}>{SUPPORT_EMAIL}</Text>
            </Pressable>
          </View>
        </View>

        <Text style={[styles.privacyFootnote, { color: colors.mutedForeground }]}>
          Multi-Max has no chat, no social feed, and no user-to-user content. Photos are processed and stored on your
          device only — never uploaded or shared. For personal self-assessment use only.
        </Text>
      </View>
    </ScrollView>
    <PaywallScreen visible={showPaywall} onClose={() => setShowPaywall(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  title: { fontSize: 28, fontWeight: "900", letterSpacing: -0.5 },
  proBadge: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 16, borderWidth: 1 },
  proBadgeText: { fontSize: 12, fontWeight: "800", letterSpacing: 0.5 },
  streakBadge: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  streakText: { fontSize: 13, fontWeight: "700" },
  upgradeCard: { flexDirection: "row", alignItems: "center", gap: 14, borderRadius: 16, borderWidth: 1.5, padding: 16 },
  upgradeIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  upgradeMeta: { flex: 1 },
  upgradeTitle: { fontSize: 16, fontWeight: "800" },
  upgradeSub: { fontSize: 12, marginTop: 3 },
  levelCard: { borderRadius: 18, borderWidth: 1, padding: 18, gap: 16 },
  levelTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  username: { fontSize: 20, fontWeight: "800" },
  levelSub: { fontSize: 13, marginTop: 3 },
  levelCircle: { width: 60, height: 60, borderRadius: 30, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  levelNum: { fontSize: 22, fontWeight: "900" },
  levelLbl: { fontSize: 10, fontWeight: "700", textTransform: "uppercase" },
  statsRow: { flexDirection: "row", gap: 10 },
  statBox: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 14, alignItems: "center", gap: 6 },
  statIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  statValue: { fontSize: 22, fontWeight: "900" },
  statLabel: { fontSize: 11, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.3 },
  section: { gap: 14 },
  sectionTitle: { fontSize: 20, fontWeight: "800", letterSpacing: -0.3 },
  historyCard: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  histRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  histDot: { width: 8, height: 8, borderRadius: 4 },
  histMeta: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  histDate: { fontSize: 13, fontWeight: "600", width: 56 },
  histScore: { fontSize: 16, fontWeight: "800", width: 32, textAlign: "right" },
  histDeleteBtn: { padding: 6, marginLeft: 4 },
  subSectionLabel: { fontSize: 11, fontWeight: "700", letterSpacing: 0.6, textTransform: "uppercase", marginTop: 4, marginBottom: -8, paddingHorizontal: 4 },
  badgesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  badgeCard: { width: "47%", borderRadius: 14, borderWidth: 1, padding: 14, gap: 8, alignItems: "center" },
  badgeIcon: { width: 52, height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center" },
  badgeName: { fontSize: 13, fontWeight: "700", textAlign: "center" },
  badgeDesc: { fontSize: 11, textAlign: "center", lineHeight: 15 },
  firstScanBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, borderRadius: 16, padding: 18, marginTop: 8 },
  firstScanText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  settingsCard: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  settingsRow: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 16, paddingVertical: 14 },
  settingsLabel: { flex: 1, fontSize: 15, fontWeight: "600" },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: 50 },
  privacyFootnote: { fontSize: 12, lineHeight: 17, paddingHorizontal: 4 },
  aboutCard: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 10 },
  aboutRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  aboutKey: { fontSize: 13, fontWeight: "600" },
  aboutVal: { fontSize: 13, fontWeight: "700" },
  aboutLink: { fontSize: 13, fontWeight: "800", textDecorationLine: "underline" },
});

function SettingsRow({
  icon, label, sub, onPress, colors, disabled, destructive,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  sub?: string;
  onPress: () => void;
  colors: ReturnType<typeof useColors>;
  disabled?: boolean;
  destructive?: boolean;
}) {
  const tone = destructive ? "#EF4444" : colors.foreground;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.settingsRow, { opacity: disabled ? 0.5 : pressed ? 0.7 : 1 }]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Feather name={icon} size={18} color={tone} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.settingsLabel, { color: tone }]}>{label}</Text>
        {sub && <Text style={{ color: colors.mutedForeground, fontSize: 12, marginTop: 2 }}>{sub}</Text>}
      </View>
      <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
    </Pressable>
  );
}
