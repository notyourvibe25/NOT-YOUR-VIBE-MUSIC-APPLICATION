import AsyncStorage from "@react-native-async-storage/async-storage";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import {
  AssetField,
  MediaType,
  Query,
  getPermissionsAsync,
  requestPermissionsAsync,
} from "expo-media-library";
import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from "expo-audio";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import { Platform } from "react-native";

import type { LibraryPermission, Playlist, Track } from "@/lib/music/types";
import { getMoodForPeriod, getTimePeriod, TIME_PERIODS, type PlayHistoryEntry, type TimeVibeMoods, type TrackFeedback } from "@/lib/music/time-vibe";
import {
  getIndexAfterQueueMove,
  getIndexAfterQueueRemoval,
  insertQueueNext,
  moveQueueItem as moveQueueItemInList,
  removeQueueItem,
} from "@/lib/music/queue";
import { shouldRecordPlay } from "@/lib/music/play-history";
import { parseTrackFilename } from "@/lib/music/music-utils";
import { parseLyrics } from "@/lib/music/lyrics";
import { applyLocalMetadataUpdate, type TrackMetadataUpdate } from "@/lib/music/local-metadata";
import { readEmbeddedAudioMetadata } from "@/lib/music/embedded-audio-metadata";
import { applyEmbeddedAudioMetadata } from "@/lib/music/embedded-metadata-merge";
import { createPlaylistBackup, restorePlaylistBackup } from "@/lib/music/playlist-backup";
import { buildDiscoveryName, rankSmartShuffle } from "@/lib/music/smart-shuffle";

const STORAGE_KEYS = {
  favorites: "nyv:favorites:v1",
  playlists: "nyv:playlists:v1",
  metadataOverrides: "nyv:metadata-overrides:v1",
  lyrics: "nyv:lyrics:v1",
  imports: "nyv:imports:v1",
  history: "nyv:history:v1",
  playHistory: "nyv:play-history:v1",
  playCounts: "nyv:play-counts:v1",
  searches: "nyv:searches:v1",
  playback: "nyv:playback:v1",
  feedback: "nyv:track-feedback:v1",
};
const SCAN_PAGE_SIZE = 200;
const PLAY_HISTORY_LIMIT = 100;
const RECENT_SEARCH_LIMIT = 8;
const TIMESTAMPED_HISTORY_LIMIT = 200;
const MAX_PLAYLIST_BACKUP_BYTES = 5 * 1024 * 1024;
const MAX_LYRICS_BYTES = 2 * 1024 * 1024;

async function readPickedLocalText(uri: string, maxBytes: number, declaredSize?: number): Promise<string> {
  if (!/^(file|content):\/\//i.test(uri)) {
    throw new Error("Choose a local file from the system file picker.");
  }
  const info = await FileSystem.getInfoAsync(uri).catch(() => null);
  const verifiedSize = info?.exists && typeof info.size === "number" ? info.size : declaredSize;
  if (typeof verifiedSize !== "number") {
    throw new Error("Could not verify the selected file size. Choose a local file with available size information.");
  }
  if (verifiedSize > maxBytes) {
    throw new Error("The selected file is too large to import.");
  }
  const content = await FileSystem.readAsStringAsync(uri);
  if (content.length > maxBytes) throw new Error("The selected file is too large to import.");
  return content;
}

async function getCurrentLocalMood(): Promise<string> {
  const period = getTimePeriod(new Date());
  const fallback = getMoodForPeriod(period);
  try {
    const raw = await AsyncStorage.getItem("nyv:time-vibe-moods:v1");
    if (!raw) return fallback;
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value)) return fallback;
    const moods: TimeVibeMoods = {};
    for (const key of TIME_PERIODS) {
      const mood = (value as Record<string, unknown>)[key];
      if (typeof mood === "string" && mood.trim()) moods[key] = mood.trim().slice(0, 80);
    }
    return getMoodForPeriod(period, moods);
  } catch {
    return fallback;
  }
}

type RepeatMode = "off" | "all" | "one";
type SavedPlayback = {
  queue: Track[];
  queueIndex: number;
  shuffleEnabled: boolean;
  repeatMode: RepeatMode;
};

export type LocalLyrics = { filename: string; content: string; offsetMs: number };

function isStoredTrack(value: unknown): value is Track {
  if (!value || typeof value !== "object") return false;
  const track = value as Partial<Track>;
  return typeof track.id === "string" && !!track.id.trim()
    && typeof track.uri === "string" && !!track.uri.trim()
    && typeof track.title === "string" && typeof track.artist === "string"
    && typeof track.album === "string";
}

function sanitizePlayHistory(value: unknown): PlayHistoryEntry[] {
  if (!Array.isArray(value)) return [];
  return value.filter((entry): entry is PlayHistoryEntry =>
    !!entry && typeof entry === "object"
    && typeof entry.trackId === "string" && !!entry.trackId.trim()
    && typeof entry.playedAt === "number" && Number.isFinite(entry.playedAt),
  ).slice(0, TIMESTAMPED_HISTORY_LIMIT);
}

function sanitizeFeedback(value: unknown): TrackFeedback {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value).filter((entry): entry is [string, number] =>
      typeof entry[1] === "number" && Number.isFinite(entry[1])
      && (entry[1] === -1 || entry[1] === 0 || entry[1] === 1),
    ),
  );
}

type MusicContextValue = {
  tracks: Track[];
  deviceTracks: Track[];
  favorites: string[];
  playlists: Playlist[];
  history: string[];
  playHistory: PlayHistoryEntry[];
  playCounts: Record<string, number>;
  trackFeedback: TrackFeedback;
  lyricsByTrack: Record<string, LocalLyrics>;
  recentSearches: string[];
  permission: LibraryPermission;
  isScanning: boolean;
  isImporting: boolean;
  libraryError: string | null;
  currentTrack: Track | null;
  queue: Track[];
  queueIndex: number;
  shuffleEnabled: boolean;
  repeatMode: RepeatMode;
  playback: {
    playing: boolean;
    currentTime: number;
    duration: number;
    loaded: boolean;
  };
  scanDeviceMusic: () => Promise<void>;
  importAudio: () => Promise<void>;
  playTrack: (track: Track, from?: Track[]) => void;
  playShuffled: (from: Track[]) => void;
  togglePlayback: () => void;
  playNext: () => void;
  playPrevious: () => void;
  toggleShuffle: () => void;
  cycleRepeatMode: () => void;
  seekTo: (seconds: number) => void;
  addToQueue: (track: Track) => void;
  playNextInQueue: (track: Track) => void;
  removeFromQueue: (index: number) => void;
  moveQueueItem: (from: number, to: number) => void;
  clearQueue: () => void;
  playFromQueue: (index: number) => void;
  toggleFavorite: (trackId: string) => void;
  setTrackFeedback: (trackId: string, value: 1 | -1) => void;
  isFavorite: (trackId: string) => boolean;
  createPlaylist: (name: string, trackIds?: string[]) => Playlist | null;
  renamePlaylist: (playlistId: string, name: string) => void;
  deletePlaylist: (playlistId: string) => void;
  addTrackToPlaylist: (playlistId: string, trackId: string) => void;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => void;
  recordSearch: (search: string) => void;
  clearRecentSearches: () => void;
  saveTrackMetadata: (trackId: string, metadata: TrackMetadataUpdate) => void;
  importLyricsForTrack: (trackId: string) => Promise<void>;
  removeLyricsForTrack: (trackId: string) => void;
  adjustLyricsOffset: (trackId: string, amountMs: number) => void;
  exportPlaylists: () => Promise<boolean>;
  importPlaylists: () => Promise<number>;
  playSmartShuffle: (source?: Track[]) => Promise<void>;
  createDiscoveryPlaylist: (prefix?: string) => Promise<Playlist | null>;
};

const MusicContext = createContext<MusicContextValue | null>(null);

async function loadJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

async function saveJson(key: string, value: unknown) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The current session remains usable if local storage is temporarily unavailable.
  }
}

function NativeMusicProvider({ children }: PropsWithChildren) {
  const [deviceTracks, setDeviceTracks] = useState<Track[]>([]);
  const [importedTracks, setImportedTracks] = useState<Track[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [playHistory, setPlayHistory] = useState<PlayHistoryEntry[]>([]);
  const [playCounts, setPlayCounts] = useState<Record<string, number>>({});
  const [trackFeedback, setTrackFeedbackState] = useState<TrackFeedback>({});
  const [metadataOverrides, setMetadataOverrides] = useState<Record<string, Partial<Track>>>({});
  const [lyricsByTrack, setLyricsByTrack] = useState<Record<string, LocalLyrics>>({});
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [permission, setPermission] = useState<LibraryPermission>("unknown");
  const [isScanning, setIsScanning] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [libraryError, setLibraryError] = useState<string | null>(null);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [queue, setQueue] = useState<Track[]>([]);
  const [queueIndex, setQueueIndex] = useState(-1);
  const [queueRestored, setQueueRestored] = useState(false);
  const [shuffleEnabled, setShuffleEnabled] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>("off");
  const historyRef = useRef<string[]>([]);
  const playCountsRef = useRef<Record<string, number>>({});
  const recordedThisTrackRef = useRef(false);
  const playSessionElapsedRef = useRef(0);
  const playSessionStartedAtRef = useRef(0);
  const isScanningRef = useRef(false);
  const tracks = useMemo(() => {
    const byId = new Map<string, Track>();
    [...deviceTracks, ...importedTracks].forEach((track) =>
      byId.set(track.id, { ...track, ...metadataOverrides[track.id] }),
    );
    return [...byId.values()];
  }, [deviceTracks, importedTracks, metadataOverrides]);

  const player = useAudioPlayer(null, { updateInterval: 500 });
  const playerStatus = useAudioPlayerStatus(player);

  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: "doNotMix",
      shouldPlayInBackground: true,
    });
  }, []);

  useEffect(() => {
    if (!currentTrack) {
      player.setActiveForLockScreen(false);
      return;
    }
    player.setActiveForLockScreen(true, {
      title: currentTrack.title,
      artist: currentTrack.artist,
      albumTitle: currentTrack.album,
    });
  }, [currentTrack, player]);

  const scanDeviceMusic = useCallback(async () => {
    if (Platform.OS === "web") {
      setPermission("unsupported");
      setLibraryError(
        "The web preview cannot access Android music files. Open the app on an Android device.",
      );
      return;
    }
    if (isScanningRef.current) return;
    isScanningRef.current = true;
    setIsScanning(true);
    setLibraryError(null);
    try {
      const access = await requestPermissionsAsync(false, ["audio"]);
      if (!access.granted) {
        setPermission("denied");
        setLibraryError(
          "Music library access is denied. Allow audio access in Settings or choose an audio file.",
        );
        return;
      }
      setPermission("granted");

      const assets = [] as Awaited<ReturnType<Query["exe"]>>;
      let offset = 0;
      while (true) {
        const page = await new Query()
          .eq(AssetField.MEDIA_TYPE, MediaType.AUDIO)
          .orderBy(AssetField.CREATION_TIME)
          .limit(SCAN_PAGE_SIZE)
          .offset(offset)
          .exe();
        if (!page.length) break;
        assets.push(...page);
        offset += page.length;
        if (page.length < SCAN_PAGE_SIZE) break;
      }

      const found: Track[] = [];
      const seen = new Set<string>();
      for (let start = 0; start < assets.length; start += 16) {
        const batch = assets.slice(start, start + 16);
        const resolved = await Promise.allSettled(
          batch.map(async (asset) => {
            const info = await asset.getInfo();
            const filename = info.filename || "Unknown track";
            const parsed = parseTrackFilename(filename);
            const baseTrack = {
              id: `device:${asset.id}`,
              uri: info.uri,
              title: parsed.title,
              artist: parsed.artist,
              album: "Unknown album",
              duration: info.duration ?? 0,
              source: "device" as const,
              filename,
              dateAdded: info.creationTime ?? undefined,
            } satisfies Track;
            const embedded = await readEmbeddedAudioMetadata(info.uri);
            return applyEmbeddedAudioMetadata(baseTrack, embedded);
          }),
        );
        for (const result of resolved) {
          if (result.status !== "fulfilled" || !result.value.uri) continue;
          const track = result.value;
          const dedupeKey = track.id || track.uri;
          if (seen.has(dedupeKey)) continue;
          seen.add(dedupeKey);
          found.push(track);
        }
      }
      setDeviceTracks(found);
    } catch {
      setLibraryError(
        "Could not read the music library. Check access and try scanning again.",
      );
    } finally {
      isScanningRef.current = false;
      setIsScanning(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      const [
        savedFavorites,
        savedPlaylists,
        savedImports,
        savedHistory,
        savedPlayCounts,
        savedSearches,
        savedPlayHistory,
        savedPlayback,
        savedFeedback,
        savedMetadata,
        savedLyrics,
      ] = await Promise.all([
        loadJson<string[]>(STORAGE_KEYS.favorites, []),
        loadJson<Playlist[]>(STORAGE_KEYS.playlists, []),
        loadJson<Track[]>(STORAGE_KEYS.imports, []),
        loadJson<string[]>(STORAGE_KEYS.history, []),
        loadJson<Record<string, number>>(STORAGE_KEYS.playCounts, {}),
        loadJson<string[]>(STORAGE_KEYS.searches, []),
        loadJson<unknown>(STORAGE_KEYS.playHistory, []),
        loadJson<unknown>(STORAGE_KEYS.playback, null),
        loadJson<unknown>(STORAGE_KEYS.feedback, {}),
        loadJson<unknown>(STORAGE_KEYS.metadataOverrides, {}),
        loadJson<unknown>(STORAGE_KEYS.lyrics, {}),
      ]);
      if (!active) return;
      const safeHistory = Array.isArray(savedHistory)
        ? savedHistory.filter((id): id is string => typeof id === "string")
        : [];
      const safePlayCounts = savedPlayCounts && typeof savedPlayCounts === "object"
        ? Object.fromEntries(
            Object.entries(savedPlayCounts).filter((entry): entry is [string, number] =>
              typeof entry[1] === "number" && Number.isFinite(entry[1]) && entry[1] >= 0,
            ),
          )
        : {};
      const playback = savedPlayback && typeof savedPlayback === "object"
        ? savedPlayback as Partial<SavedPlayback>
        : {};
      const restoredQueue = Array.isArray(playback.queue)
        ? playback.queue.filter(isStoredTrack)
        : [];
      const restoredIndex = Number.isInteger(playback.queueIndex)
        && (playback.queueIndex as number) >= 0
        && (playback.queueIndex as number) < restoredQueue.length
        ? playback.queueIndex as number
        : -1;
      historyRef.current = safeHistory;
      playCountsRef.current = safePlayCounts;
      setFavorites(Array.isArray(savedFavorites)
        ? savedFavorites.filter((id): id is string => typeof id === "string")
        : []);
      setPlaylists(savedPlaylists);
      setImportedTracks(savedImports);
      setHistory(safeHistory);
      setPlayCounts(safePlayCounts);
      setPlayHistory(sanitizePlayHistory(savedPlayHistory));
      setTrackFeedbackState(sanitizeFeedback(savedFeedback));
      setMetadataOverrides(
        savedMetadata && typeof savedMetadata === "object" && !Array.isArray(savedMetadata)
          ? savedMetadata as Record<string, Partial<Track>>
          : {},
      );
      setLyricsByTrack(
        savedLyrics && typeof savedLyrics === "object" && !Array.isArray(savedLyrics)
          ? Object.fromEntries(Object.entries(savedLyrics).filter(([, value]) =>
              !!value && typeof value === "object"
              && typeof (value as LocalLyrics).filename === "string"
              && typeof (value as LocalLyrics).content === "string"
              && Number.isFinite((value as LocalLyrics).offsetMs),
            )) as Record<string, LocalLyrics>
          : {},
      );
      setRecentSearches(Array.isArray(savedSearches)
        ? savedSearches.filter((search): search is string => typeof search === "string")
        : []);
      setQueue(restoredQueue);
      setQueueIndex(restoredIndex);
      setShuffleEnabled(playback.shuffleEnabled === true);
      setRepeatMode(
        playback.repeatMode === "all" || playback.repeatMode === "one"
          ? playback.repeatMode
          : "off",
      );
      setQueueRestored(true);
      if (Platform.OS === "web") {
        setPermission("unsupported");
        return;
      }
      try {
        const access = await getPermissionsAsync(false, ["audio"]);
        if (!active) return;
        setPermission(
          access.granted
            ? "granted"
            : access.canAskAgain
              ? "unknown"
              : "denied",
        );
        if (access.granted) void scanDeviceMusic();
      } catch {
        if (active) setPermission("unknown");
      }
    };
    void hydrate();
    return () => {
      active = false;
    };
  }, [scanDeviceMusic]);

  useEffect(() => {
    if (!queueRestored) return;
    const saved: SavedPlayback = { queue, queueIndex, shuffleEnabled, repeatMode };
    void saveJson(STORAGE_KEYS.playback, saved);
    void saveJson(STORAGE_KEYS.playHistory, playHistory);
    void saveJson(STORAGE_KEYS.playCounts, playCounts);
    void saveJson(STORAGE_KEYS.feedback, trackFeedback);
  }, [queue, queueIndex, queueRestored, shuffleEnabled, repeatMode, playHistory, playCounts, trackFeedback]);

  const importAudio = useCallback(async () => {
    setIsImporting(true);
    setLibraryError(null);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "audio/*",
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const picked = result.assets[0];
      let stableUri = picked.uri;
      if (Platform.OS !== "web" && FileSystem.documentDirectory) {
        const folder = `${FileSystem.documentDirectory}music/`;
        await FileSystem.makeDirectoryAsync(folder, {
          intermediates: true,
        }).catch(() => undefined);
        const safeFilename = picked.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const target = `${folder}${Date.now()}-${safeFilename}`;
        await FileSystem.copyAsync({ from: picked.uri, to: target });
        stableUri = target;
      }
      const parsed = parseTrackFilename(picked.name);
      const imported: Track = {
        id: `import:${Date.now()}:${picked.name}`,
        uri: stableUri,
        title: parsed.title,
        artist:
          parsed.artist === "Unknown artist" ? "Your file" : parsed.artist,
        album: "Imported music",
        duration: 0,
        source: "import",
        filename: picked.name,
      };
      const withEmbeddedMetadata = applyEmbeddedAudioMetadata(
        imported,
        await readEmbeddedAudioMetadata(stableUri),
      );
      setImportedTracks((current) => {
        const next = [withEmbeddedMetadata, ...current];
        void saveJson(STORAGE_KEYS.imports, next);
        return next;
      });
    } catch {
      setLibraryError("Could not add that file. Choose another audio file.");
    } finally {
      setIsImporting(false);
    }
  }, []);

  const playTrack = useCallback(
    (track: Track, from: Track[] = tracks) => {
      const sourceQueue = from.length ? from : [track];
      const selectedIndex = sourceQueue.findIndex(
        (item) => item.id === track.id,
      );
      setQueue(sourceQueue);
      setQueueIndex(selectedIndex >= 0 ? selectedIndex : 0);
      recordedThisTrackRef.current = false;
      playSessionElapsedRef.current = 0;
      playSessionStartedAtRef.current = Date.now();
      setCurrentTrack(track);
      try {
        player.replace({ uri: track.uri });
        player.play();
      } catch {
        setLibraryError(
          "This file could not be played. Try importing it again.",
        );
      }
    },
    [player, tracks],
  );

  const playShuffled = useCallback(
    (source: Track[]) => {
      if (!source.length) return;
      const shuffled = [...source];
      for (let index = shuffled.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        [shuffled[index], shuffled[swapIndex]] = [
          shuffled[swapIndex],
          shuffled[index],
        ];
      }
      playTrack(shuffled[0], shuffled);
    },
    [playTrack],
  );

  const playSmartShuffle = useCallback(async (source: Track[] = tracks) => {
    const mood = await getCurrentLocalMood();
    const ranked = rankSmartShuffle(source, {
      favorites,
      history: playHistory,
      playCounts,
      feedback: trackFeedback,
      mood,
    });
    if (ranked[0]) playTrack(ranked[0], ranked);
  }, [favorites, playCounts, playHistory, playTrack, trackFeedback, tracks]);

  const playFromQueue = useCallback(
    (index: number) => {
      const track = queue[index];
      if (!track) return;
      setQueueIndex(index);
      recordedThisTrackRef.current = false;
      playSessionElapsedRef.current = 0;
      playSessionStartedAtRef.current = Date.now();
      setCurrentTrack(track);
      player.replace({ uri: track.uri });
      player.play();
    },
    [player, queue],
  );

  const playNext = useCallback(() => {
    if (queue.length < 1) return;
    if (shuffleEnabled && queue.length > 1) {
      let nextIndex = Math.floor(Math.random() * (queue.length - 1));
      if (nextIndex >= queueIndex) nextIndex += 1;
      playFromQueue(nextIndex);
      return;
    }
    playFromQueue((queueIndex + 1) % queue.length);
  }, [playFromQueue, queue.length, queueIndex, shuffleEnabled]);

  const playPrevious = useCallback(() => {
    if (playerStatus.currentTime > 3) {
      void player.seekTo(0);
      return;
    }
    if (queue.length < 1) return;
    playFromQueue((queueIndex - 1 + queue.length) % queue.length);
  }, [
    player,
    playerStatus.currentTime,
    playFromQueue,
    queue.length,
    queueIndex,
  ]);

  useEffect(() => {
    if (!playerStatus.didJustFinish || !queue.length) return;
    if (repeatMode === "one") {
      void player.seekTo(0);
      player.play();
      return;
    }
    if (queueIndex < queue.length - 1) {
      playFromQueue(queueIndex + 1);
      return;
    }
    if (repeatMode === "all") playFromQueue(0);
    else player.pause();
  }, [
    player,
    playerStatus.didJustFinish,
    playFromQueue,
    queue.length,
    queueIndex,
    repeatMode,
  ]);

  const toggleShuffle = useCallback(
    () => setShuffleEnabled((enabled) => !enabled),
    [],
  );
  const cycleRepeatMode = useCallback(
    () =>
      setRepeatMode((mode) =>
        mode === "off" ? "all" : mode === "all" ? "one" : "off",
      ),
    [],
  );

  const recordPlay = useCallback((track: Track) => {
    if (recordedThisTrackRef.current) return;
    recordedThisTrackRef.current = true;
    const nextHistory = [
      track.id,
      ...historyRef.current.filter((id) => id !== track.id),
    ].slice(0, PLAY_HISTORY_LIMIT);
    historyRef.current = nextHistory;
    setHistory(nextHistory);
    void saveJson(STORAGE_KEYS.history, nextHistory);
    const nextCounts = {
      ...playCountsRef.current,
      [track.id]: (playCountsRef.current[track.id] ?? 0) + 1,
    };
    playCountsRef.current = nextCounts;
    setPlayCounts(nextCounts);
    void saveJson(STORAGE_KEYS.playCounts, nextCounts);
    setPlayHistory((current) => {
      const next = [{ trackId: track.id, playedAt: Date.now() }, ...current]
        .slice(0, TIMESTAMPED_HISTORY_LIMIT);
      void saveJson(STORAGE_KEYS.playHistory, next);
      return next;
    });
  }, []);

  useEffect(() => {
    if (playerStatus.playing) {
      if (!playSessionStartedAtRef.current) {
        playSessionStartedAtRef.current = Date.now();
      }
      return;
    }
    if (playSessionStartedAtRef.current) {
      playSessionElapsedRef.current +=
        (Date.now() - playSessionStartedAtRef.current) / 1000;
      playSessionStartedAtRef.current = 0;
    }
  }, [currentTrack?.id, playerStatus.playing]);

  useEffect(() => {
    if (!currentTrack || !playerStatus.playing || recordedThisTrackRef.current)
      return;
    const elapsed = playSessionElapsedRef.current
      + (playSessionStartedAtRef.current
        ? (Date.now() - playSessionStartedAtRef.current) / 1000
        : 0);
    if (shouldRecordPlay(
      playerStatus.currentTime,
      playerStatus.duration || currentTrack.duration,
      elapsed,
    )) recordPlay(currentTrack);
  }, [
    currentTrack,
    playerStatus.currentTime,
    playerStatus.duration,
    playerStatus.playing,
    recordPlay,
  ]);

  const togglePlayback = useCallback(() => {
    if (!currentTrack) {
      if (queue.length) {
        playFromQueue(queueIndex >= 0 ? queueIndex : 0);
        return;
      }
      const firstTrack = tracks[0];
      if (firstTrack) playTrack(firstTrack, tracks);
      return;
    }
    if (playerStatus.playing) player.pause();
    else player.play();
  }, [currentTrack, player, playerStatus.playing, playTrack, playFromQueue, queue.length, queueIndex, tracks]);

  const seekTo = useCallback(
    (seconds: number) => {
      if (Number.isFinite(seconds)) void player.seekTo(Math.max(0, seconds));
    },
    [player],
  );

  const addToQueue = useCallback(
    (track: Track) => {
      setQueue((current) => {
        const next = [...current, track];
        if (!currentTrack) setQueueIndex(0);
        return next;
      });
    },
    [currentTrack],
  );

  const playNextInQueue = useCallback((track: Track) => {
    if (!currentTrack) {
      playTrack(track, [track, ...queue]);
      return;
    }
    setQueue((current) => insertQueueNext(current, queueIndex, track));
  }, [currentTrack, playTrack, queue, queueIndex]);

  const removeFromQueue = useCallback((index: number) => {
    if (index < 0 || index >= queue.length) return;
    const next = removeQueueItem(queue, index);
    const removedCurrent = index === queueIndex;
    const nextIndex = getIndexAfterQueueRemoval(queueIndex, index, next.length);
    setQueue(next);
    setQueueIndex(nextIndex);
    if (!removedCurrent) return;
    if (next.length && nextIndex >= 0) {
      playTrack(next[nextIndex], next);
    } else {
      player.pause();
      setCurrentTrack(null);
      setQueueIndex(-1);
      recordedThisTrackRef.current = true;
      playSessionStartedAtRef.current = 0;
      playSessionElapsedRef.current = 0;
    }
  }, [playTrack, player, queue, queueIndex]);

  const moveQueueItem = useCallback((from: number, to: number) => {
    setQueue((current) => moveQueueItemInList(current, from, to));
    setQueueIndex((current) => getIndexAfterQueueMove(current, from, to));
  }, []);

  const clearQueue = useCallback(() => {
    player.pause();
    setQueue([]);
    setQueueIndex(-1);
    setCurrentTrack(null);
    recordedThisTrackRef.current = true;
    playSessionStartedAtRef.current = 0;
    playSessionElapsedRef.current = 0;
  }, [player]);

  const setTrackFeedback = useCallback((trackId: string, value: 1 | -1) => {
    if (!trackId || !tracks.some((track) => track.id === trackId)) return;
    setTrackFeedbackState((current) => {
      const next = { ...current };
      if (next[trackId] === value) delete next[trackId];
      else next[trackId] = value;
      void saveJson(STORAGE_KEYS.feedback, next);
      return next;
    });
  }, [tracks]);

  const toggleFavorite = useCallback(
    (trackId: string) => {
      const next = favorites.includes(trackId)
        ? favorites.filter((id) => id !== trackId)
        : [...favorites, trackId];
      setFavorites(next);
      void saveJson(STORAGE_KEYS.favorites, next);
    },
    [favorites],
  );

  const createPlaylist = useCallback(
    (name: string, trackIds: string[] = []) => {
      const cleanName = name.trim();
      if (!cleanName) return null;
      const availableIds = new Set(tracks.map((track) => track.id));
      const playlist: Playlist = {
        id: `playlist:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`,
        name: cleanName,
        trackIds: [...new Set(trackIds)].filter((id) => availableIds.has(id)),
        createdAt: Date.now(),
      };
      const next = [playlist, ...playlists];
      setPlaylists(next);
      void saveJson(STORAGE_KEYS.playlists, next);
      return playlist;
    },
    [playlists, tracks],
  );

  const renamePlaylist = useCallback((playlistId: string, name: string) => {
    const cleanName = name.trim();
    if (!cleanName) return;
    setPlaylists((current) => {
      const next = current.map((playlist) =>
        playlist.id === playlistId
          ? { ...playlist, name: cleanName }
          : playlist,
      );
      void saveJson(STORAGE_KEYS.playlists, next);
      return next;
    });
  }, []);

  const deletePlaylist = useCallback((playlistId: string) => {
    setPlaylists((current) => {
      const next = current.filter((playlist) => playlist.id !== playlistId);
      void saveJson(STORAGE_KEYS.playlists, next);
      return next;
    });
  }, []);

  const addTrackToPlaylist = useCallback(
    (playlistId: string, trackId: string) => {
      const next = playlists.map((playlist) =>
        playlist.id === playlistId && !playlist.trackIds.includes(trackId)
          ? { ...playlist, trackIds: [...playlist.trackIds, trackId] }
          : playlist,
      );
      setPlaylists(next);
      void saveJson(STORAGE_KEYS.playlists, next);
    },
    [playlists],
  );

  const removeTrackFromPlaylist = useCallback(
    (playlistId: string, trackId: string) => {
      const next = playlists.map((playlist) =>
        playlist.id === playlistId
          ? {
              ...playlist,
              trackIds: playlist.trackIds.filter((id) => id !== trackId),
            }
          : playlist,
      );
      setPlaylists(next);
      void saveJson(STORAGE_KEYS.playlists, next);
    },
    [playlists],
  );

  const recordSearch = useCallback((search: string) => {
    const cleanSearch = search.trim();
    if (!cleanSearch) return;
    setRecentSearches((current) => {
      const next = [
        cleanSearch,
        ...current.filter(
          (item) =>
            item.toLocaleLowerCase() !== cleanSearch.toLocaleLowerCase(),
        ),
      ].slice(0, RECENT_SEARCH_LIMIT);
      void saveJson(STORAGE_KEYS.searches, next);
      return next;
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    void saveJson(STORAGE_KEYS.searches, []);
  }, []);

  const saveTrackMetadata = useCallback((trackId: string, metadata: TrackMetadataUpdate) => {
    const baseTrack = [...deviceTracks, ...importedTracks].find((track) => track.id === trackId);
    if (!baseTrack) return;
    const updated = applyLocalMetadataUpdate(baseTrack, metadataOverrides[trackId], metadata);
    const nextOverrides = { ...metadataOverrides };
    if (Object.keys(updated.override).length) nextOverrides[trackId] = updated.override;
    else delete nextOverrides[trackId];
    setMetadataOverrides(nextOverrides);
    void saveJson(STORAGE_KEYS.metadataOverrides, nextOverrides);
    setCurrentTrack((current) => current?.id === trackId ? updated.track : current);
    setQueue((current) => current.map((track) => track.id === trackId ? updated.track : track));
  }, [deviceTracks, importedTracks, metadataOverrides]);

  const importLyricsForTrack = useCallback(async (trackId: string) => {
    if (!tracks.some((track) => track.id === trackId)) return;
    const picked = await DocumentPicker.getDocumentAsync({
      type: ["text/plain", "application/octet-stream", "text/*"],
      copyToCacheDirectory: true,
      multiple: false,
    });
    if (picked.canceled || !picked.assets?.[0]) return;
    const asset = picked.assets[0];
    const content = await readPickedLocalText(asset.uri, MAX_LYRICS_BYTES, asset.size);
    const parsed = parseLyrics(content);
    if (!parsed.lines.length) throw new Error("The selected lyrics file is empty or unsupported.");
    setLyricsByTrack((current) => {
      const next = { ...current, [trackId]: { filename: asset.name, content, offsetMs: 0 } };
      void saveJson(STORAGE_KEYS.lyrics, next);
      return next;
    });
  }, [tracks]);

  const removeLyricsForTrack = useCallback((trackId: string) => {
    setLyricsByTrack((current) => {
      const next = { ...current };
      delete next[trackId];
      void saveJson(STORAGE_KEYS.lyrics, next);
      return next;
    });
  }, []);

  const adjustLyricsOffset = useCallback((trackId: string, amountMs: number) => {
    setLyricsByTrack((current) => {
      const lyric = current[trackId];
      if (!lyric || !Number.isFinite(amountMs)) return current;
      const next = { ...current, [trackId]: { ...lyric, offsetMs: Math.max(-10_000, Math.min(10_000, lyric.offsetMs + amountMs)) } };
      void saveJson(STORAGE_KEYS.lyrics, next);
      return next;
    });
  }, []);

  const exportPlaylists = useCallback(async () => {
    if (Platform.OS !== "android") throw new Error("Playlist backup export currently requires Android storage access.");
    const folder = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
    if (!folder.granted || !folder.directoryUri) return false;
    if (!folder.directoryUri.startsWith("content://")) throw new Error("The selected destination is not an Android local folder.");
    const backup = createPlaylistBackup(playlists, tracks);
    const filename = `nyv-playlists-${new Date().toISOString().slice(0, 10)}.json`;
    const destination = await FileSystem.StorageAccessFramework.createFileAsync(folder.directoryUri, filename, "application/json");
    await FileSystem.writeAsStringAsync(destination, JSON.stringify(backup, null, 2));
    return true;
  }, [playlists, tracks]);

  const importPlaylists = useCallback(async () => {
    const picked = await DocumentPicker.getDocumentAsync({ type: ["application/json", "text/json", "text/plain"], copyToCacheDirectory: true, multiple: false });
    if (picked.canceled || !picked.assets?.[0]) return 0;
    const asset = picked.assets[0];
    const text = await readPickedLocalText(asset.uri, MAX_PLAYLIST_BACKUP_BYTES, asset.size);
    const backup: unknown = JSON.parse(text);
    const restored = restorePlaylistBackup(backup, tracks, playlists, (index) => `playlist:${Date.now()}:${index}:${Math.random().toString(36).slice(2, 7)}`);
    if (!restored.length) return 0;
    const next = [...restored, ...playlists];
    setPlaylists(next);
    await saveJson(STORAGE_KEYS.playlists, next);
    return restored.length;
  }, [playlists, tracks]);

  const createDiscoveryPlaylist = useCallback(async (prefix = "Local Discover") => {
    const mood = await getCurrentLocalMood();
    const ranked = rankSmartShuffle(tracks, {
      favorites,
      history: playHistory,
      playCounts,
      feedback: trackFeedback,
      mood,
      mode: prefix === "Daily Mix" ? "dailyMix" : "discover",
    });
    if (!ranked.length) return null;
    return createPlaylist(buildDiscoveryName(playlists.map((playlist) => playlist.name), new Date(), prefix), ranked.slice(0, 30).map((track) => track.id));
  }, [createPlaylist, favorites, playCounts, playHistory, playlists, trackFeedback, tracks]);

  const value = useMemo<MusicContextValue>(
    () => ({
      tracks,
      deviceTracks,
      favorites,
      playlists,
      history,
      playCounts,
      recentSearches,
      permission,
      isScanning,
      isImporting,
      libraryError,
      currentTrack,
      queue,
      queueIndex,
      shuffleEnabled,
      repeatMode,
      playHistory,
      trackFeedback,
      lyricsByTrack,
      playback: {
        playing: playerStatus.playing,
        currentTime: playerStatus.currentTime,
        duration: playerStatus.duration || currentTrack?.duration || 0,
        loaded: playerStatus.isLoaded,
      },
      scanDeviceMusic,
      importAudio,
      playTrack,
      playShuffled,
      togglePlayback,
      playNext,
      playPrevious,
      seekTo,
      addToQueue,
      playNextInQueue,
      removeFromQueue,
      moveQueueItem,
      clearQueue,
      playFromQueue,
      toggleFavorite,
      setTrackFeedback,
      isFavorite: (trackId: string) => favorites.includes(trackId),
      createPlaylist,
      renamePlaylist,
      deletePlaylist,
      addTrackToPlaylist,
      removeTrackFromPlaylist,
      recordSearch,
      clearRecentSearches,
      saveTrackMetadata,
      importLyricsForTrack,
      removeLyricsForTrack,
      adjustLyricsOffset,
      exportPlaylists,
      importPlaylists,
      playSmartShuffle,
      createDiscoveryPlaylist,
      toggleShuffle,
      cycleRepeatMode,
    }),
    [
      tracks,
      deviceTracks,
      favorites,
      playlists,
      history,
      playHistory,
      playCounts,
      trackFeedback,
      lyricsByTrack,
      metadataOverrides,
      recentSearches,
      permission,
      isScanning,
      isImporting,
      libraryError,
      currentTrack,
      queue,
      queueIndex,
      shuffleEnabled,
      repeatMode,
      playerStatus.playing,
      playerStatus.currentTime,
      playerStatus.duration,
      playerStatus.isLoaded,
      scanDeviceMusic,
      importAudio,
      playTrack,
      playShuffled,
      togglePlayback,
      playNext,
      playPrevious,
      seekTo,
      addToQueue,
      playNextInQueue,
      removeFromQueue,
      moveQueueItem,
      clearQueue,
      playFromQueue,
      toggleFavorite,
      setTrackFeedback,
      createPlaylist,
      renamePlaylist,
      deletePlaylist,
      addTrackToPlaylist,
      removeTrackFromPlaylist,
      recordSearch,
      clearRecentSearches,
      saveTrackMetadata,
      importLyricsForTrack,
      removeLyricsForTrack,
      adjustLyricsOffset,
      exportPlaylists,
      importPlaylists,
      playSmartShuffle,
      createDiscoveryPlaylist,
      toggleShuffle,
      cycleRepeatMode,
    ],
  );

  return (
    <MusicContext.Provider value={value}>{children}</MusicContext.Provider>
  );
}

const WEB_MUSIC_CONTEXT_VALUE: MusicContextValue = {
  tracks: [],
  deviceTracks: [],
  favorites: [],
  playlists: [],
  history: [],
  playHistory: [],
  playCounts: {},
  trackFeedback: {},
  lyricsByTrack: {},
  recentSearches: [],
  permission: "unsupported",
  isScanning: false,
  isImporting: false,
  libraryError: null,
  currentTrack: null,
  queue: [],
  queueIndex: -1,
  shuffleEnabled: false,
  repeatMode: "off",
  playback: { playing: false, currentTime: 0, duration: 0, loaded: false },
  scanDeviceMusic: async () => undefined,
  importAudio: async () => undefined,
  playTrack: () => undefined,
  playShuffled: () => undefined,
  togglePlayback: () => undefined,
  playNext: () => undefined,
  playPrevious: () => undefined,
  toggleShuffle: () => undefined,
  cycleRepeatMode: () => undefined,
  seekTo: () => undefined,
  addToQueue: () => undefined,
  playNextInQueue: () => undefined,
  removeFromQueue: () => undefined,
  moveQueueItem: () => undefined,
  clearQueue: () => undefined,
  playFromQueue: () => undefined,
  toggleFavorite: () => undefined,
  setTrackFeedback: () => undefined,
  isFavorite: () => false,
  createPlaylist: () => null,
  renamePlaylist: () => undefined,
  deletePlaylist: () => undefined,
  addTrackToPlaylist: () => undefined,
  removeTrackFromPlaylist: () => undefined,
  recordSearch: () => undefined,
  clearRecentSearches: () => undefined,
  saveTrackMetadata: () => undefined,
  importLyricsForTrack: async () => undefined,
  removeLyricsForTrack: () => undefined,
  adjustLyricsOffset: () => undefined,
  exportPlaylists: async () => false,
  importPlaylists: async () => 0,
  playSmartShuffle: async () => undefined,
  createDiscoveryPlaylist: async () => null,
};

export function MusicProvider({ children }: PropsWithChildren) {
  if (Platform.OS === "web") {
    return (
      <MusicContext.Provider value={WEB_MUSIC_CONTEXT_VALUE}>
        {children}
      </MusicContext.Provider>
    );
  }
  return <NativeMusicProvider>{children}</NativeMusicProvider>;
}

export function useMusic() {
  const context = useContext(MusicContext);
  if (!context) throw new Error("useMusic must be used inside MusicProvider");
  return context;
}
