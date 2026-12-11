import type { Track } from "@/lib/music/types";
import type { PlayHistoryEntry, TrackFeedback } from "@/lib/music/time-vibe";

export type SmartShuffleOptions = {
  favorites?: readonly string[];
  history?: readonly PlayHistoryEntry[];
  playCounts?: Readonly<Record<string, number>>;
  feedback?: Readonly<TrackFeedback>;
  mood?: string;
  mode?: "smart" | "discover" | "dailyMix";
  now?: number;
  random?: () => number;
};

export function rankSmartShuffle(tracks: readonly Track[], options: SmartShuffleOptions = {}): Track[] {
  const random = options.random ?? Math.random;
  const moodWords = [...new Set((options.mood ?? "").toLocaleLowerCase().split(/[^\p{L}\p{N}]+/u).filter((word) => word.length > 2))];
  const favorites = new Set(options.favorites ?? []);
  const recent = new Map<string, number>();
  [...(options.history ?? [])]
    .filter((entry) => Number.isFinite(entry.playedAt))
    .sort((a, b) => b.playedAt - a.playedAt)
    .forEach((entry, index) => {
      if (!recent.has(entry.trackId)) recent.set(entry.trackId, index);
    });
  const unique = new Map<string, Track>();
  for (const track of tracks) {
    if (track?.id && track.uri && track.title.trim()) unique.set(track.id, track);
  }
  return [...unique.values()].map((track, index) => {
    const playedAt = options.history?.find((entry) => entry.trackId === track.id)?.playedAt;
    const ageHours = playedAt ? Math.max(0, ((options.now ?? Date.now()) - playedAt) / 3_600_000) : Infinity;
    const playCount = Math.max(0, options.playCounts?.[track.id] ?? 0);
    const feedback = options.feedback?.[track.id] ?? 0;
    const recentPenalty = recent.has(track.id) ? Math.max(0, 10 - (recent.get(track.id) ?? 0)) : 0;
    const discoveryBonus = options.mode === "dailyMix" ? 0 : playCount === 0 ? 5 : Math.max(0, 4 - Math.log2(playCount + 1));
    const recencyRecovery = Number.isFinite(ageHours) ? Math.min(6, ageHours / 4) : 6;
    const haystack = `${track.title} ${track.artist} ${track.album}`.toLocaleLowerCase();
    const moodScore = moodWords.reduce((score, word) => score + (haystack.includes(word) ? 2 : 0), 0);
    const familiarityBonus = options.mode === "dailyMix"
      ? Math.min(5, Math.log2(playCount + 1) * 1.5) + (favorites.has(track.id) ? 2 : 0)
      : 0;
    const score = (favorites.has(track.id) ? 2 : 0)
      + (feedback > 0 ? 7 : 0)
      + (feedback < 0 ? -15 : 0)
      + discoveryBonus + recencyRecovery + moodScore + familiarityBonus - recentPenalty
      + random() * 0.75;
    return { track, score, index };
  }).sort((a, b) => b.score - a.score || a.index - b.index).map((item) => item.track);
}

export function buildDiscoveryName(existingNames: readonly string[], day = new Date(), prefix = "Local Discover"): string {
  const date = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
  const base = `${prefix} ${date}`;
  const existing = new Set(existingNames.map((name) => name.toLocaleLowerCase()));
  if (!existing.has(base.toLocaleLowerCase())) return base;
  let suffix = 2;
  while (existing.has(`${base} ${suffix}`.toLocaleLowerCase())) suffix += 1;
  return `${base} ${suffix}`;
}
