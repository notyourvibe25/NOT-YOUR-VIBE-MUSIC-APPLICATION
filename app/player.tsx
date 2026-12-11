import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Artwork } from "@/components/music/Artwork";
import { LyricsPanel } from "@/components/music/LyricsPanel";
import { useMusic } from "@/lib/music/MusicProvider";

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${remaining}`;
}

export default function PlayerScreen() {
  const router = useRouter();
  const {
    currentTrack,
    playback,
    togglePlayback,
    playNext,
    playPrevious,
    seekTo,
    queue,
    queueIndex,
    playFromQueue,
    removeFromQueue,
    moveQueueItem,
    clearQueue,
    favorites,
    toggleFavorite,
    shuffleEnabled,
    repeatMode,
    toggleShuffle,
    cycleRepeatMode,
  } = useMusic();
  const { width, height } = useWindowDimensions();
  const [progressWidth, setProgressWidth] = useState(0);
  const [showQueue, setShowQueue] = useState(false);
  const [showLyrics, setShowLyrics] = useState(false);
  const duration = playback.duration || 0;
  const progress = duration
    ? Math.min(100, (playback.currentTime / duration) * 100)
    : 0;
  const artworkSize = Math.max(190, Math.min(width - 54, height * 0.43, 360));

  return (
    <SafeAreaView
      style={styles.safe}
      edges={["top", "bottom", "left", "right"]}
    >
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.headerButton}
          accessibilityLabel="Back"
        >
          <MaterialCommunityIcons
            name="chevron-down"
            size={25}
            color="#E8ECE7"
          />
        </Pressable>
        <View style={styles.headerCopy}>
          <Text style={styles.headerEyebrow}>NOW PLAYING</Text>
          <Text style={styles.headerTitle}>NOT YOUR VIBE</Text>
        </View>
        <Pressable
          onPress={() => setShowQueue(true)}
          style={styles.headerButton}
          accessibilityLabel="Open queue"
        >
          <MaterialCommunityIcons
            name="playlist-music"
            size={22}
            color="#E8ECE7"
          />
        </Pressable>
      </View>
      {currentTrack ? (
        <View style={styles.body}>
          <View style={styles.artWrap}>
            <Artwork
              track={currentTrack}
              size={artworkSize}
              index={Math.max(0, queueIndex)}
            />
          </View>
          <View style={styles.trackInfo}>
            <View style={styles.trackCopy}>
              <Text numberOfLines={1} style={styles.trackTitle}>
                {currentTrack.title}
              </Text>
              <Text numberOfLines={1} style={styles.artist}>
                {currentTrack.artist} · {currentTrack.album}
              </Text>
            </View>
            <Pressable
              onPress={() => toggleFavorite(currentTrack.id)}
              style={styles.heart}
              accessibilityLabel="Favorite song"
            >
              <MaterialCommunityIcons
                name={
                  favorites.includes(currentTrack.id)
                    ? "heart"
                    : "heart-outline"
                }
                size={24}
                color={
                  favorites.includes(currentTrack.id) ? "#C8F05A" : "#AAB2AC"
                }
              />
            </Pressable>
          </View>
          <Pressable
            onLayout={(event) =>
              setProgressWidth(event.nativeEvent.layout.width)
            }
            onPress={(event) => {
              if (progressWidth && duration)
                seekTo(
                  (event.nativeEvent.locationX / progressWidth) * duration,
                );
            }}
            style={styles.progressTrack}
            accessibilityLabel="Track progress"
          >
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
            <View style={[styles.progressThumb, { left: `${progress}%` }]} />
          </Pressable>
          <View style={styles.timeRow}>
            <Text style={styles.time}>{formatTime(playback.currentTime)}</Text>
            <Text style={styles.time}>{formatTime(duration)}</Text>
          </View>
          <View style={styles.controls}>
            <Pressable
              onPress={playPrevious}
              style={styles.sideControl}
              accessibilityLabel="Previous track"
            >
              <MaterialCommunityIcons
                name="skip-previous"
                size={32}
                color="#DAE0DB"
              />
            </Pressable>
            <Pressable
              onPress={togglePlayback}
              style={styles.playButton}
              accessibilityLabel={playback.playing ? "Pause" : "Play"}
            >
              <MaterialCommunityIcons
                name={playback.playing ? "pause" : "play"}
                size={33}
                color="#11150D"
              />
            </Pressable>
            <Pressable
              onPress={playNext}
              style={styles.sideControl}
              accessibilityLabel="Next track"
            >
              <MaterialCommunityIcons
                name="skip-next"
                size={32}
                color="#DAE0DB"
              />
            </Pressable>
          </View>
          <View style={styles.modeRow}>
            <Pressable
              onPress={toggleShuffle}
              style={styles.modeButton}
              accessibilityLabel={`Shuffle ${shuffleEnabled ? "on" : "off"}`}
            >
              <MaterialCommunityIcons
                name="shuffle-variant"
                size={18}
                color={shuffleEnabled ? "#C8F05A" : "#849089"}
              />
              <Text
                style={[
                  styles.modeText,
                  shuffleEnabled && styles.modeTextActive,
                ]}
              >
                Shuffle
              </Text>
            </Pressable>
            <Pressable
              onPress={cycleRepeatMode}
              style={styles.modeButton}
              accessibilityLabel={`Repeat ${repeatMode}`}
            >
              <MaterialCommunityIcons
                name={repeatMode === "one" ? "repeat-once" : "repeat"}
                size={18}
                color={repeatMode !== "off" ? "#C8F05A" : "#849089"}
              />
              <Text
                style={[
                  styles.modeText,
                  repeatMode !== "off" && styles.modeTextActive,
                ]}
              >
                Repeat{" "}
                {repeatMode === "off"
                  ? "off"
                  : repeatMode === "all"
                    ? "all"
                    : "one"}
              </Text>
            </Pressable>
          </View>
          <View style={styles.bottomMeta}>
            <MaterialCommunityIcons name="wifi-off" size={15} color="#8D9991" />
            <Text style={styles.bottomMetaText}>ON DEVICE · OFFLINE</Text>
            <Pressable onPress={() => setShowLyrics(true)} style={styles.queueLink} accessibilityLabel="Open offline lyrics">
              <Text style={styles.queueLinkText}>Lyrics</Text>
            </Pressable>
            <Pressable
              onPress={() => setShowQueue(true)}
              style={styles.queueLink}
            >
              <Text style={styles.queueLinkText}>Queue</Text>
              <MaterialCommunityIcons
                name="chevron-right"
                size={17}
                color="#C8F05A"
              />
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={styles.noTrack}>
          <View style={styles.noTrackIcon}>
            <MaterialCommunityIcons
              name="music-note-off-outline"
              size={31}
              color="#C8F05A"
            />
          </View>
          <Text style={styles.noTrackTitle}>Nothing is playing yet</Text>
          <Text style={styles.noTrackCopy}>
            Choose a track from your library to start listening.
          </Text>
          <Pressable onPress={() => router.back()} style={styles.returnButton}>
            <Text style={styles.returnText}>Back to library</Text>
          </Pressable>
        </View>
      )}
      <Modal
        visible={showQueue}
        animationType="slide"
        transparent
        onRequestClose={() => setShowQueue(false)}
      >
        <Pressable style={styles.scrim} onPress={() => setShowQueue(false)}>
          <Pressable
            style={styles.queueSheet}
            onPress={(event) => event.stopPropagation()}
          >
            <View style={styles.queueHead}>
              <View>
                <Text style={styles.queueEyebrow}>NOW PLAYING</Text>
                <Text style={styles.queueTitle}>Queue</Text>
              </View>
              <Pressable
                onPress={clearQueue}
                disabled={!queue.length}
                accessibilityLabel="Clear queue"
                style={({ pressed }) => [
                  styles.clearQueue,
                  (!queue.length || pressed) && { opacity: 0.45 },
                ]}
              >
                <Text style={styles.clearQueueText}>Clear</Text>
              </Pressable>
              <Pressable
                onPress={() => setShowQueue(false)}
                style={styles.close}
              >
                <MaterialCommunityIcons
                  name="close"
                  size={22}
                  color="#ADB5AF"
                />
              </Pressable>
            </View>
            <ScrollView
              style={{ maxHeight: 430 }}
              showsVerticalScrollIndicator={false}
            >
              {queue.map((track, index) => (
                <View key={`${track.id}-${index}`} style={styles.queueTrack}>
                  <Pressable
                    onPress={() => {
                      playFromQueue(index);
                      setShowQueue(false);
                    }}
                    style={styles.queueTrackMain}
                    accessibilityLabel={`Play ${track.title}`}
                  >
                    <Artwork track={track} size={44} index={index} />
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.queueTrackTitle,
                          index === queueIndex && { color: "#C8F05A" },
                        ]}
                      >
                        {track.title}
                      </Text>
                      <Text numberOfLines={1} style={styles.queueArtist}>
                        {track.artist}
                      </Text>
                    </View>
                    {index === queueIndex ? (
                      <MaterialCommunityIcons
                        name="volume-high"
                        size={19}
                        color="#C8F05A"
                      />
                    ) : (
                      <Text style={styles.queueNumber}>{index + 1}</Text>
                    )}
                  </Pressable>
                  <View style={styles.queueActions}>
                    <Pressable
                      onPress={() => moveQueueItem(index, index - 1)}
                      disabled={index === 0}
                      accessibilityLabel={`Move ${track.title} up`}
                      style={[styles.queueAction, index === 0 && { opacity: 0.35 }]}
                    >
                      <MaterialCommunityIcons name="chevron-up" size={19} color="#C8F05A" />
                    </Pressable>
                    <Pressable
                      onPress={() => moveQueueItem(index, index + 1)}
                      disabled={index === queue.length - 1}
                      accessibilityLabel={`Move ${track.title} down`}
                      style={[styles.queueAction, index === queue.length - 1 && { opacity: 0.35 }]}
                    >
                      <MaterialCommunityIcons name="chevron-down" size={19} color="#C8F05A" />
                    </Pressable>
                    <Pressable
                      onPress={() => removeFromQueue(index)}
                      accessibilityLabel={`Remove ${track.title} from queue`}
                      style={styles.queueAction}
                    >
                      <MaterialCommunityIcons name="close" size={18} color="#F09C85" />
                    </Pressable>
                  </View>
                </View>
              ))}
              {!queue.length && (
                <Text style={styles.queueEmpty}>Your queue is empty.</Text>
              )}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
      {currentTrack && <LyricsPanel track={currentTrack} currentTime={playback.currentTime} visible={showLyrics} onClose={() => setShowLyrics(false)} />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0B0D0F" },
  header: {
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 17,
  },
  headerButton: {
    width: 43,
    height: 43,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCopy: { alignItems: "center", gap: 2 },
  headerEyebrow: {
    color: "#A4C86C",
    fontSize: 8,
    letterSpacing: 1.3,
    fontWeight: "800",
  },
  headerTitle: {
    color: "#DDE3DD",
    fontSize: 10,
    letterSpacing: 1.4,
    fontWeight: "900",
  },
  body: {
    flex: 1,
    paddingHorizontal: 27,
    paddingBottom: 14,
    alignItems: "center",
    justifyContent: "center",
    maxWidth: 560,
    width: "100%",
    alignSelf: "center",
  },
  artWrap: { width: "100%", alignItems: "center", marginBottom: 35 },
  trackInfo: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 27,
  },
  trackCopy: { flex: 1, gap: 6 },
  trackTitle: {
    color: "#F2F4F1",
    fontSize: 21,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  artist: { color: "#929A95", fontSize: 13 },
  heart: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  progressTrack: { width: "100%", height: 20, justifyContent: "center" },
  progressFill: {
    position: "absolute",
    left: 0,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#C8F05A",
  },
  progressThumb: {
    position: "absolute",
    width: 9,
    height: 9,
    borderRadius: 6,
    backgroundColor: "#F1F4ED",
    marginLeft: -4.5,
  },
  timeRow: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 1,
  },
  time: { color: "#7E8982", fontSize: 10, fontVariant: ["tabular-nums"] },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 34,
    marginTop: 23,
    marginBottom: 25,
  },
  modeRow: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 3,
    marginBottom: 16,
  },
  modeButton: {
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 6,
  },
  modeText: {
    color: "#849089",
    fontSize: 11,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  modeTextActive: { color: "#C8F05A" },
  sideControl: {
    width: 45,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  playButton: {
    width: 67,
    height: 67,
    borderRadius: 34,
    backgroundColor: "#C8F05A",
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: 2,
  },
  bottomMeta: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  bottomMetaText: { color: "#849089", fontSize: 11 },
  queueLink: {
    marginLeft: "auto",
    flexDirection: "row",
    alignItems: "center",
    gap: 1,
  },
  queueLinkText: { color: "#C8F05A", fontSize: 11, fontWeight: "700" },
  noTrack: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
    gap: 12,
  },
  noTrackIcon: {
    width: 68,
    height: 68,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1B2419",
    marginBottom: 3,
  },
  noTrackTitle: {
    color: "#F0F3EE",
    fontWeight: "800",
    fontSize: 17,
    textAlign: "center",
  },
  noTrackCopy: {
    color: "#8B948F",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
  },
  returnButton: {
    marginTop: 7,
    backgroundColor: "#C8F05A",
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  returnText: { color: "#10140C", fontWeight: "800", fontSize: 12 },
  scrim: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  queueSheet: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 34,
    backgroundColor: "#171C1D",
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderWidth: 1,
    borderColor: "#303737",
  },
  queueHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
  },
  queueEyebrow: {
    color: "#A3C66D",
    fontSize: 8,
    letterSpacing: 1.2,
    fontWeight: "800",
  },
  queueTitle: {
    color: "#F0F2EF",
    fontWeight: "800",
    fontSize: 21,
    marginTop: 3,
  },
  clearQueue: { minHeight: 36, justifyContent: "center", paddingHorizontal: 8 },
  clearQueueText: { color: "#F09C85", fontSize: 11, fontWeight: "700" },
  close: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  queueTrack: {
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  queueTrackMain: { flex: 1, minHeight: 60, flexDirection: "row", alignItems: "center", gap: 10 },
  queueActions: { flexDirection: "row", alignItems: "center", gap: 0 },
  queueAction: { width: 30, height: 40, alignItems: "center", justifyContent: "center" },
  queueTrackTitle: { color: "#E3E7E2", fontSize: 13, fontWeight: "700" },
  queueArtist: { color: "#8A938E", fontSize: 11 },
  queueNumber: {
    color: "#69736D",
    fontSize: 11,
    width: 20,
    textAlign: "center",
  },
  queueEmpty: { color: "#8B948F", textAlign: "center", padding: 25 },
});
