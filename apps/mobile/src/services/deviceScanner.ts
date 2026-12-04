import type { Asset } from "expo-media-library/legacy";
import * as MediaLibrary from "expo-media-library/legacy";
import { upsertTrack, type TrackRow } from "../db/database";

const PAGE_SIZE = 200;

export interface ScanProgress {
  indexed: number;
  done: boolean;
}

function trackIdFromAsset(asset: Asset): string {
  return `device_${asset.id}`;
}

function dedupeKey(asset: Asset, localUri: string | null): string {
  return `${localUri ?? asset.uri}|${asset.duration}|${asset.filename}`;
}

export async function requestMediaPermission(): Promise<boolean> {
  const { status } = await MediaLibrary.requestPermissionsAsync();
  return status === "granted";
}

export async function scanDeviceAudio(
  onProgress?: (p: ScanProgress) => void,
): Promise<number> {
  const perm = await MediaLibrary.getPermissionsAsync();
  if (perm.status !== "granted") {
    const ok = await requestMediaPermission();
    if (!ok) throw new Error("MEDIA_PERMISSION_DENIED");
  }

  const seen = new Set<string>();
  let indexed = 0;
  let endCursor: string | undefined;
  let hasNextPage = true;

  while (hasNextPage) {
    const page = await MediaLibrary.getAssetsAsync({
      mediaType: MediaLibrary.MediaType.audio,
      first: PAGE_SIZE,
      after: endCursor,
      sortBy: [[MediaLibrary.SortBy.creationTime, false]],
    });

    for (const asset of page.assets) {
      let localUri: string | null = null;
      let skipReason: string | null = null;

      try {
        const info = await MediaLibrary.getAssetInfoAsync(asset);
        localUri = info.localUri ?? null;
        if (!localUri && !asset.uri) {
          skipReason = "no_playable_uri";
        }
      } catch {
        skipReason = "asset_info_failed";
      }

      const key = dedupeKey(asset, localUri);
      if (seen.has(key)) continue;
      seen.add(key);

      const playable = localUri ?? asset.uri;
      if (!playable || skipReason) {
        if (skipReason) {
          await upsertTrack({
            id: trackIdFromAsset(asset),
            source: "device",
            title: asset.filename,
            artist: null,
            album: null,
            duration_ms: Math.round(asset.duration * 1000),
            file_size: null,
            uri: playable ?? asset.uri,
            content_uri: asset.uri,
            date_added: asset.creationTime ?? Date.now(),
            skip_reason: skipReason,
          });
        }
        continue;
      }

      const row: Omit<TrackRow, "is_favorite"> = {
        id: trackIdFromAsset(asset),
        source: "device",
        title: asset.filename.replace(/\.[^.]+$/, ""),
        artist: null,
        album: null,
        duration_ms: Math.round(asset.duration * 1000),
        file_size: null,
        uri: playable,
        content_uri: asset.uri,
        date_added: asset.creationTime ?? Date.now(),
        skip_reason: null,
      };
      await upsertTrack(row);
      indexed += 1;
      onProgress?.({ indexed, done: false });
    }

    hasNextPage = page.hasNextPage;
    endCursor = page.endCursor;
  }

  onProgress?.({ indexed, done: true });
  return indexed;
}