import { parseMediaUrl, type ResolveUrlResponse } from "@offbeat/shared";

/** Phase A: metadata-only stub — no OAuth, no download. */
export function resolveUrlHandler(url: string): ResolveUrlResponse {
  const parsed = parseMediaUrl(url);

  if (parsed.kind === "unknown") {
    return {
      provider: "unknown",
      kind: parsed.kind,
      title: "Unknown link",
      externalId: null,
      tracks: [],
      metadataOnly: true,
      message:
        "Could not recognize this URL. Paste a supported YouTube or Spotify link when Phase B is enabled.",
    };
  }

  const titleByKind: Record<string, string> = {
    youtube_video: "YouTube video (metadata pending API key)",
    youtube_playlist: "YouTube playlist (metadata pending API key)",
    spotify_playlist: "Spotify playlist (connect account in Phase B)",
    spotify_track: "Spotify track (connect account in Phase B)",
    spotify_album: "Spotify album (connect account in Phase B)",
    direct_http: "Direct URL",
  };

  return {
    provider: parsed.provider === "http" ? "http" : parsed.provider,
    kind: parsed.kind,
    title: titleByKind[parsed.kind] ?? parsed.kind,
    externalId: parsed.externalId,
    thumbnailUrl: null,
    tracks: parsed.externalId
      ? [
          {
            externalId: parsed.externalId,
            title: titleByKind[parsed.kind] ?? "Item",
            previewUrl: null,
          },
        ]
      : [],
    metadataOnly: true,
    message:
      parsed.provider === "spotify" || parsed.provider === "youtube"
        ? "Phase A: link recognized. Full track lists require API credentials (Phase B). No automatic download."
        : "Direct HTTP URLs may be enqueued only when you provide a legal fetch path (Phase C).",
  };
}