import type { YoutubeSearchItem } from "@offbeat/shared";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Button } from "react-native-paper";
import { GlassCard } from "./GlassCard";
import { palette } from "../../theme/tokens";

type Props = {
  item: YoutubeSearchItem;
  downloading: boolean;
  disabled: boolean;
  downloadLabel: string;
  onDownload: () => void;
};

export function YoutubeResultRow({
  item,
  downloading,
  disabled,
  downloadLabel,
  onDownload,
}: Props) {
  return (
    <GlassCard style={styles.card} padded={false}>
      <View style={styles.row}>
        {item.thumbnailUrl ? (
          <Image source={{ uri: item.thumbnailUrl }} style={styles.thumb} />
        ) : (
          <View style={[styles.thumb, styles.thumbPlaceholder]} />
        )}
        <View style={styles.meta}>
          <Text numberOfLines={2} style={styles.title}>
            {item.title}
          </Text>
          <Text numberOfLines={1} style={styles.channel}>
            {item.channelTitle}
          </Text>
        </View>
      </View>
      <Pressable style={styles.dlWrap}>
        <Button
          mode="contained-tonal"
          loading={downloading}
          disabled={disabled}
          onPress={onDownload}
          style={styles.dlBtn}
        >
          {downloadLabel}
        </Button>
      </Pressable>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 12, borderRadius: 18 },
  row: { flexDirection: "row", padding: 12, gap: 12 },
  thumb: { width: 72, height: 72, borderRadius: 14 },
  thumbPlaceholder: { backgroundColor: "rgba(139,92,246,0.25)" },
  meta: { flex: 1, minWidth: 0 },
  title: { color: palette.text, fontWeight: "600", fontSize: 15, lineHeight: 20 },
  channel: { color: palette.textMuted, marginTop: 4, fontSize: 13 },
  dlWrap: { paddingHorizontal: 12, paddingBottom: 12 },
  dlBtn: { borderRadius: 12 },
});