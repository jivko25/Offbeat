import * as SQLite from "expo-sqlite";
import { MIGRATIONS, SCHEMA_VERSION } from "./schema";

let db: SQLite.SQLiteDatabase | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync("offbeat.db");
    await db.execAsync(MIGRATIONS);
    await db.runAsync(
      "INSERT OR REPLACE INTO app_meta (key, value) VALUES (?, ?)",
      "schema_version",
      String(SCHEMA_VERSION),
    );
  }
  return db;
}

export type TrackSource = "device" | "imported" | "downloaded";

export interface TrackRow {
  id: string;
  source: TrackSource;
  title: string;
  artist: string | null;
  album: string | null;
  duration_ms: number | null;
  file_size: number | null;
  uri: string;
  content_uri: string | null;
  date_added: number;
  is_favorite: number;
  skip_reason: string | null;
}

export async function upsertTrack(row: Omit<TrackRow, "is_favorite"> & { is_favorite?: number }) {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO tracks (id, source, title, artist, album, duration_ms, file_size, uri, content_uri, date_added, is_favorite, skip_reason)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, COALESCE(?, 0), ?)
     ON CONFLICT(id) DO UPDATE SET
       title=excluded.title,
       artist=excluded.artist,
       album=excluded.album,
       duration_ms=excluded.duration_ms,
       file_size=excluded.file_size,
       uri=excluded.uri,
       content_uri=excluded.content_uri,
       skip_reason=excluded.skip_reason`,
    row.id,
    row.source,
    row.title,
    row.artist,
    row.album,
    row.duration_ms,
    row.file_size,
    row.uri,
    row.content_uri,
    row.date_added,
    row.is_favorite ?? 0,
    row.skip_reason,
  );
}

export async function listTracks(filter: {
  source?: TrackSource;
  favoritesOnly?: boolean;
  query?: string;
}): Promise<TrackRow[]> {
  const database = await getDb();
  const clauses: string[] = [];
  const args: (string | number)[] = [];

  if (filter.source) {
    clauses.push("source = ?");
    args.push(filter.source);
  }
  if (filter.favoritesOnly) {
    clauses.push("is_favorite = 1");
  }
  if (filter.query?.trim()) {
    clauses.push("(title LIKE ? OR artist LIKE ?)");
    const q = `%${filter.query.trim()}%`;
    args.push(q, q);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  return database.getAllAsync<TrackRow>(
    `SELECT * FROM tracks ${where} ORDER BY title COLLATE NOCASE ASC`,
    ...args,
  );
}

export async function toggleFavorite(trackId: string): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    `UPDATE tracks SET is_favorite = CASE WHEN is_favorite = 1 THEN 0 ELSE 1 END WHERE id = ?`,
    trackId,
  );
}

export async function createPlaylist(name: string, trackIds: string[]): Promise<string> {
  const database = await getDb();
  const id = `pl_${Date.now()}`;
  await database.runAsync(
    "INSERT INTO playlists (id, name, created_at) VALUES (?, ?, ?)",
    id,
    name,
    Date.now(),
  );
  let pos = 0;
  for (const trackId of trackIds) {
    await database.runAsync(
      "INSERT INTO playlist_tracks (playlist_id, track_id, position) VALUES (?, ?, ?)",
      id,
      trackId,
      pos++,
    );
  }
  return id;
}

export async function listPlaylists(): Promise<{ id: string; name: string; created_at: number; track_count: number }[]> {
  const database = await getDb();
  return database.getAllAsync(
    `SELECT p.id, p.name, p.created_at, COUNT(pt.track_id) as track_count
     FROM playlists p
     LEFT JOIN playlist_tracks pt ON pt.playlist_id = p.id
     GROUP BY p.id
     ORDER BY p.created_at DESC`,
  );
}

export async function getAppMeta(key: string): Promise<string | null> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ value: string }>(
    "SELECT value FROM app_meta WHERE key = ?",
    key,
  );
  return row?.value ?? null;
}

export async function setAppMeta(key: string, value: string): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    "INSERT OR REPLACE INTO app_meta (key, value) VALUES (?, ?)",
    key,
    value,
  );
}

export async function getPlaylistTracks(playlistId: string): Promise<TrackRow[]> {
  const database = await getDb();
  return database.getAllAsync<TrackRow>(
    `SELECT t.* FROM tracks t
     INNER JOIN playlist_tracks pt ON pt.track_id = t.id
     WHERE pt.playlist_id = ?
     ORDER BY pt.position ASC`,
    playlistId,
  );
}