import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import { palette } from "../../theme/tokens";

export function GlassBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={[palette.bg0, "#12122a", "#1a1033", palette.bg1]}
        locations={[0, 0.35, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.orb, styles.orbPurple]} />
      <View style={[styles.orb, styles.orbCyan]} />
      <View style={[styles.orb, styles.orbPink]} />
    </View>
  );
}

const styles = StyleSheet.create({
  orb: {
    position: "absolute",
    borderRadius: 999,
    opacity: 0.35,
  },
  orbPurple: {
    width: 280,
    height: 280,
    backgroundColor: palette.accent,
    top: -80,
    right: -60,
    opacity: 0.25,
  },
  orbCyan: {
    width: 220,
    height: 220,
    backgroundColor: palette.cyan,
    bottom: 120,
    left: -70,
    opacity: 0.18,
  },
  orbPink: {
    width: 160,
    height: 160,
    backgroundColor: palette.pink,
    top: "42%",
    right: -40,
    opacity: 0.15,
  },
});