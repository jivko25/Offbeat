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

## YouTube: „Sign in to confirm you're not a bot“

**Причина:** YouTube отхвърля анонимни заявки от `yt-dlp` и иска сесия (бисквитки) от логнат акаунт в браузър.

**Решение (локален worker на Windows):** в `apps/worker/.env` добави (избери браузъра, в който си влязъл в YouTube):

```env
YT_DLP_COOKIES_FROM_BROWSER=chrome
```

Други стойности: `edge`, `firefox`, `brave`. Рестартирай worker-а.

Тест от терминал (същият URL):

```bash
yt-dlp --cookies-from-browser chrome -x --audio-format mp3 "https://www.youtube.com/watch?v=cmzOeZ31kcQ"
```

**Решение (Render / Docker / VPS):** експортирай Netscape `cookies.txt` ([yt-dlp wiki — Exporting YouTube cookies](https://github.com/yt-dlp/yt-dlp/wiki/Extractors#exporting-youtube-cookies)).

**Проверка:** файлът трябва да има `LOGIN_INFO` или `__Secure-1PSID`. Без това си **не** влязъл в export-а. `/health` → `youtubeCookiesLoggedIn: true`.

**Export без бърза ротация:** само **Incognito** → login → пусни клип → export → **затвори прозореца** → качи на Render.

**Datacenter (Render):** YouTube често блокира облачен IP дори с добри бисквитки. Тогава worker на **домашен ПК** + tunnel е по-стабилно.

На **Render** (препоръчано — без Shell):

1. Env `WORKER_DATA_DIR=/data` (+ persistent disk на `/data`, по желание)
2. Env `YT_DLP_COOKIES_FILE=/data/youtube-cookies.txt`
3. Secret env **`YT_DLP_COOKIES`** = целото съдържание на `cookies.txt` (copy-paste)
   - или **`YT_DLP_COOKIES_BASE64`** = base64 на файла (по-лесно за дълги редове)
4. Redeploy worker. Провери `GET /health` → `youtubeCookies` и **`youtubeCookiesLoggedIn`: true**

PowerShell за base64:

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes(".\youtube-cookies.txt"))
```

Алтернатива: само файл на диск — `YT_DLP_COOKIES_FILE=/data/youtube-cookies.txt` без `YT_DLP_COOKIES`, качен ръчно в `/data`.

**Също помага:** Docker образът инсталира `yt-dlp[default]` + **deno** и подава `--js-runtimes deno` (YouTube challenge solver).

Обнови `yt-dlp` локално при нужда (`pip install -U "yt-dlp[default]"`). Бисквитките изтичат/се ротират — при повторна грешка експортирай **нов** `cookies.txt` и обнови secret на Render.

Файлът с бисквитки е чувствителен — не го качвай в git.