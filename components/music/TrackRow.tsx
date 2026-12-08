import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Artwork } from "@/components/music/Artwork";
import type { Track } from "@/lib/music/types";

export function TrackRow({
  track,
  index = 0,
  active = false,
  favorite = false,
  onPress,
  onFavorite,
  onMore,
}: {
  track: Track;
  index?: number;
  active?: boolean;
  favorite?: boolean;
  onPress: () => void;
  onFavorite?: () => void;
  onMore?: () => void;
}) {
  return (
    <View style={styles.row}>
      <Pressable onPress={onPress} style={({ pressed }) => [styles.main, pressed && styles.pressed]}>
        <Artwork track={track} size={52} index={index} />
        <View style={styles.copy}>
          <Text numberOfLines={1} style={[styles.title, active && styles.activeTitle]}>{track.title}</Text>
          <Text numberOfLines={1} style={styles.artist}>{track.artist} · {track.album}</Text>
        </View>
      </Pressable>
      {onFavorite && (
        <Pressable accessibilityLabel={favorite ? "အကြိုက်ဆုံးမှ ဖယ်ရှားရန်" : "အကြိုက်ဆုံးထဲ ထည့်ရန်"} onPress={onFavorite} hitSlop={10} style={styles.action}>
          <MaterialCommunityIcons name={favorite ? "heart" : "heart-outline"} size={20} color={favorite ? "#C8F05A" : "#8B9291"} />
        </Pressable>
      )}
      {onMore && (
        <Pressable accessibilityLabel="သီချင်း үйлдэл" onPress={onMore} hitSlop={10} style={styles.action}>
          <MaterialCommunityIcons name="dots-horizontal" size={21} color="#9AA09E" />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 64, flexDirection: "row", alignItems: "center", gap: 8 },
  main: { flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 12 },
  pressed: { opacity: 0.72 },
  copy: { flex: 1, minWidth: 0, gap: 5 },
  title: { color: "#F3F5F2", fontSize: 14, fontWeight: "700" },
  activeTitle: { color: "#C8F05A" },
  artist: { color: "#888F8D", fontSize: 12 },
  action: { width: 30, height: 42, alignItems: "center", justifyContent: "center" },
});
