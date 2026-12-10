import { spawn } from "node:child_process";
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import fastifyStatic from "@fastify/static";
import Fastify, { type FastifyInstance } from "fastify";
import {
  getYtDlpCookiesPath,
  initYoutubeCookies,
  youtubeCookiesLookLoggedIn,
} from "./cookies.js";

const apiKey = process.env.WORKER_API_KEY ?? "dev-key";
const enableFetch = process.env.ENABLE_FETCH === "true";
const defaultDataDir =
  process.env.VERCEL === "1" ? "/tmp/offbeat-worker-data" : "./data";
const dataDir = path.resolve(process.env.WORKER_DATA_DIR ?? defaultDataDir);
const ytDlpBin = process.env.YT_DLP_PATH ?? "yt-dlp";

/** YouTube needs a JS runtime + EJS scripts (see yt-dlp wiki/EJS). */
function ytDlpYoutubeArgs(): string[] {
  const args = ["--js-runtimes", "deno"];
  const po = process.env.YT_DLP_PO_TOKEN?.trim();
  if (po) {
    args.push(
      "--extractor-args",
      `youtube:player-client=web;po_token=web+${po}`,
    );
  }
  const extra = process.env.YT_DLP_EXTRACTOR_ARGS?.trim();
  if (extra) {
    args.push("--extractor-args", extra);
  } else if (getYtDlpCookiesPath()) {
    // Datacenter IPs: try clients that work with logged-in cookies (avoid tv_embedded — unsupported on some yt-dlp builds).
    args.push(
      "--extractor-args",
      "youtube:player_client=web,mweb,android",
    );
  }
  return args;
}

/** Extra yt-dlp CLI args (YouTube bot checks — see docs/WORKER.md). */
function ytDlpAuthArgs(): string[] {
  const cookiesFile = getYtDlpCookiesPath();
  if (cookiesFile) return ["--cookies", cookiesFile];

  const browser = process.env.YT_DLP_COOKIES_FROM_BROWSER?.trim();
  if (browser) return ["--cookies-from-browser", browser];

  return [];
}

type Job = {
  id: string;
  status: "queued" | "downloading" | "completed" | "failed";
  progress: number;
  error?: string | null;
  fileName?: string;
};

const jobs = new Map<string, Job>();

function auth(request: { headers: { authorization?: string } }): boolean {
  const h = request.headers.authorization ?? "";
  return h === `Bearer ${apiKey}`;
}

async function runYtDlp(jobId: string, url: string) {
  const job = jobs.get(jobId);
  if (!job) return;

  await mkdir(dataDir, { recursive: true });
  job.status = "downloading";
  job.progress = 10;

  const outTemplate = path.join(dataDir, `${jobId}.%(ext)s`);

  await new Promise<void>((resolve, reject) => {
    const args = [
      ...ytDlpYoutubeArgs(),
      ...ytDlpAuthArgs(),
      "-x",
      "--audio-format",
      "mp3",
      "--audio-quality",
      "0",
      "-o",
      outTemplate,
      "--no-playlist",
      url,
    ];
    let stderr = "";
    const proc = spawn(ytDlpBin, args, { stdio: ["ignore", "pipe", "pipe"] });

    proc.stdout.on("data", () => {
      if (job.progress < 90) job.progress += 5;
    });
    proc.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });

    proc.on("error", (err) => {
      reject(
        new Error(
          err.message.includes("ENOENT")
            ? "yt-dlp not found in PATH"
            : err.message,
        ),
      );
    });

    proc.on("close", (code) => {
      if (code === 0) resolve();
      const tail = stderr.trim().slice(-400);
      const hint =
        code === 127
          ? " (command not found — rebuild Docker image with python3+yt-dlp)"
          : "";
      reject(
        new Error(
          `yt-dlp exited with code ${code}${hint}${tail ? `: ${tail}` : ""}`,
        ),
      );
    });
  });

  const files = await readdir(dataDir);
  const match = files.find((f) => f.startsWith(`${jobId}.`));
  if (!match) {
    job.status = "failed";
    job.error = "output_file_missing";
    return;
  }

  job.fileName = match;
  job.status = "completed";
  job.progress = 100;
}

export async function buildWorkerApp(): Promise<FastifyInstance> {
  const app = Fastify({ logger: process.env.VERCEL !== "1" });

  await initYoutubeCookies(dataDir);

  app.get("/health", async () => ({
    ok: true,
    enableFetch,
    youtubeCookies: !!getYtDlpCookiesPath(),
    youtubeCookiesLoggedIn: youtubeCookiesLookLoggedIn(),
  }));

  app.post<{ Body: { url: string; format: string; id?: string } }>(
    "/v1/fetch",
    async (request, reply) => {
      if (!auth(request))
        return reply.status(401).send({ error: "unauthorized" });
      if (!enableFetch) {
        return reply.status(503).send({
          error: "FETCH_DISABLED",
          message: "Set ENABLE_FETCH=true (private use only — docs/WORKER.md)",
        });
      }

      const workerJobId = request.body.id ?? crypto.randomUUID();
      const job: Job = {
        id: workerJobId,
        status: "queued",
        progress: 0,
      };
      jobs.set(workerJobId, job);

      void runYtDlp(workerJobId, request.body.url).catch((err) => {
        const j = jobs.get(workerJobId);
        if (j) {
          j.status = "failed";
          j.error = err instanceof Error ? err.message : "fetch_failed";
        }
      });

      return { workerJobId };
    },
  );

  app.get<{ Params: { id: string } }>("/v1/jobs/:id", async (request, reply) => {
    if (!auth(request)) return reply.status(401).send({ error: "unauthorized" });
    const job = jobs.get(request.params.id);
    if (!job) return reply.status(404).send({ error: "not_found" });

    return {
      status: job.status,
      progress: job.progress,
      error: job.error ?? null,
      fileName: job.fileName ?? null,
    };
  });

  await mkdir(dataDir, { recursive: true });
  await app.register(fastifyStatic, {
    root: dataDir,
    prefix: "/v1/files/",
    decorateReply: false,
  });

  app.addHook("onRequest", async (request, reply) => {
    if (!request.url.startsWith("/v1/files/")) return;
    if (!auth(request)) {
      return reply.status(401).send({ error: "unauthorized" });
    }
  });

  return app;
}