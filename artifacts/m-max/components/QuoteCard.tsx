import React, { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";

type QuoteMode = "discipline" | "transformation" | "coach" | "progress";

const QUOTES: Record<QuoteMode, string[]> = {
  discipline: [
    "Discipline is built when motivation disappears.",
    "You don't need motivation. You need repetition.",
    "Your future self is watching what you do today.",
    "Comfort is the enemy of transformation.",
    "Small actions daily create unstoppable change.",
    "Nobody is coming to save your potential.",
    "If you skip today, you delay your upgrade.",
  ],
  transformation: [
    "You are closer to your potential than you think.",
    "Your current score is not your limit.",
    "Every upgrade starts with awareness.",
    "Consistency reveals what talent hides.",
    "You are one habit away from a different face.",
    "The version you want is built daily.",
    "Improvement is a process, not a moment.",
  ],
  coach: [
    "Your consistency is your strongest trait right now.",
    "Stick to the plan. Results are building.",
    "This weakness is fixable within 7–14 days.",
    "Trust the process, not the feeling.",
    "I recommend consistency over intensity.",
    "Your data shows improvement. Continue.",
  ],
  progress: [
    "Level up earned through discipline.",
    "You are evolving into a higher version of yourself.",
    "Progress is stacking.",
    "Upgrade unlocked through consistency.",
    "Your habits are compounding.",
    "You didn't just complete a task — you evolved.",
  ],
};

const MODE_COLORS: Record<QuoteMode, string> = {
  discipline: "#EF4444",
  transformation: "#7C3AED",
  coach: "#A855F7",
  progress: "#F59E0B",
};

const MODE_ICONS: Record<QuoteMode, "zap" | "trending-up" | "message-circle" | "star"> = {
  discipline: "zap",
  transformation: "trending-up",
  coach: "message-circle",
  progress: "star",
};

interface Props {
  mode?: QuoteMode;
  seed?: number;
}

export function QuoteCard({ mode = "transformation", seed }: Props) {
  const quotes = QUOTES[mode];
  const color = MODE_COLORS[mode];
  const icon = MODE_ICONS[mode];

  const quote = useMemo(() => {
    const idx = seed !== undefined ? seed % quotes.length : Math.floor(Math.random() * quotes.length);
    return quotes[idx];
  }, [mode, seed]);

  return (
    <View style={[styles.card, { borderColor: color + "28", backgroundColor: color + "0C" }]}>
      <Feather name={icon} size={14} color={color} style={{ marginTop: 1 }} />
      <Text style={[styles.quote, { color: "#ddd" }]}>"{quote}"</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  quote: {
    flex: 1,
    fontSize: 13,
    fontStyle: "italic",
    lineHeight: 20,
    fontWeight: "500",
  },
});
