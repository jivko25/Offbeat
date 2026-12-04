# AGENTS.md — Offbeat

## Mobile changes

Before editing anything under `apps/mobile/`, read the **Expo SDK 57** reference:

- https://docs.expo.dev/versions/v57.0.0/

Key packages in this project: `expo-audio`, `expo-media-library`, `expo-sqlite`, `expo-file-system`, `expo-document-picker`.

## Compliance

Do not implement store-facing YouTube/Spotify full-track download without updating `docs/COMPLIANCE.md` and in-app **Legal & limits**.

## Commands

```bash
npx pnpm@9.15.0 install
npx pnpm@9.15.0 dev        # api + web
npx pnpm@9.15.0 mobile     # Expo
npx pnpm@9.15.0 test       # unit tests
```