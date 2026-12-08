import { Tabs } from "expo-router";

import { MusicTabBar } from "@/components/music/MiniPlayer";

export default function TabLayout() {
  return (
    <Tabs tabBar={(props) => <MusicTabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: "#0B0D0F" } }}>
      <Tabs.Screen name="index" options={{ title: "ပင်မ" }} />
      <Tabs.Screen name="search" options={{ title: "ရှာဖွေရန်" }} />
      <Tabs.Screen name="library" options={{ title: "သီချင်းစာကြည့်တိုက်" }} />
    </Tabs>
  );
}
