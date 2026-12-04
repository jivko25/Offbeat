import { describe, expect, it } from "vitest";
import { resolveUrlHandler } from "./resolve.js";

describe("resolveUrlHandler", () => {
  it("recognizes spotify playlist as metadata-only", () => {
    const r = resolveUrlHandler(
      "https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M",
    );
    expect(r.metadataOnly).toBe(true);
    expect(r.provider).toBe("spotify");
    expect(r.tracks.length).toBeGreaterThan(0);
  });
});