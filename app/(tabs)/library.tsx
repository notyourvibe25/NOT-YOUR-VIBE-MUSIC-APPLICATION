import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Artwork } from "@/components/music/Artwork";
import { TrackActionsModal } from "@/components/music/TrackActionsModal";
import { TrackRow } from "@/components/music/TrackRow";
import { useMusic } from "@/lib/music/MusicProvider";
import type { Track } from "@/lib/music/types";

export default function LibraryScreen() {
  const { tracks, favorites, playlists, currentTrack, permission, isScanning, isImporting, scanDeviceMusic, importAudio, playTrack, isFavorite, toggleFavorite, createPlaylist } = useMusic();
  const [filter, setFilter] = useState<"သီချင်းစာရင်း" | "သီချင်းများ" | "အကြိုက်ဆုံး">("သီချင်းစာရင်း");
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [playlistName, setPlaylistName] = useState("");
  const [actionTrack, setActionTrack] = useState<Track | null>(null);
  const selectedPlaylist = playlists.find((item) => item.id === selectedPlaylistId) ?? null;
  const favoriteTracks = tracks.filter((track) => favorites.includes(track.id));
  const playlistTracks = useMemo(() => selectedPlaylist?.trackIds.map((id) => tracks.find((track) => track.id === id)).filter((track): track is Track => !!track) ?? [], [selectedPlaylist, tracks]);
  const handleCreate = () => {
    const createdPlaylist = createPlaylist(playlistName);
    if (createdPlaylist) setSelectedPlaylistId(createdPlaylist.id);
    setPlaylistName("");
    setShowCreate(false);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View><Text style={styles.eyebrow}>သင့်ဂီတ</Text><Text style={styles.title}>သီချင်းစာကြည့်တိုက်</Text></View>
          <Pressable style={styles.addButton} onPress={() => setShowCreate(true)} accessibilityLabel="သီချင်းစာရင်းဖန်တီးရန်"><MaterialCommunityIcons name="plus" size={23} color="#11150D" /></Pressable>
        </View>
        {selectedPlaylist ? (
          <>
            <Pressable onPress={() => setSelectedPlaylistId(null)} style={styles.back}><MaterialCommunityIcons name="arrow-left" size={18} color="#C8F05A" /><Text style={styles.backText}>သီချင်းစာရင်းများ</Text></Pressable>
            <View style={styles.featurePlaylist}>
              <Artwork size={112} index={Math.max(0, playlists.indexOf(selectedPlaylist))} />
              <View style={styles.featureCopy}><Text style={styles.playlistKicker}>သင့်သီချင်းစာရင်း</Text><Text numberOfLines={2} style={styles.playlistTitle}>{selectedPlaylist.name}</Text><Text style={styles.playlistMeta}>{playlistTracks.length} သီချင်း · အော့ဖ်လိုင်းအသင့်</Text></View>
            </View>
            <Pressable disabled={!playlistTracks.length} onPress={() => playlistTracks[0] && playTrack(playlistTracks[0], playlistTracks)} style={[styles.playAll, !playlistTracks.length && { opacity: 0.45 }]}><MaterialCommunityIcons name="play" size={19} color="#11150D" /><Text style={styles.playAllText}>အားလုံးဖွင့်ရန်</Text></Pressable>
            {playlistTracks.length ? <View style={styles.trackList}>{playlistTracks.map((track, index) => <TrackRow key={track.id} track={track} index={index} active={currentTrack?.id === track.id} favorite={isFavorite(track.id)} onPress={() => playTrack(track, playlistTracks)} onFavorite={() => toggleFavorite(track.id)} onMore={() => setActionTrack(track)} />)}</View> : <View style={styles.empty}><Text style={styles.emptyTitle}>ဤသီချင်းစာရင်း ဗလာဖြစ်နေသည်</Text><Text style={styles.emptyCopy}>သီချင်းн дээрх ••• цэсээр энд သီချင်း нэмээрэй.</Text></View>}
          </>
        ) : (
          <>
            <View style={styles.stats}>
              <View style={styles.statBlock}><Text style={styles.statNumber}>{tracks.length}</Text><Text style={styles.statLabel}>ဖုန်းထဲရှိသီချင်း</Text></View>
              <View style={styles.statDivider} />
              <View style={styles.statBlock}><Text style={styles.statNumber}>{playlists.length}</Text><Text style={styles.statLabel}>PLAYLIST</Text></View>
              <View style={styles.statDivider} />
              <View style={styles.statBlock}><Text style={styles.statNumber}>{favorites.length}</Text><Text style={styles.statLabel}>အကြိုက်ဆုံး</Text></View>
            </View>
            <View style={styles.filters}>
              {(["သီချင်းစာရင်း", "သီချင်းများ", "အကြိုက်ဆုံး"] as const).map((item) => <Pressable key={item} onPress={() => setFilter(item)} style={[styles.filter, filter === item && styles.filterActive]}><Text style={[styles.filterText, filter === item && styles.filterTextActive]}>{item}</Text></Pressable>)}
            </View>
            {filter === "သီချင်းစာရင်း" ? (
              playlists.length ? <View style={styles.playlists}>{playlists.map((playlist, index) => <Pressable key={playlist.id} onPress={() => setSelectedPlaylistId(playlist.id)} style={styles.playlistRow}><Artwork size={59} index={index} /><View style={styles.playlistCopy}><Text numberOfLines={1} style={styles.playlistRowTitle}>{playlist.name}</Text><Text style={styles.playlistRowMeta}>{playlist.trackIds.length} သီချင်း · Playlist</Text></View><MaterialCommunityIcons name="chevron-right" size={22} color="#6F7974" /></Pressable>)}</View> : <View style={styles.empty}><View style={styles.emptyIcon}><MaterialCommunityIcons name="playlist-music-outline" size={22} color="#C8F05A" /></View><Text style={styles.emptyTitle}>ပထမဆုံး သီချင်းစာရင်းဖန်တီးပါ</Text><Text style={styles.emptyCopy}>ကိုယ်ပိုင် дуртай သီချင်းнуудаа нэг дор цуглуулаарай.</Text><Pressable onPress={() => setShowCreate(true)} style={styles.outlineButton}><MaterialCommunityIcons name="plus" size={17} color="#C8F05A" /><Text style={styles.outlineButtonText}>သီချင်းစာရင်းဖန်တီးရန်</Text></Pressable></View>
            ) : (
              (filter === "သီချင်းများ" ? tracks : favoriteTracks).length ? <View style={styles.trackList}>{(filter === "သီချင်းများ" ? tracks : favoriteTracks).map((track, index) => <TrackRow key={track.id} track={track} index={index} active={currentTrack?.id === track.id} favorite={isFavorite(track.id)} onPress={() => playTrack(track, filter === "သီချင်းများ" ? tracks : favoriteTracks)} onFavorite={() => toggleFavorite(track.id)} onMore={() => setActionTrack(track)} />)}</View> : (
                <View style={styles.empty}><View style={styles.emptyIcon}><MaterialCommunityIcons name={filter === "အကြိုက်ဆုံး" ? "heart-outline" : "music-note-off-outline"} size={22} color="#C8F05A" /></View><Text style={styles.emptyTitle}>{filter === "အကြိုက်ဆုံး" ? "အကြိုက်ဆုံးသီချင်း မရှိသေးပါ" : "သီချင်းစာကြည့်တိုက် ဗလာဖြစ်နေသည်"}</Text><Text style={styles.emptyCopy}>{filter === "အကြိုက်ဆုံး" ? "သီချင်းхаа зүрхийг товшоод дуртайдаа хадгалаарай." : "Утасныхаа аудио санг хайх эсвэл файл сонгож нэмээрэй."}</Text>
                  {filter === "သီချင်းများ" && <View style={styles.emptyActions}><Pressable disabled={isScanning} onPress={() => void scanDeviceMusic()} style={styles.outlineButton}>{isScanning ? <ActivityIndicator size="small" color="#C8F05A" /> : <MaterialCommunityIcons name="folder-music-outline" size={17} color="#C8F05A" />}<Text style={styles.outlineButtonText}>{isScanning ? "ရှာဖွေနေသည်…" : permission === "denied" ? "Дахин зөвшөөрөх" : "ဖုန်းထဲမှ ရှာရန်"}</Text></Pressable><Pressable disabled={isImporting} onPress={() => void importAudio()} style={styles.outlineButton}>{isImporting ? <ActivityIndicator size="small" color="#C8F05A" /> : <MaterialCommunityIcons name="plus" size={17} color="#C8F05A" />}<Text style={styles.outlineButtonText}>{isImporting ? "ထည့်နေသည်…" : "ဖိုင်ရွေးရန်"}</Text></Pressable></View>}
                </View>
              )
            )}
          </>
        )}
      </ScrollView>
      <Modal visible={showCreate} transparent animationType="fade" onRequestClose={() => setShowCreate(false)}>
        <Pressable style={styles.modalScrim} onPress={() => setShowCreate(false)}>
          <Pressable style={styles.createCard} onPress={(event) => event.stopPropagation()}>
            <Text style={styles.createTitle}>သီချင်းစာရင်းအသစ်</Text><Text style={styles.createCopy}>သီချင်းကို цуглуулах нэр өгнө үү.</Text>
            <TextInput value={playlistName} onChangeText={setPlaylistName} autoFocus placeholder="ဥပမာ - ညသီချင်းများ" placeholderTextColor="#78807D" style={styles.input} returnKeyType="done" onSubmitEditing={handleCreate} />
            <View style={styles.modalButtons}><Pressable onPress={() => { setPlaylistName(""); setShowCreate(false); }} style={styles.cancel}><Text style={styles.cancelText}>ပယ်ဖျက်ရန်</Text></Pressable><Pressable onPress={handleCreate} disabled={!playlistName.trim()} style={[styles.confirm, !playlistName.trim() && { opacity: 0.5 }]}><Text style={styles.confirmText}>ဖန်တီးရန်</Text></Pressable></View>
          </Pressable>
        </Pressable>
      </Modal>
      <TrackActionsModal track={actionTrack} visible={!!actionTrack} onClose={() => setActionTrack(null)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0B0D0F" },
  content: { paddingHorizontal: 20, paddingTop: 15, paddingBottom: 28, gap: 19, maxWidth: 560, width: "100%", alignSelf: "center" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  eyebrow: { color: "#A5C76D", fontSize: 10, fontWeight: "800", letterSpacing: 1.5, marginBottom: 3 },
  title: { color: "#F2F4F0", fontSize: 31, fontWeight: "800", letterSpacing: -0.8 },
  addButton: { width: 43, height: 43, borderRadius: 22, backgroundColor: "#C8F05A", alignItems: "center", justifyContent: "center" },
  stats: { backgroundColor: "#151A1B", borderRadius: 20, paddingVertical: 17, paddingHorizontal: 13, flexDirection: "row", alignItems: "center", justifyContent: "space-around", borderWidth: 1, borderColor: "#252B2B" },
  statBlock: { alignItems: "center", gap: 3 },
  statNumber: { color: "#EFF3EB", fontSize: 18, fontWeight: "800" },
  statLabel: { color: "#7E8982", fontSize: 8, letterSpacing: 1.1, fontWeight: "800" },
  statDivider: { width: 1, height: 29, backgroundColor: "#303737" },
  filters: { flexDirection: "row", gap: 8 },
  filter: { paddingHorizontal: 14, height: 34, borderRadius: 18, justifyContent: "center", backgroundColor: "#171C1D" },
  filterActive: { backgroundColor: "#C8F05A" },
  filterText: { color: "#B4BDB7", fontWeight: "700", fontSize: 11 },
  filterTextActive: { color: "#11150D" },
  playlists: { gap: 9 },
  playlistRow: { flexDirection: "row", alignItems: "center", gap: 13, padding: 10, borderRadius: 17, backgroundColor: "#151A1B", borderWidth: 1, borderColor: "#242B2B" },
  playlistCopy: { flex: 1, gap: 5 },
  playlistRowTitle: { color: "#E8ECE7", fontSize: 14, fontWeight: "700" },
  playlistRowMeta: { color: "#858F89", fontSize: 11 },
  empty: { alignItems: "center", paddingHorizontal: 24, paddingVertical: 34, backgroundColor: "#121617", borderRadius: 21, borderWidth: 1, borderColor: "#202727", gap: 9 },
  emptyIcon: { width: 48, height: 48, borderRadius: 17, backgroundColor: "#20291B", alignItems: "center", justifyContent: "center", marginBottom: 2 },
  emptyTitle: { color: "#E5E9E4", fontSize: 15, fontWeight: "700", textAlign: "center" },
  emptyCopy: { color: "#858E89", fontSize: 12, textAlign: "center", lineHeight: 18 },
  emptyActions: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8, marginTop: 4 },
  outlineButton: { minHeight: 38, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1, borderColor: "#39423C", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  outlineButtonText: { color: "#D9E1D3", fontSize: 11, fontWeight: "700" },
  back: { flexDirection: "row", gap: 5, alignItems: "center", alignSelf: "flex-start", paddingVertical: 2 },
  backText: { color: "#C8F05A", fontSize: 12, fontWeight: "700" },
  featurePlaylist: { flexDirection: "row", alignItems: "center", gap: 15, backgroundColor: "#171D1B", padding: 14, borderRadius: 21, borderWidth: 1, borderColor: "#29312B" },
  featureCopy: { flex: 1, gap: 7 },
  playlistKicker: { color: "#B0CB79", letterSpacing: 1.2, fontSize: 9, fontWeight: "800" },
  playlistTitle: { color: "#F3F5F1", fontSize: 20, fontWeight: "800" },
  playlistMeta: { color: "#8A948E", fontSize: 11 },
  playAll: { height: 45, borderRadius: 23, backgroundColor: "#C8F05A", flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center" },
  playAllText: { color: "#11150D", fontWeight: "800", fontSize: 12 },
  trackList: { gap: 4 },
  modalScrim: { flex: 1, backgroundColor: "rgba(0,0,0,0.68)", justifyContent: "center", padding: 25 },
  createCard: { backgroundColor: "#171D1E", borderRadius: 24, padding: 21, borderWidth: 1, borderColor: "#303838" },
  createTitle: { color: "#F0F3EF", fontSize: 20, fontWeight: "800" },
  createCopy: { color: "#89938D", fontSize: 12, marginTop: 5, marginBottom: 16 },
  input: { minHeight: 49, backgroundColor: "#232A2A", borderRadius: 13, color: "#F3F5F2", paddingHorizontal: 14, fontSize: 14 },
  modalButtons: { flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 18 },
  cancel: { height: 40, justifyContent: "center", paddingHorizontal: 12 },
  cancelText: { color: "#B3BDB6", fontWeight: "700", fontSize: 12 },
  confirm: { height: 40, paddingHorizontal: 19, backgroundColor: "#C8F05A", borderRadius: 20, alignItems: "center", justifyContent: "center" },
  confirmText: { color: "#11150D", fontWeight: "800", fontSize: 12 },
});
