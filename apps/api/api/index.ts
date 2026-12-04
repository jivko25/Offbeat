import "dotenv/config";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import serverless from "serverless-http";
import { buildApp } from "../src/app.js";

process.env.VERCEL = "1";

let handler: ReturnType<typeof serverless> | undefined;

export default async function vercelHandler(
  req: VercelRequest,
  res: VercelResponse,
) {
  if (!handler) {
    const app = await buildApp();
    await app.ready();
    // Fastify server is compatible at runtime; types differ from express Application
    handler = serverless(app.server as never);
  }
  return handler(req, res);
}