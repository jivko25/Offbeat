import { Platform, StyleSheet } from "react-native";

export const palette = {
  bg0: "#05050a",
  bg1: "#0c0e1a",
  accent: "#8b5cf6",
  accentSoft: "#c4b5fd",
  cyan: "#22d3ee",
  pink: "#f472b6",
  text: "#f4f4f5",
  textMuted: "rgba(244,244,245,0.65)",
  danger: "#fb7185",
};

export const glass = {
  radius: 20,
  radiusSm: 14,
  border: "rgba(255,255,255,0.22)",
  borderSoft: "rgba(255,255,255,0.12)",
  fill: Platform.select({
    ios: "rgba(255,255,255,0.08)",
    default: "rgba(18,20,35,0.72)",
  }),
  fillStrong: "rgba(255,255,255,0.12)",
  blur: Platform.OS === "ios" ? 55 : 90,
};

export const layout = StyleSheet.create({
  screenPad: { paddingHorizontal: 20, flex: 1 },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
});