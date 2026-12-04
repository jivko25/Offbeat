import { StyleSheet, Text, View } from "react-native";
import { IconButton } from "react-native-paper";
import { useTranslation } from "react-i18next";
import { usePlayback } from "../audio/usePlayback";
import { GlassCard } from "../components/ui/GlassCard";
import { GlassScreen } from "../components/ui/GlassScreen";
import { usePlayerStore } from "../store/playerStore";
import { palette } from "../theme/tokens";

export function NowPlayingScreen({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const { track, player, status } = usePlayback();
  const playNext = usePlayerStore((s) => s.playNext);
  const playPrev = usePlayerStore((s) => s.playPrev);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);
  const cycleRepeat = usePlayerStore((s) => s.cycleRepeat);
  const shuffle = usePlayerStore((s) => s.shuffle);
  const repeat = usePlayerStore((s) => s.repeat);

  if (!track) {
    return (
      <GlassScreen title={t("player.nowPlaying")}>
        <View style={styles.center}>
          <Text style={styles.muted}>{t("library.empty")}</Text>
          <IconButton icon="chevron-down" iconColor={palette.text} onPress={onClose} />
        </View>
      </GlassScreen>
    );
  }

  return (
    <GlassScreen>
      <View style={styles.top}>
        <IconButton icon="chevron-down" iconColor={palette.text} onPress={onClose} />
        <Text style={styles.kicker}>{t("player.nowPlaying")}</Text>
        <View style={{ width: 48 }} />
      </View>

      <View style={styles.body}>
        <GlassCard style={styles.artCard} intensity={70}>
          <View style={styles.artInner}>
            <Text style={styles.artGlyph}>♪</Text>
          </View>
        </GlassCard>

        <Text style={styles.title}>{track.title}</Text>
        <Text style={styles.artist}>{track.artist ?? "—"}</Text>

        <GlassCard style={styles.controls} padded={false}>
          <View style={styles.controlsRow}>
            <IconButton
              icon={shuffle ? "shuffle" : "shuffle-disabled"}
              iconColor={shuffle ? palette.accentSoft : palette.textMuted}
              onPress={toggleShuffle}
            />
            <IconButton icon="skip-previous" size={32} iconColor={palette.text} onPress={playPrev} />
            <IconButton
              icon={status.playing ? "pause-circle" : "play-circle"}
              size={72}
              iconColor={palette.accentSoft}
              onPress={() => (status.playing ? player.pause() : player.play())}
            />
            <IconButton icon="skip-next" size={32} iconColor={palette.text} onPress={playNext} />
            <IconButton
              icon={
                repeat === "one"
                  ? "repeat-once"
                  : repeat === "all"
                    ? "repeat"
                    : "repeat-off"
              }
              iconColor={repeat !== "off" ? palette.accentSoft : palette.textMuted}
              onPress={cycleRepeat}
            />
          </View>
        </GlassCard>
      </View>
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  kicker: {
    color: palette.textMuted,
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  body: { flex: 1, justifyContent: "center", paddingBottom: 40 },
  artCard: {
    alignSelf: "center",
    width: "78%",
    aspectRatio: 1,
    borderRadius: 28,
    marginBottom: 32,
  },
  artInner: {
    flex: 1,
    minHeight: 220,
    alignItems: "center",
    justifyContent: "center",
  },
  artGlyph: { fontSize: 72, color: palette.accentSoft, opacity: 0.9 },
  title: {
    color: palette.text,
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    paddingHorizontal: 12,
  },
  artist: {
    color: palette.textMuted,
    fontSize: 16,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 28,
  },
  controls: { borderRadius: 24 },
  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
    paddingVertical: 8,
  },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  muted: { color: palette.textMuted },
});