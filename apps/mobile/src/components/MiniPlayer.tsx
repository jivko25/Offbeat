import { BlurView } from "expo-blur";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { IconButton } from "react-native-paper";
import { usePlayback } from "../audio/usePlayback";
import { usePlayerStore } from "../store/playerStore";
import { glass, palette } from "../theme/tokens";

export function MiniPlayer({ onExpand }: { onExpand: () => void }) {
  const { track, player, status } = usePlayback();
  const playNext = usePlayerStore((s) => s.playNext);
  const playPrev = usePlayerStore((s) => s.playPrev);

  if (!track) return null;

  return (
    <View style={styles.wrap}>
      <View style={styles.shell}>
        {Platform.OS === "web" ? (
          <View style={[StyleSheet.absoluteFill, styles.webBg]} />
        ) : (
          <BlurView
            intensity={glass.blur + 20}
            tint="dark"
            style={StyleSheet.absoluteFill}
            experimentalBlurMethod={
              Platform.OS === "android" ? "dimezisBlurView" : undefined
            }
          />
        )}
        <View style={styles.bar}>
          <Pressable style={styles.meta} onPress={onExpand}>
            <View style={styles.thumb}>
              <Text style={styles.thumbIcon}>♪</Text>
            </View>
            <View style={styles.texts}>
              <Text numberOfLines={1} style={styles.title}>
                {track.title}
              </Text>
              <Text numberOfLines={1} style={styles.artist}>
                {track.artist ?? "—"}
              </Text>
            </View>
          </Pressable>
          <IconButton
            icon="skip-previous"
            iconColor={palette.text}
            onPress={() => playPrev()}
            size={26}
          />
          <IconButton
            icon={status.playing ? "pause-circle" : "play-circle"}
            iconColor={palette.accentSoft}
            onPress={() => (status.playing ? player.pause() : player.play())}
            size={38}
          />
          <IconButton
            icon="skip-next"
            iconColor={palette.text}
            onPress={() => playNext()}
            size={26}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 16,
    paddingBottom: 6,
    backgroundColor: "transparent",
  },
  shell: {
    borderRadius: 22,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: glass.border,
  },
  webBg: { backgroundColor: glass.fillStrong },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 4,
    backgroundColor: Platform.OS === "ios" ? glass.fill : "transparent",
  },
  meta: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 12,
    paddingVertical: 8,
    gap: 10,
  },
  thumb: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(139,92,246,0.35)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(196,181,253,0.35)",
  },
  thumbIcon: { color: palette.accentSoft },
  texts: { flex: 1, minWidth: 0 },
  title: { color: palette.text, fontWeight: "600", fontSize: 14 },
  artist: { color: palette.textMuted, fontSize: 12, marginTop: 2 },
});