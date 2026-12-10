import { randomUUID } from "node:crypto";
import type { DownloadJob } from "@offbeat/shared";
import { normalizeServiceBaseUrl } from "../lib/baseUrl.js";
import {
  workerFetchAudio,
  workerJobStatus,
  workerStreamFile,
} from "./workerClient.js";

const API_PUBLIC = normalizeServiceBaseUrl(
  process.env.API_PUBLIC_URL,
  "http://localhost:3001",
);

/** Title fallback when polling crosses serverless instances (stateless worker proxy). */
const jobTitle = new Map<string, string>();

export function getJob(id: string): DownloadJob | undefined {
  const title = jobTitle.get(id);
  if (!title) return undefined;
  return {
    id,
    status: "queued",
    progress: 0,
    title,
    error: null,
    downloadUrl: null,
  };
}

export async function resolveDownloadJob(
  id: string,
): Promise<DownloadJob | undefined> {
  const title = jobTitle.get(id) ?? id;

  try {
    const st = await workerJobStatus(id);
    const status =
      st.status === "completed" ||
      st.status === "failed" ||
      st.status === "downloading" ||
      st.status === "queued"
        ? st.status
        : "downloading";

    return {
      id,
      status,
      progress: st.progress,
      error: st.error ?? null,
      title,
      downloadUrl:
        status === "completed" && st.fileName
          ? `${API_PUBLIC}/downloads/${id}/file`
          : null,
    };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "worker_status_failed";
    if (jobTitle.has(id)) {
      return {
        id,
        status: "failed",
        progress: 0,
        error: msg,
        title,
        downloadUrl: null,
      };
    }
    return undefined;
  }
}

export async function startYoutubeDownload(
  videoId: string,
  title?: string,
): Promise<DownloadJob> {
  const id = randomUUID();
  const displayTitle = title ?? videoId;
  jobTitle.set(id, displayTitle);

  const job: DownloadJob = {
    id,
    status: "queued",
    progress: 0,
    title: displayTitle,
    error: null,
    downloadUrl: null,
  };

  const url = `https://www.youtube.com/watch?v=${videoId}`;

  try {
    await workerFetchAudio(url, id);
    job.status = "downloading";
    job.progress = 5;
  } catch (e) {
    job.status = "failed";
    job.error = e instanceof Error ? e.message : "Unknown error";
  }

  return job;
}

export async function streamCompletedJobFile(
  id: string,
): Promise<Response | null> {
  const st = await workerJobStatus(id);
  if (st.status !== "completed" || !st.fileName) return null;
  return workerStreamFile(st.fileName);
}