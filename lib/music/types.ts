export type Track = {
  id: string;
  uri: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  source: "device" | "import";
  filename?: string;
  dateAdded?: number;
  albumArtist?: string;
  genre?: string;
  trackNumber?: number;
  year?: number;
  artworkUri?: string;
  embeddedMetadataState?: "read" | "empty" | "unavailable";
};

export type Playlist = {
  id: string;
  name: string;
  trackIds: string[];
  createdAt: number;
  missingTracks?: Array<{
    id?: string;
    uri?: string;
    title?: string;
    artist?: string;
    filename?: string;
  }>;
};

export type LibraryPermission =
  | "unknown"
  | "granted"
  | "denied"
  | "unsupported";
