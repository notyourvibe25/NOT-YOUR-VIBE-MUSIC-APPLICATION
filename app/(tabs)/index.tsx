import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Artwork } from "@/components/music/Artwork";
import { TrackActionsModal } from "@/components/music/TrackActionsModal";
import { TrackRow } from "@/components/music/TrackRow";
import { useMusic } from "@/lib/music/MusicProvider";
import type { Track } from "@/lib/music/types";

export default function HomeScreen() {
  const router = useRouter();
  const { tracks, favorites, playlists, permission, isScanning, isImporting, libraryError, scanDeviceMusic, importAudio, playTrack, currentTrack, isFavorite, toggleFavorite } = useMusic();
  const [activeFilter, setActiveFilter] = useState<"အားလုံး" | "အကြိုက်ဆုံး">("အားလုံး");
  const [actionTrack, setActionTrack] = useState<Track | null>(null);
  const visibleTracks = activeFilter === "အကြိုက်ဆုံး" ? tracks.filter((track) => favorites.includes(track.id)) : tracks;

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <View style={styles.brand}>
            <View style={styles.brandMark}><MaterialCommunityIcons name="waveform" size={18} color="#C8F05A" /></View>
            <Text style={styles.brandText}>NOT YOUR VIBE <Text style={styles.brandAccent}>MUSIC</Text></Text>
          </View>
          <Pressable onPress={() => router.push("/player")} style={styles.profileButton} accessibilityLabel="သီချင်းဖွင့်စက်ကို ဖွင့်ရန်">
            <MaterialCommunityIcons name="music-note" size={19} color="#DDE3DB" />
          </Pressable>
        </View>

        <View style={styles.greeting}>
          <Text style={styles.eyebrow}>ကိုယ်ပိုင်သံစဉ်ကို ရှာဖွေပါ</Text>
          <Text style={styles.heading}>ယနေ့ သင့်သီချင်း</Text>
          <Text style={styles.subheading}>ကိုယ်ပိုင် хөгжмөө, өөрийнхөөрөө сонс.</Text>
        </View>

        <View style={styles.filters}>
          {(["အားလုံး", "အကြိုက်ဆုံး"] as const).map((filter) => (
            <Pressable key={filter} onPress={() => setActiveFilter(filter)} style={[styles.filter, activeFilter === filter && styles.filterSelected]}>
              <Text style={[styles.filterText, activeFilter === filter && styles.filterTextSelected]}>{filter}</Text>
            </Pressable>
          ))}
          <View style={styles.offlineBadge}><MaterialCommunityIcons name="wifi-off" size={13} color="#A2ACA7" /><Text style={styles.offlineText}>အော့ဖ်လိုင်းအသင့်</Text></View>
        </View>

        <View style={styles.hero}>
          <View style={styles.heroGlow} />
          <View style={styles.heroTop}>
            <View style={styles.heroTag}><MaterialCommunityIcons name="music-note-eighth" size={14} color="#C8F05A" /><Text style={styles.heroTagText}>LOCAL SOUND</Text></View>
            {tracks.length > 0 && <Text style={styles.heroCount}>{tracks.length} ပုဒ်</Text>}
          </View>
          <Text style={styles.heroTitle}>{tracks.length ? "သင့်သီချင်း။\nသင့်ရွေးချယ်မှု။" : "ကိုယ်ပိုင်\nသီချင်းကို ဖွင့်ပါ။"}</Text>
          <Text style={styles.heroCopy}>{tracks.length ? "အင်တာနက်မရှိလည်း နားထောင်စရာ သီချင်းရှိနေပါစေ။" : "ဖုန်းထဲမှ သီချင်းများထည့်ပြီး အော့ဖ်လိုင်းနားထောင်ပါ။"}</Text>
          <View style={styles.heroButtons}>
            {tracks.length ? (
              <Pressable onPress={() => playTrack(tracks[0], tracks)} style={styles.primaryButton}>
                <MaterialCommunityIcons name="play" size={18} color="#10130C" /><Text style={styles.primaryButtonText}>သီချင်းဖွင့်ရန်</Text>
              </Pressable>
            ) : (
              <Pressable disabled={isScanning} onPress={() => void scanDeviceMusic()} style={styles.primaryButton}>
                {isScanning ? <ActivityIndicator size="small" color="#10130C" /> : <MaterialCommunityIcons name="folder-music-outline" size={18} color="#10130C" />}
                <Text style={styles.primaryButtonText}>{isScanning ? "ရှာဖွေနေသည်…" : "ဖုန်းထဲမှ သီချင်းများရှာရန်"}</Text>
              </Pressable>
            )}
            <Pressable disabled={isImporting} onPress={() => void importAudio()} style={styles.secondaryButton}>
              {isImporting ? <ActivityIndicator size="small" color="#D8E0D6" /> : <MaterialCommunityIcons name="plus" size={19} color="#D8E0D6" />}
              <Text style={styles.secondaryButtonText}>{isImporting ? "ထည့်နေသည်…" : "ဖိုင်ရွေးရန်"}</Text>
            </Pressable>
          </View>
          {!!libraryError && <Text style={styles.errorCopy}>{libraryError}</Text>}
          {permission === "denied" && <Text style={styles.permissionCopy}>Зөвшөөрөлгүй байсан ч “ဖိုင်ရွေးရန်”-оор သီချင်းгаа нэмэж болно.</Text>}
          {permission === "unsupported" && <Text style={styles.permissionCopy}>ဖုန်းထဲရှိ သီချင်းများကိုကြည့်ရန် Android တွင်ဖွင့်ပါ။</Text>}
        </View>

        {playlists.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View><Text style={styles.sectionEyebrow}>သင့်အတွက်</Text><Text style={styles.sectionTitle}>အမြန်ဝင်ရန်</Text></View>
              <Pressable onPress={() => router.navigate("/(tabs)/library")} style={styles.textButton}><Text style={styles.textButtonLabel}>အားလုံး</Text><MaterialCommunityIcons name="chevron-right" size={17} color="#C8F05A" /></Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.playlistStrip}>
              {playlists.slice(0, 5).map((Playlist, index) => (
                <Pressable key={Playlist.id} onPress={() => router.navigate("/(tabs)/library")} style={({ pressed }) => [styles.playlistCard, pressed && { opacity: 0.8 }]}>
                  <Artwork size={54} index={index + 1} />
                  <View style={{ flex: 1 }}><Text numberOfLines={1} style={styles.playlistName}>{Playlist.name}</Text><Text style={styles.playlistSub}>{Playlist.trackIds.length} သီချင်း</Text></View>
                  <MaterialCommunityIcons name="play-circle" size={26} color="#C8F05A" />
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View><Text style={styles.sectionEyebrow}>{activeFilter === "အကြိုက်ဆုံး" ? "သင်နှစ်သက်သော" : "ဖုန်းထဲရှိသီချင်းများ"}</Text><Text style={styles.sectionTitle}>{activeFilter === "အကြိုက်ဆုံး" ? "အကြိုက်ဆုံးသီချင်းများ" : "မကြာသေးမီက ထည့်ထားသည်"}</Text></View>
            {tracks.length > 0 && <Pressable onPress={() => router.navigate("/(tabs)/library")} style={styles.textButton}><Text style={styles.textButtonLabel}>အားလုံး</Text><MaterialCommunityIcons name="chevron-right" size={17} color="#C8F05A" /></Pressable>}
          </View>
          {visibleTracks.length ? (
            <View style={styles.trackList}>
              {visibleTracks.slice(0, 6).map((track, index) => (
                <TrackRow key={track.id} track={track} index={index} active={currentTrack?.id === track.id} favorite={isFavorite(track.id)} onPress={() => playTrack(track, visibleTracks)} onFavorite={() => toggleFavorite(track.id)} onMore={() => setActionTrack(track)} />
              ))}
            </View>
          ) : (
            <View style={styles.emptyTracks}>
              <View style={styles.emptyIcon}><MaterialCommunityIcons name={activeFilter === "အကြိုက်ဆုံး" ? "heart-outline" : "music-note-off-outline"} size={22} color="#C8F05A" /></View>
              <Text style={styles.emptyTitle}>{activeFilter === "အကြိုက်ဆုံး" ? "အကြိုက်ဆုံးသီချင်း မရှိသေးပါ" : "သင့်စာကြည့်တိုက်တွင် သီချင်းမရှိသေးပါ"}</Text>
              <Text style={styles.emptyCopy}>{activeFilter === "အကြိုက်ဆုံး" ? "သီချင်း хажуугийн зүрхийг товшоод энд хадгалаарай." : "သီချင်းကို утаснаасаа хайх эсвэл аудио файл сонгоно уу."}</Text>
            </View>
          )}
        </View>
        <Text style={styles.footer}>သင့်စာကြည့်တိုက် · အော့ဖ်လိုင်းသုံးနိုင်သည်</Text>
      </ScrollView>
      <TrackActionsModal track={actionTrack} visible={!!actionTrack} onClose={() => setActionTrack(null)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0B0D0F" },
  content: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 24, gap: 24, maxWidth: 560, width: "100%", alignSelf: "center" },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brand: { flexDirection: "row", alignItems: "center", gap: 9 },
  brandMark: { width: 31, height: 31, borderRadius: 10, backgroundColor: "#191F17", alignItems: "center", justifyContent: "center" },
  brandText: { color: "#F5F6F3", fontSize: 11, letterSpacing: 1.15, fontWeight: "900" },
  brandAccent: { color: "#C8F05A" },
  profileButton: { width: 39, height: 39, borderRadius: 20, backgroundColor: "#1A2020", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#2D3433" },
  greeting: { gap: 5, marginTop: 4 },
  eyebrow: { color: "#A5C76D", fontSize: 10, fontWeight: "800", letterSpacing: 1.55 },
  heading: { color: "#F2F4F0", fontSize: 30, fontWeight: "800", letterSpacing: -0.8 },
  subheading: { color: "#8B9390", fontSize: 14, marginTop: 1 },
  filters: { flexDirection: "row", alignItems: "center", gap: 8 },
  filter: { paddingHorizontal: 15, height: 34, borderRadius: 18, justifyContent: "center", backgroundColor: "#1A2021" },
  filterSelected: { backgroundColor: "#C8F05A" },
  filterText: { color: "#C2C9C4", fontSize: 12, fontWeight: "700" },
  filterTextSelected: { color: "#11150D" },
  offlineBadge: { flexDirection: "row", alignItems: "center", gap: 5, marginLeft: "auto" },
  offlineText: { color: "#89928D", fontSize: 10, fontWeight: "600" },
  hero: { backgroundColor: "#191E1B", borderRadius: 25, padding: 21, overflow: "hidden", borderWidth: 1, borderColor: "#2A3328", gap: 9 },
  heroGlow: { position: "absolute", width: 210, height: 210, borderRadius: 110, backgroundColor: "#516333", opacity: 0.16, right: -78, top: -90 },
  heroTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  heroTag: { flexDirection: "row", alignItems: "center", gap: 6 },
  heroTagText: { color: "#C8F05A", fontSize: 9, letterSpacing: 1.4, fontWeight: "900" },
  heroCount: { color: "#929E87", fontSize: 9, letterSpacing: 1.1, fontWeight: "800" },
  heroTitle: { color: "#F5F6F2", fontSize: 28, lineHeight: 33, fontWeight: "800", letterSpacing: -0.7, marginTop: 4 },
  heroCopy: { color: "#A2AAA1", fontSize: 13, lineHeight: 19, maxWidth: 290 },
  heroButtons: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 9, marginTop: 8 },
  primaryButton: { minHeight: 43, paddingHorizontal: 15, borderRadius: 24, backgroundColor: "#C8F05A", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7 },
  primaryButtonText: { color: "#11150D", fontWeight: "800", fontSize: 12 },
  secondaryButton: { minHeight: 42, paddingHorizontal: 13, borderRadius: 23, borderWidth: 1, borderColor: "#414944", backgroundColor: "rgba(10,12,11,0.24)", flexDirection: "row", alignItems: "center", gap: 5 },
  secondaryButtonText: { color: "#DEE3DC", fontWeight: "700", fontSize: 12 },
  errorCopy: { color: "#FF9D8E", fontSize: 11, lineHeight: 16, marginTop: 1 },
  permissionCopy: { color: "#949E97", fontSize: 11, lineHeight: 16 },
  section: { gap: 12 },
  sectionHeader: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
  sectionEyebrow: { color: "#748078", fontSize: 9, fontWeight: "800", letterSpacing: 1.3, marginBottom: 4 },
  sectionTitle: { color: "#F0F2EE", fontSize: 19, fontWeight: "800", letterSpacing: -0.3 },
  textButton: { flexDirection: "row", alignItems: "center", gap: 1, paddingBottom: 2 },
  textButtonLabel: { color: "#C8F05A", fontSize: 12, fontWeight: "700" },
  playlistStrip: { gap: 10, paddingRight: 10 },
  playlistCard: { width: 235, minHeight: 74, borderRadius: 17, backgroundColor: "#171D1D", padding: 10, gap: 10, flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: "#252C2C" },
  playlistName: { color: "#E9ECE8", fontWeight: "700", fontSize: 13 },
  playlistSub: { color: "#858E89", fontSize: 11, marginTop: 4 },
  trackList: { gap: 4 },
  emptyTracks: { alignItems: "center", paddingHorizontal: 24, paddingVertical: 25, borderRadius: 20, backgroundColor: "#121617", borderWidth: 1, borderColor: "#202727", gap: 8 },
  emptyIcon: { width: 42, height: 42, borderRadius: 15, backgroundColor: "#20291B", alignItems: "center", justifyContent: "center", marginBottom: 1 },
  emptyTitle: { color: "#DDE2DD", fontWeight: "700", fontSize: 14, textAlign: "center" },
  emptyCopy: { color: "#818B85", fontSize: 12, lineHeight: 17, textAlign: "center" },
  footer: { textAlign: "center", color: "#59625C", letterSpacing: 1.5, fontSize: 8, fontWeight: "700", paddingTop: 2 },
});
