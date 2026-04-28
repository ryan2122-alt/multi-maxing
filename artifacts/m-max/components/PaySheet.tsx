import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import { Alert, Animated, Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { SubscriptionDisclosure } from "@/components/SubscriptionDisclosure";
import { useApp } from "@/context/AppContext";
import { IAPCancelledError, IAPUnavailableError, iapService, ProductId } from "@/services/iap";

interface Props {
  visible: boolean;
  price: string;
  label: string;
  productId: ProductId;
  accentColor?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function PaySheet({ visible, price, label, productId, accentColor = "#A855F7", onConfirm, onCancel }: Props) {
  const slideY = useRef(new Animated.Value(300)).current;
  const [purchasing, setPurchasing] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [done, setDone] = useState(false);
  const { applyEntitlements, restorePurchases } = useApp();

  useEffect(() => {
    if (visible) {
      setPurchasing(false);
      setRestoring(false);
      setDone(false);
      Animated.spring(slideY, { toValue: 0, useNativeDriver: true, tension: 65, friction: 11 }).start();
    } else {
      Animated.timing(slideY, { toValue: 300, duration: 220, useNativeDriver: true }).start();
    }
  }, [visible]);

  const handlePay = async () => {
    if (purchasing || restoring) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setPurchasing(true);
    try {
      const entitlements = await iapService.purchase(productId);
      applyEntitlements(entitlements);
      setDone(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTimeout(() => onConfirm(), 900);
    } catch (err: any) {
      setPurchasing(false);
      if (err instanceof IAPCancelledError) return;
      if (err instanceof IAPUnavailableError) {
        Alert.alert(
          "In-App Purchases unavailable",
          `${err.message}\n\nIf you're an App Reviewer testing in sandbox, please confirm the Paid Apps Agreement is active in App Store Connect → Business and that this product has been submitted with the binary.`
        );
      } else {
        const reason = err?.message ?? "Unknown error";
        Alert.alert(
          "Purchase failed",
          `${reason}\n\nPlease check your internet connection and Apple ID, then try again. If you continue to have trouble, email support@mmax.app.`
        );
      }
    }
  };

  const handleRestore = async () => {
    if (purchasing || restoring) return;
    setRestoring(true);
    try {
      const entitlements = await iapService.restorePurchases();
      applyEntitlements(entitlements);
      setRestoring(false);
      const anyEntitlement = entitlements.isPro || entitlements.isMultiMaxPro || entitlements.isFullPotential;
      if (anyEntitlement) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert("Purchases restored", "Your previous purchases have been restored.", [
          { text: "OK", onPress: () => onConfirm() },
        ]);
      } else {
        Alert.alert("Nothing to restore", "We couldn't find any previous purchases on this Apple ID.");
      }
    } catch (err: any) {
      setRestoring(false);
      if (err instanceof IAPUnavailableError) {
        Alert.alert("Not available", err.message);
      } else {
        Alert.alert("Restore failed", err?.message ?? "Please try again later.");
      }
    }
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onCancel}>
      <Pressable style={styles.backdrop} onPress={purchasing ? undefined : onCancel}>
        <Animated.View
          style={[styles.sheet, { transform: [{ translateY: slideY }] }]}
          onStartShouldSetResponder={() => true}
        >
          <View style={styles.handle} />

          {done ? (
            <View style={styles.successRow}>
              <Text style={styles.successEmoji}>🎉</Text>
              <Text style={styles.successText}>Unlocked!</Text>
            </View>
          ) : (
            <>
              <View style={styles.info}>
                <View style={[styles.iconWrap, { backgroundColor: accentColor + "20" }]}>
                  <Feather name="unlock" size={22} color={accentColor} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>{label}</Text>
                  <Text style={styles.fine}>Cancel anytime · Billed monthly via Apple</Text>
                </View>
                <Text style={[styles.price, { color: accentColor }]}>{price}<Text style={styles.per}>/mo</Text></Text>
              </View>

              <Pressable
                style={({ pressed }) => [styles.payBtn, { backgroundColor: accentColor, opacity: pressed || purchasing ? 0.82 : 1 }]}
                onPress={handlePay}
                disabled={purchasing || restoring}
              >
                {purchasing ? (
                  <Text style={styles.payBtnText}>Processing…</Text>
                ) : (
                  <>
                    <Feather name="zap" size={17} color="#fff" />
                    <Text style={styles.payBtnText}>Subscribe {price}/mo</Text>
                  </>
                )}
              </Pressable>

              <Pressable onPress={handleRestore} style={styles.restoreBtn} disabled={purchasing || restoring}>
                <Text style={styles.restoreText}>{restoring ? "Restoring…" : "Restore Purchases"}</Text>
              </Pressable>

              <SubscriptionDisclosure variant="subscription" accentColor="#A855F7" />

              <Pressable onPress={onCancel} style={styles.cancelBtn} disabled={purchasing || restoring}>
                <Text style={styles.cancelText}>Not now</Text>
              </Pressable>
            </>
          )}
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.72)", justifyContent: "flex-end" },
  sheet: { backgroundColor: "#13111E", borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 24, paddingBottom: 36, gap: 14 },
  handle: { width: 38, height: 4, backgroundColor: "#333", borderRadius: 2, alignSelf: "center", marginBottom: 6 },

  info: { flexDirection: "row", alignItems: "center", gap: 14 },
  iconWrap: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  label: { color: "#fff", fontSize: 15, fontWeight: "800" },
  fine: { color: "#555", fontSize: 11, marginTop: 2 },
  price: { fontSize: 24, fontWeight: "900" },
  per: { fontSize: 13, fontWeight: "600", color: "#888" },

  payBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16, borderRadius: 20 },
  payBtnText: { color: "#fff", fontSize: 16, fontWeight: "900" },

  restoreBtn: { alignItems: "center", paddingVertical: 8 },
  restoreText: { color: "#A855F7", fontSize: 13, fontWeight: "700" },

  cancelBtn: { alignItems: "center", paddingVertical: 4 },
  cancelText: { color: "#555", fontSize: 14 },

  successRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 12, paddingVertical: 24 },
  successEmoji: { fontSize: 36 },
  successText: { color: "#fff", fontSize: 22, fontWeight: "900" },
});
