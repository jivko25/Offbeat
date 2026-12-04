import { randomUUID } from "node:crypto";
import type { DownloadJob } from "@offbeat/shared";
import { normalizeServiceBaseUrl } from "../lib/baseUrl.js";
import { workerFetchAudio, workerJobStatus } from "./workerClient.js";

const API_PUBLIC = normalizeServiceBaseUrl(
  process.env.API_PUBLIC_URL,
  "http://localhost:3001",
);

const jobs = new Map<
  string,
  DownloadJob & { workerJobId?: string; workerFileName?: string }
>();

export function getJob(id: string): DownloadJob | undefined {
  return jobs.get(id);
}

export function getJobFileName(id: string): string | undefined {
  return jobs.get(id)?.workerFileName;
}

export async function startYoutubeDownload(
  videoId: string,
  title?: string,
): Promise<DownloadJob> {
  const id = randomUUID();
  const job: DownloadJob & { workerJobId?: string; workerFileName?: string } = {
    id,
    status: "queued",
    progress: 0,
    title: title ?? videoId,
    error: null,
    downloadUrl: null,
  };
  jobs.set(id, job);

  const url = `https://www.youtube.com/watch?v=${videoId}`;

  void (async () => {
    try {
      job.status = "downloading";
      job.progress = 5;
      const { workerJobId } = await workerFetchAudio(url, id);
      job.workerJobId = workerJobId;

      for (let i = 0; i < 120; i++) {
        await new Promise((r) => setTimeout(r, 2000));
        const st = await workerJobStatus(workerJobId);
        job.progress = st.progress;
        if (st.status === "failed") {
          job.status = "failed";
          job.error = st.error ?? "Worker failed";
          return;
        }
        if (st.status === "completed" && st.fileName) {
          job.status = "completed";
          job.progress = 100;
          job.workerFileName = st.fileName;
          job.downloadUrl = `${API_PUBLIC}/downloads/${id}/file`;
          return;
        }
      }
      job.status = "failed";
      job.error = "Timeout waiting for worker";
    } catch (e) {
      job.status = "failed";
      job.error = e instanceof Error ? e.message : "Unknown error";
    }
  })();

  return job;
}