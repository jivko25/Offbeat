import { OffbeatApiClient } from "@offbeat/api-client";
import type { DownloadJob, YoutubeSearchItem } from "@offbeat/shared";
import { useCallback, useState } from "react";

const api = new OffbeatApiClient(
  import.meta.env.VITE_API_URL ?? "http://localhost:3001",
);

export function useYoutubeDownload() {
  const [job, setJob] = useState<DownloadJob | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const download = useCallback(async (item: YoutubeSearchItem) => {
    if (
      !window.confirm(
        "Private worker only. Confirm you have the right to save this audio.",
      )
    ) {
      return;
    }

    setDownloadingId(item.videoId);
    setJob(null);
    try {
      let current = await api.startYoutubeDownload(item.videoId, item.title);
      setJob(current);

      for (let i = 0; i < 90; i++) {
        if (current.status === "completed") {
          const a = document.createElement("a");
          a.href = api.downloadFileUrl(current.id);
          a.download = `${item.videoId}.mp3`;
          a.click();
          return;
        }
        if (current.status === "failed") {
          throw new Error(current.error ?? "download_failed");
        }
        await new Promise((r) => setTimeout(r, 2000));
        current = await api.getDownloadJob(current.id);
        setJob(current);
      }
      throw new Error("download_timeout");
    } finally {
      setDownloadingId(null);
    }
  }, []);

  return { download, job, downloadingId };
}