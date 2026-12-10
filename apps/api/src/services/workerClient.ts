import { normalizeServiceBaseUrl } from "../lib/baseUrl.js";

const WORKER_URL = normalizeServiceBaseUrl(
  process.env.WORKER_URL,
  "http://127.0.0.1:3100",
);
const WORKER_API_KEY = process.env.WORKER_API_KEY ?? "dev-key";

const WORKER_FETCH_MS = Number(process.env.WORKER_FETCH_TIMEOUT_MS ?? 120_000);
const WORKER_RETRIES = Number(process.env.WORKER_FETCH_RETRIES ?? 4);

function workerUrlMisconfigured(): string | null {
  if (process.env.VERCEL !== "1") return null;
  const raw = process.env.WORKER_URL?.trim();
  if (!raw) {
    return "WORKER_URL не е зададен на Vercel — задай https://offbeat-worker.onrender.com";
  }
  if (/localhost|127\.0\.0\.1/i.test(raw)) {
    return "WORKER_URL сочи към localhost — на Vercel трябва публичен worker URL";
  }
  return null;
}

async function fetchWorker(
  path: string,
  init?: RequestInit,
): Promise<Response> {
  const misconfig = workerUrlMisconfigured();
  if (misconfig) {
    throw new Error(misconfig);
  }

  let lastErr: unknown;
  for (let attempt = 0; attempt < WORKER_RETRIES; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), WORKER_FETCH_MS);
    try {
      const res = await fetch(`${WORKER_URL}${path}`, {
        ...init,
        signal: ctrl.signal,
      });
      return res;
    } catch (e) {
      lastErr = e;
      if (attempt < WORKER_RETRIES - 1) {
        await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
      }
    } finally {
      clearTimeout(timer);
    }
  }
  const detail =
    lastErr instanceof Error
      ? lastErr.name === "AbortError"
        ? `worker timeout (${WORKER_FETCH_MS}ms) — Render може да е в cold start`
        : lastErr.message
      : String(lastErr);
  throw new Error(`WORKER_UNREACHABLE:${detail}`);
}

export async function workerFetchAudio(
  youtubeUrl: string,
  jobId: string,
): Promise<{ workerJobId: string }> {
  const res = await fetchWorker("/v1/fetch", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${WORKER_API_KEY}`,
    },
    body: JSON.stringify({ url: youtubeUrl, format: "audio", id: jobId }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`WORKER_FETCH_FAILED:${res.status}:${text}`);
  }
  return (await res.json()) as { workerJobId: string };
}

export async function workerJobStatus(workerJobId: string): Promise<{
  status: string;
  progress: number;
  error?: string | null;
  fileName?: string | null;
}> {
  const res = await fetchWorker(`/v1/jobs/${encodeURIComponent(workerJobId)}`, {
    headers: { Authorization: `Bearer ${WORKER_API_KEY}` },
  });
  if (!res.ok) {
    throw new Error(`WORKER_STATUS_FAILED:${res.status}`);
  }
  return (await res.json()) as {
    status: string;
    progress: number;
    error?: string | null;
    fileName?: string | null;
  };
}

export async function workerStreamFile(fileName: string): Promise<Response> {
  const res = await fetchWorker(
    `/v1/files/${encodeURIComponent(fileName)}`,
    { headers: { Authorization: `Bearer ${WORKER_API_KEY}` } },
  );
  if (!res.ok) {
    throw new Error(`WORKER_FILE_FAILED:${res.status}`);
  }
  return res;
}

export async function workerHealth(): Promise<{
  ok: boolean;
  youtubeCookies?: boolean;
  youtubeCookiesLoggedIn?: boolean;
} | null> {
  try {
    const res = await fetchWorker("/health", { method: "GET" });
    if (!res.ok) return null;
    return (await res.json()) as {
      ok: boolean;
      youtubeCookies?: boolean;
      youtubeCookiesLoggedIn?: boolean;
    };
  } catch {
    return null;
  }
}