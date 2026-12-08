export type Track = {
  id: string;
  uri: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  source: "device" | "import";
};

export type Playlist = {
  id: string;
  name: string;
  trackIds: string[];
  createdAt: number;
};

export type LibraryPermission = "unknown" | "granted" | "denied" | "unsupported";
