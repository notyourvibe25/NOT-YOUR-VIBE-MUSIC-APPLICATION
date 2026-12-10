import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Artwork } from "@/components/music/Artwork";
import { TrackActionsModal } from "@/components/music/TrackActionsModal";
import { TrackRow } from "@/components/music/TrackRow";
import { TimeVibeSection } from "@/components/music/TimeVibeSection";
import { useMusic } from "@/lib/music/MusicProvider";
import type { Track } from "@/lib/music/types";

export default function HomeScreen() {
  const router = useRouter();
  const {
    tracks,
    favorites,
    playlists,
    history,
    playCounts,
    permission,
    isScanning,
    isImporting,
    libraryError,
    scanDeviceMusic,
    importAudio,
    playTrack,
    playShuffled,
    currentTrack,
    isFavorite,
    toggleFavorite,
  } = useMusic();
  const [actionTrack, setActionTrack] = useState<Track | null>(null);
  const favoriteTracks = useMemo(
    () => tracks.filter((track) => favorites.includes(track.id)),
    [favorites, tracks],
  );
  const recentTracks = useMemo(
    () =>
      history
        .map((id) => tracks.find((track) => track.id === id))
        .filter((track): track is Track => !!track),
    [history, tracks],
  );
  const mostPlayedTracks = useMemo(
    () =>
      [...tracks]
        .filter((track) => (playCounts[track.id] ?? 0) > 0)
        .sort(
          (a, b) =>
            (playCounts[b.id] ?? 0) - (playCounts[a.id] ?? 0) ||
            a.title.localeCompare(b.title),
        )
        .slice(0, 5),
    [playCounts, tracks],
  );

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
        <View style={styles.topRow}>
          <View style={styles.brand}>
            <View style={styles.brandMark}>
              <MaterialCommunityIcons
                name="waveform"
                size={18}
                color="#C8F05A"
              />
            </View>
            <Text style={styles.brandText}>
              NOT YOUR VIBE <Text style={styles.brandAccent}>MUSIC</Text>
            </Text>
          </View>
          <Pressable
            onPress={() => router.push("/(tabs)/search")}
            style={styles.profileButton}
            accessibilityLabel="Search your music"
          >
            <MaterialCommunityIcons name="magnify" size={21} color="#DDE3DB" />
          </Pressable>
        </View>

        <View style={styles.greeting}>
          <Text style={styles.eyebrow}>YOUR OFFLINE MUSIC</Text>
          <Text style={styles.heading}>Your sound, today</Text>
          <Text style={styles.subheading}>
            A home for the music already on your device.
          </Text>
        </View>

        <View style={styles.hero}>
          <View style={styles.heroGlow} />
          <View style={styles.heroTop}>
            <View style={styles.heroTag}>
              <MaterialCommunityIcons
                name="music-note-eighth"
                size={14}
                color="#C8F05A"
              />
              <Text style={styles.heroTagText}>LOCAL LIBRARY</Text>
            </View>
            <Text style={styles.heroCount}>
              {tracks.length} {tracks.length === 1 ? "SONG" : "SONGS"}
            </Text>
          </View>
          <Text style={styles.heroTitle}>
            {tracks.length ? "Your music.\nYour rules." : "Find your\nsound."}
          </Text>
          <Text style={styles.heroCopy}>
            {tracks.length
              ? "Your collection is ready whenever you are — no connection needed."
              : "Scan your phone or choose an audio file to start your offline library."}
          </Text>
          <View style={styles.heroButtons}>
            {tracks.length ? (
              <>
                <Pressable
                  onPress={() => playTrack(tracks[0], tracks)}
                  style={styles.primaryButton}
                >
                  <MaterialCommunityIcons
                    name="play"
                    size={18}
                    color="#10130C"
                  />
                  <Text style={styles.primaryButtonText}>Play all</Text>
                </Pressable>
                <Pressable
                  onPress={() => playShuffled(tracks)}
                  style={styles.secondaryButton}
                >
                  <MaterialCommunityIcons
                    name="shuffle-variant"
                    size={17}
                    color="#D8E0D6"
                  />
                  <Text style={styles.secondaryButtonText}>Shuffle</Text>
                </Pressable>
              </>
            ) : (
              <Pressable
                disabled={isScanning}
                onPress={() => void scanDeviceMusic()}
                style={styles.primaryButton}
              >
                {isScanning ? (
                  <ActivityIndicator size="small" color="#10130C" />
                ) : (
                  <MaterialCommunityIcons
                    name="folder-music-outline"
                    size={18}
                    color="#10130C"
                  />
                )}
                <Text style={styles.primaryButtonText}>
                  {isScanning ? "Scanning…" : "Scan device"}
                </Text>
              </Pressable>
            )}
            <Pressable
              disabled={isImporting}
              onPress={() => void importAudio()}
              style={styles.secondaryButton}
            >
              {isImporting ? (
                <ActivityIndicator size="small" color="#D8E0D6" />
              ) : (
                <MaterialCommunityIcons name="plus" size={19} color="#D8E0D6" />
              )}
              <Text style={styles.secondaryButtonText}>
                {isImporting ? "Importing…" : "Add music"}
              </Text>
            </Pressable>
          </View>
          {!!libraryError && (
            <Text style={styles.errorCopy}>{libraryError}</Text>
          )}
          {permission === "denied" && (
            <Text style={styles.permissionCopy}>
              Allow music access in Android Settings, or add a file with the
              system picker.
            </Text>
          )}
          {permission === "unsupported" && (
            <Text style={styles.permissionCopy}>
              Open the Android app to scan music stored on your phone.
            </Text>
          )}
        </View>

        <View style={styles.quickActions}>
          <Pressable
            onPress={() =>
              router.navigate({
                pathname: "/(tabs)/library",
                params: { section: "Favorites" },
              })
            }
            style={styles.quickAction}
          >
            <View style={styles.quickIcon}>
              <MaterialCommunityIcons name="heart" size={19} color="#C8F05A" />
            </View>
            <View style={styles.quickCopy}>
              <Text style={styles.quickTitle}>Favorites</Text>
              <Text style={styles.quickSub}>
                {favoriteTracks.length} saved songs
              </Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={20}
              color="#748078"
            />
          </Pressable>
          <Pressable
            onPress={() => router.navigate("/(tabs)/search")}
            style={styles.quickAction}
          >
            <View style={[styles.quickIcon, { backgroundColor: "#1D2526" }]}>
              <MaterialCommunityIcons
                name="magnify"
                size={20}
                color="#BFD5C0"
              />
            </View>
            <View style={styles.quickCopy}>
              <Text style={styles.quickTitle}>Find a track</Text>
              <Text style={styles.quickSub}>Search this device</Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={20}
              color="#748078"
            />
          </Pressable>
        </View>

        <TimeVibeSection />

        {recentTracks.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionEyebrow}>
                  PICK UP WHERE YOU LEFT OFF
                </Text>
                <Text style={styles.sectionTitle}>Recently played</Text>
              </View>
              <Pressable
                onPress={() => router.navigate("/(tabs)/library")}
                style={styles.textButton}
              >
                <Text style={styles.textButtonLabel}>Library</Text>
              </Pressable>
            </View>
            <View style={styles.trackList}>
              {recentTracks.slice(0, 4).map((track, index) => (
                <TrackRow
                  key={track.id}
                  track={track}
                  index={index}
                  active={currentTrack?.id === track.id}
                  favorite={isFavorite(track.id)}
                  onPress={() => playTrack(track, recentTracks)}
                  onFavorite={() => toggleFavorite(track.id)}
                  onMore={() => setActionTrack(track)}
                />
              ))}
            </View>
          </View>
        )}

        {mostPlayedTracks.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionEyebrow}>
                  BASED ON YOUR PLAYBACK
                </Text>
                <Text style={styles.sectionTitle}>Most played</Text>
              </View>
              <Text style={styles.subtleCount}>REAL LISTENING</Text>
            </View>
            <View style={styles.trackList}>
              {mostPlayedTracks.slice(0, 3).map((track, index) => (
                <TrackRow
                  key={track.id}
                  track={track}
                  index={index + 4}
                  active={currentTrack?.id === track.id}
                  favorite={isFavorite(track.id)}
                  onPress={() => playTrack(track, mostPlayedTracks)}
                  onFavorite={() => toggleFavorite(track.id)}
                  onMore={() => setActionTrack(track)}
                />
              ))}
            </View>
          </View>
        )}

        {playlists.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionEyebrow}>YOUR COLLECTION</Text>
                <Text style={styles.sectionTitle}>Playlists</Text>
              </View>
              <Pressable
                onPress={() => router.navigate("/(tabs)/library")}
                style={styles.textButton}
              >
                <Text style={styles.textButtonLabel}>See all</Text>
                <MaterialCommunityIcons
                  name="chevron-right"
                  size={17}
                  color="#C8F05A"
                />
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.playlistStrip}
            >
              {playlists.slice(0, 5).map((playlist, index) => (
                <Pressable
                  key={playlist.id}
                  onPress={() => router.navigate("/(tabs)/library")}
                  style={({ pressed }) => [
                    styles.playlistCard,
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <Artwork size={54} index={index + 1} />
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={1} style={styles.playlistName}>
                      {playlist.name}
                    </Text>
                    <Text style={styles.playlistSub}>
                      {playlist.trackIds.length} songs
                    </Text>
                  </View>
                  <MaterialCommunityIcons
                    name="play-circle"
                    size={26}
                    color="#C8F05A"
                  />
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        {tracks.length === 0 && (
          <View style={styles.emptyTracks}>
            <View style={styles.emptyIcon}>
              <MaterialCommunityIcons
                name="music-note-off-outline"
                size={22}
                color="#C8F05A"
              />
            </View>
            <Text style={styles.emptyTitle}>Your library starts here</Text>
            <Text style={styles.emptyCopy}>
              Your home screen will fill with your real listening history and
              music after you add local audio.
            </Text>
          </View>
        )}
        <Text style={styles.footer}>
          LOCAL MUSIC · PRIVATE BY DESIGN · WORKS OFFLINE
        </Text>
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
    paddingTop: 10,
    paddingBottom: 24,
    gap: 23,
    maxWidth: 560,
    width: "100%",
    alignSelf: "center",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 9 },
  brandMark: {
    width: 31,
    height: 31,
    borderRadius: 10,
    backgroundColor: "#191F17",
    alignItems: "center",
    justifyContent: "center",
  },
  brandText: {
    color: "#F5F6F3",
    fontSize: 11,
    letterSpacing: 1.15,
    fontWeight: "900",
  },
  brandAccent: { color: "#C8F05A" },
  profileButton: {
    width: 39,
    height: 39,
    borderRadius: 20,
    backgroundColor: "#1A2020",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#2D3433",
  },
  greeting: { gap: 5, marginTop: 4 },
  eyebrow: {
    color: "#A5C76D",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.55,
  },
  heading: {
    color: "#F2F4F0",
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -0.8,
  },
  subheading: { color: "#8B9390", fontSize: 13, marginTop: 1 },
  hero: {
    backgroundColor: "#191E1B",
    borderRadius: 25,
    padding: 21,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#2A3328",
    gap: 9,
  },
  heroGlow: {
    position: "absolute",
    width: 210,
    height: 210,
    borderRadius: 110,
    backgroundColor: "#516333",
    opacity: 0.16,
    right: -78,
    top: -90,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroTag: { flexDirection: "row", alignItems: "center", gap: 6 },
  heroTagText: {
    color: "#C8F05A",
    fontSize: 9,
    letterSpacing: 1.4,
    fontWeight: "900",
  },
  heroCount: {
    color: "#929E87",
    fontSize: 9,
    letterSpacing: 1.1,
    fontWeight: "800",
  },
  heroTitle: {
    color: "#F5F6F2",
    fontSize: 28,
    lineHeight: 33,
    fontWeight: "800",
    letterSpacing: -0.7,
    marginTop: 4,
  },
  heroCopy: { color: "#A2AAA1", fontSize: 13, lineHeight: 19, maxWidth: 290 },
  heroButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 9,
    marginTop: 8,
  },
  primaryButton: {
    minHeight: 43,
    paddingHorizontal: 15,
    borderRadius: 24,
    backgroundColor: "#C8F05A",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  primaryButtonText: { color: "#11150D", fontWeight: "800", fontSize: 12 },
  secondaryButton: {
    minHeight: 42,
    paddingHorizontal: 13,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: "#414944",
    backgroundColor: "rgba(10,12,11,0.24)",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  secondaryButtonText: { color: "#DEE3DC", fontWeight: "700", fontSize: 12 },
  errorCopy: { color: "#FF9D8E", fontSize: 11, lineHeight: 16, marginTop: 1 },
  permissionCopy: { color: "#949E97", fontSize: 11, lineHeight: 16 },
  quickActions: { gap: 8 },
  quickAction: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 17,
    backgroundColor: "#151A1B",
    borderWidth: 1,
    borderColor: "#242B2B",
  },
  quickIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: "#20291B",
    alignItems: "center",
    justifyContent: "center",
  },
  quickCopy: { flex: 1, gap: 4 },
  quickTitle: { color: "#E9ECE8", fontWeight: "700", fontSize: 13 },
  quickSub: { color: "#858E89", fontSize: 11 },
  section: { gap: 12 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  sectionEyebrow: {
    color: "#748078",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.3,
    marginBottom: 4,
  },
  sectionTitle: {
    color: "#F0F2EE",
    fontSize: 19,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  textButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 1,
    paddingBottom: 2,
  },
  textButtonLabel: { color: "#C8F05A", fontSize: 12, fontWeight: "700" },
  subtleCount: {
    color: "#68736C",
    fontSize: 8,
    letterSpacing: 1,
    fontWeight: "800",
    paddingBottom: 3,
  },
  trackList: { gap: 4 },
  playlistStrip: { gap: 10, paddingRight: 10 },
  playlistCard: {
    width: 235,
    minHeight: 74,
    borderRadius: 17,
    backgroundColor: "#171D1D",
    padding: 10,
    gap: 10,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#252C2C",
  },
  playlistName: { color: "#E9ECE8", fontWeight: "700", fontSize: 13 },
  playlistSub: { color: "#858E89", fontSize: 11, marginTop: 4 },
  emptyTracks: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 25,
    borderRadius: 20,
    backgroundColor: "#121617",
    borderWidth: 1,
    borderColor: "#202727",
    gap: 8,
  },
  emptyIcon: {
    width: 42,
    height: 42,
    borderRadius: 15,
    backgroundColor: "#20291B",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 1,
  },
  emptyTitle: {
    color: "#DDE2DD",
    fontWeight: "700",
    fontSize: 14,
    textAlign: "center",
  },
  emptyCopy: {
    color: "#818B85",
    fontSize: 12,
    lineHeight: 17,
    textAlign: "center",
  },
  footer: {
    textAlign: "center",
    color: "#59625C",
    letterSpacing: 1.2,
    fontSize: 8,
    fontWeight: "700",
    paddingTop: 2,
  },
});
