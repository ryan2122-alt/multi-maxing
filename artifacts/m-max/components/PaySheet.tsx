import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Modal, Pressable, StyleSheet, Text, View } from "react-native";

interface Props {
  visible: boolean;
  price: string;
  label: string;
  accentColor?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function PaySheet({ visible, price, label, accentColor = "#A855F7", onConfirm, onCancel }: Props) {
  const slideY = useRef(new Animated.Value(300)).current;
  const [purchasing, setPurchasing] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (visible) {
      setPurchasing(false);
      setDone(false);
      Animated.spring(slideY, { toValue: 0, useNativeDriver: true, tension: 65, friction: 11 }).start();
    } else {
      Animated.timing(slideY, { toValue: 300, duration: 220, useNativeDriver: true }).start();
    }
  }, [visible]);

  const handlePay = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setPurchasing(true);
    setTimeout(() => {
      setDone(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTimeout(() => onConfirm(), 900);
    }, 1200);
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
                  <Text style={styles.fine}>Cancel anytime · Billed monthly</Text>
                </View>
                <Text style={[styles.price, { color: accentColor }]}>{price}<Text style={styles.per}>/mo</Text></Text>
              </View>

              <Pressable
                style={({ pressed }) => [styles.payBtn, { backgroundColor: accentColor, opacity: pressed || purchasing ? 0.82 : 1 }]}
                onPress={handlePay}
                disabled={purchasing}
              >
                {purchasing ? (
                  <Text style={styles.payBtnText}>Processing…</Text>
                ) : (
                  <>
                    <Feather name="zap" size={17} color="#fff" />
                    <Text style={styles.payBtnText}>Pay {price}/mo · Unlock Now</Text>
                  </>
                )}
              </Pressable>

              <Pressable onPress={onCancel} style={styles.cancelBtn} disabled={purchasing}>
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
  sheet: { backgroundColor: "#13111E", borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 24, paddingBottom: 36, gap: 16 },
  handle: { width: 38, height: 4, backgroundColor: "#333", borderRadius: 2, alignSelf: "center", marginBottom: 6 },

  info: { flexDirection: "row", alignItems: "center", gap: 14 },
  iconWrap: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  label: { color: "#fff", fontSize: 15, fontWeight: "800" },
  fine: { color: "#555", fontSize: 11, marginTop: 2 },
  price: { fontSize: 24, fontWeight: "900" },
  per: { fontSize: 13, fontWeight: "600", color: "#888" },

  payBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16, borderRadius: 20 },
  payBtnText: { color: "#fff", fontSize: 16, fontWeight: "900" },

  cancelBtn: { alignItems: "center", paddingVertical: 6 },
  cancelText: { color: "#555", fontSize: 14 },

  successRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 12, paddingVertical: 24 },
  successEmoji: { fontSize: 36 },
  successText: { color: "#fff", fontSize: 22, fontWeight: "900" },
});
