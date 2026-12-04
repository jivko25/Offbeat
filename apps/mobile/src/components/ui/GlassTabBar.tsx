import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { glass, palette } from "../../theme/tokens";

const icons: Record<
  string,
  keyof typeof MaterialCommunityIcons.glyphMap
> = {
  Library: "album",
  Import: "cloud-search",
  Downloads: "download-circle",
  Settings: "tune-variant",
};

export function GlassTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={styles.barOuter}>
        {Platform.OS === "web" ? (
          <View style={[StyleSheet.absoluteFill, styles.webBg]} />
        ) : (
          <BlurView
            intensity={glass.blur + 15}
            tint="dark"
            style={StyleSheet.absoluteFill}
            experimentalBlurMethod={
              Platform.OS === "android" ? "dimezisBlurView" : undefined
            }
          />
        )}
        <View style={styles.row}>
          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const label = options.title ?? route.name;
            const focused = state.index === index;
            const iconName = icons[route.name] ?? "circle";
            const onPress = () => {
              const e = navigation.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });
              if (!focused && !e.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };

            return (
              <Pressable
                key={route.key}
                onPress={onPress}
                style={[styles.tab, focused && styles.tabFocused]}
              >
                <MaterialCommunityIcons
                  name={iconName}
                  size={22}
                  color={focused ? palette.accentSoft : palette.textMuted}
                />
                <Text style={[styles.label, focused && styles.labelFocused]}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 16,
    paddingTop: 8,
    backgroundColor: "transparent",
  },
  barOuter: {
    borderRadius: 28,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: glass.border,
    backgroundColor: glass.fill,
  },
  webBg: { backgroundColor: glass.fillStrong },
  row: {
    flexDirection: "row",
    paddingVertical: 10,
    paddingHorizontal: 6,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 6,
    borderRadius: 20,
    gap: 2,
  },
  tabFocused: {
    backgroundColor: "rgba(139,92,246,0.22)",
    borderWidth: 1,
    borderColor: "rgba(196,181,253,0.35)",
  },
  label: {
    fontSize: 10,
    fontWeight: "500",
    color: palette.textMuted,
  },
  labelFocused: {
    color: palette.text,
    fontWeight: "600",
  },
});