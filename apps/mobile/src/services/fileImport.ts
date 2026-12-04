import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import { upsertTrack } from "../db/database";

const AUDIO_MIME = [
  "audio/mpeg",
  "audio/mp4",
  "audio/x-m4a",
  "audio/flac",
  "audio/ogg",
  "audio/wav",
];

export async function pickAndImportAudio(): Promise<number> {
  const result = await DocumentPicker.getDocumentAsync({
    type: AUDIO_MIME,
    copyToCacheDirectory: true,
    multiple: true,
  });

  if (result.canceled) return 0;

  let count = 0;
  for (const file of result.assets) {
    const id = `import_${await checksumHint(file.uri)}`;
    const name = file.name.replace(/\.[^.]+$/, "");
    await upsertTrack({
      id,
      source: "imported",
      title: name,
      artist: null,
      album: null,
      duration_ms: null,
      file_size: file.size ?? null,
      uri: file.uri,
      content_uri: file.uri,
      date_added: Date.now(),
      skip_reason: null,
    });
    count += 1;
  }
  return count;
}

async function checksumHint(uri: string): Promise<string> {
  try {
    const info = await FileSystem.getInfoAsync(uri);
    return `${info.exists ? info.size : 0}_${uri.slice(-24)}`;
  } catch {
    return uri.slice(-32);
  }
}