# Media Fetch Worker (Phase C)

Optional package: `apps/worker/` — **not implemented in Phase A**.

## Contract (draft OpenAPI)

- `POST /v1/fetch` `{ url, format: "audio", id }` → `{ jobId }`
- `GET /v1/jobs/:id` → `{ status, progress, downloadUrl? }`
- `Authorization: Bearer <user_api_key>`

## Safety

- `ENABLE_FETCH=false` by default.
- Log user acknowledgement timestamp when enabling fetch.
- Rate limits, max duration, max playlist size (e.g. 500).
- Output: normalized m4a/mp3 + embedded artwork via ffmpeg.

## LAN mode

Mobile on same Wi‑Fi may download directly to app storage without S3.

## yt-dlp not found

**Причина:** Worker-ът вика `yt-dlp` в PATH. **Vercel няма yt-dlp** — deploy на `worker-*.vercel.app` няма да сваля MP3.

### Вариант A — вкъщи (най-бързо)

1. Инсталирай на Windows:
   ```bash
   winget install yt-dlp
   winget install Gyan.FFmpeg
   ```
   Провери: `yt-dlp --version`
2. `apps/worker/.env`: `ENABLE_FETCH=true`, `WORKER_API_KEY=dev-key` (или твой ключ)
3. `apps/api/.env`: `WORKER_URL=http://127.0.0.1:3100`, същият `WORKER_API_KEY`
4. Стартирай API + worker (от root): `npm run dev` или отделно `npm run dev --prefix apps/api` и `apps/worker`
5. На телефона в **Настройки → API URL**: `http://<IP-на-ПК>:3001` (не production URL, докато сваляш през локалния worker)

### Вариант B — облачен worker (Railway / Fly / VPS)

1. Deploy `apps/worker` с `apps/worker/Dockerfile` (включва yt-dlp + ffmpeg)
2. Env: `ENABLE_FETCH=true`, `WORKER_API_KEY=<секрет>`
3. **Vercel API** → `WORKER_URL=https://<твоят-worker-host>`, `WORKER_API_KEY=<същият>`
4. Mobile може да остане на `https://api-nine-puce-94.vercel.app`

След успешен download файлът се пази на **телефона**; на worker остава само временен файл за прехвърляне.