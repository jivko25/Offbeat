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

---

## GitHub (първо качване)

Локално репото е с `main` и initial commit. **Remote все още няма** (нужна е твоя GitHub автентикация).

1. На [github.com/new](https://github.com/new) създай празно repo (напр. `offbeat`), **без** README/gitignore.
2. В корена на проекта:
   ```bash
   git remote add origin https://github.com/<ТВОЯТ-USERNAME>/offbeat.git
   git push -u origin main
   ```
   (или SSH URL, ако имаш ключ: `git@github.com:<USER>/offbeat.git`)
3. По желание: `winget install GitHub.cli` → `gh auth login` → `gh repo create offbeat --private --source=. --push`

Не комитвай `apps/api/.env` / `apps/worker/.env` (в `.gitignore`). Ротирай `YOUTUBE_API_KEY`, ако е споделян в чат.

## Vercel — нестандартно (накратко на български)

1. **Два отделни проекта** от един и същ GitHub repo (не един root deploy).
2. **API:** Root Directory = `apps/api`. Env: `YOUTUBE_API_KEY`, `API_PUBLIC_URL` (= финалният URL на този проект), по желание `WORKER_URL` + `WORKER_API_KEY`.
3. **Web:** Root Directory = `apps/web`. Env: `VITE_API_URL` = URL на API проекта. След промяна → **Redeploy** (Vite чете env при build).
4. **Worker** (`apps/worker`) — VPS/домашен сървър с `ENABLE_FETCH=true`; Vercel **не** пуска yt-dlp. Без worker: търсене работи, сваляне — не.
5. **Mobile** — Expo локално/EAS; в настройки или `EXPO_PUBLIC_API_URL` — публичният HTTPS URL на API (не `localhost`).

След deploy на API: отвори `https://<api-url>/health` → `{ "ok": true }`.