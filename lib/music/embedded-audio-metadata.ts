import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

import type { Track } from "./types";

export type EmbeddedAudioMetadata = Partial<Pick<
  Track,
  "title" | "artist" | "album" | "albumArtist" | "genre" | "trackNumber" | "year" | "artworkUri"
>>;

export type EmbeddedMetadataState = "read" | "empty" | "unavailable";
export type EmbeddedMetadataRead = {
  state: EmbeddedMetadataState;
  metadata: EmbeddedAudioMetadata;
};

type LocalAudioMetadataModule = {
  readMetadata(uri: string): Promise<unknown>;
};

const nativeModule = Platform.OS === "android"
  ? requireOptionalNativeModule<LocalAudioMetadataModule>("LocalAudioMetadata")
  : null;

function cleanText(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const result = value.trim();
  return result && result.length <= 512 ? result : undefined;
}

function parseMetadata(value: unknown): EmbeddedAudioMetadata {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const raw = value as Record<string, unknown>;
  const metadata: EmbeddedAudioMetadata = {};
  for (const key of ["title", "artist", "album", "albumArtist", "genre"] as const) {
    const text = cleanText(raw[key]);
    if (text) metadata[key] = text;
  }
  for (const key of ["trackNumber", "year"] as const) {
    const number = raw[key];
    if (typeof number === "number" && Number.isInteger(number) && number > 0 && number <= 99999) {
      metadata[key] = number;
    }
  }
  const artworkUri = cleanText(raw.artworkUri);
  if (artworkUri?.startsWith("file://")) metadata.artworkUri = artworkUri;
  return metadata;
}

export async function readEmbeddedAudioMetadata(uri: string): Promise<EmbeddedMetadataRead> {
  if (!nativeModule || !(uri.startsWith("content://") || uri.startsWith("file://"))) {
    return { state: "unavailable", metadata: {} };
  }
  try {
    const metadata = parseMetadata(await nativeModule.readMetadata(uri));
    return {
      state: Object.keys(metadata).length ? "read" : "empty",
      metadata,
    };
  } catch {
    return { state: "unavailable", metadata: {} };
  }
}
