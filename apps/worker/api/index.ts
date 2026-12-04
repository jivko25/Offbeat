import "dotenv/config";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import type { FastifyInstance } from "fastify";
import { buildWorkerApp } from "../src/app.js";

process.env.VERCEL = "1";

let appReady: Promise<FastifyInstance> | undefined;

function getApp() {
  if (!appReady) {
    appReady = buildWorkerApp().then(async (app) => {
      await app.ready();
      return app;
    });
  }
  return appReady;
}

export default async function vercelHandler(
  req: VercelRequest,
  res: VercelResponse,
) {
  try {
    const app = await getApp();
    await new Promise<void>((resolve, reject) => {
      res.on("finish", resolve);
      res.on("error", reject);
      app.server.emit(
        "request",
        req as unknown as IncomingMessage,
        res as unknown as ServerResponse,
      );
    });
  } catch (err) {
    console.error(err);
    if (!res.headersSent) {
      res.status(500).json({
        error: "handler_failed",
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }
}