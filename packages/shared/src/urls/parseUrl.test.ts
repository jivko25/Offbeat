import { describe, expect, it } from "vitest";
import { parseMediaUrl } from "./parseUrl.js";

describe("parseMediaUrl", () => {
  it("parses youtube video", () => {
    const r = parseMediaUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(r.kind).toBe("youtube_video");
    expect(r.externalId).toBe("dQw4w9WgXcQ");
  });

  it("parses youtu.be", () => {
    const r = parseMediaUrl("https://youtu.be/dQw4w9WgXcQ");
    expect(r.kind).toBe("youtube_video");
  });

  it("parses youtube playlist", () => {
    const r = parseMediaUrl(
      "https://www.youtube.com/playlist?list=PLtest123",
    );
    expect(r.kind).toBe("youtube_playlist");
    expect(r.externalId).toBe("PLtest123");
  });

  it("parses music.youtube playlist", () => {
    const r = parseMediaUrl(
      "https://music.youtube.com/playlist?list=PLmusic",
    );
    expect(r.kind).toBe("youtube_playlist");
  });

  it("parses spotify playlist", () => {
    const r = parseMediaUrl(
      "https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M",
    );
    expect(r.kind).toBe("spotify_playlist");
    expect(r.provider).toBe("spotify");
  });

  it("parses spotify track", () => {
    const r = parseMediaUrl("https://open.spotify.com/track/abc123");
    expect(r.kind).toBe("spotify_track");
  });

  it("parses direct http", () => {
    const r = parseMediaUrl("https://example.com/song.mp3");
    expect(r.kind).toBe("direct_http");
  });
});