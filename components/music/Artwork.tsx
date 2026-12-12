import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";

import type { Track } from "@/lib/music/types";

const PALETTES = [
  { base: "#20291b", accent: "#C8F05A", orb: "#6D7F39" },
  { base: "#29203a", accent: "#C6A8FF", orb: "#624B82" },
  { base: "#1B2C35", accent: "#73D9D5", orb: "#426A74" },
  { base: "#38241E", accent: "#F4A56D", orb: "#8C5945" },
];

export function Artwork({ track, size = 64, index = 0 }: { track?: Track | null; size?: number; index?: number }) {
  const palette = PALETTES[index % PALETTES.length];
  const initial = track?.title?.trim()?.[0]?.toUpperCase() ?? "V";
  const [failedArtworkUri, setFailedArtworkUri] = useState<string | null>(null);
  const showEmbeddedArtwork = !!track?.artworkUri && failedArtworkUri !== track.artworkUri;

  return (
    <View style={[styles.art, { width: size, height: size, backgroundColor: palette.base, borderRadius: Math.max(12, size * 0.17) }]}>
      {showEmbeddedArtwork ? (
        <Image
          source={{ uri: track.artworkUri }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          onError={() => setFailedArtworkUri(track.artworkUri ?? null)}
          accessibilityLabel={`${track.title} embedded artwork`}
        />
      ) : (
        <>
          <View style={[styles.orb, { backgroundColor: palette.orb, width: size * 0.68, height: size * 0.68, borderRadius: size }]} />
          <View style={styles.mark}>
            {[0.34, 0.58, 0.92, 0.65, 0.38].map((height, i) => (
              <View key={i} style={{ width: Math.max(3, size * 0.055), height: size * height * 0.36, borderRadius: 8, backgroundColor: palette.accent }} />
            ))}
          </View>
          {size >= 100 && <Text style={[styles.initial, { fontSize: size * 0.15 }]}>{initial}</Text>}
          <MaterialCommunityIcons
            name="waveform"
            color={`${palette.accent}55`}
            size={size * 0.86}
            style={styles.wave}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  art: { overflow: "hidden", alignItems: "center", justifyContent: "center" },
  orb: { position: "absolute", top: "-18%", right: "-18%", opacity: 0.7 },
  mark: { flexDirection: "row", alignItems: "center", gap: 3, transform: [{ rotate: "-18deg" }] },
  initial: { position: "absolute", right: "10%", bottom: "5%", fontWeight: "900", color: "rgba(255,255,255,0.72)" },
  wave: { position: "absolute", bottom: "-12%", left: "-8%", opacity: 0.13 },
});
