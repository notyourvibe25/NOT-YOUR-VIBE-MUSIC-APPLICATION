import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { Artwork } from "@/components/music/Artwork";
import { useMusic } from "@/lib/music/MusicProvider";
import type { Track } from "@/lib/music/types";

export function TrackActionsModal({
  track,
  visible,
  onClose,
  playlistId,
}: {
  track: Track | null;
  visible: boolean;
  onClose: () => void;
  playlistId?: string;
}) {
  const router = useRouter();
  const {
    playlists,
    toggleFavorite,
    isFavorite,
    addToQueue,
    playNextInQueue,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    createPlaylist,
  } = useMusic();
  const [newName, setNewName] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  if (!track) return null;

  const finish = () => {
    setNewName("");
    setShowCreate(false);
    onClose();
  };
  const handleCreate = () => {
    const createdPlaylist = createPlaylist(newName);
    if (createdPlaylist) addTrackToPlaylist(createdPlaylist.id, track.id);
    finish();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={finish}
    >
      <Pressable style={styles.scrim} onPress={finish}>
        <Pressable
          style={styles.sheet}
          onPress={(event) => event.stopPropagation()}
        >
          <View style={styles.grabber} />
          <View style={styles.trackHead}>
            <Artwork track={track} size={52} />
            <View style={{ flex: 1, gap: 5 }}>
              <Text numberOfLines={1} style={styles.trackTitle}>
                {track.title}
              </Text>
              <Text numberOfLines={1} style={styles.artist}>
                {track.artist}
              </Text>
            </View>
          </View>
          <Pressable
            style={styles.action}
            onPress={() => {
              toggleFavorite(track.id);
              finish();
            }}
          >
            <MaterialCommunityIcons
              name={
                isFavorite(track.id) ? "heart-off-outline" : "heart-outline"
              }
              size={21}
              color="#C8F05A"
            />
            <Text style={styles.actionText}>
              {isFavorite(track.id)
                ? "Remove from favorites"
                : "Add to favorites"}
            </Text>
          </Pressable>
          <Pressable
            style={styles.action}
            onPress={() => {
              playNextInQueue(track);
              finish();
            }}
          >
            <MaterialCommunityIcons
              name="playlist-play"
              size={22}
              color="#C8F05A"
            />
            <Text style={styles.actionText}>Play next</Text>
          </Pressable>
          <Pressable
            style={styles.action}
            onPress={() => {
              addToQueue(track);
              finish();
            }}
          >
            <MaterialCommunityIcons
              name="playlist-plus"
              size={22}
              color="#D9DEDA"
            />
            <Text style={styles.actionText}>Add to queue</Text>
          </Pressable>
          <Pressable
            style={styles.action}
            onPress={() => {
              const trackId = track.id;
              finish();
              router.push(`/track-info?id=${encodeURIComponent(trackId)}`);
            }}
          >
            <MaterialCommunityIcons name="information-outline" size={21} color="#D9DEDA" />
            <Text style={styles.actionText}>Track details · edit app-local tags</Text>
          </Pressable>
          {playlistId && (
            <Pressable
              style={styles.action}
              onPress={() => {
                removeTrackFromPlaylist(playlistId, track.id);
                finish();
              }}
            >
              <MaterialCommunityIcons
                name="playlist-remove"
                size={21}
                color="#FF9D8E"
              />
              <Text style={styles.actionText}>Remove from this playlist</Text>
            </Pressable>
          )}
          <Text style={styles.sectionTitle}>ADD TO PLAYLISTS</Text>
          {!showCreate &&
            playlists.map((playlist) => (
              <Pressable
                key={playlist.id}
                style={styles.playlistRow}
                onPress={() => {
                  addTrackToPlaylist(playlist.id, track.id);
                  finish();
                }}
              >
                <MaterialCommunityIcons
                  name="music-box-outline"
                  size={20}
                  color="#A6ADAA"
                />
                <Text numberOfLines={1} style={styles.actionText}>
                  {playlist.name}
                </Text>
                <Text style={styles.count}>{playlist.trackIds.length}</Text>
              </Pressable>
            ))}
          {showCreate ? (
            <View style={styles.createForm}>
              <TextInput
                value={newName}
                onChangeText={setNewName}
                placeholder="Playlist name"
                placeholderTextColor="#78807D"
                style={styles.input}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={handleCreate}
              />
              <Pressable
                accessibilityLabel="Create a playlist and add this track"
                style={styles.createButton}
                onPress={handleCreate}
              >
                <MaterialCommunityIcons
                  name="check"
                  size={20}
                  color="#10130C"
                />
              </Pressable>
            </View>
          ) : (
            <Pressable
              style={styles.action}
              onPress={() => setShowCreate(true)}
            >
              <MaterialCommunityIcons
                name="plus-circle-outline"
                size={21}
                color="#C8F05A"
              />
              <Text style={styles.actionText}>Create a new playlist</Text>
            </Pressable>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.66)",
  },
  sheet: {
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 30,
    backgroundColor: "#171B1C",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    gap: 7,
  },
  grabber: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 3,
    backgroundColor: "#5B625F",
    marginBottom: 10,
  },
  trackHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    paddingBottom: 10,
  },
  trackTitle: { color: "#F4F5F3", fontWeight: "700", fontSize: 16 },
  artist: { color: "#969E9B", fontSize: 13 },
  sectionTitle: {
    color: "#75807C",
    fontSize: 10,
    letterSpacing: 1.2,
    fontWeight: "800",
    marginTop: 10,
    marginBottom: 4,
  },
  action: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    paddingHorizontal: 5,
  },
  actionText: { flex: 1, color: "#E5E8E5", fontWeight: "600", fontSize: 14 },
  playlistRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    minHeight: 40,
    paddingHorizontal: 5,
  },
  count: { color: "#838B87", fontSize: 12 },
  createForm: { flexDirection: "row", alignItems: "center", gap: 10 },
  input: {
    flex: 1,
    height: 45,
    color: "#F4F5F3",
    backgroundColor: "#222728",
    borderRadius: 12,
    paddingHorizontal: 13,
  },
  createButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#C8F05A",
    alignItems: "center",
    justifyContent: "center",
  },
});
