import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  Pressable,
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
import { useMusic } from "@/lib/music/MusicProvider";
import type { Track } from "@/lib/music/types";

type SearchMode = "Songs" | "Artists";

export default function SearchScreen() {
  const {
    tracks,
    currentTrack,
    playTrack,
    isFavorite,
    toggleFavorite,
    recentSearches,
    recordSearch,
    clearRecentSearches,
  } = useMusic();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<SearchMode>("Songs");
  const [actionTrack, setActionTrack] = useState<Track | null>(null);
  const matchingTracks = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    if (!needle) return [];
    return tracks.filter((track) =>
      [
        track.title,
        track.artist,
        track.album,
        track.albumArtist,
        track.genre,
        track.filename,
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase()
        .includes(needle),
    );
  }, [query, tracks]);
  const results = useMemo(() => {
    if (filter === "Songs") return matchingTracks;
    const seen = new Set<string>();
    return matchingTracks.filter((track) => {
      const artist = track.artist.trim() || "Unknown artist";
      if (seen.has(artist.toLocaleLowerCase())) return false;
      seen.add(artist.toLocaleLowerCase());
      return true;
    });
  }, [filter, matchingTracks]);

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.eyebrow}>FROM YOUR DEVICE</Text>
        <Text style={styles.title}>Search</Text>
        <View style={styles.searchBox}>
          <MaterialCommunityIcons name="magnify" size={21} color="#AAB2AC" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => recordSearch(query)}
            placeholder="Songs, artists, albums, files"
            placeholderTextColor="#7B8580"
            style={styles.input}
            returnKeyType="search"
            accessibilityLabel="Search local music"
          />
          {!!query && (
            <Pressable
              onPress={() => setQuery("")}
              hitSlop={8}
              accessibilityLabel="Clear search"
            >
              <MaterialCommunityIcons
                name="close-circle"
                size={19}
                color="#7B8580"
              />
            </Pressable>
          )}
        </View>
        {!!query && (
          <View style={styles.chips}>
            {(["Songs", "Artists"] as const).map((item) => (
              <Pressable
                key={item}
                onPress={() => setFilter(item)}
                style={[styles.chip, filter === item && styles.chipActive]}
              >
                <Text
                  style={[
                    styles.chipText,
                    filter === item && styles.chipTextActive,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            ))}
            <Text style={styles.resultCount}>
              {results.length} {filter.toLocaleLowerCase()}
            </Text>
          </View>
        )}
        {!query.trim() && recentSearches.length > 0 && (
          <View style={styles.recentBlock}>
            <View style={styles.recentHeader}>
              <Text style={styles.sectionTitle}>Recent searches</Text>
              <Pressable onPress={clearRecentSearches}>
                <Text style={styles.clearText}>Clear</Text>
              </Pressable>
            </View>
            {recentSearches.map((search) => (
              <Pressable
                key={search}
                onPress={() => setQuery(search)}
                style={styles.recentRow}
              >
                <MaterialCommunityIcons
                  name="history"
                  size={19}
                  color="#7C8880"
                />
                <Text numberOfLines={1} style={styles.recentText}>
                  {search}
                </Text>
                <MaterialCommunityIcons
                  name="arrow-top-left"
                  size={17}
                  color="#69746D"
                />
              </Pressable>
            ))}
          </View>
        )}
        {!!query.trim() && results.length > 0 ? (
          <View style={styles.list}>
            {results.map((track, index) => {
              const artistTracks = matchingTracks.filter(
                (item) => item.artist === track.artist,
              );
              return filter === "Artists" ? (
                <Pressable
                  key={`${track.artist}-${track.id}`}
                  onPress={() =>
                    playTrack(
                      artistTracks[0] ?? track,
                      artistTracks.length ? artistTracks : [track],
                    )
                  }
                  style={styles.artistRow}
                >
                  <Artwork track={track} size={50} index={index} />
                  <View style={styles.artistCopy}>
                    <Text numberOfLines={1} style={styles.artistName}>
                      {track.artist}
                    </Text>
                    <Text style={styles.artistMeta}>
                      {artistTracks.length} matching{" "}
                      {artistTracks.length === 1 ? "song" : "songs"}
                    </Text>
                  </View>
                  <MaterialCommunityIcons
                    name="play-circle-outline"
                    size={25}
                    color="#C8F05A"
                  />
                </Pressable>
              ) : (
                <TrackRow
                  key={track.id}
                  track={track}
                  index={index}
                  active={currentTrack?.id === track.id}
                  favorite={isFavorite(track.id)}
                  onPress={() => playTrack(track, matchingTracks)}
                  onFavorite={() => toggleFavorite(track.id)}
                  onMore={() => setActionTrack(track)}
                />
              );
            })}
          </View>
        ) : !!query.trim() ? (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <MaterialCommunityIcons
                name="magnify"
                size={24}
                color="#C8F05A"
              />
            </View>
            <Text style={styles.emptyTitle}>No local matches</Text>
            <Text style={styles.emptyCopy}>
              Try another name. Search only checks music found or imported on
              this device.
            </Text>
          </View>
        ) : (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <MaterialCommunityIcons
                name="music-note-outline"
                size={24}
                color="#C8F05A"
              />
            </View>
            <Text style={styles.emptyTitle}>Search your music</Text>
            <Text style={styles.emptyCopy}>
              {tracks.length
                ? `${tracks.length} local songs are ready to search offline.`
                : "Scan your device or import audio from Home or Library."}
            </Text>
          </View>
        )}
      </ScrollView>
      <TrackActionsModal
        track={actionTrack}
        visible={!!actionTrack}
        onClose={() => setActionTrack(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0B0D0F" },
  content: {
    paddingHorizontal: 20,
    paddingTop: 17,
    paddingBottom: 25,
    gap: 14,
    maxWidth: 560,
    width: "100%",
    alignSelf: "center",
  },
  eyebrow: {
    color: "#A5C76D",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  title: {
    color: "#F2F4F0",
    fontSize: 31,
    fontWeight: "800",
    letterSpacing: -0.8,
    marginTop: -9,
  },
  searchBox: {
    minHeight: 54,
    paddingHorizontal: 15,
    gap: 10,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1A2021",
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#2A3231",
    marginTop: 3,
  },
  input: { flex: 1, color: "#F0F2EF", fontSize: 14, paddingVertical: 12 },
  chips: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 2,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: "#171C1D",
  },
  chipActive: { backgroundColor: "#C8F05A" },
  chipText: { color: "#B1BAB4", fontSize: 11, fontWeight: "700" },
  chipTextActive: { color: "#11150D" },
  resultCount: { color: "#758079", marginLeft: "auto", fontSize: 11 },
  list: { gap: 5 },
  artistRow: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 8,
    borderRadius: 15,
    backgroundColor: "#14191A",
  },
  artistCopy: { flex: 1, gap: 4 },
  artistName: { color: "#E7EBE6", fontSize: 13, fontWeight: "700" },
  artistMeta: { color: "#818C85", fontSize: 11 },
  recentBlock: { gap: 4 },
  recentHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 3,
  },
  sectionTitle: { color: "#E5E9E4", fontSize: 14, fontWeight: "700" },
  clearText: { color: "#C8F05A", fontSize: 11, fontWeight: "700" },
  recentRow: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    borderBottomWidth: 1,
    borderBottomColor: "#1A2020",
  },
  recentText: { flex: 1, color: "#BDC5BF", fontSize: 13 },
  empty: { marginTop: 38, alignItems: "center", paddingHorizontal: 28, gap: 9 },
  emptyIcon: {
    width: 54,
    height: 54,
    borderRadius: 20,
    backgroundColor: "#1B2419",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: { color: "#E4E8E2", fontSize: 16, fontWeight: "700" },
  emptyCopy: {
    color: "#858E89",
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
  },
});
