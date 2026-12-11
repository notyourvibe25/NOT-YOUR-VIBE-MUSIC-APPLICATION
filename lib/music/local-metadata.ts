import type { Track } from "@/lib/music/types";

type EditableMetadataKey = "title" | "artist" | "album" | "albumArtist" | "genre" | "trackNumber" | "year";
export type TrackMetadataUpdate = Omit<Partial<Pick<Track, EditableMetadataKey>>, "trackNumber" | "year"> & {
  trackNumber?: number | null;
  year?: number | null;
};

export type LocalTrackMetadata = Partial<Pick<Track, EditableMetadataKey>>;

export function applyLocalMetadataUpdate(
  baseTrack: Track,
  currentOverride: LocalTrackMetadata | undefined,
  update: TrackMetadataUpdate,
): { track: Track; override: LocalTrackMetadata } {
  const override: LocalTrackMetadata = { ...currentOverride };
  for (const key of ["title", "artist", "album", "albumArtist", "genre"] as const) {
    const value = update[key];
    if (typeof value === "string") {
      if (value.trim()) override[key] = value.trim();
      else delete override[key];
    }
  }
  for (const key of ["trackNumber", "year"] as const) {
    const value = update[key];
    if (value === null) delete override[key];
    else if (typeof value === "number" && Number.isSafeInteger(value) && value >= 0) override[key] = value;
  }
  return { track: { ...baseTrack, ...override }, override };
}
