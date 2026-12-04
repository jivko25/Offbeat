import { MD3DarkTheme, configureFonts } from "react-native-paper";
import { palette } from "./tokens";

const fontConfig = configureFonts({ config: { fontFamily: "System" } });

export const offbeatTheme = {
  ...MD3DarkTheme,
  roundness: 16,
  fonts: fontConfig,
  colors: {
    ...MD3DarkTheme.colors,
    primary: palette.accent,
    onPrimary: "#fff",
    secondary: palette.cyan,
    background: "transparent",
    surface: palette.bg1,
    surfaceVariant: "rgba(255,255,255,0.06)",
    onSurface: palette.text,
    onSurfaceVariant: palette.textMuted,
    outline: "rgba(255,255,255,0.2)",
    elevation: {
      level0: "transparent",
      level1: "rgba(255,255,255,0.05)",
      level2: "rgba(255,255,255,0.08)",
      level3: "rgba(255,255,255,0.1)",
      level4: "rgba(255,255,255,0.12)",
      level5: "rgba(255,255,255,0.14)",
    },
  },
};