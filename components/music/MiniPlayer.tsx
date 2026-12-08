import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Artwork } from "@/components/music/Artwork";
import { useMusic } from "@/lib/music/MusicProvider";

type NavigationProps = {
  state: { index: number; routes: { key: string; name: string }[] };
  navigateToTab: (routeKey: string) => void;
};

export function MiniPlayer() {
  const router = useRouter();
  const { currentTrack, playback, togglePlayback } = useMusic();
  if (!currentTrack) return null;
  return (
    <View style={styles.mini}>
      <Pressable style={styles.trackPress} onPress={() => router.push("/player")}>
        <Artwork track={currentTrack} size={42} />
        <View style={styles.copy}>
          <Text numberOfLines={1} style={styles.title}>{currentTrack.title}</Text>
          <Text numberOfLines={1} style={styles.artist}>{currentTrack.artist}</Text>
        </View>
      </Pressable>
      <Pressable onPress={togglePlayback} style={styles.play} accessibilityLabel={playback.playing ? "ခဏရပ်ရန်" : "ဆက်ဖွင့်ရန်"}>
        <MaterialCommunityIcons name={playback.playing ? "pause" : "play"} size={25} color="#F5F7F4" />
      </Pressable>
    </View>
  );
}

export function MusicTabBar({ state, navigateToTab }: NavigationProps) {
  const insets = useSafeAreaInsets();
  const bottom = Platform.OS === "web" ? 10 : Math.max(insets.bottom, 8);
  const tabs = [
    { route: "index", label: "ပင်မ", icon: "home-variant-outline", active: "home-variant" },
    { route: "search", label: "ရှာဖွေရန်", icon: "magnify", active: "magnify" },
    { route: "library", label: "သီချင်းစာကြည့်တိုက်", icon: "music-box-multiple-outline", active: "music-box-multiple" },
  ] as const;
  return (
    <View style={[styles.bar, { paddingBottom: bottom }]}>
      <MiniPlayer />
      <View style={styles.tabs}>
        {tabs.map((tab) => {
          const isActive = state.routes[state.index]?.name === tab.route;
          return (
            <Pressable key={tab.route} onPress={() => navigateToTab(state.routes.find((route) => route.name === tab.route)?.key ?? tab.route)} style={styles.tab} accessibilityRole="button">
              <MaterialCommunityIcons name={isActive ? tab.active : tab.icon} size={23} color={isActive ? "#C8F05A" : "#7F8884"} />
              <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: "#0E1112", borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: "#272C2D" },
  mini: { marginHorizontal: 12, marginTop: 8, minHeight: 58, borderRadius: 15, backgroundColor: "#1C2221", borderWidth: 1, borderColor: "#303938", flexDirection: "row", alignItems: "center", padding: 7, gap: 10 },
  trackPress: { flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 10 },
  copy: { flex: 1, minWidth: 0, gap: 3 },
  title: { color: "#F3F5F2", fontWeight: "700", fontSize: 13 },
  artist: { color: "#919A96", fontSize: 11 },
  play: { width: 42, height: 42, alignItems: "center", justifyContent: "center" },
  tabs: { height: 60, flexDirection: "row", alignItems: "center", justifyContent: "space-around" },
  tab: { alignItems: "center", justifyContent: "center", gap: 4, width: "33.33%", height: "100%" },
  tabLabel: { color: "#818985", fontSize: 10, fontWeight: "600" },
  tabLabelActive: { color: "#D7E4CB" },
});
