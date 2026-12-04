import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import { Button } from "react-native-paper";
import { useTranslation } from "react-i18next";
import { GlassChipTabs } from "../components/ui/GlassChipTabs";
import { GlassScreen } from "../components/ui/GlassScreen";
import { GlassSearchBar } from "../components/ui/GlassSearchBar";
import { TrackRow } from "../components/ui/TrackRow";
import {
  listTracks,
  toggleFavorite,
  type TrackRow as TrackRowType,
  type TrackSource,
} from "../db/database";
import { pickAndImportAudio } from "../services/fileImport";
import { scanDeviceAudio } from "../services/deviceScanner";
import { usePlayerStore } from "../store/playerStore";
import { palette } from "../theme/tokens";

type LibraryTab = TrackSource | "favorites" | "playlists";

export function LibraryScreen({
  onOpenPlaylists,
}: {
  onOpenPlaylists: () => void;
}) {
  const { t } = useTranslation();
  const [tab, setTab] = useState<LibraryTab>("device");
  const [query, setQuery] = useState("");
  const [tracks, setTracks] = useState<TrackRowType[]>([]);
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanCount, setScanCount] = useState(0);
  const setQueue = usePlayerStore((s) => s.setQueue);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      if (tab === "playlists") {
        setTracks([]);
        return;
      }
      let rows: TrackRowType[];
      if (tab === "downloaded") {
        const [dl, imp] = await Promise.all([
          listTracks({ source: "downloaded", query }),
          listTracks({ source: "imported", query }),
        ]);
        rows = [...dl, ...imp];
      } else {
        rows = await listTracks({
          source: tab === "favorites" ? undefined : (tab as TrackSource),
          favoritesOnly: tab === "favorites",
          query,
        });
      }
      setTracks(rows.filter((r) => !r.skip_reason));
    } finally {
      setLoading(false);
    }
  }, [tab, query]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const runScan = async () => {
    setScanning(true);
    setScanCount(0);
    try {
      await scanDeviceAudio((p) => setScanCount(p.indexed));
      await refresh();
    } finally {
      setScanning(false);
    }
  };

  const tabs =
    tab === "playlists"
      ? [
          { value: "device", label: t("library.onDevice") },
          { value: "downloaded", label: t("library.downloaded") },
          { value: "playlists", label: t("library.playlists") },
        ]
      : [
          { value: "device", label: t("library.onDevice") },
          { value: "downloaded", label: t("library.downloaded") },
          { value: "favorites", label: "★ " + t("library.favorites") },
        ];

  return (
    <GlassScreen title={t("tabs.library")} subtitle={t("library.search")}>
      <GlassChipTabs tabs={tabs} value={tab} onChange={(v) => setTab(v as LibraryTab)} />

      {tab === "playlists" ? (
        <View style={styles.centerBlock}>
          <Button mode="contained" onPress={onOpenPlaylists} style={styles.btn}>
            {t("library.playlists")}
          </Button>
        </View>
      ) : (
        <>
          <GlassSearchBar
            value={query}
            onChangeText={setQuery}
            placeholder={t("library.search")}
          />
          <View style={styles.actions}>
            <Button
              mode="contained"
              onPress={() => void runScan()}
              loading={scanning}
              disabled={scanning}
              style={styles.btn}
            >
              {scanning ? t("library.scanning") : t("library.scan")}
            </Button>
            <Button
              mode="outlined"
              onPress={() => void pickAndImportAudio().then(refresh)}
              style={styles.btnOutline}
              textColor={palette.text}
            >
              {t("library.importFile")}
            </Button>
          </View>
          {scanning && (
            <Text style={styles.hint}>
              {t("library.scanProgress", { count: scanCount })}
            </Text>
          )}
          {loading && <ActivityIndicator color={palette.accentSoft} style={{ marginTop: 20 }} />}
          {!loading && tracks.length === 0 && (
            <Text style={styles.empty}>{t("library.empty")}</Text>
          )}
          <FlatList
            data={tracks}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingBottom: 120, paddingTop: 8 }}
            showsVerticalScrollIndicator={false}
            renderItem={({ item, index }) => (
              <TrackRow
                title={item.title}
                subtitle={item.artist ?? undefined}
                favorite={!!item.is_favorite}
                onPress={() => setQueue(tracks, index)}
                onToggleFavorite={() => {
                  void toggleFavorite(item.id).then(refresh);
                }}
              />
            )}
          />
        </>
      )}
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 4 },
  btn: { borderRadius: 14 },
  btnOutline: { borderRadius: 14, borderColor: "rgba(255,255,255,0.25)" },
  hint: { color: palette.textMuted, fontSize: 13, marginBottom: 8 },
  empty: {
    color: palette.textMuted,
    textAlign: "center",
    marginTop: 32,
    lineHeight: 22,
  },
  centerBlock: { marginTop: 40, alignItems: "center" },
});