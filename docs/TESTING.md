# Testing checklist

## Automated

```bash
npx pnpm@9.15.0 test
```

- URL parser unit tests (`packages/shared`).
- API resolve stub tests (`apps/api`).

## Manual — Mobile Phase A

- [ ] First launch shows **Legal & limits**; acknowledge persists.
- [ ] Grant media permission; **Scan device music** indexes files without copying.
- [ ] **Import file** adds tracks to library.
- [ ] Play track: mini player + full Now Playing; background audio (dev build).
- [ ] Shuffle / repeat / skip.
- [ ] Favorite heart toggles; create playlist from favorites.
- [ ] Search filters library.
- [ ] Import tab: paste YouTube/Spotify URL shows recognized kind (no download).
- [ ] EN / BG language toggle in Settings.

## Manual — Web Phase A

- [ ] Resolve URL shows JSON metadata-only response.