import "dotenv/config";
import { buildWorkerApp } from "./app.js";

const port = Number(process.env.PORT ?? process.env.WORKER_PORT ?? 3100);
const host = process.env.WORKER_HOST ?? "0.0.0.0";

const app = await buildWorkerApp();
await app.listen({ port, host });