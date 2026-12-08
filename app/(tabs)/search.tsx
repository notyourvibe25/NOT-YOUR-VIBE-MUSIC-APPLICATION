import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { TrackActionsModal } from "@/components/music/TrackActionsModal";
import { TrackRow } from "@/components/music/TrackRow";
import { useMusic } from "@/lib/music/MusicProvider";
import type { Track } from "@/lib/music/types";

export default function SearchScreen() {
  const { tracks, currentTrack, playTrack, isFavorite, toggleFavorite } = useMusic();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"Songs" | "Artists">("Songs");
  const [actionTrack, setActionTrack] = useState<Track | null>(null);
  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    if (!needle) return tracks;
    return tracks.filter((track) => {
      const value = filter === "Artists" ? track.artist : `${track.title} ${track.artist} ${track.album}`;
      return value.toLocaleLowerCase().includes(needle);
    });
  }, [filter, query, tracks]);

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>FROM YOUR LIBRARY</Text>
        <Text style={styles.title}>Search</Text>
        <View style={styles.searchBox}>
          <MaterialCommunityIcons name="magnify" size={21} color="#AAB2AC" />
          <TextInput value={query} onChangeText={setQuery} placeholder="Search songs or artists" placeholderTextColor="#7B8580" style={styles.input} returnKeyType="search" />
          {!!query && <Pressable onPress={() => setQuery("")} hitSlop={8}><MaterialCommunityIcons name="close-circle" size={19} color="#7B8580" /></Pressable>}
        </View>
        <View style={styles.chips}>
          {(["Songs", "Artists"] as const).map((item) => (
            <Pressable key={item} onPress={() => setFilter(item)} style={[styles.chip, filter === item && styles.chipActive]}><Text style={[styles.chipText, filter === item && styles.chipTextActive]}>{item}</Text></Pressable>
          ))}
          <Text style={styles.resultCount}>{filtered.length} songs</Text>
        </View>
        {filtered.length > 0 ? (
          <View style={styles.list}>
            {filtered.map((track, index) => <TrackRow key={track.id} track={track} index={index} active={currentTrack?.id === track.id} favorite={isFavorite(track.id)} onPress={() => playTrack(track, filtered)} onFavorite={() => toggleFavorite(track.id)} onMore={() => setActionTrack(track)} />)}
          </View>
        ) : (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}><MaterialCommunityIcons name={query ? "magnify" : "music-note-outline"} size={24} color="#C8F05A" /></View>
            <Text style={styles.emptyTitle}>{query ? "No results found" : "Nothing to search yet"}</Text>
            <Text style={styles.emptyCopy}>{query ? "Try another song or artist name." : "Add music from Home or your Library."}</Text>
          </View>
        )}
      </ScrollView>
      <TrackActionsModal track={actionTrack} visible={!!actionTrack} onClose={() => setActionTrack(null)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0B0D0F" },
  content: { paddingHorizontal: 20, paddingTop: 17, paddingBottom: 25, gap: 14, maxWidth: 560, width: "100%", alignSelf: "center" },
  eyebrow: { color: "#A5C76D", fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  title: { color: "#F2F4F0", fontSize: 31, fontWeight: "800", letterSpacing: -0.8, marginTop: -9 },
  searchBox: { minHeight: 54, paddingHorizontal: 15, gap: 10, flexDirection: "row", alignItems: "center", backgroundColor: "#1A2021", borderRadius: 17, borderWidth: 1, borderColor: "#2A3231", marginTop: 3 },
  input: { flex: 1, color: "#F0F2EF", fontSize: 14, paddingVertical: 12 },
  chips: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 2 },
  chip: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: 18, backgroundColor: "#171C1D" },
  chipActive: { backgroundColor: "#C8F05A" },
  chipText: { color: "#B1BAB4", fontSize: 11, fontWeight: "700" },
  chipTextActive: { color: "#11150D" },
  resultCount: { color: "#758079", marginLeft: "auto", fontSize: 11 },
  list: { gap: 4 },
  empty: { marginTop: 50, alignItems: "center", paddingHorizontal: 28, gap: 9 },
  emptyIcon: { width: 54, height: 54, borderRadius: 20, backgroundColor: "#1B2419", alignItems: "center", justifyContent: "center", marginBottom: 4 },
  emptyTitle: { color: "#E4E8E2", fontSize: 16, fontWeight: "700" },
  emptyCopy: { color: "#858E89", fontSize: 12, textAlign: "center", lineHeight: 18 },
});
