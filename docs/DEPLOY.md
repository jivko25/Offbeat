# Deploy — Offbeat (Vercel)

Mobile (`apps/mobile`) is **not** deployed to Vercel. Optional **Media Worker** (`apps/worker`, yt-dlp) stays on your home server / VPS — not Vercel.

## Two Vercel projects (recommended)

### 1) API

- **Root Directory:** `apps/api`
- **Framework:** Other
- **Environment variables:**
  - `YOUTUBE_API_KEY` — required for search
  - `WORKER_URL` — URL of your private worker (e.g. `https://worker.yourdomain.com`)
  - `WORKER_API_KEY` — must match worker
  - `API_PUBLIC_URL` — this API’s public URL (e.g. `https://offbeat-api.vercel.app`)
- **Note:** Long downloads depend on `WORKER_URL`. Without a worker, search works; MP3 fetch fails.

### 2) Web

- **Root Directory:** `apps/web`
- **Environment variables:**
  - `VITE_API_URL` — URL of project (1), e.g. `https://offbeat-api.vercel.app`

Redeploy web after changing `VITE_API_URL` (build-time variable).

## Standard flow

1. Push repo to GitHub.
2. Vercel → Add New Project → Import repo.
3. Create **API** project with root `apps/api`, add env vars, Deploy.
4. Create **Web** project with root `apps/web`, set `VITE_API_URL`, Deploy.

## Outside standard Vercel

| Piece | Where |
|-------|--------|
| yt-dlp worker | Your machine/VPS (`apps/worker`, `ENABLE_FETCH=true`) |
| Mobile app | Expo EAS / APK; `EXPO_PUBLIC_API_URL` = public API URL |
| Phone on LAN | Not applicable for Vercel; use public HTTPS API URL |

## Local vs production

```bash
pnpm install
npm run dev
```