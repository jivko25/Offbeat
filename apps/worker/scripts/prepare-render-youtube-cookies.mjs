#!/usr/bin/env node
/**
 * Filter Netscape cookies to .youtube.com and print base64 for Render secret YT_DLP_COOKIES_BASE64.
 * Usage: node scripts/prepare-render-youtube-cookies.mjs path/to/cookies.txt
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const input = process.argv[2];
if (!input) {
  console.error(
    "Usage: node scripts/prepare-render-youtube-cookies.mjs <cookies.txt>",
  );
  process.exit(1);
}

const raw = readFileSync(input, "utf8");
const lines = raw.split(/\r?\n/);
const out = lines.filter((line) => {
  if (!line || line.startsWith("#")) return true;
  return line.startsWith(".youtube.com\t") || line.startsWith("youtube.com\t");
});

const filtered = out.join("\n");
if (
  !filtered.includes("LOGIN_INFO") &&
  !/^\S*\tLOGIN_INFO\t/m.test(filtered) &&
  !filtered.includes("__Secure-1PSID")
) {
  console.warn(
    "WARNING: export looks like visitor-only — export again from Incognito after YouTube login.",
  );
}

const baseDir = path.dirname(path.resolve(input));
const filteredPath = path.join(baseDir, "youtube-only-cookies.txt");
const b64Path = path.join(baseDir, "render-YT_DLP_COOKIES_BASE64.txt");

writeFileSync(filteredPath, filtered.endsWith("\n") ? filtered : `${filtered}\n`, {
  mode: 0o600,
});
const b64 = Buffer.from(filtered, "utf8").toString("base64");
writeFileSync(b64Path, `${b64}\n`, { mode: 0o600 });

console.log(`Wrote ${filteredPath}`);
console.log(`Wrote ${b64Path} (paste into Render secret YT_DLP_COOKIES_BASE64, then redeploy worker)`);