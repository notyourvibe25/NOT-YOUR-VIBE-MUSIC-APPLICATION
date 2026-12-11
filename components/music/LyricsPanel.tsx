import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, FlatList, Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { useMusic } from "@/lib/music/MusicProvider";
import { getCurrentLyricIndex, parseLyrics } from "@/lib/music/lyrics";
import type { Track } from "@/lib/music/types";

export function LyricsPanel({ track, currentTime, visible, onClose }: { track: Track; currentTime: number; visible: boolean; onClose: () => void }) {
  const { lyricsByTrack, importLyricsForTrack, removeLyricsForTrack, adjustLyricsOffset } = useMusic();
  const list = useRef<FlatList>(null);
  const [busy, setBusy] = useState(false);
  const record = lyricsByTrack[track.id];
  const lyrics = useMemo(() => record ? parseLyrics(record.content) : null, [record]);
  const currentIndex = lyrics ? getCurrentLyricIndex(lyrics, currentTime, record?.offsetMs ?? 0) : -1;

  useEffect(() => {
    if (!visible || currentIndex < 0 || !list.current) return;
    const timer = setTimeout(() => list.current?.scrollToIndex({ index: currentIndex, animated: true, viewPosition: 0.48 }), 80);
    return () => clearTimeout(timer);
  }, [currentIndex, visible]);

  const importFile = async () => {
    setBusy(true);
    try {
      await importLyricsForTrack(track.id);
    } catch (error) {
      Alert.alert("Could not import lyrics", error instanceof Error ? error.message : "Choose a readable local .lrc or text file.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.screen}>
        <View style={styles.header}>
          <Pressable onPress={onClose} style={styles.icon} accessibilityLabel="Close lyrics"><MaterialCommunityIcons name="chevron-down" size={25} color="#EDF1EA" /></Pressable>
          <View style={{ flex: 1 }}><Text style={styles.kicker}>OFFLINE LYRICS</Text><Text numberOfLines={1} style={styles.title}>{track.title}</Text></View>
          <Pressable onPress={() => void importFile()} disabled={busy} style={styles.icon} accessibilityLabel="Import lyrics file"><MaterialCommunityIcons name={busy ? "timer-sand" : "file-import-outline"} size={22} color="#C8F05A" /></Pressable>
        </View>
        {record ? (
          <>
            <Text style={styles.filename}>{record.filename} · {lyrics?.kind === "timed" ? "Synced LRC" : "Plain text"}</Text>
            {lyrics && lyrics.kind === "timed" ? (
              <FlatList ref={list} data={lyrics.lines} keyExtractor={(item, index) => `${item.timeMs}-${index}`} contentContainerStyle={styles.lines} onScrollToIndexFailed={(info) => setTimeout(() => list.current?.scrollToIndex({ index: info.index, animated: true, viewPosition: 0.48 }), 150)} renderItem={({ item, index }) => (
                <Text style={[styles.line, index === currentIndex && styles.activeLine]}>{item.text || "♪"}</Text>
              )} />
            ) : (
              <FlatList data={lyrics?.lines ?? []} keyExtractor={(_, index) => String(index)} contentContainerStyle={styles.lines} renderItem={({ item }) => <Text style={styles.plainLine}>{item.text}</Text>} />
            )}
            {lyrics?.kind === "timed" && <View style={styles.offsetRow}>
              <Text style={styles.offsetLabel}>Sync offset · {record.offsetMs >= 0 ? "+" : ""}{(record.offsetMs / 1000).toFixed(1)}s</Text>
              <Pressable style={styles.offsetButton} onPress={() => adjustLyricsOffset(track.id, -500)}><Text style={styles.offsetText}>−0.5s</Text></Pressable>
              <Pressable style={styles.offsetButton} onPress={() => adjustLyricsOffset(track.id, 500)}><Text style={styles.offsetText}>+0.5s</Text></Pressable>
            </View>}
            <Pressable style={styles.removeButton} onPress={() => removeLyricsForTrack(track.id)}><Text style={styles.removeText}>Remove local lyrics</Text></Pressable>
          </>
        ) : (
          <View style={styles.empty}>
            <MaterialCommunityIcons name="text-box-multiple-outline" size={36} color="#C8F05A" />
            <Text style={styles.emptyTitle}>No local lyrics linked</Text>
            <Text style={styles.emptyCopy}>Import a matching .lrc or plain-text lyrics file from this device. Lyrics are stored only in the app; nothing is fetched online.</Text>
            <Pressable style={styles.importButton} onPress={() => void importFile()} disabled={busy}><Text style={styles.importText}>{busy ? "Opening…" : "Choose local lyrics"}</Text></Pressable>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#0B0D0F", paddingTop: 42, paddingHorizontal: 20 }, header: { height: 58, flexDirection: "row", alignItems: "center", gap: 10 }, icon: { width: 42, height: 42, alignItems: "center", justifyContent: "center" }, kicker: { color: "#A5C76D", fontSize: 9, fontWeight: "900", letterSpacing: 1.4 }, title: { color: "#F3F5F1", fontWeight: "800", fontSize: 16, marginTop: 3 }, filename: { color: "#838E87", fontSize: 11, textAlign: "center", marginTop: 13 }, lines: { paddingVertical: 25, paddingHorizontal: 12, gap: 18, alignItems: "center" }, line: { color: "#737E77", fontSize: 20, fontWeight: "700", textAlign: "center", lineHeight: 31 }, activeLine: { color: "#D7F485", fontSize: 25, lineHeight: 36 }, plainLine: { color: "#D4DAD4", fontSize: 17, lineHeight: 26, width: "100%" }, offsetRow: { flexDirection: "row", gap: 7, alignItems: "center", justifyContent: "center", paddingVertical: 10 }, offsetLabel: { color: "#AAB3AC", fontSize: 11, marginRight: 5 }, offsetButton: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 15, backgroundColor: "#20271E" }, offsetText: { color: "#D8EF8C", fontWeight: "700", fontSize: 11 }, removeButton: { alignSelf: "center", padding: 12 }, removeText: { color: "#EE9D8E", fontWeight: "700", fontSize: 11 }, empty: { flex: 1, justifyContent: "center", alignItems: "center", padding: 25, gap: 14 }, emptyTitle: { color: "#EEF1EC", fontWeight: "800", fontSize: 17 }, emptyCopy: { color: "#929C95", fontSize: 12, lineHeight: 19, textAlign: "center", maxWidth: 300 }, importButton: { marginTop: 5, borderRadius: 20, paddingHorizontal: 20, paddingVertical: 12, backgroundColor: "#C8F05A" }, importText: { color: "#10140C", fontSize: 12, fontWeight: "800" },
});
