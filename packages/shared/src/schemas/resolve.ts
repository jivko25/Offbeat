import { z } from "zod";

export const resolveUrlRequestSchema = z.object({
  url: z.string().min(1),
});

export const resolveTrackSchema = z.object({
  externalId: z.string(),
  title: z.string(),
  artist: z.string().optional(),
  durationMs: z.number().int().nonnegative().optional(),
  thumbnailUrl: z.string().url().optional().nullable(),
  previewUrl: z.string().url().optional().nullable(),
});

export const resolveUrlResponseSchema = z.object({
  provider: z.enum(["youtube", "spotify", "http", "unknown"]),
  kind: z.string(),
  title: z.string(),
  externalId: z.string().nullable(),
  thumbnailUrl: z.string().url().optional().nullable(),
  tracks: z.array(resolveTrackSchema),
  metadataOnly: z.literal(true),
  message: z.string().optional(),
});

export type ResolveUrlRequest = z.infer<typeof resolveUrlRequestSchema>;
export type ResolveUrlResponse = z.infer<typeof resolveUrlResponseSchema>;