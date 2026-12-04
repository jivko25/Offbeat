import { BlurView } from "expo-blur";
import type { ReactNode } from "react";
import { Platform, StyleSheet, View, type ViewStyle } from "react-native";
import { glass } from "../../theme/tokens";

type Props = {
  children: ReactNode;
  style?: ViewStyle;
  intensity?: number;
  padded?: boolean;
};

export function GlassCard({
  children,
  style,
  intensity = glass.blur,
  padded = true,
}: Props) {
  return (
    <View style={[styles.shell, style]}>
      {Platform.OS === "web" ? (
        <View style={[StyleSheet.absoluteFill, styles.webFallback]} />
      ) : (
        <BlurView
          intensity={intensity}
          tint="dark"
          style={StyleSheet.absoluteFill}
          experimentalBlurMethod={
            Platform.OS === "android" ? "dimezisBlurView" : undefined
          }
        />
      )}
      <View style={[styles.content, padded && styles.padded]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    borderRadius: glass.radius,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: glass.border,
    backgroundColor: glass.fill,
  },
  webFallback: {
    backgroundColor: glass.fillStrong,
  },
  content: {
    backgroundColor: Platform.OS === "ios" ? glass.fill : "transparent",
  },
  padded: {
    padding: 14,
  },
});