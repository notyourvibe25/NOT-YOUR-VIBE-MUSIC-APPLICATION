import { getTrackFolder } from "./track-info";
import type { Track } from "./types";

export type LibraryBrowseCategory = "Artists" | "Albums" | "Folders" | "Genres";

export type LibraryBrowseGroup = {
  key: string;
  label: string;
  detail?: string;
  tracks: Track[];
};

export type LibraryBrowseResult = {
  groups: LibraryBrowseGroup[];
  unavailableCount: number;
};

function normalize(value: string): string {
  return value.trim().normalize("NFKC").toLocaleLowerCase();
}

function displayValue(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed && normalize(trimmed) !== normalize(fallback) ? trimmed : fallback;
}

function albumArtist(track: Track): string | undefined {
  const value = displayValue(track.albumArtist ?? track.artist, "Unknown artist");
  return value === "Unknown artist" ? undefined : value;
}

function compareTrackDiscography(a: Track, b: Track): number {
  const albumOrder = a.album.localeCompare(b.album, undefined, { sensitivity: "base" });
  if (albumOrder) return albumOrder;
  const numberA = a.trackNumber ?? Number.MAX_SAFE_INTEGER;
  const numberB = b.trackNumber ?? Number.MAX_SAFE_INTEGER;
  return numberA - numberB || a.title.localeCompare(b.title, undefined, { sensitivity: "base" });
}

export function groupLibraryTracks(
  tracks: Track[],
  category: LibraryBrowseCategory,
): LibraryBrowseResult {
  const groups = new Map<string, LibraryBrowseGroup>();
  let unavailableCount = 0;

  for (const track of tracks) {
    let groupKey: string;
    let label: string;
    let detail: string | undefined;

    if (category === "Artists") {
      label = displayValue(track.artist, "Unknown artist");
      groupKey = `artist:${normalize(label)}`;
    } else if (category === "Albums") {
      label = displayValue(track.album, "Unknown album");
      detail = albumArtist(track);
      groupKey = `album:${normalize(label)}\u0000${normalize(detail ?? "")}`;
    } else if (category === "Genres") {
      label = displayValue(track.genre, "Genre not set");
      groupKey = `genre:${normalize(label)}`;
    } else {
      const folder = getTrackFolder(track);
      if (!folder) {
        unavailableCount += 1;
        continue;
      }
      label = folder.split(/[\\/]/).filter(Boolean).at(-1) || folder;
      detail = folder;
      groupKey = `folder:${normalize(folder)}`;
    }

    const existing = groups.get(groupKey);
    if (existing) existing.tracks.push(track);
    else groups.set(groupKey, { key: groupKey, label, detail, tracks: [track] });
  }

  const sortedGroups = [...groups.values()]
    .map((group) => ({
      ...group,
      tracks: [...group.tracks].sort(category === "Albums" ? compareTrackDiscography : (a, b) =>
        a.title.localeCompare(b.title, undefined, { sensitivity: "base" }),
      ),
    }))
    .sort((a, b) =>
      a.label.localeCompare(b.label, undefined, { sensitivity: "base" })
      || (a.detail ?? "").localeCompare(b.detail ?? "", undefined, { sensitivity: "base" }),
    );

  return { groups: sortedGroups, unavailableCount };
}
