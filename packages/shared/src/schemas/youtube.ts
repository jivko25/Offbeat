import { z } from "zod";

export const youtubeSearchQuerySchema = z.object({
  q: z.string().min(1).max(200),
});

export const youtubeSearchItemSchema = z.object({
  videoId: z.string(),
  title: z.string(),
  channelTitle: z.string(),
  thumbnailUrl: z.string().url().optional(),
});

export const youtubeSearchResponseSchema = z.object({
  items: z.array(youtubeSearchItemSchema),
});

export const youtubeDownloadRequestSchema = z.object({
  videoId: z.string().min(6),
  title: z.string().optional(),
});

export const downloadJobSchema = z.object({
  id: z.string(),
  status: z.enum(["queued", "downloading", "completed", "failed"]),
  progress: z.number().min(0).max(100),
  error: z.string().optional().nullable(),
  downloadUrl: z.string().url().optional().nullable(),
  title: z.string().optional(),
});

export type YoutubeSearchItem = z.infer<typeof youtubeSearchItemSchema>;
export type DownloadJob = z.infer<typeof downloadJobSchema>;