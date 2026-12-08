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
  useState,
  type PropsWithChildren,
} from "react";
import { Platform } from "react-native";

import type { LibraryPermission, Playlist, Track } from "@/lib/music/types";

const STORAGE_KEYS = {
  favorites: "nyv:favorites:v1",
  playlists: "nyv:playlists:v1",
  imports: "nyv:imports:v1",
};

type MusicContextValue = {
  tracks: Track[];
  deviceTracks: Track[];
  favorites: string[];
  playlists: Playlist[];
  permission: LibraryPermission;
  isScanning: boolean;
  isImporting: boolean;
  libraryError: string | null;
  currentTrack: Track | null;
  queue: Track[];
  queueIndex: number;
  playback: { playing: boolean; currentTime: number; duration: number; loaded: boolean };
  scanDeviceMusic: () => Promise<void>;
  importAudio: () => Promise<void>;
  playTrack: (track: Track, from?: Track[]) => void;
  togglePlayback: () => void;
  playNext: () => void;
  playPrevious: () => void;
  seekTo: (seconds: number) => void;
  addToQueue: (track: Track) => void;
  playFromQueue: (index: number) => void;
  toggleFavorite: (trackId: string) => void;
  isFavorite: (trackId: string) => boolean;
  createPlaylist: (name: string) => Playlist | null;
  addTrackToPlaylist: (PlaylistId: string, trackId: string) => void;
  removeTrackFromPlaylist: (PlaylistId: string, trackId: string) => void;
};

const MusicContext = createContext<MusicContextValue | null>(null);

function readTitle(filename: string) {
  const withoutExtension = filename.replace(/\.[^/.]+$/, "").replace(/[_]+/g, " ").trim();
  const parts = withoutExtension.split(" - ");
  if (parts.length > 1) {
    return { artist: parts[0].trim(), title: parts.slice(1).join(" - ").trim() };
  }
  return { artist: "အမည်မသိအဆိုတော်", title: withoutExtension || "အမည်မသိသီချင်း" };
}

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
  const [playlists, setplaylists] = useState<Playlist[]>([]);
  const [permission, setPermission] = useState<LibraryPermission>("unknown");
  const [isScanning, setIsScanning] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [libraryError, setLibraryError] = useState<string | null>(null);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [queue, setQueue] = useState<Track[]>([]);
  const [queueIndex, setQueueIndex] = useState(-1);
  const tracks = useMemo(() => {
    const byId = new Map<string, Track>();
    [...deviceTracks, ...importedTracks].forEach((track) => byId.set(track.id, track));
    return [...byId.values()];
  }, [deviceTracks, importedTracks]);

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
      setLibraryError("ဝဘ်အစမ်းကြည့်ရှုမှုသည် Android ဖုန်း၏ သီချင်းဖိုင်များကို မဖတ်နိုင်ပါ။ ဖုန်းရှိ Expo Go ဖြင့်ဖွင့်ပါ။");
      return;
    }
    setIsScanning(true);
    setLibraryError(null);
    try {
      const access = await requestPermissionsAsync(false, ["audio"]);
      if (!access.granted) {
        setPermission("denied");
        setLibraryError("သီချင်းဖိုင်များကို ဖတ်ခွင့်မရှိပါ။ ဆက်တင်တွင် ခွင့်ပြုပါ သို့မဟုတ် ဖိုင်ရွေးပါ။");
        return;
      }
      setPermission("granted");
      const assets = await new Query()
        .eq(AssetField.MEDIA_TYPE, MediaType.AUDIO)
        .orderBy(AssetField.CREATION_TIME)
        .limit(500)
        .exe();
      const found = await Promise.all(
        assets.map(async (asset) => {
          const info = await asset.getInfo();
          const filename = info.filename || "အမည်မသိသီချင်း";
          const parsed = readTitle(filename);
          return {
            id: `device:${asset.id}`,
            uri: info.uri,
            title: parsed.title,
            artist: parsed.artist,
            album: "ဖုန်းသီချင်းစာကြည့်တိုက်",
            duration: info.duration ?? 0,
            source: "device" as const,
          };
        }),
      );
      setDeviceTracks(found.filter((track) => !!track.uri));
    } catch {
      setLibraryError("သီချင်းဖိုင်များကို ဖတ်ရာတွင် အမှားဖြစ်သည်။ ထပ်စမ်းပါ။");
    } finally {
      setIsScanning(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      const [savedFavorites, savedplaylists, savedImports] = await Promise.all([
        loadJson<string[]>(STORAGE_KEYS.favorites, []),
        loadJson<Playlist[]>(STORAGE_KEYS.playlists, []),
        loadJson<Track[]>(STORAGE_KEYS.imports, []),
      ]);
      if (!active) return;
      setFavorites(savedFavorites);
      setplaylists(savedplaylists);
      setImportedTracks(savedImports);
      if (Platform.OS === "web") {
        setPermission("unsupported");
        return;
      }
      try {
        const access = await getPermissionsAsync(false, ["audio"]);
        if (!active) return;
        setPermission(access.granted ? "granted" : access.canAskAgain ? "unknown" : "denied");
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
        await FileSystem.makeDirectoryAsync(folder, { intermediates: true }).catch(() => undefined);
        const safeFilename = picked.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const target = `${folder}${Date.now()}-${safeFilename}`;
        await FileSystem.copyAsync({ from: picked.uri, to: target });
        stableUri = target;
      }
      const parsed = readTitle(picked.name);
      const imported: Track = {
        id: `import:${Date.now()}:${picked.name}`,
        uri: stableUri,
        title: parsed.title,
        artist: parsed.artist === "အမည်မသိအဆိုတော်" ? "သင့် файл" : parsed.artist,
        album: "ထည့်သွင်းထားသောသီချင်း",
        duration: 0,
        source: "import",
      };
      setImportedTracks((current) => {
        const next = [imported, ...current];
        void saveJson(STORAGE_KEYS.imports, next);
        return next;
      });
    } catch {
      setLibraryError("ဖိုင်ထည့်၍မရပါ။ အခြားအသံဖိုင်ရွေးပါ။");
    } finally {
      setIsImporting(false);
    }
  }, []);

  const playTrack = useCallback(
    (track: Track, from: Track[] = tracks) => {
      const sourceQueue = from.length ? from : [track];
      const selectedIndex = sourceQueue.findIndex((item) => item.id === track.id);
      setQueue(sourceQueue);
      setQueueIndex(selectedIndex >= 0 ? selectedIndex : 0);
      setCurrentTrack(track);
      try {
        player.replace({ uri: track.uri });
        player.play();
      } catch {
        setLibraryError("ဤဖိုင်ကို ဖွင့်၍မရပါ။ ထပ်ထည့်ကြည့်ပါ။");
      }
    },
    [player, tracks],
  );

  const playFromQueue = useCallback(
    (index: number) => {
      const track = queue[index];
      if (!track) return;
      setQueueIndex(index);
      setCurrentTrack(track);
      player.replace({ uri: track.uri });
      player.play();
    },
    [player, queue],
  );

  const playNext = useCallback(() => {
    if (queue.length < 1) return;
    playFromQueue((queueIndex + 1) % queue.length);
  }, [playFromQueue, queue.length, queueIndex]);

  const playPrevious = useCallback(() => {
    if (playerStatus.currentTime > 3) {
      void player.seekTo(0);
      return;
    }
    if (queue.length < 1) return;
    playFromQueue((queueIndex - 1 + queue.length) % queue.length);
  }, [player, playerStatus.currentTime, playFromQueue, queue.length, queueIndex]);

  useEffect(() => {
    if (playerStatus.didJustFinish && queue.length > 0) playNext();
  }, [playerStatus.didJustFinish, playNext, queue.length]);

  const togglePlayback = useCallback(() => {
    if (!currentTrack) {
      const firstTrack = tracks[0];
      if (firstTrack) playTrack(firstTrack, tracks);
      return;
    }
    if (playerStatus.playing) player.pause();
    else player.play();
  }, [currentTrack, player, playerStatus.playing, playTrack, tracks]);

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
        if (!currentTrack) {
          setQueueIndex(0);
        }
        return next;
      });
    },
    [currentTrack],
  );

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
    (name: string) => {
      const cleanName = name.trim();
      if (!cleanName) return null;
      const Playlist: Playlist = {
        id: `Playlist:${Date.now()}`,
        name: cleanName,
        trackIds: [],
        createdAt: Date.now(),
      };
      const next = [Playlist, ...playlists];
      setplaylists(next);
      void saveJson(STORAGE_KEYS.playlists, next);
      return Playlist;
    },
    [playlists],
  );

  const addTrackToPlaylist = useCallback(
    (PlaylistId: string, trackId: string) => {
      const next = playlists.map((Playlist) =>
        Playlist.id === PlaylistId && !Playlist.trackIds.includes(trackId)
          ? { ...Playlist, trackIds: [...Playlist.trackIds, trackId] }
          : Playlist,
      );
      setplaylists(next);
      void saveJson(STORAGE_KEYS.playlists, next);
    },
    [playlists],
  );

  const removeTrackFromPlaylist = useCallback(
    (PlaylistId: string, trackId: string) => {
      const next = playlists.map((Playlist) =>
        Playlist.id === PlaylistId
          ? { ...Playlist, trackIds: Playlist.trackIds.filter((id) => id !== trackId) }
          : Playlist,
      );
      setplaylists(next);
      void saveJson(STORAGE_KEYS.playlists, next);
    },
    [playlists],
  );

  const value = useMemo<MusicContextValue>(
    () => ({
      tracks,
      deviceTracks,
      favorites,
      playlists,
      permission,
      isScanning,
      isImporting,
      libraryError,
      currentTrack,
      queue,
      queueIndex,
      playback: {
        playing: playerStatus.playing,
        currentTime: playerStatus.currentTime,
        duration: playerStatus.duration || currentTrack?.duration || 0,
        loaded: playerStatus.isLoaded,
      },
      scanDeviceMusic,
      importAudio,
      playTrack,
      togglePlayback,
      playNext,
      playPrevious,
      seekTo,
      addToQueue,
      playFromQueue,
      toggleFavorite,
      isFavorite: (trackId: string) => favorites.includes(trackId),
      createPlaylist,
      addTrackToPlaylist,
      removeTrackFromPlaylist,
    }),
    [
      tracks,
      deviceTracks,
      favorites,
      playlists,
      permission,
      isScanning,
      isImporting,
      libraryError,
      currentTrack,
      queue,
      queueIndex,
      playerStatus.playing,
      playerStatus.currentTime,
      playerStatus.duration,
      playerStatus.isLoaded,
      scanDeviceMusic,
      importAudio,
      playTrack,
      togglePlayback,
      playNext,
      playPrevious,
      seekTo,
      addToQueue,
      playFromQueue,
      toggleFavorite,
      createPlaylist,
      addTrackToPlaylist,
      removeTrackFromPlaylist,
    ],
  );

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
}

const WEB_MUSIC_CONTEXT_VALUE: MusicContextValue = {
  tracks: [],
  deviceTracks: [],
  favorites: [],
  playlists: [],
  permission: "unsupported",
  isScanning: false,
  isImporting: false,
  libraryError: null,
  currentTrack: null,
  queue: [],
  queueIndex: -1,
  playback: { playing: false, currentTime: 0, duration: 0, loaded: false },
  scanDeviceMusic: async () => undefined,
  importAudio: async () => undefined,
  playTrack: () => undefined,
  togglePlayback: () => undefined,
  playNext: () => undefined,
  playPrevious: () => undefined,
  seekTo: () => undefined,
  addToQueue: () => undefined,
  playFromQueue: () => undefined,
  toggleFavorite: () => undefined,
  isFavorite: () => false,
  createPlaylist: () => null,
  addTrackToPlaylist: () => undefined,
  removeTrackFromPlaylist: () => undefined,
};

export function MusicProvider({ children }: PropsWithChildren) {
  if (Platform.OS === "web") {
    return <MusicContext.Provider value={WEB_MUSIC_CONTEXT_VALUE}>{children}</MusicContext.Provider>;
  }
  return <NativeMusicProvider>{children}</NativeMusicProvider>;
}

export function useMusic() {
  const context = useContext(MusicContext);
  if (!context) throw new Error("useMusic must be used inside MusicProvider");
  return context;
}
