import { normalizeServiceBaseUrl } from "../lib/baseUrl.js";

const WORKER_URL = normalizeServiceBaseUrl(
  process.env.WORKER_URL,
  "http://127.0.0.1:3100",
);
const WORKER_API_KEY = process.env.WORKER_API_KEY ?? "dev-key";

export async function workerFetchAudio(
  youtubeUrl: string,
  jobId: string,
): Promise<{ workerJobId: string }> {
  const res = await fetch(`${WORKER_URL}/v1/fetch`, {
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
  const res = await fetch(`${WORKER_URL}/v1/jobs/${workerJobId}`, {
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
  const res = await fetch(
    `${WORKER_URL}/v1/files/${encodeURIComponent(fileName)}`,
    { headers: { Authorization: `Bearer ${WORKER_API_KEY}` } },
  );
  if (!res.ok) {
    throw new Error(`WORKER_FILE_FAILED:${res.status}`);
  }
  return res;
}