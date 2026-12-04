# Offbeat

Local music library + YouTube search (by name). Mobile player with glass UI; web dashboard for search/download.

## Stack

- **Mobile:** Expo 57 (`apps/mobile`) — not deployed to Vercel
- **Web:** Vite + React (`apps/web`)
- **API:** Fastify (`apps/api`) — Vercel serverless or local Node
- **Worker:** optional yt-dlp (`apps/worker`) — self-hosted only

## Local dev

```bash
pnpm install
npm run dev
```

API: `apps/api/.env` (see `.env.example`). Web: `VITE_API_URL` in `apps/web/.env`.

## Deploy

See [docs/DEPLOY.md](docs/DEPLOY.md) — two Vercel projects (API + Web).

## Compliance

[docs/COMPLIANCE.md](docs/COMPLIANCE.md)