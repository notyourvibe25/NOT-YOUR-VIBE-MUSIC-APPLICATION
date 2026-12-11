import type { Playlist, Track } from "@/lib/music/types";

export type MissingTrackReference = {
  id?: string;
  uri?: string;
  title?: string;
  artist?: string;
  filename?: string;
};

export type PlaylistBackup = {
  format: "not-your-vibe-playlists";
  version: 1;
  exportedAt: string;
  playlists: Array<{
    name: string;
    createdAt?: number;
    tracks: Array<{
      id?: string;
      uri?: string;
      title?: string;
      artist?: string;
      album?: string;
      filename?: string;
    }>;
  }>;
};

export type RestoredPlaylist = Playlist & { missingTracks?: MissingTrackReference[] };

function textField(record: Record<string, unknown>, key: string): string | undefined {
  const value = record[key];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function playlistFingerprint(
  name: string,
  trackIds: readonly string[],
  missing: readonly MissingTrackReference[] = [],
): string {
  const missingKey = missing
    .map((ref) => [ref.id, ref.uri, ref.filename, ref.title, ref.artist]
      .map((value) => typeof value === "string" ? value.trim().toLocaleLowerCase() : "")
      .join("\u001f"))
    .sort()
    .join("\u001e");
  return `${name.trim().toLocaleLowerCase()}|${[...trackIds].sort().join(",")}|${missingKey}`;
}

export function createPlaylistBackup(
  playlists: readonly Playlist[],
  tracks: readonly Track[],
  exportedAt = new Date(),
): PlaylistBackup {
  const byId = new Map(tracks.map((track) => [track.id, track]));
  return {
    format: "not-your-vibe-playlists",
    version: 1,
    exportedAt: exportedAt.toISOString(),
    playlists: playlists.map((playlist) => ({
      name: playlist.name,
      createdAt: playlist.createdAt,
      tracks: [
        ...[...new Set(playlist.trackIds)].map((id) => {
          const track = byId.get(id);
          return track ? {
            id: track.id,
            title: track.title,
            artist: track.artist,
            album: track.album,
            filename: track.filename,
          } : { id };
        }),
        ...(playlist.missingTracks ?? []).map((track) => ({
          ...(typeof track.id === "string" ? { id: track.id } : {}),
          ...(typeof track.title === "string" ? { title: track.title } : {}),
          ...(typeof track.artist === "string" ? { artist: track.artist } : {}),
          ...(typeof track.filename === "string" ? { filename: track.filename } : {}),
        })),
      ],
    })),
  };
}

export function restorePlaylistBackup(
  value: unknown,
  existingTracks: readonly Track[],
  existingPlaylists: readonly Playlist[],
  createId: (index: number) => string = (index) => `restored:${Date.now()}:${index}`,
): RestoredPlaylist[] {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Backup must be a JSON object.");
  }
  const backup = value as Partial<PlaylistBackup>;
  if (backup.format !== "not-your-vibe-playlists" || backup.version !== 1 || !Array.isArray(backup.playlists)) {
    throw new Error("This is not a supported NOT YOUR VIBE MUSIC playlist backup.");
  }
  const byId = new Map(existingTracks.map((track) => [track.id, track]));
  const byUri = new Map(existingTracks.map((track) => [track.uri, track]));
  const byFilename = new Map(existingTracks.filter((track) => track.filename).map((track) => [track.filename!.toLocaleLowerCase(), track]));
  const known = new Set(existingPlaylists.map((playlist) => playlistFingerprint(
    playlist.name,
    playlist.trackIds,
    playlist.missingTracks ?? [],
  )));
  const restored: RestoredPlaylist[] = [];
  backup.playlists.forEach((candidate, index) => {
    if (!candidate || typeof candidate.name !== "string" || !Array.isArray(candidate.tracks)) return;
    const trackIds: string[] = [];
    const missingTracks: MissingTrackReference[] = [];
    const seenIds = new Set<string>();
    for (const rawRef of candidate.tracks as unknown[]) {
      if (!rawRef || typeof rawRef !== "object" || Array.isArray(rawRef)) continue;
      const record = rawRef as Record<string, unknown>;
      const ref: MissingTrackReference & { album?: string } = {
        ...(textField(record, "id") ? { id: textField(record, "id") } : {}),
        ...(textField(record, "uri") ? { uri: textField(record, "uri") } : {}),
        ...(textField(record, "title") ? { title: textField(record, "title") } : {}),
        ...(textField(record, "artist") ? { artist: textField(record, "artist") } : {}),
        ...(textField(record, "album") ? { album: textField(record, "album") } : {}),
        ...(textField(record, "filename") ? { filename: textField(record, "filename") } : {}),
      };
      if (!ref.id && !ref.uri && !ref.title) continue;
      const match = (ref.id ? byId.get(ref.id) : undefined)
        ?? (ref.uri ? byUri.get(ref.uri) : undefined)
        ?? (ref.filename ? byFilename.get(ref.filename.toLocaleLowerCase()) : undefined)
        ?? (ref.title ? existingTracks.find((track) => track.title.toLocaleLowerCase() === ref.title!.toLocaleLowerCase()
          && (!ref.artist || track.artist.toLocaleLowerCase() === ref.artist.toLocaleLowerCase())
          && (!ref.album || track.album.toLocaleLowerCase() === ref.album!.toLocaleLowerCase())) : undefined);
      if (match) {
        if (!seenIds.has(match.id)) {
          seenIds.add(match.id);
          trackIds.push(match.id);
        }
      } else {
        missingTracks.push({
          ...(ref.id ? { id: ref.id } : {}),
          ...(ref.uri ? { uri: ref.uri } : {}),
          ...(ref.title ? { title: ref.title } : {}),
          ...(ref.artist ? { artist: ref.artist } : {}),
          ...(ref.filename ? { filename: ref.filename } : {}),
        });
      }
    }
    const name = candidate.name.trim() || `Restored playlist ${index + 1}`;
    const fingerprint = playlistFingerprint(name, trackIds, missingTracks);
    if (known.has(fingerprint)) return;
    known.add(fingerprint);
    restored.push({
      id: createId(index),
      name,
      trackIds,
      createdAt: Number.isFinite(candidate.createdAt) ? Number(candidate.createdAt) : Date.now(),
      ...(missingTracks.length ? { missingTracks } : {}),
    });
  });
  return restored;
}
