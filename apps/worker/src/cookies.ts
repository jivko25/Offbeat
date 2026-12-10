import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

let cookiesPath: string | null = null;
let cookiesLoggedIn = false;

export function getYtDlpCookiesPath(): string | null {
  return cookiesPath;
}

export function youtubeCookiesLookLoggedIn(): boolean {
  return cookiesLoggedIn;
}

function assessLoginCookies(content: string): boolean {
  return (
    content.includes("\tLOGIN_INFO\t") ||
    (content.includes(".youtube.com") && content.includes("__Secure-1PSID\t"))
  );
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function useCookiesFile(filePath: string): Promise<void> {
  const content = await readFile(filePath, "utf8");
  cookiesLoggedIn = assessLoginCookies(content);
  cookiesPath = filePath;
}

/** Materialize cookies for yt-dlp (Render: use YT_DLP_COOKIES or YT_DLP_COOKIES_BASE64). */
export async function initYoutubeCookies(dataDir: string): Promise<void> {
  await mkdir(dataDir, { recursive: true });

  const explicit = process.env.YT_DLP_COOKIES_FILE?.trim();
  const defaultPath = path.join(dataDir, "youtube-cookies.txt");
  const targetPath = explicit ? path.resolve(explicit) : defaultPath;

  const raw = process.env.YT_DLP_COOKIES;
  const b64 = process.env.YT_DLP_COOKIES_BASE64?.trim();
  let content: string | undefined;
  if (raw?.trim()) content = raw.replace(/^\uFEFF/, "");
  else if (b64) content = Buffer.from(b64, "base64").toString("utf8");

  if (content) {
    await mkdir(path.dirname(targetPath), { recursive: true });
    await writeFile(targetPath, content, { encoding: "utf8", mode: 0o600 });
    cookiesLoggedIn = assessLoginCookies(content);
    cookiesPath = targetPath;
    return;
  }

  if (await fileExists(targetPath)) {
    await useCookiesFile(targetPath);
  }
}