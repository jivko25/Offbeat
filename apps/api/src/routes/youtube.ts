import type { FastifyInstance } from "fastify";
import {
  downloadJobSchema,
  youtubeDownloadRequestSchema,
  youtubeSearchQuerySchema,
  youtubeSearchResponseSchema,
} from "@offbeat/shared";
import { getJob, getJobFileName, startYoutubeDownload } from "../services/downloadJobs.js";
import { workerStreamFile } from "../services/workerClient.js";
import { searchYoutubeVideos } from "../services/youtubeApi.js";

export async function registerYoutubeRoutes(app: FastifyInstance) {
  app.get("/youtube/search", async (request, reply) => {
    const parsed = youtubeSearchQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.flatten() });
    }
    try {
      const items = await searchYoutubeVideos(parsed.data.q);
      return youtubeSearchResponseSchema.parse({ items });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "search_failed";
      if (msg === "YOUTUBE_API_KEY_MISSING") {
        return reply.status(503).send({
          error: "YOUTUBE_API_KEY_MISSING",
          message: "Set YOUTUBE_API_KEY in apps/api .env",
        });
      }
      return reply.status(502).send({ error: msg });
    }
  });

  app.post("/youtube/download", async (request, reply) => {
    const parsed = youtubeDownloadRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.flatten() });
    }
    const job = await startYoutubeDownload(
      parsed.data.videoId,
      parsed.data.title,
    );
    return downloadJobSchema.parse(job);
  });

  app.get("/downloads/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const job = getJob(id);
    if (!job) {
      return reply.status(404).send({ error: "not_found" });
    }
    return downloadJobSchema.parse(job);
  });

  app.get("/downloads/:id/file", async (request, reply) => {
    const { id } = request.params as { id: string };
    const job = getJob(id);
    const fileName = getJobFileName(id);
    if (!job || job.status !== "completed" || !fileName) {
      return reply.status(404).send({ error: "not_ready" });
    }
    const fileRes = await workerStreamFile(fileName);
    const buf = Buffer.from(await fileRes.arrayBuffer());
  return reply
      .header("content-type", fileRes.headers.get("content-type") ?? "audio/mpeg")
      .send(buf);
  });
}