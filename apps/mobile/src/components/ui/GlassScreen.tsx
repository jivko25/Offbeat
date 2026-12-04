import type { ReactNode } from "react";
import { StyleSheet, Text, View, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { palette } from "../../theme/tokens";
import { GlassBackground } from "./GlassBackground";

type Props = {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  style?: ViewStyle;
  edges?: boolean;
};

export function GlassScreen({ children, title, subtitle, style }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <GlassBackground />
      <View
        style={[
          styles.inner,
          { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 8 },
          style,
        ]}
      >
        {title ? (
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
        ) : null}
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.bg0 },
  inner: { flex: 1, paddingHorizontal: 20 },
  header: { marginBottom: 16 },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: palette.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 14,
    color: palette.textMuted,
  },
});