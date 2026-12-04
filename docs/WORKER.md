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