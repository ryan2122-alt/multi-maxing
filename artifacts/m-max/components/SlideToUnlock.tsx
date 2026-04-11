import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef } from "react";
import {
  Animated,
  PanResponder,
  StyleSheet,
  Text,
  View,
} from "react-native";

const TRACK_HEIGHT = 68;
const THUMB_SIZE = 56;
const PADDING = 6;
const THRESHOLD = 0.78;

interface Props {
  label?: string;
  accentColor?: string;
  onSlideComplete: () => void;
}

export function SlideToUnlock({ label = "Slide to unlock", accentColor = "#A855F7", onSlideComplete }: Props) {
  const maxX = useRef(0);
  const pan = useRef(new Animated.Value(0)).current;
  const fillOpacity = useRef(new Animated.Value(0)).current;
  const thumbScale = useRef(new Animated.Value(1)).current;
  const labelOpacity = pan.interpolate({
    inputRange: [0, 80],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });

  const fillWidth = pan.interpolate({
    inputRange: [0, maxX.current || 260],
    outputRange: [THUMB_SIZE + PADDING * 2, (maxX.current || 260) + THUMB_SIZE + PADDING * 2],
    extrapolate: "clamp",
  });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        Haptics.selectionAsync();
        Animated.spring(thumbScale, { toValue: 0.93, useNativeDriver: false, speed: 40 }).start();
      },
      onPanResponderMove: (_, gs) => {
        const clamped = Math.max(0, Math.min(gs.dx, maxX.current));
        pan.setValue(clamped);
        fillWidth.setOffset?.(0);
        if (maxX.current > 0) {
          fillOpacity.setValue(clamped / maxX.current);
        }
      },
      onPanResponderRelease: (_, gs) => {
        const ratio = gs.dx / (maxX.current || 1);
        if (ratio >= THRESHOLD) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Animated.spring(pan, { toValue: maxX.current, useNativeDriver: false, speed: 20 }).start(() => {
            onSlideComplete();
            setTimeout(() => {
              Animated.parallel([
                Animated.spring(pan, { toValue: 0, useNativeDriver: false, speed: 14 }),
                Animated.spring(fillOpacity, { toValue: 0, useNativeDriver: false, speed: 14 }),
              ]).start();
            }, 350);
          });
        } else {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          Animated.parallel([
            Animated.spring(pan, { toValue: 0, useNativeDriver: false, speed: 14 }),
            Animated.spring(fillOpacity, { toValue: 0, useNativeDriver: false, speed: 14 }),
          ]).start();
        }
        Animated.spring(thumbScale, { toValue: 1, useNativeDriver: false, speed: 40 }).start();
      },
    })
  ).current;

  return (
    <View
      style={[styles.track, { borderColor: accentColor + "55" }]}
      onLayout={(e) => {
        maxX.current = e.nativeEvent.layout.width - THUMB_SIZE - PADDING * 2;
      }}
    >
      <Animated.View
        style={[
          styles.fill,
          {
            backgroundColor: accentColor,
            width: fillWidth,
            opacity: fillOpacity.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.4] }),
          },
        ]}
        pointerEvents="none"
      />

      <Animated.View style={[styles.labelContainer, { opacity: labelOpacity }]} pointerEvents="none">
        <Text style={[styles.label, { color: accentColor + "BB" }]}>{label}</Text>
        <Feather name="chevrons-right" size={18} color={accentColor + "88"} />
      </Animated.View>

      <Animated.View
        style={[
          styles.thumb,
          {
            backgroundColor: accentColor,
            transform: [{ translateX: pan }, { scale: thumbScale }],
          },
        ]}
        {...panResponder.panHandlers}
      >
        <Feather name="chevron-right" size={24} color="#fff" />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: "100%",
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT / 2,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1.5,
    overflow: "hidden",
    justifyContent: "center",
    position: "relative",
  },
  fill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: TRACK_HEIGHT / 2,
  },
  labelContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingLeft: THUMB_SIZE + PADDING * 2,
  },
  label: {
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  thumb: {
    position: "absolute",
    left: PADDING,
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#A855F7",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
});
