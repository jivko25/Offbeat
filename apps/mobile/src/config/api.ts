import { Platform } from "react-native";
import { getAppMeta } from "../db/database";

const META_KEY = "api_base_url";

export function defaultApiBaseUrl(): string {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  if (Platform.OS === "android") {
    return "http://10.0.2.2:3001";
  }
  return "http://localhost:3001";
}

export async function getApiBaseUrl(): Promise<string> {
  const saved = await getAppMeta(META_KEY);
  return saved?.trim() || defaultApiBaseUrl();
}

export async function setApiBaseUrl(url: string): Promise<void> {
  const { setAppMeta } = await import("../db/database");
  await setAppMeta(META_KEY, url.replace(/\/$/, ""));
}