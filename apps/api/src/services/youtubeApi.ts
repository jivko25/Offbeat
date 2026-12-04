import type { YoutubeSearchItem } from "@offbeat/shared";

const YT_SEARCH = "https://www.googleapis.com/youtube/v3/search";

interface YtSearchResponse {
  items?: {
    id: { videoId?: string };
    snippet: {
      title: string;
      channelTitle: string;
      thumbnails?: { medium?: { url?: string } };
    };
  }[];
}

export async function searchYoutubeVideos(query: string): Promise<YoutubeSearchItem[]> {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) {
    throw new Error("YOUTUBE_API_KEY_MISSING");
  }

  const url = new URL(YT_SEARCH);
  url.searchParams.set("part", "snippet");
  url.searchParams.set("type", "video");
  url.searchParams.set("maxResults", "15");
  url.searchParams.set("q", query);
  url.searchParams.set("key", key);

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`YOUTUBE_API_ERROR:${res.status}`);
  }

  const data = (await res.json()) as YtSearchResponse;
  const items: YoutubeSearchItem[] = [];
  for (const item of data.items ?? []) {
    const videoId = item.id.videoId;
    if (!videoId) continue;
    const row: YoutubeSearchItem = {
      videoId,
      title: item.snippet.title,
      channelTitle: item.snippet.channelTitle,
    };
    const thumb = item.snippet.thumbnails?.medium?.url;
    if (thumb) row.thumbnailUrl = thumb;
    items.push(row);
  }
  return items;
}