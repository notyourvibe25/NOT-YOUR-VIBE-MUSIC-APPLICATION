import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system/legacy";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Artwork } from "@/components/music/Artwork";
import { useMusic } from "@/lib/music/MusicProvider";
import type { Track } from "@/lib/music/types";
import { formatFileSize, getTrackFolder, getTrackFormat, parseOptionalNonNegativeInteger } from "@/lib/music/track-info";

type Fields = { title: string; artist: string; album: string; albumArtist: string; genre: string; trackNumber: string; year: string };

function fieldsForTrack(track: Track): Fields {
  return {
    title: track.title,
    artist: track.artist,
    album: track.album,
    albumArtist: track.albumArtist ?? "",
    genre: track.genre ?? "",
    trackNumber: track.trackNumber?.toString() ?? "",
    year: track.year?.toString() ?? "",
  };
}

export default function TrackInfoScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { tracks, saveTrackMetadata } = useMusic();
  const track = tracks.find((item) => item.id === id);
  const trackUri = track?.uri;
  const [fileSizeInfo, setFileSizeInfo] = useState<{ uri: string; size: number | null } | null>(null);
  const [draft, setDraft] = useState<{ trackId: string; fields: Fields } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const fields = track ? (draft?.trackId === track.id ? draft.fields : fieldsForTrack(track)) : { title: "", artist: "", album: "", albumArtist: "", genre: "", trackNumber: "", year: "" };

  useEffect(() => {
    if (!trackUri) return;
    let active = true;
    void FileSystem.getInfoAsync(trackUri).then((info) => {
      if (active) setFileSizeInfo({ uri: trackUri, size: info.exists && typeof info.size === "number" ? info.size : null });
    }).catch(() => undefined);
    return () => { active = false; };
  }, [trackUri]);
  const fileSize = track && fileSizeInfo?.uri === track.uri ? fileSizeInfo.size : null;

  if (!track) {
    return <SafeAreaView style={styles.safe}><Text style={styles.missing}>Track is no longer in the local library.</Text></SafeAreaView>;
  }

  const update = (key: keyof Fields, value: string) => {
    setFormError(null);
    setDraft({ trackId: track.id, fields: { ...fields, [key]: value } });
  };
  const save = () => {
    let trackNumber: number | null;
    let year: number | null;
    try {
      trackNumber = parseOptionalNonNegativeInteger(fields.trackNumber);
      year = parseOptionalNonNegativeInteger(fields.year);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Check the number fields and try again.");
      return;
    }
    saveTrackMetadata(track.id, {
      title: fields.title,
      artist: fields.artist,
      album: fields.album,
      albumArtist: fields.albumArtist,
      genre: fields.genre,
      trackNumber,
      year,
    });
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.back} accessibilityLabel="Back">
            <MaterialCommunityIcons name="arrow-left" size={22} color="#E5EAE4" />
          </Pressable>
          <View style={{ flex: 1 }}><Text style={styles.eyebrow}>LOCAL TRACK</Text><Text style={styles.heading}>Track details</Text></View>
          <Pressable onPress={save} style={styles.save}><Text style={styles.saveText}>Save</Text></Pressable>
        </View>
        <View style={styles.trackCard}>
          <Artwork track={track} size={72} />
          <View style={{ flex: 1, gap: 5 }}><Text numberOfLines={1} style={styles.title}>{track.title}</Text><Text numberOfLines={1} style={styles.sub}>{track.artist}</Text></View>
        </View>
        <Text style={styles.section}>APP-LOCAL DISPLAY METADATA</Text>
        <Text style={styles.note}>These corrections are saved only inside this app. They do not write to or alter the original audio file.</Text>
        {formError && <Text style={styles.formError}>{formError}</Text>}
        {([
          ["title", "Title"], ["artist", "Artist"], ["album", "Album"], ["albumArtist", "Album Artist"], ["genre", "Genre"], ["trackNumber", "Track Number"], ["year", "Year"],
        ] as const).map(([key, label]) => (
          <View key={key} style={styles.field}>
            <Text style={styles.label}>{label}</Text>
            <TextInput value={fields[key]} onChangeText={(value) => update(key, value)} placeholder="Not set" placeholderTextColor="#66716A" style={styles.input} keyboardType={key === "trackNumber" || key === "year" ? "number-pad" : "default"} />
          </View>
        ))}
        <Text style={styles.section}>AVAILABLE FILE INFORMATION</Text>
        <Info label="Format" value={getTrackFormat(track)} />
        <Info label="File size" value={formatFileSize(fileSize)} />
        <Info label="Duration" value={track.duration > 0 ? `${Math.floor(track.duration / 60)}:${String(Math.floor(track.duration % 60)).padStart(2, "0")}` : "Unavailable"} />
        <Info label="Folder / path" value={getTrackFolder(track) ?? "Not exposed by the device media provider"} />
        <Info label="Metadata source" value={track.embeddedMetadataState === "read" ? "Some embedded tags and/or artwork were extracted on-device; missing fields use filename or unknown fallbacks. App-local corrections take priority." : track.embeddedMetadataState === "empty" ? "No readable embedded tags or artwork were extracted; filename or unknown fallbacks are shown. This does not confirm that the file has no tags." : "Embedded tag extraction was unavailable for this track or platform; filename or unknown fallbacks are shown. App-local corrections remain available."} />
        <Info label="Bitrate / sample rate / channels" value="Unavailable from the current Expo Audio library API" />
        <Info label="Embedded artwork" value={track.artworkUri ? "An embedded image was extracted to the app's local cache on this device." : track.embeddedMetadataState === "empty" ? "No readable embedded artwork was extracted; this does not prove the file has none. The app's generated cover is used." : "No embedded artwork URI is available for this track or platform; the app's generated cover is used."} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <View style={styles.info}><Text style={styles.label}>{label}</Text><Text selectable style={styles.infoValue}>{value}</Text></View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0B0D0F" }, content: { paddingHorizontal: 20, paddingBottom: 32, gap: 12, maxWidth: 560, width: "100%", alignSelf: "center" }, formError: { color: "#F0A58F", fontSize: 12, lineHeight: 17 },
  header: { minHeight: 64, flexDirection: "row", alignItems: "center", gap: 12 }, back: { width: 40, height: 42, alignItems: "center", justifyContent: "center" }, eyebrow: { color: "#A5C76D", fontWeight: "800", letterSpacing: 1.3, fontSize: 9 }, heading: { color: "#F2F4F0", fontWeight: "800", fontSize: 22 }, save: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 18, backgroundColor: "#C8F05A" }, saveText: { color: "#11150D", fontWeight: "800", fontSize: 12 },
  trackCard: { flexDirection: "row", alignItems: "center", gap: 13, padding: 13, borderRadius: 18, backgroundColor: "#151A1B" }, title: { color: "#EEF0EC", fontWeight: "800", fontSize: 15 }, sub: { color: "#8E9992", fontSize: 12 }, section: { color: "#A5C76D", fontSize: 9, fontWeight: "900", letterSpacing: 1.3, marginTop: 12 }, note: { color: "#9AA49D", fontSize: 11, lineHeight: 17 }, field: { gap: 5 }, label: { color: "#A0AAA3", fontSize: 10, fontWeight: "700" }, input: { minHeight: 44, backgroundColor: "#171D1E", borderColor: "#2B3432", borderWidth: 1, borderRadius: 12, color: "#EFF1ED", paddingHorizontal: 12, fontSize: 13 }, info: { paddingVertical: 9, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#2A3030", gap: 5 }, infoValue: { color: "#E1E6E0", fontSize: 12, lineHeight: 18 }, missing: { color: "#E5EAE4", textAlign: "center", marginTop: 40 },
});
