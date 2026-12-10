import cors from "@fastify/cors";
import Fastify, { type FastifyInstance } from "fastify";
import { resolveUrlRequestSchema } from "@offbeat/shared";
import { resolveUrlHandler } from "./routes/resolve.js";
import { registerYoutubeRoutes } from "./routes/youtube.js";
import { workerHealth } from "./services/workerClient.js";

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({ logger: process.env.VERCEL !== "1" });

  await app.register(cors, { origin: true });

  app.get("/health", async () => {
    const worker = await workerHealth();
    return {
      ok: true,
      worker: worker
        ? {
            reachable: worker.ok === true,
            youtubeCookies: worker.youtubeCookies ?? false,
            youtubeCookiesLoggedIn: worker.youtubeCookiesLoggedIn ?? false,
          }
        : { reachable: false },
    };
  });

  app.post("/resolve/url", async (request, reply) => {
    const parsed = resolveUrlRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.flatten() });
    }
    return resolveUrlHandler(parsed.data.url);
  });

  await registerYoutubeRoutes(app);

  return app;
}