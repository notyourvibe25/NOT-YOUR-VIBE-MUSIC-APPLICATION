import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  Alert,
  ActivityIndicator,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Artwork } from "@/components/music/Artwork";
import { TrackActionsModal } from "@/components/music/TrackActionsModal";
import { TrackRow } from "@/components/music/TrackRow";
import { groupLibraryTracks, type LibraryBrowseCategory } from "@/lib/music/library-browse";
import { useMusic } from "@/lib/music/MusicProvider";
import type { Track } from "@/lib/music/types";

const BROWSE_CATEGORIES: LibraryBrowseCategory[] = ["Artists", "Albums", "Folders", "Genres"];

export default function LibraryScreen() {
  const { section } = useLocalSearchParams<{ section?: string }>();
  const router = useRouter();
  const {
    tracks,
    favorites,
    playlists,
    history,
    playCounts,
    currentTrack,
    permission,
    isScanning,
    isImporting,
    scanDeviceMusic,
    importAudio,
    playTrack,
    playShuffled,
    isFavorite,
    toggleFavorite,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
    exportPlaylists,
    importPlaylists,
    playSmartShuffle,
    createDiscoveryPlaylist,
  } = useMusic();
  const [savedFilter, setSavedFilter] = useState<
    "Playlists" | "Tracks" | "Favorites" | "Recently played" | "Most played" | "Browse"
  >("Playlists");
  const filter = section === "Favorites" ? "Favorites" : savedFilter;
  const [browseCategory, setBrowseCategory] = useState<LibraryBrowseCategory>("Artists");
  const [selectedBrowseKey, setSelectedBrowseKey] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<
    | "Title"
    | "Artist"
    | "Album"
    | "Date added"
    | "Duration"
    | "Most played"
    | "Recently played"
  >("Date added");
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(
    null,
  );
  const [showCreate, setShowCreate] = useState(false);
  const [editingPlaylistId, setEditingPlaylistId] = useState<string | null>(
    null,
  );
  const [playlistName, setPlaylistName] = useState("");
  const [actionTrack, setActionTrack] = useState<Track | null>(null);
  const [trackRenderLimit, setTrackRenderLimit] = useState(100);
  const selectedPlaylist =
    playlists.find((item) => item.id === selectedPlaylistId) ?? null;
  const playlistTracks = useMemo(
    () =>
      selectedPlaylist?.trackIds
        .map((id) => tracks.find((track) => track.id === id))
        .filter((track): track is Track => !!track) ?? [],
    [selectedPlaylist, tracks],
  );
  const sortedTracks = useMemo(() => {
    const recentOrder = new Map(history.map((id, index) => [id, index]));
    return [...tracks].sort((a, b) => {
      if (sortMode === "Artist")
        return (
          a.artist.localeCompare(b.artist) || a.title.localeCompare(b.title)
        );
      if (sortMode === "Album")
        return a.album.localeCompare(b.album) || a.title.localeCompare(b.title);
      if (sortMode === "Duration") return b.duration - a.duration;
      if (sortMode === "Most played")
        return (
          (playCounts[b.id] ?? 0) - (playCounts[a.id] ?? 0) ||
          a.title.localeCompare(b.title)
        );
      if (sortMode === "Recently played")
        return (
          (recentOrder.get(a.id) ?? Number.MAX_SAFE_INTEGER) -
          (recentOrder.get(b.id) ?? Number.MAX_SAFE_INTEGER)
        );
      if (sortMode === "Date added")
        return (b.dateAdded ?? 0) - (a.dateAdded ?? 0);
      return a.title.localeCompare(b.title);
    });
  }, [history, playCounts, sortMode, tracks]);
  const sortedFavorites = useMemo(
    () => sortedTracks.filter((track) => favorites.includes(track.id)),
    [favorites, sortedTracks],
  );
  const recentlyPlayed = useMemo(() => {
    const byId = new Map(tracks.map((track) => [track.id, track]));
    return history.flatMap((id) => {
      const track = byId.get(id);
      return track ? [track] : [];
    });
  }, [history, tracks]);
  const browseResult = useMemo(
    () => groupLibraryTracks(tracks, browseCategory),
    [browseCategory, tracks],
  );
  const selectedBrowseGroup = browseResult.groups.find((group) => group.key === selectedBrowseKey) ?? null;
  const allFilteredTracks = useMemo(() => {
    if (filter === "Tracks") return sortedTracks;
    if (filter === "Favorites") return sortedFavorites;
    if (filter === "Recently played") return recentlyPlayed;
    if (filter === "Most played") {
      return sortedTracks
        .filter((track) => (playCounts[track.id] ?? 0) > 0)
        .sort((a, b) => (playCounts[b.id] ?? 0) - (playCounts[a.id] ?? 0) || a.title.localeCompare(b.title));
    }
    if (filter === "Browse") return selectedBrowseGroup?.tracks ?? [];
    return [];
  }, [filter, playCounts, recentlyPlayed, selectedBrowseGroup, sortedFavorites, sortedTracks]);
  const visibleTracks = allFilteredTracks.slice(0, trackRenderLimit);
  const handleCreate = () => {
    if (editingPlaylistId) {
      renamePlaylist(editingPlaylistId, playlistName);
    } else {
      const createdPlaylist = createPlaylist(playlistName);
      if (createdPlaylist) setSelectedPlaylistId(createdPlaylist.id);
    }
    setEditingPlaylistId(null);
    setPlaylistName("");
    setShowCreate(false);
  };

  const handleExport = async () => {
    try {
      const saved = await exportPlaylists();
      if (saved) Alert.alert("Playlist backup", "The JSON backup was saved to the selected folder.");
      else Alert.alert("Playlist backup", "Export cancelled; no file was written.");
    } catch (error) {
      Alert.alert("Export failed", error instanceof Error ? error.message : "Could not write the playlist backup.");
    }
  };

  const handleImport = async () => {
    try {
      const count = await importPlaylists();
      Alert.alert("Playlist restore", count ? `${count} playlist${count === 1 ? "" : "s"} restored. Missing tracks are listed in each playlist.` : "No new playlists were imported.");
    } catch (error) {
      Alert.alert("Import failed", error instanceof Error ? error.message : "Choose a valid local JSON backup.");
    }
  };

  const handleCreateLocalMix = async (prefix = "Local Discover") => {
    try {
      const playlist = await createDiscoveryPlaylist(prefix);
      if (playlist) setSelectedPlaylistId(playlist.id);
      else Alert.alert(prefix, "Add local songs to create a playlist.");
    } catch (error) {
      Alert.alert(prefix, error instanceof Error ? error.message : "Could not create a local mix.");
    }
  };

  const showPlaylistOptions = () => {
    if (!selectedPlaylist) return;
    Alert.alert(selectedPlaylist.name, "Manage this playlist", [
      {
        text: "Rename",
        onPress: () => {
          setPlaylistName(selectedPlaylist.name);
          setEditingPlaylistId(selectedPlaylist.id);
          setShowCreate(true);
        },
      },
      {
        text: "Delete playlist",
        style: "destructive",
        onPress: () => {
          deletePlaylist(selectedPlaylist.id);
          setSelectedPlaylistId(null);
        },
      },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isScanning}
            onRefresh={() => void scanDeviceMusic()}
            tintColor="#C8F05A"
            colors={["#C8F05A"]}
          />
        }
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>YOUR MUSIC</Text>
            <Text style={styles.title}>Library</Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable style={styles.rescanButton} onPress={() => void handleImport()} accessibilityLabel="Import playlist backup">
              <MaterialCommunityIcons name="playlist-plus" size={19} color="#DCE4D9" />
            </Pressable>
            <Pressable style={styles.rescanButton} onPress={() => void handleExport()} accessibilityLabel="Export playlist backup">
              <MaterialCommunityIcons name="content-save-outline" size={19} color="#DCE4D9" />
            </Pressable>
            <Pressable
              style={styles.rescanButton}
              onPress={() => void scanDeviceMusic()}
              disabled={isScanning}
              accessibilityLabel="Rescan music library"
            >
              {isScanning ? (
                <ActivityIndicator size="small" color="#C8F05A" />
              ) : (
                <MaterialCommunityIcons
                  name="refresh"
                  size={20}
                  color="#C8F05A"
                />
              )}
            </Pressable>
            <Pressable
              style={styles.addButton}
              onPress={() => {
                setEditingPlaylistId(null);
                setPlaylistName("");
                setShowCreate(true);
              }}
              accessibilityLabel="Create playlist"
            >
              <MaterialCommunityIcons name="plus" size={23} color="#11150D" />
            </Pressable>
          </View>
        </View>
        {selectedPlaylist ? (
          <>
            <Pressable
              onPress={() => setSelectedPlaylistId(null)}
              style={styles.back}
            >
              <MaterialCommunityIcons
                name="arrow-left"
                size={18}
                color="#C8F05A"
              />
              <Text style={styles.backText}>Playlists</Text>
            </Pressable>
            <View style={styles.featurePlaylist}>
              <Artwork
                size={112}
                index={Math.max(0, playlists.indexOf(selectedPlaylist))}
              />
              <View style={styles.featureCopy}>
                <Text style={styles.playlistKicker}>YOUR PLAYLISTS</Text>
                <Text numberOfLines={2} style={styles.playlistTitle}>
                  {selectedPlaylist.name}
                </Text>
                <Text style={styles.playlistMeta}>
                  {playlistTracks.length} available · {(selectedPlaylist.missingTracks ?? []).length} missing
                </Text>
              </View>
              <Pressable
                onPress={showPlaylistOptions}
                style={styles.playlistMenu}
                accessibilityLabel="Playlist options"
              >
                <MaterialCommunityIcons
                  name="dots-vertical"
                  size={20}
                  color="#AEB7AF"
                />
              </Pressable>
            </View>
            <View style={styles.playButtons}>
              <Pressable
                disabled={!playlistTracks.length}
                onPress={() =>
                  playlistTracks[0] &&
                  playTrack(playlistTracks[0], playlistTracks)
                }
                style={[
                  styles.playAll,
                  !playlistTracks.length && { opacity: 0.45 },
                ]}
              >
                <MaterialCommunityIcons name="play" size={19} color="#11150D" />
                <Text style={styles.playAllText}>Play all</Text>
              </Pressable>
              <Pressable
                disabled={!playlistTracks.length}
                onPress={() => playShuffled(playlistTracks)}
                style={[
                  styles.shuffleButton,
                  !playlistTracks.length && { opacity: 0.45 },
                ]}
              >
                <MaterialCommunityIcons
                  name="shuffle-variant"
                  size={18}
                  color="#C8F05A"
                />
                <Text style={styles.shuffleText}>Shuffle</Text>
              </Pressable>
            </View>
            {playlistTracks.length ? (
              <View style={styles.trackList}>
                {playlistTracks.map((track, index) => (
                  <TrackRow
                    key={track.id}
                    track={track}
                    index={index}
                    active={currentTrack?.id === track.id}
                    favorite={isFavorite(track.id)}
                    onPress={() => playTrack(track, playlistTracks)}
                    onFavorite={() => toggleFavorite(track.id)}
                    onMore={() => setActionTrack(track)}
                  />
                ))}
              </View>
            ) : (
              <View style={styles.empty}>
                <Text style={styles.emptyTitle}>This playlist is empty</Text>
                <Text style={styles.emptyCopy}>
                  Add songs here from the track menu (•••).
                </Text>
              </View>
            )}
            {!!selectedPlaylist.missingTracks?.length && (
              <View style={{ padding: 14, borderRadius: 16, backgroundColor: "#251B19", borderWidth: 1, borderColor: "#56352E", gap: 8 }}>
                <Text style={{ color: "#F0A58F", fontSize: 11, fontWeight: "800" }}>TRACKS NOT FOUND ON THIS DEVICE</Text>
                {selectedPlaylist.missingTracks.map((item, index) => (
                  <Text key={`${item.id ?? item.filename ?? "missing"}-${index}`} numberOfLines={1} style={{ color: "#D8C1BA", fontSize: 12 }}>
                    {item.title || item.filename || (item.id ? `Track reference: ${item.id}` : "Unavailable local track")}{item.artist ? ` · ${item.artist}` : ""}
                  </Text>
                ))}
              </View>
            )}
          </>
        ) : (
          <>
            <View style={styles.stats}>
              <View style={styles.statBlock}>
                <Text style={styles.statNumber}>{tracks.length}</Text>
                <Text style={styles.statLabel}>LOCAL TRACKS</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBlock}>
                <Text style={styles.statNumber}>{playlists.length}</Text>
                <Text style={styles.statLabel}>PLAYLISTS</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBlock}>
                <Text style={styles.statNumber}>{favorites.length}</Text>
                <Text style={styles.statLabel}>FAVORITES</Text>
              </View>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
              {(["Playlists", "Tracks", "Favorites", "Recently played", "Most played", "Browse"] as const).map((item) => (
                <Pressable
                  key={item}
                  onPress={() => {
                    setSavedFilter(item);
                    setSelectedBrowseKey(null);
                    setTrackRenderLimit(100);
                    if (section) router.setParams({ section: undefined });
                  }}
                  style={[styles.filter, filter === item && styles.filterActive]}
                >
                  <Text style={[styles.filterText, filter === item && styles.filterTextActive]}>
                    {item}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            {filter === "Browse" && (
              <>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sortList}>
                  {BROWSE_CATEGORIES.map((item) => (
                    <Pressable
                      key={item}
                      onPress={() => {
                        setBrowseCategory(item);
                        setSelectedBrowseKey(null);
                        setTrackRenderLimit(100);
                      }}
                      style={[styles.sortChip, browseCategory === item && styles.sortChipActive]}
                    >
                      <Text style={[styles.sortText, browseCategory === item && styles.sortTextActive]}>{item}</Text>
                    </Pressable>
                  ))}
                </ScrollView>
                <Text style={styles.browseNote}>
                  {browseCategory === "Genres"
                    ? "Genres use only metadata already present in this app. Missing values stay marked as Genre not set."
                    : browseCategory === "Folders"
                      ? "Only readable local file paths are grouped. Android MediaStore content URIs do not reveal their folder path here."
                      : "Groups use the available local display metadata; unknown values are kept visible, not guessed."}
                </Text>
                {selectedBrowseGroup && (
                  <View style={styles.browseHeading}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Back to ${browseCategory.toLowerCase()}`}
                      onPress={() => setSelectedBrowseKey(null)}
                      style={styles.browseBack}
                    >
                      <MaterialCommunityIcons name="arrow-left" size={17} color="#C8F05A" />
                    </Pressable>
                    <View style={styles.featureCopy}>
                      <Text style={styles.playlistKicker}>{browseCategory.toUpperCase()}</Text>
                      <Text numberOfLines={2} style={styles.playlistTitle}>{selectedBrowseGroup.label}</Text>
                      {!!selectedBrowseGroup.detail && browseCategory !== "Folders" && (
                        <Text style={styles.playlistMeta}>{selectedBrowseGroup.detail}</Text>
                      )}
                      <Text style={styles.playlistMeta}>{selectedBrowseGroup.tracks.length} local track{selectedBrowseGroup.tracks.length === 1 ? "" : "s"}</Text>
                    </View>
                  </View>
                )}
              </>
            )}
            {(filter === "Tracks" || filter === "Favorites") && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.sortList}
              >
                {(
                  [
                    "Title",
                    "Artist",
                    "Album",
                    "Date added",
                    "Duration",
                    "Most played",
                    "Recently played",
                  ] as const
                ).map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => {
                      setSortMode(item);
                      setTrackRenderLimit(100);
                    }}
                    style={[
                      styles.sortChip,
                      sortMode === item && styles.sortChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.sortText,
                        sortMode === item && styles.sortTextActive,
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            )}
            {filter === "Favorites" && sortedFavorites.length > 0 && (
              <View style={styles.playButtons}>
                <Pressable
                  onPress={() => playTrack(sortedFavorites[0], sortedFavorites)}
                  style={styles.playAll}
                >
                  <MaterialCommunityIcons
                    name="play"
                    size={19}
                    color="#11150D"
                  />
                  <Text style={styles.playAllText}>Play favorites</Text>
                </Pressable>
                <Pressable
                  onPress={() => playShuffled(sortedFavorites)}
                  style={styles.shuffleButton}
                >
                  <MaterialCommunityIcons
                    name="shuffle-variant"
                    size={18}
                    color="#C8F05A"
                  />
                    <Text style={styles.shuffleText}>Shuffle</Text>
                  </Pressable>
                </View>
              )}
            {filter === "Tracks" && tracks.length > 0 && (
              <View style={styles.playButtons}>
                <Pressable onPress={() => void playSmartShuffle(sortedTracks)} style={styles.shuffleButton}>
                  <MaterialCommunityIcons name="shuffle-variant" size={18} color="#C8F05A" />
                  <Text style={styles.shuffleText}>Smart Shuffle</Text>
                </Pressable>
                <Pressable onPress={() => void handleCreateLocalMix()} style={styles.shuffleButton}>
                  <MaterialCommunityIcons name="creation-outline" size={18} color="#C8F05A" />
                  <Text style={styles.shuffleText}>Local Discover</Text>
                </Pressable>
                <Pressable onPress={() => void handleCreateLocalMix("Daily Mix")} style={styles.shuffleButton}>
                  <MaterialCommunityIcons name="music-note" size={18} color="#C8F05A" />
                  <Text style={styles.shuffleText}>Daily Mix</Text>
                </Pressable>
              </View>
            )}
            {filter === "Playlists" ? (
              playlists.length ? (
                <View style={styles.playlists}>
                  {playlists.map((playlist, index) => (
                    <Pressable
                      key={playlist.id}
                      onPress={() => setSelectedPlaylistId(playlist.id)}
                      style={styles.playlistRow}
                    >
                      <Artwork size={59} index={index} />
                      <View style={styles.playlistCopy}>
                        <Text numberOfLines={1} style={styles.playlistRowTitle}>
                          {playlist.name}
                        </Text>
                        <Text style={styles.playlistRowMeta}>
                          {playlist.trackIds.length} songs · Playlist
                        </Text>
                      </View>
                      <MaterialCommunityIcons
                        name="chevron-right"
                        size={22}
                        color="#6F7974"
                      />
                    </Pressable>
                  ))}
                </View>
              ) : (
                <View style={styles.empty}>
                  <View style={styles.emptyIcon}>
                    <MaterialCommunityIcons
                      name="playlist-music-outline"
                      size={22}
                      color="#C8F05A"
                    />
                  </View>
                  <Text style={styles.emptyTitle}>
                    Create your first playlist
                  </Text>
                  <Text style={styles.emptyCopy}>
                    Gather the songs you love in one place.
                  </Text>
                  <Pressable
                    onPress={() => setShowCreate(true)}
                    style={styles.outlineButton}
                  >
                    <MaterialCommunityIcons
                      name="plus"
                      size={17}
                      color="#C8F05A"
                    />
                    <Text style={styles.outlineButtonText}>
                      Create playlist
                    </Text>
                  </Pressable>
                </View>
              )
            ) : filter === "Browse" && !selectedBrowseGroup ? (
              browseResult.groups.length ? (
                <View style={styles.playlists}>
                  {browseResult.groups.map((group) => (
                    <Pressable
                      key={group.key}
                      accessibilityRole="button"
                      onPress={() => {
                        setSelectedBrowseKey(group.key);
                        setTrackRenderLimit(100);
                      }}
                      style={styles.playlistRow}
                    >
                      <View style={styles.browseIcon}>
                        <MaterialCommunityIcons
                          name={browseCategory === "Artists" ? "account-music" : browseCategory === "Albums" ? "album" : browseCategory === "Folders" ? "folder-music" : "music-box-multiple-outline"}
                          size={22}
                          color="#C8F05A"
                        />
                      </View>
                      <View style={styles.playlistCopy}>
                        <Text numberOfLines={1} style={styles.playlistRowTitle}>{group.label}</Text>
                        <Text numberOfLines={1} style={styles.playlistRowMeta}>
                          {group.detail && browseCategory === "Albums" ? `${group.detail} · ` : ""}
                          {group.tracks.length} track{group.tracks.length === 1 ? "" : "s"}
                          {browseCategory === "Folders" && group.detail ? ` · ${group.detail}` : ""}
                        </Text>
                      </View>
                      <MaterialCommunityIcons name="chevron-right" size={22} color="#6F7974" />
                    </Pressable>
                  ))}
                  {browseCategory === "Folders" && browseResult.unavailableCount > 0 && (
                    <Text style={styles.browseNote}>
                      Folder path unavailable for {browseResult.unavailableCount} indexed track{browseResult.unavailableCount === 1 ? "" : "s"}.
                    </Text>
                  )}
                </View>
              ) : (
                <View style={styles.empty}>
                  <Text style={styles.emptyTitle}>No folder paths are available</Text>
                  <Text style={styles.emptyCopy}>
                    Android did not provide a readable folder path for {browseResult.unavailableCount} indexed track{browseResult.unavailableCount === 1 ? "" : "s"}. Importing a file into the app may expose its app-local folder; the original device folder is not guessed.
                  </Text>
                </View>
              )
            ) : allFilteredTracks.length ? (
              <View style={styles.trackList}>
                {visibleTracks.map((track, index) => (
                    <TrackRow
                      key={track.id}
                      track={track}
                      index={index}
                      active={currentTrack?.id === track.id}
                      favorite={isFavorite(track.id)}
                      onPress={() =>
                        playTrack(
                          track,
                          allFilteredTracks,
                        )
                      }
                      onFavorite={() => toggleFavorite(track.id)}
                      onMore={() => setActionTrack(track)}
                    />
                ))}
                {allFilteredTracks.length > visibleTracks.length && (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setTrackRenderLimit((limit) => Math.min(limit + 100, allFilteredTracks.length))}
                    style={{ minHeight: 44, alignItems: "center", justifyContent: "center", marginTop: 8 }}
                  >
                    <Text style={{ color: "#C8F05A", fontSize: 12, fontWeight: "800" }}>
                      Show {Math.min(100, allFilteredTracks.length - visibleTracks.length)} more · {allFilteredTracks.length - visibleTracks.length} remaining
                    </Text>
                  </Pressable>
                )}
              </View>
            ) : (
              <View style={styles.empty}>
                <View style={styles.emptyIcon}>
                  <MaterialCommunityIcons
                    name={
                      filter === "Favorites"
                        ? "heart-outline"
                        : "music-note-off-outline"
                    }
                    size={22}
                    color="#C8F05A"
                  />
                </View>
                <Text style={styles.emptyTitle}>
                  {filter === "Favorites"
                    ? "No favorite songs yet"
                    : filter === "Recently played"
                      ? "No recent plays yet"
                      : filter === "Most played"
                        ? "No play counts yet"
                        : filter === "Browse"
                          ? "No tracks in this group"
                          : "Your library is empty"}
                </Text>
                <Text style={styles.emptyCopy}>
                  {filter === "Favorites"
                    ? "Tap a song’s heart to add it to your favorites."
                    : filter === "Recently played"
                      ? "Tracks appear here after they have been played long enough to count in listening history."
                      : filter === "Most played"
                        ? "Tracks appear here after a completed listening threshold is recorded."
                        : filter === "Browse"
                          ? "This group has no available local tracks."
                          : "Scan your device library or choose an audio file to add music."}
                </Text>
                {filter === "Tracks" && (
                  <View style={styles.emptyActions}>
                    <Pressable
                      disabled={isScanning}
                      onPress={() => void scanDeviceMusic()}
                      style={styles.outlineButton}
                    >
                      {isScanning ? (
                        <ActivityIndicator size="small" color="#C8F05A" />
                      ) : (
                        <MaterialCommunityIcons
                          name="folder-music-outline"
                          size={17}
                          color="#C8F05A"
                        />
                      )}
                      <Text style={styles.outlineButtonText}>
                        {isScanning
                          ? "Scanning…"
                          : permission === "denied"
                            ? "Try permission again"
                            : "Scan device"}
                      </Text>
                    </Pressable>
                    <Pressable
                      disabled={isImporting}
                      onPress={() => void importAudio()}
                      style={styles.outlineButton}
                    >
                      {isImporting ? (
                        <ActivityIndicator size="small" color="#C8F05A" />
                      ) : (
                        <MaterialCommunityIcons
                          name="plus"
                          size={17}
                          color="#C8F05A"
                        />
                      )}
                      <Text style={styles.outlineButtonText}>
                        {isImporting ? "Importing…" : "Choose audio file"}
                      </Text>
                    </Pressable>
                  </View>
                )}
              </View>
            )}
          </>
        )}
      </ScrollView>
      <Modal
        visible={showCreate}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCreate(false)}
      >
        <Pressable
          style={styles.modalScrim}
          onPress={() => setShowCreate(false)}
        >
          <Pressable
            style={styles.createCard}
            onPress={(event) => event.stopPropagation()}
          >
            <Text style={styles.createTitle}>
              {editingPlaylistId ? "Rename playlist" : "New playlist"}
            </Text>
            <Text style={styles.createCopy}>Give your playlist a name.</Text>
            <TextInput
              value={playlistName}
              onChangeText={setPlaylistName}
              autoFocus
              placeholder="e.g. Late night mix"
              placeholderTextColor="#78807D"
              style={styles.input}
              returnKeyType="done"
              onSubmitEditing={handleCreate}
            />
            <View style={styles.modalButtons}>
              <Pressable
                onPress={() => {
                  setPlaylistName("");
                  setEditingPlaylistId(null);
                  setShowCreate(false);
                }}
                style={styles.cancel}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleCreate}
                disabled={!playlistName.trim()}
                style={[
                  styles.confirm,
                  !playlistName.trim() && { opacity: 0.5 },
                ]}
              >
                <Text style={styles.confirmText}>
                  {editingPlaylistId ? "Save" : "Create"}
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
      <TrackActionsModal
        track={actionTrack}
        visible={!!actionTrack}
        onClose={() => setActionTrack(null)}
        playlistId={selectedPlaylist?.id}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0B0D0F" },
  content: {
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 28,
    gap: 19,
    maxWidth: 560,
    width: "100%",
    alignSelf: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  rescanButton: {
    width: 41,
    height: 41,
    borderRadius: 21,
    backgroundColor: "#1B221A",
    borderWidth: 1,
    borderColor: "#33402D",
    alignItems: "center",
    justifyContent: "center",
  },
  eyebrow: {
    color: "#A5C76D",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 3,
  },
  title: {
    color: "#F2F4F0",
    fontSize: 31,
    fontWeight: "800",
    letterSpacing: -0.8,
  },
  addButton: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: "#C8F05A",
    alignItems: "center",
    justifyContent: "center",
  },
  stats: {
    backgroundColor: "#151A1B",
    borderRadius: 20,
    paddingVertical: 17,
    paddingHorizontal: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    borderWidth: 1,
    borderColor: "#252B2B",
  },
  statBlock: { alignItems: "center", gap: 3 },
  statNumber: { color: "#EFF3EB", fontSize: 18, fontWeight: "800" },
  statLabel: {
    color: "#7E8982",
    fontSize: 8,
    letterSpacing: 1.1,
    fontWeight: "800",
  },
  statDivider: { width: 1, height: 29, backgroundColor: "#303737" },
  filters: { flexDirection: "row", gap: 8, paddingRight: 8 },
  filter: {
    paddingHorizontal: 14,
    height: 34,
    borderRadius: 18,
    justifyContent: "center",
    backgroundColor: "#171C1D",
  },
  filterActive: { backgroundColor: "#C8F05A" },
  filterText: { color: "#B4BDB7", fontWeight: "700", fontSize: 11 },
  filterTextActive: { color: "#11150D" },
  sortList: { flexDirection: "row", gap: 7, paddingRight: 8 },
  sortChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 15,
    backgroundColor: "#141919",
    borderWidth: 1,
    borderColor: "#252D2C",
  },
  sortChipActive: { borderColor: "#748943", backgroundColor: "#20271B" },
  sortText: { color: "#9EA9A1", fontSize: 10, fontWeight: "700" },
  sortTextActive: { color: "#D8F18A" },
  playlists: { gap: 9 },
  playlistRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    padding: 10,
    borderRadius: 17,
    backgroundColor: "#151A1B",
    borderWidth: 1,
    borderColor: "#242B2B",
  },
  browseIcon: {
    width: 59,
    height: 59,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#20291B",
  },
  browseNote: { color: "#8C9890", fontSize: 11, lineHeight: 17 },
  browseHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    backgroundColor: "#171D1B",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#29312B",
    padding: 13,
  },
  browseBack: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#20291B",
  },
  playlistCopy: { flex: 1, gap: 5 },
  playlistRowTitle: { color: "#E8ECE7", fontSize: 14, fontWeight: "700" },
  playlistRowMeta: { color: "#858F89", fontSize: 11 },
  empty: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 34,
    backgroundColor: "#121617",
    borderRadius: 21,
    borderWidth: 1,
    borderColor: "#202727",
    gap: 9,
  },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 17,
    backgroundColor: "#20291B",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  emptyTitle: {
    color: "#E5E9E4",
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
  },
  emptyCopy: {
    color: "#858E89",
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
  },
  emptyActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginTop: 4,
  },
  outlineButton: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#39423C",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  outlineButtonText: { color: "#D9E1D3", fontSize: 11, fontWeight: "700" },
  back: {
    flexDirection: "row",
    gap: 5,
    alignItems: "center",
    alignSelf: "flex-start",
    paddingVertical: 2,
  },
  backText: { color: "#C8F05A", fontSize: 12, fontWeight: "700" },
  featurePlaylist: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    backgroundColor: "#171D1B",
    padding: 14,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: "#29312B",
  },
  featureCopy: { flex: 1, gap: 7 },
  playlistKicker: {
    color: "#B0CB79",
    letterSpacing: 1.2,
    fontSize: 9,
    fontWeight: "800",
  },
  playlistTitle: { color: "#F3F5F1", fontSize: 20, fontWeight: "800" },
  playlistMeta: { color: "#8A948E", fontSize: 11 },
  playlistMenu: {
    width: 36,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  playButtons: { flexDirection: "row", alignItems: "center", gap: 9 },
  playAll: {
    flex: 1,
    height: 45,
    borderRadius: 23,
    backgroundColor: "#C8F05A",
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  playAllText: { color: "#11150D", fontWeight: "800", fontSize: 12 },
  shuffleButton: {
    flex: 1,
    height: 45,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: "#46523D",
    backgroundColor: "#171D19",
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  shuffleText: { color: "#D8E1D3", fontWeight: "800", fontSize: 12 },
  trackList: { gap: 4 },
  modalScrim: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.68)",
    justifyContent: "center",
    padding: 25,
  },
  createCard: {
    backgroundColor: "#171D1E",
    borderRadius: 24,
    padding: 21,
    borderWidth: 1,
    borderColor: "#303838",
  },
  createTitle: { color: "#F0F3EF", fontSize: 20, fontWeight: "800" },
  createCopy: {
    color: "#89938D",
    fontSize: 12,
    marginTop: 5,
    marginBottom: 16,
  },
  input: {
    minHeight: 49,
    backgroundColor: "#232A2A",
    borderRadius: 13,
    color: "#F3F5F2",
    paddingHorizontal: 14,
    fontSize: 14,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 18,
  },
  cancel: { height: 40, justifyContent: "center", paddingHorizontal: 12 },
  cancelText: { color: "#B3BDB6", fontWeight: "700", fontSize: 12 },
  confirm: {
    height: 40,
    paddingHorizontal: 19,
    backgroundColor: "#C8F05A",
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmText: { color: "#11150D", fontWeight: "800", fontSize: 12 },
});
