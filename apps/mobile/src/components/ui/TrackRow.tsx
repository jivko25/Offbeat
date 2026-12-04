import { Pressable, StyleSheet, Text, View } from "react-native";
import { IconButton } from "react-native-paper";
import { GlassCard } from "./GlassCard";
import { palette } from "../../theme/tokens";

type Props = {
  title: string;
  subtitle?: string;
  onPress: () => void;
  favorite?: boolean;
  onToggleFavorite?: () => void;
};

export function TrackRow({
  title,
  subtitle,
  onPress,
  favorite,
  onToggleFavorite,
}: Props) {
  return (
    <Pressable onPress={onPress} style={styles.wrap}>
      <GlassCard padded={false} style={styles.card}>
        <View style={styles.row}>
          <View style={styles.art}>
            <Text style={styles.artIcon}>♪</Text>
          </View>
          <View style={styles.meta}>
            <Text numberOfLines={1} style={styles.title}>
              {title}
            </Text>
            {subtitle ? (
              <Text numberOfLines={1} style={styles.sub}>
                {subtitle}
              </Text>
            ) : null}
          </View>
          {onToggleFavorite ? (
            <IconButton
              icon={favorite ? "heart" : "heart-outline"}
              iconColor={favorite ? palette.pink : palette.textMuted}
              size={22}
              onPress={onToggleFavorite}
            />
          ) : null}
        </View>
      </GlassCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 10 },
  card: { borderRadius: 16 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingLeft: 12,
    paddingRight: 4,
  },
  art: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(139,92,246,0.25)",
    borderWidth: 1,
    borderColor: "rgba(196,181,253,0.3)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  artIcon: { color: palette.accentSoft, fontSize: 18 },
  meta: { flex: 1, minWidth: 0 },
  title: { color: palette.text, fontSize: 16, fontWeight: "600" },
  sub: { color: palette.textMuted, fontSize: 13, marginTop: 2 },
});