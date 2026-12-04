# Compliance & product boundaries (Offbeat)

## Spotify

- **Official Web API**: playlist/track **metadata**, `preview_url` (often `null`), playback via Spotify app / SDK deep links.
- **Not supported**: exporting full tracks for offline re-hosting in a third-party app (Spotify ToS).
- **In-app messaging**: full offline only with **Spotify Premium inside Spotify**; this app may offer **30s previews** where `preview_url` exists (Phase C).

## YouTube / YouTube Music

- **YouTube Data API v3**: metadata and playlist listing with OAuth or API key.
- **Not supported**: official full-video download API for third-party offline libraries.
- Public store builds must not bypass YouTube ToS without legal review.

## User-provided links & private Media Worker

- Documented in `docs/WORKER.md`.
- User confirms rights to fetch content.
- Worker runs on **user machine or private server**; authenticated with user API key.
- Tools like **yt-dlp** only inside worker when `ENABLE_FETCH=true`, not marketed as “free YouTube downloader”.

## Local files on device

- **Fully in scope** for MVP: scan and play user-owned audio files (mp3, m4a, flac where supported, ogg, wav).
- Files are played **in place** unless user imports/copies.

## App Store / Play checklist (private distribution default)

- [ ] No claims of “download entire Spotify/YouTube library” in listing.
- [ ] Legal screen shown on first launch (implemented Phase A).
- [ ] Worker fetch disabled in default cloud deploy (`WORKER_ENABLE_FETCH=false`).
- [ ] Permissions justified: media library read for local music only.
- [ ] Privacy policy if syncing metadata to backend (Phase B+).