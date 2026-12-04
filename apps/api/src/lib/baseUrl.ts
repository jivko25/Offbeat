/** Env URLs are often set without scheme; Node fetch requires a valid absolute URL. */
export function normalizeServiceBaseUrl(
  raw: string | undefined,
  fallback: string,
): string {
  const base = (raw?.trim() || fallback).replace(/\/+$/, "");
  if (/^https?:\/\//i.test(base)) return base;
  const host = base.split("/")[0] ?? "";
  const useHttp =
    /^(localhost|127\.0\.0\.1)/i.test(host) ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host);
  return `${useHttp ? "http" : "https"}://${base}`;
}