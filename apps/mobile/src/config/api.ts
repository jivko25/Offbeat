import { getAppMeta } from "../db/database";

const META_KEY = "api_base_url";

/** Deployed API — override via `apps/mobile/.env` or Settings. */
export const PRODUCTION_API_BASE_URL =
  "https://api-nine-puce-94.vercel.app";

export function defaultApiBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (fromEnv) {
    return fromEnv.replace(/\/$/, "");
  }
  return PRODUCTION_API_BASE_URL;
}

export async function getApiBaseUrl(): Promise<string> {
  const saved = await getAppMeta(META_KEY);
  return saved?.trim() || defaultApiBaseUrl();
}

export async function setApiBaseUrl(url: string): Promise<void> {
  const { setAppMeta } = await import("../db/database");
  await setAppMeta(META_KEY, url.replace(/\/$/, ""));
}