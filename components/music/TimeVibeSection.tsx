import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { TrackActionsModal } from "@/components/music/TrackActionsModal";
import { TrackRow } from "@/components/music/TrackRow";
import { useTimeVibe } from "@/hooks/useTimeVibe";
import { useMusic } from "@/lib/music/MusicProvider";
import { buildVibePlaylistDraft } from "@/lib/music/time-vibe";
import type { Track } from "@/lib/music/types";

export function TimeVibeSection() {
  const {
    tracks,
    favorites,
    playlists,
    currentTrack,
    playHistory,
    playCounts,
    trackFeedback,
    playTrack,
    isFavorite,
    toggleFavorite,
    setTrackFeedback,
    createPlaylist,
  } = useMusic();
  const { now, periodLabel, period, mood, suggestions, fallback, setMood, refreshSuggestions } = useTimeVibe(
    tracks,
    favorites,
    playHistory,
    playCounts,
    trackFeedback,
  );
  const [showMoodEditor, setShowMoodEditor] = useState(false);
  const [draftMood, setDraftMood] = useState(mood);
  const [actionTrack, setActionTrack] = useState<Track | null>(null);
  const [savedMessage, setSavedMessage] = useState("");

  const shufflePlay = () => {
    if (!suggestions.length) return;
    const shuffled = [...suggestions];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }
    playTrack(shuffled[0], shuffled);
  };

  const savePlaylist = () => {
    if (!suggestions.length) return;
    const draft = buildVibePlaylistDraft(period, suggestions, playlists.map((playlist) => playlist.name));
    const created = createPlaylist(draft.name, draft.trackIds);
    if (created) setSavedMessage(`Saved “${created.name}” to your playlists.`);
  };

  const openMoodEditor = () => {
    setDraftMood(mood);
    setShowMoodEditor(true);
  };

  const saveMood = () => {
    setMood(draftMood);
    setShowMoodEditor(false);
  };

  return (
    <View style={styles.section}>
      <View style={styles.headingRow}>
        <View>
          <Text style={styles.eyebrow}>LOCAL-TIME PICKS</Text>
          <Text style={styles.title}>YOUR VIBE RIGHT NOW</Text>
        </View>
        <View style={styles.clock}>
          <MaterialCommunityIcons name="clock-outline" size={14} color="#C8F05A" />
          <Text style={styles.clockText}>{now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.periodRow}>
          <View style={styles.periodPill}><Text style={styles.periodText}>{periodLabel.toUpperCase()}</Text></View>
          <Pressable onPress={openMoodEditor} accessibilityLabel="Customize this time period's mood" style={styles.editMood}>
            <MaterialCommunityIcons name="tune-variant" size={15} color="#C8F05A" />
            <Text style={styles.editMoodText}>Customize</Text>
          </Pressable>
        </View>
        <Text style={styles.mood}>{mood}</Text>
        <Text style={styles.caption}>Suggestions from music stored on this device.</Text>

        {suggestions.length ? (
          <View style={styles.trackList}>
            {suggestions.map((track, index) => (
              <View key={track.id} style={styles.recommendation}>
                <TrackRow
                  track={track}
                  index={index}
                  active={currentTrack?.id === track.id}
                  favorite={isFavorite(track.id)}
                  onPress={() => playTrack(track, suggestions)}
                  onFavorite={() => toggleFavorite(track.id)}
                  onMore={() => setActionTrack(track)}
                />
                <View style={styles.feedbackRow}>
                  <Text style={styles.feedbackHint}>Tune your picks</Text>
                  <Pressable onPress={() => setTrackFeedback(track.id, 1)} accessibilityLabel={`More like ${track.title}`} hitSlop={8} style={styles.feedbackButton}>
                    <MaterialCommunityIcons name={trackFeedback[track.id] === 1 ? "thumb-up" : "thumb-up-outline"} size={16} color={trackFeedback[track.id] === 1 ? "#C8F05A" : "#7F8982"} />
                  </Pressable>
                  <Pressable onPress={() => setTrackFeedback(track.id, -1)} accessibilityLabel={`Less like ${track.title}`} hitSlop={8} style={styles.feedbackButton}>
                    <MaterialCommunityIcons name={trackFeedback[track.id] === -1 ? "thumb-down" : "thumb-down-outline"} size={16} color={trackFeedback[track.id] === -1 ? "#F09C85" : "#7F8982"} />
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.empty}>
            <MaterialCommunityIcons name="music-note-off-outline" size={21} color="#C8F05A" />
            <Text style={styles.emptyText}>{fallback ?? "No playable local tracks are available right now."}</Text>
          </View>
        )}

        {!!fallback && suggestions.length > 0 && <Text style={styles.fallback}>{fallback}</Text>}
        {!!savedMessage && <Text accessibilityLiveRegion="polite" style={styles.saved}>{savedMessage}</Text>}
        <View style={styles.actions}>
          <Pressable disabled={!suggestions.length} onPress={() => playTrack(suggestions[0], suggestions)} style={[styles.primary, !suggestions.length && styles.disabled]}>
            <MaterialCommunityIcons name="play" size={17} color="#11150D" /><Text style={styles.primaryText}>Play</Text>
          </Pressable>
          <Pressable disabled={!suggestions.length} onPress={shufflePlay} style={[styles.action, !suggestions.length && styles.disabled]}>
            <MaterialCommunityIcons name="shuffle-variant" size={16} color="#E4E9E0" /><Text style={styles.actionText}>Shuffle Play</Text>
          </Pressable>
          <Pressable disabled={!suggestions.length} onPress={savePlaylist} style={[styles.action, !suggestions.length && styles.disabled]}>
            <MaterialCommunityIcons name="playlist-plus" size={17} color="#E4E9E0" /><Text style={styles.actionText}>Save as Playlist</Text>
          </Pressable>
          <Pressable onPress={() => { setSavedMessage(""); refreshSuggestions(); }} style={styles.refresh} accessibilityLabel="Refresh suggestions">
            <MaterialCommunityIcons name="refresh" size={17} color="#C8F05A" />
          </Pressable>
        </View>
      </View>

      <Modal visible={showMoodEditor} transparent animationType="fade" onRequestClose={() => setShowMoodEditor(false)}>
        <Pressable style={styles.scrim} onPress={() => setShowMoodEditor(false)}>
          <Pressable style={styles.dialog} onPress={(event) => event.stopPropagation()}>
            <Text style={styles.dialogTitle}>Set your {periodLabel.toLowerCase()} mood</Text>
            <Text style={styles.dialogCopy}>Use words that describe the local tracks you want to hear.</Text>
            <TextInput value={draftMood} onChangeText={setDraftMood} placeholder="calm, acoustic, uplifting" placeholderTextColor="#78807D" style={styles.input} maxLength={80} autoFocus returnKeyType="done" onSubmitEditing={saveMood} />
            <View style={styles.dialogActions}>
              <Pressable onPress={() => setShowMoodEditor(false)} style={styles.cancel}><Text style={styles.cancelText}>Cancel</Text></Pressable>
              <Pressable onPress={saveMood} style={styles.save}><Text style={styles.saveText}>Save mood</Text></Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
      <TrackActionsModal track={actionTrack} visible={!!actionTrack} onClose={() => setActionTrack(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 11 },
  headingRow: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
  eyebrow: { color: "#748078", fontSize: 9, fontWeight: "800", letterSpacing: 1.35, marginBottom: 4 },
  title: { color: "#F0F2EE", fontSize: 17, fontWeight: "900", letterSpacing: -0.25 },
  clock: { flexDirection: "row", alignItems: "center", gap: 5, paddingBottom: 2 },
  clockText: { color: "#C9D0C8", fontSize: 12, fontWeight: "700", fontVariant: ["tabular-nums"] },
  card: { backgroundColor: "#141A18", borderRadius: 22, borderWidth: 1, borderColor: "#2A332C", padding: 15, gap: 8 },
  periodRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  periodPill: { backgroundColor: "#252E21", paddingHorizontal: 9, paddingVertical: 5, borderRadius: 20 },
  periodText: { color: "#C8F05A", fontSize: 9, fontWeight: "900", letterSpacing: 1.1 },
  editMood: { flexDirection: "row", alignItems: "center", gap: 5, paddingVertical: 4, paddingLeft: 8 },
  editMoodText: { color: "#C8F05A", fontSize: 11, fontWeight: "700" },
  mood: { color: "#E7ECE4", fontSize: 15, lineHeight: 21, fontWeight: "700", textTransform: "capitalize" },
  caption: { color: "#818C84", fontSize: 11, lineHeight: 16, marginTop: -4 },
  trackList: { marginTop: 2 },
  recommendation: { borderBottomWidth: 1, borderBottomColor: "#222A26", paddingBottom: 2 },
  feedbackRow: { flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 12, marginTop: -4, paddingBottom: 4 },
  feedbackHint: { color: "#69746D", fontSize: 9, marginRight: "auto" },
  feedbackButton: { minWidth: 25, minHeight: 24, alignItems: "center", justifyContent: "center" },
  empty: { flexDirection: "row", gap: 10, alignItems: "center", backgroundColor: "#101514", borderRadius: 14, padding: 13, marginTop: 3 },
  emptyText: { flex: 1, color: "#AAB3AC", fontSize: 11, lineHeight: 16 },
  fallback: { color: "#A7B77D", fontSize: 10, lineHeight: 15, marginTop: 1 },
  saved: { color: "#C8F05A", fontSize: 11, fontWeight: "600" },
  actions: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 7, marginTop: 5 },
  primary: { minHeight: 38, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, paddingHorizontal: 13, borderRadius: 20, backgroundColor: "#C8F05A" },
  primaryText: { color: "#11150D", fontSize: 11, fontWeight: "900" },
  action: { minHeight: 37, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, paddingHorizontal: 10, borderRadius: 19, borderWidth: 1, borderColor: "#343D37" },
  actionText: { color: "#D8DED7", fontSize: 10, fontWeight: "700" },
  refresh: { width: 35, height: 35, alignItems: "center", justifyContent: "center", marginLeft: "auto" },
  disabled: { opacity: 0.4 },
  scrim: { flex: 1, backgroundColor: "rgba(0,0,0,0.72)", justifyContent: "center", padding: 24 },
  dialog: { backgroundColor: "#171D1E", borderRadius: 23, padding: 20, borderWidth: 1, borderColor: "#303838" },
  dialogTitle: { color: "#F0F3EF", fontSize: 19, fontWeight: "800" },
  dialogCopy: { color: "#89938D", fontSize: 12, lineHeight: 17, marginTop: 6, marginBottom: 16 },
  input: { minHeight: 49, backgroundColor: "#232A2A", borderRadius: 13, color: "#F3F5F2", paddingHorizontal: 14, fontSize: 14 },
  dialogActions: { flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 18 },
  cancel: { height: 40, justifyContent: "center", paddingHorizontal: 12 },
  cancelText: { color: "#B3BDB6", fontWeight: "700", fontSize: 12 },
  save: { height: 40, paddingHorizontal: 17, backgroundColor: "#C8F05A", borderRadius: 20, alignItems: "center", justifyContent: "center" },
  saveText: { color: "#11150D", fontWeight: "800", fontSize: 12 },
});
