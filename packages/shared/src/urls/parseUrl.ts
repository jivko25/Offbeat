export type UrlKind =
  | "youtube_video"
  | "youtube_playlist"
  | "spotify_playlist"
  | "spotify_track"
  | "spotify_album"
  | "direct_http"
  | "unknown";

export interface ParsedUrl {
  kind: UrlKind;
  provider: "youtube" | "spotify" | "http" | "unknown";
  externalId: string | null;
  normalizedUrl: string;
}

const YOUTUBE_VIDEO =
  /^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/|music\.youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/;
const YOUTUBE_PLAYLIST =
  /^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/playlist\?list=|music\.youtube\.com\/playlist\?list=)([a-zA-Z0-9_-]+)/;
const SPOTIFY_PLAYLIST =
  /^(?:https?:\/\/)?open\.spotify\.com\/playlist\/([a-zA-Z0-9]+)/;
const SPOTIFY_TRACK =
  /^(?:https?:\/\/)?open\.spotify\.com\/track\/([a-zA-Z0-9]+)/;
const SPOTIFY_ALBUM =
  /^(?:https?:\/\/)?open\.spotify\.com\/album\/([a-zA-Z0-9]+)/;

export function parseMediaUrl(raw: string): ParsedUrl {
  const trimmed = raw.trim();
  let m = trimmed.match(YOUTUBE_PLAYLIST);
  if (m) {
    return {
      kind: "youtube_playlist",
      provider: "youtube",
      externalId: m[1] ?? null,
      normalizedUrl: trimmed,
    };
  }
  m = trimmed.match(YOUTUBE_VIDEO);
  if (m) {
    return {
      kind: "youtube_video",
      provider: "youtube",
      externalId: m[1] ?? null,
      normalizedUrl: trimmed,
    };
  }
  m = trimmed.match(SPOTIFY_PLAYLIST);
  if (m) {
    return {
      kind: "spotify_playlist",
      provider: "spotify",
      externalId: m[1] ?? null,
      normalizedUrl: trimmed,
    };
  }
  m = trimmed.match(SPOTIFY_TRACK);
  if (m) {
    return {
      kind: "spotify_track",
      provider: "spotify",
      externalId: m[1] ?? null,
      normalizedUrl: trimmed,
    };
  }
  m = trimmed.match(SPOTIFY_ALBUM);
  if (m) {
    return {
      kind: "spotify_album",
      provider: "spotify",
      externalId: m[1] ?? null,
      normalizedUrl: trimmed,
    };
  }
  try {
    const u = new URL(trimmed);
    if (u.protocol === "http:" || u.protocol === "https:") {
      return {
        kind: "direct_http",
        provider: "http",
        externalId: null,
        normalizedUrl: u.toString(),
      };
    }
  } catch {
    /* ignore */
  }
  return {
    kind: "unknown",
    provider: "unknown",
    externalId: null,
    normalizedUrl: trimmed,
  };
}