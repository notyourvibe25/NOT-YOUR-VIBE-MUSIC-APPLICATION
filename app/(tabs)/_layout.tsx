import { Tabs } from "expo-router";

import { MusicTabBar } from "@/components/music/MiniPlayer";

export default function TabLayout() {
  return (
    <Tabs tabBar={(props) => <MusicTabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: "#0B0D0F" } }}>
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="search" options={{ title: "Search" }} />
      <Tabs.Screen name="library" options={{ title: "Library" }} />
    </Tabs>
  );
}
