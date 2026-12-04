import type { DownloadJob, YoutubeSearchItem } from "@offbeat/shared";
import { useState } from "react";
import { Alert, FlatList, StyleSheet, Text, View } from "react-native";
import { ActivityIndicator, Button } from "react-native-paper";
import { useTranslation } from "react-i18next";
import { GlassCard } from "../components/ui/GlassCard";
import { GlassScreen } from "../components/ui/GlassScreen";
import { GlassSearchBar } from "../components/ui/GlassSearchBar";
import { YoutubeResultRow } from "../components/ui/YoutubeResultRow";
import {
  downloadYoutubeVideo,
  searchYoutube,
} from "../services/youtubeDownload";
import { palette } from "../theme/tokens";

export function ImportScreen() {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<YoutubeSearchItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [job, setJob] = useState<DownloadJob | null>(null);

  const runSearch = async () => {
    if (!query.trim()) return;
    setSearching(true);
    setSearchError(null);
    setResults([]);
    try {
      setResults(await searchYoutube(query.trim()));
    } catch (e) {
      setSearchError(e instanceof Error ? e.message : "search_failed");
    } finally {
      setSearching(false);
    }
  };

  const confirmAndDownload = (item: YoutubeSearchItem) => {
    Alert.alert(t("import.downloadTitle"), t("import.downloadLegal"), [
      { text: t("import.cancel"), style: "cancel" },
      {
        text: t("import.download"),
        onPress: () => {
          void (async () => {
            setDownloadingId(item.videoId);
            setJob(null);
            try {
              await downloadYoutubeVideo(item, setJob);
              Alert.alert(t("import.downloadDone"), item.title);
            } catch (e) {
              Alert.alert(
                t("import.downloadError"),
                e instanceof Error ? e.message : "error",
              );
            } finally {
              setDownloadingId(null);
              setJob(null);
            }
          })();
        },
      },
    ]);
  };

  const header = (
    <View>
      <GlassSearchBar
        value={query}
        onChangeText={setQuery}
        placeholder={t("import.songQuery")}
      />
      <Button
        mode="contained"
        onPress={() => void runSearch()}
        loading={searching}
        disabled={!query.trim() || searching}
        style={styles.btn}
      >
        {t("import.search")}
      </Button>
      {searchError && <Text style={styles.error}>{searchError}</Text>}
      {job && downloadingId && (
        <GlassCard style={styles.progressCard}>
          <Text style={styles.progressText}>
            {t("import.downloadProgress", {
              status: job.status,
              progress: job.progress,
            })}
          </Text>
        </GlassCard>
      )}
      {searching && !results.length ? (
        <ActivityIndicator color={palette.accentSoft} style={{ marginVertical: 24 }} />
      ) : null}
      {!searching && results.length === 0 && query.length > 0 && !searchError && (
        <Text style={styles.muted}>{t("import.noResults")}</Text>
      )}
    </View>
  );

  return (
    <GlassScreen title={t("import.title")} subtitle={t("import.searchYoutube")}>
      <FlatList
        data={results}
        keyExtractor={(item) => item.videoId}
        ListHeaderComponent={header}
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <YoutubeResultRow
            item={item}
            downloading={downloadingId === item.videoId}
            disabled={!!downloadingId}
            downloadLabel={t("import.download")}
            onDownload={() => confirmAndDownload(item)}
          />
        )}
      />
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  btn: { borderRadius: 14, marginBottom: 8 },
  error: { color: palette.danger, marginBottom: 8 },
  progressCard: { marginBottom: 12 },
  progressText: { color: palette.accentSoft },
  muted: { color: palette.textMuted, textAlign: "center", marginVertical: 16 },
});