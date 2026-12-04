import type {
  DownloadJob,
  ResolveUrlRequest,
  ResolveUrlResponse,
  YoutubeSearchItem,
} from "@offbeat/shared";
import {
  downloadJobSchema,
  resolveUrlResponseSchema,
  youtubeSearchResponseSchema,
} from "@offbeat/shared";

export class OffbeatApiClient {
  constructor(private readonly baseUrl: string) {}

  async health(): Promise<{ ok: boolean }> {
    const res = await fetch(`${this.baseUrl}/health`);
    return (await res.json()) as { ok: boolean };
  }

  /** @deprecated URL resolve — use searchYoutube instead */
  async resolveUrl(body: ResolveUrlRequest): Promise<ResolveUrlResponse> {
    const res = await fetch(`${this.baseUrl}/resolve/url`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      throw new Error(`resolveUrl failed: ${res.status}`);
    }
    const json: unknown = await res.json();
    return resolveUrlResponseSchema.parse(json);
  }

  async searchYoutube(q: string): Promise<YoutubeSearchItem[]> {
    const url = new URL(`${this.baseUrl}/youtube/search`);
    url.searchParams.set("q", q);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15_000);
    let res: Response;
    try {
      res = await fetch(url, { signal: ctrl.signal });
    } catch (e) {
      clearTimeout(timer);
      if (e instanceof Error && e.name === "AbortError") {
        throw new Error(`API timeout — is ${this.baseUrl} running?`);
      }
      throw new Error(`Cannot reach API at ${this.baseUrl}`);
    }
    clearTimeout(timer);
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as {
        message?: string;
        error?: string;
      };
      throw new Error(body.message ?? body.error ?? `search_failed:${res.status}`);
    }
    const json: unknown = await res.json();
    return youtubeSearchResponseSchema.parse(json).items;
  }

  async startYoutubeDownload(
    videoId: string,
    title?: string,
  ): Promise<DownloadJob> {
    const res = await fetch(`${this.baseUrl}/youtube/download`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ videoId, title }),
    });
    if (!res.ok) {
      throw new Error(`download_start_failed:${res.status}`);
    }
    const json: unknown = await res.json();
    return downloadJobSchema.parse(json);
  }

  async getDownloadJob(id: string): Promise<DownloadJob> {
    const res = await fetch(`${this.baseUrl}/downloads/${id}`);
    if (!res.ok) {
      throw new Error(`download_poll_failed:${res.status}`);
    }
    const json: unknown = await res.json();
    return downloadJobSchema.parse(json);
  }

  downloadFileUrl(jobId: string): string {
    return `${this.baseUrl}/downloads/${jobId}/file`;
  }
}