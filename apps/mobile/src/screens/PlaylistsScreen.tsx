import { useCallback, useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Button, IconButton } from "react-native-paper";
import { GlassCard } from "../components/ui/GlassCard";
import { GlassScreen } from "../components/ui/GlassScreen";
import {
  createPlaylist,
  listPlaylists,
  listTracks,
  getPlaylistTracks,
} from "../db/database";
import { usePlayerStore } from "../store/playerStore";
import { palette } from "../theme/tokens";

export function PlaylistsScreen({ onBack }: { onBack: () => void }) {
  const [playlists, setPlaylists] = useState<
    { id: string; name: string; created_at: number; track_count: number }[]
  >([]);
  const [name, setName] = useState("");
  const setQueue = usePlayerStore((s) => s.setQueue);

  const refresh = useCallback(async () => {
    setPlaylists(await listPlaylists());
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const createFromFavorites = async () => {
    const favs = await listTracks({ favoritesOnly: true });
    if (favs.length === 0) return;
    await createPlaylist(name || `Playlist ${Date.now()}`, favs.map((f) => f.id));
    setName("");
    await refresh();
  };

  return (
    <GlassScreen title="Playlists">
      <IconButton
        icon="arrow-left"
        iconColor={palette.text}
        onPress={onBack}
        style={styles.back}
      />
      <GlassCard>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Playlist name"
          placeholderTextColor={palette.textMuted}
          style={styles.input}
        />
        <Button mode="contained" style={styles.btn} onPress={() => void createFromFavorites()}>
          Create from favorites
        </Button>
      </GlassCard>

      <FlatList
        data={playlists}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ paddingTop: 12, paddingBottom: 40 }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              void getPlaylistTracks(item.id).then((tracks) => setQueue(tracks));
            }}
          >
            <GlassCard style={styles.row}>
              <Text style={styles.plTitle}>{item.name}</Text>
              <Text style={styles.plMeta}>{item.track_count} tracks</Text>
            </GlassCard>
          </Pressable>
        )}
      />
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  back: { alignSelf: "flex-start", marginLeft: -8, marginBottom: 4 },
  input: {
    color: palette.text,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  btn: { borderRadius: 12 },
  row: { marginBottom: 10 },
  plTitle: { color: palette.text, fontWeight: "600", fontSize: 16 },
  plMeta: { color: palette.textMuted, marginTop: 4 },
});