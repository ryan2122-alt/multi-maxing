import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SectionHeader } from "@/components/SectionHeader";
import { useColors } from "@/hooks/useColors";

interface StyleTip {
  category: string;
  tip: string;
  icon: keyof typeof Feather.glyphMap;
  color: string;
}

interface ColorPaletteItem {
  name: string;
  hex: string;
}

interface OutfitFormula {
  name: string;
  pieces: string[];
  occasion: string;
  vibe: string;
}

const STYLE_TIPS: StyleTip[] = [
  { category: "Fit", tip: "Clothes that fit your body > any brand. Slim-fit for lean builds.", icon: "check-circle", color: "#60A5FA" },
  { category: "Colors", tip: "Build a wardrobe around neutrals. Add one accent per outfit.", icon: "droplet", color: "#D4A853" },
  { category: "Grooming", tip: "Clean, well-fitted clothes with sharp grooming beats expensive fits.", icon: "scissors", color: "#22C55E" },
  { category: "Shoes", tip: "People notice shoes. Invest in 3 quality pairs: clean white sneakers, boots, formal.", icon: "compass", color: "#A78BFA" },
  { category: "Layering", tip: "Master layering: tee + overshirt or jacket adds depth and adaptability.", icon: "layers", color: "#F59E0B" },
];

const COLOR_PALETTES: ColorPaletteItem[][] = [
  [
    { name: "Chalk", hex: "#F5F0EB" },
    { name: "Camel", hex: "#C19A6B" },
    { name: "Olive", hex: "#808000" },
    { name: "Charcoal", hex: "#36454F" },
  ],
  [
    { name: "White", hex: "#FFFFFF" },
    { name: "Navy", hex: "#001F5B" },
    { name: "Stone", hex: "#918E8E" },
    { name: "Black", hex: "#1A1A1A" },
  ],
  [
    { name: "Ecru", hex: "#F0EAD6" },
    { name: "Burgundy", hex: "#800020" },
    { name: "Forest", hex: "#228B22" },
    { name: "Tan", hex: "#D2B48C" },
  ],
];

const OUTFIT_FORMULAS: OutfitFormula[] = [
  {
    name: "Clean Casual",
    occasion: "Everyday",
    vibe: "Effortless",
    pieces: ["White/grey crewneck tee", "Slim chinos or dark jeans", "Clean white sneakers", "Minimal watch"],
  },
  {
    name: "Smart Sharp",
    occasion: "Dates / Events",
    vibe: "Confident",
    pieces: ["Oxford shirt (tucked)", "Slim trousers", "Leather loafers or boots", "Minimal leather belt"],
  },
  {
    name: "Athletic Edge",
    occasion: "Active / Gym",
    vibe: "Powerful",
    pieces: ["Fitted athletic tee", "Tapered joggers or shorts", "Structured running shoes", "Cap or snapback"],
  },
];

function ColorSwatch({ color }: { color: ColorPaletteItem }) {
  const colors = useColors();
  return (
    <View style={styles.swatch}>
      <View style={[styles.swatchColor, { backgroundColor: color.hex, borderColor: colors.border }]} />
      <Text style={[styles.swatchName, { color: colors.mutedForeground }]}>{color.name}</Text>
    </View>
  );
}

function OutfitCard({ formula }: { formula: OutfitFormula }) {
  const colors = useColors();
  const [expanded, setExpanded] = useState(false);
  return (
    <Pressable
      style={({ pressed }) => [
        styles.outfitCard,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
      ]}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setExpanded((e) => !e);
      }}
    >
      <View style={styles.outfitHeader}>
        <View style={styles.outfitLeft}>
          <Text style={[styles.outfitName, { color: colors.foreground }]}>{formula.name}</Text>
          <View style={styles.outfitMeta}>
            <View style={[styles.badge, { backgroundColor: "#60A5FA22" }]}>
              <Text style={[styles.badgeText, { color: "#60A5FA" }]}>{formula.occasion}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: "#22C55E22" }]}>
              <Text style={[styles.badgeText, { color: "#22C55E" }]}>{formula.vibe}</Text>
            </View>
          </View>
        </View>
        <Feather name={expanded ? "chevron-up" : "chevron-down"} size={20} color={colors.mutedForeground} />
      </View>
      {expanded && (
        <View style={[styles.piecesList, { borderTopColor: colors.border }]}>
          {formula.pieces.map((piece, i) => (
            <View key={i} style={styles.pieceRow}>
              <View style={[styles.pieceDot, { backgroundColor: colors.gold }]} />
              <Text style={[styles.pieceText, { color: colors.foreground }]}>{piece}</Text>
            </View>
          ))}
        </View>
      )}
    </Pressable>
  );
}

export function StyleScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [selectedPalette, setSelectedPalette] = useState(0);

  const topPad = Platform.OS === "web" ? 84 : insets.top + 16;
  const botPad = Platform.OS === "web" ? 100 : insets.bottom + 80;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: topPad, paddingBottom: botPad, gap: 28, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}
    >
      <SectionHeader title="Style Max" subtitle="Level up your aesthetic" />

      <View style={styles.section}>
        <SectionHeader title="Color Palettes" subtitle="Tap to explore" />
        <View style={styles.paletteSelector}>
          {COLOR_PALETTES.map((_, i) => (
            <Pressable
              key={i}
              style={[
                styles.palTab,
                {
                  backgroundColor: selectedPalette === i ? colors.gold : colors.secondary,
                  borderColor: selectedPalette === i ? colors.gold : colors.border,
                },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setSelectedPalette(i);
              }}
            >
              <Text style={[styles.palTabText, { color: selectedPalette === i ? colors.primaryForeground : colors.mutedForeground }]}>
                Palette {i + 1}
              </Text>
            </Pressable>
          ))}
        </View>
        <View style={[styles.paletteCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.swatches}>
            {COLOR_PALETTES[selectedPalette].map((c, i) => (
              <ColorSwatch key={i} color={c} />
            ))}
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Outfit Formulas" subtitle="Proven combinations" />
        {OUTFIT_FORMULAS.map((f, i) => (
          <OutfitCard key={i} formula={f} />
        ))}
      </View>

      <View style={styles.section}>
        <SectionHeader title="Style Rules" subtitle="The fundamentals" />
        {STYLE_TIPS.map((tip, i) => (
          <View key={i} style={[styles.tipRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.tipIcon, { backgroundColor: tip.color + "22" }]}>
              <Feather name={tip.icon} size={18} color={tip.color} />
            </View>
            <View style={styles.tipContent}>
              <Text style={[styles.tipCategory, { color: tip.color }]}>{tip.category}</Text>
              <Text style={[styles.tipText, { color: colors.foreground }]}>{tip.tip}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={[styles.rateCard, { backgroundColor: colors.gold + "12", borderColor: colors.gold + "33" }]}>
        <Feather name="star" size={22} color={colors.gold} />
        <View>
          <Text style={[styles.rateTitle, { color: colors.foreground }]}>Rate My Fit</Text>
          <Text style={[styles.rateSub, { color: colors.mutedForeground }]}>Upload your outfit for AI styling feedback — Premium</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  section: { gap: 14 },
  paletteSelector: { flexDirection: "row", gap: 8 },
  palTab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  palTabText: { fontSize: 13, fontWeight: "700" },
  paletteCard: { borderRadius: 16, borderWidth: 1, padding: 20 },
  swatches: { flexDirection: "row", justifyContent: "space-around" },
  swatch: { alignItems: "center", gap: 8 },
  swatchColor: { width: 56, height: 56, borderRadius: 28, borderWidth: 1 },
  swatchName: { fontSize: 11, fontWeight: "600" },
  outfitCard: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  outfitHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16 },
  outfitLeft: { gap: 8 },
  outfitName: { fontSize: 17, fontWeight: "700" },
  outfitMeta: { flexDirection: "row", gap: 8 },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
  badgeText: { fontSize: 11, fontWeight: "700" },
  piecesList: { borderTopWidth: 1, padding: 16, gap: 10 },
  pieceRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  pieceDot: { width: 6, height: 6, borderRadius: 3 },
  pieceText: { fontSize: 14, fontWeight: "500" },
  tipRow: {
    flexDirection: "row", alignItems: "flex-start", gap: 14,
    borderRadius: 14, borderWidth: 1, padding: 14,
  },
  tipIcon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  tipContent: { flex: 1, gap: 4 },
  tipCategory: { fontSize: 12, fontWeight: "800", textTransform: "uppercase", letterSpacing: 0.5 },
  tipText: { fontSize: 14, fontWeight: "500", lineHeight: 20 },
  rateCard: {
    flexDirection: "row", alignItems: "center", gap: 16,
    borderRadius: 16, borderWidth: 1, padding: 18,
  },
  rateTitle: { fontSize: 16, fontWeight: "700" },
  rateSub: { fontSize: 13, marginTop: 2 },
});
