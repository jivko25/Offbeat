import {
  downloadJobSchema,
  type DownloadJob,
  type YoutubeSearchItem,
  youtubeSearchResponseSchema,
} from "@offbeat/shared";
import * as FileSystem from "expo-file-system/legacy";
import { getApiBaseUrl } from "../config/api";
import { upsertTrack } from "../db/database";
import {
  exportAudioToMediaLibrary,
  safeAudioFileName,
} from "./mediaExport";

const FETCH_MS = 45_000;

async function fetchWithTimeout(
  input: string,
  init?: RequestInit,
): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FETCH_MS);
  try {
    return await fetch(input, { ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function searchYoutube(q: string): Promise<YoutubeSearchItem[]> {
  const base = await getApiBaseUrl();
  const url = new URL(`${base}/youtube/search`);
  url.searchParams.set("q", q);
  let res: Response;
  try {
    res = await fetchWithTimeout(url.toString());
  } catch (e) {
    if (e instanceof Error && e.name === "AbortError") {
      throw new Error("search_timeout — провери API URL в Настройки");
    }
    throw new Error(
      `network_error — API недостъпен на ${base}. Стартирай npm run dev на ПК.`,
    );
  }
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message ?? `search_failed:${res.status}`);
  }
  const json: unknown = await res.json();
  return youtubeSearchResponseSchema.parse(json).items;
}

export async function startDownload(
  videoId: string,
  title: string,
): Promise<DownloadJob> {
  const base = await getApiBaseUrl();
  const res = await fetch(`${base}/youtube/download`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ videoId, title }),
  });
  if (!res.ok) {
    throw new Error(`download_start_failed:${res.status}`);
  }
  const json: unknown = await res.json();
  return downloadJobSchema.parse(json);
}

export async function pollDownload(jobId: string): Promise<DownloadJob> {
  const base = await getApiBaseUrl();
  const res = await fetch(`${base}/downloads/${jobId}`);
  if (!res.ok) {
    throw new Error(`download_poll_failed:${res.status}`);
  }
  const json: unknown = await res.json();
  return downloadJobSchema.parse(json);
}

export async function saveDownloadToLibrary(
  job: DownloadJob,
  videoId: string,
  channelTitle: string,
): Promise<string> {
  const base = await getApiBaseUrl();
  const fileUrl = `${base}/downloads/${job.id}/file`;

  const dir = `${FileSystem.documentDirectory}downloads/`;
  await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  const safeName = safeAudioFileName(job.title ?? videoId, videoId);
  const localUri = dir + safeName;

  const { uri, status } = await FileSystem.downloadAsync(fileUrl, localUri);
  if (status < 200 || status >= 300) {
    throw new Error(`file_download_failed:${status}`);
  }

  const contentUri = await exportAudioToMediaLibrary(uri);

  const info = await FileSystem.getInfoAsync(uri);
  const id = `yt_${videoId}`;
  await upsertTrack({
    id,
    source: "downloaded",
    title: job.title ?? videoId,
    artist: channelTitle,
    album: "YouTube",
    duration_ms: null,
    file_size: info.exists && "size" in info ? info.size : null,
    uri,
    content_uri: contentUri,
    date_added: Date.now(),
    skip_reason: null,
  });
  return id;
}

export async function downloadYoutubeVideo(
  item: YoutubeSearchItem,
  onProgress?: (job: DownloadJob) => void,
): Promise<string> {
  let job = await startDownload(item.videoId, item.title);
  onProgress?.(job);

  for (let i = 0; i < 150; i++) {
    if (job.status === "completed") {
      return saveDownloadToLibrary(job, item.videoId, item.channelTitle);
    }
    if (job.status === "failed") {
      throw new Error(job.error ?? "download_failed");
    }
    await new Promise((r) => setTimeout(r, 2000));
    job = await pollDownload(job.id);
    onProgress?.(job);
  }
  throw new Error("download_timeout");
}