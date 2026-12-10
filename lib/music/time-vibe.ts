import type { Track } from "@/lib/music/types";

export const TIME_PERIODS = [
  "earlyMorning",
  "morning",
  "afternoon",
  "evening",
  "night",
  "lateNight",
] as const;

export type TimePeriod = (typeof TIME_PERIODS)[number];
export type TimeVibeMoods = Partial<Record<TimePeriod, string>>;
export type TrackFeedback = Record<string, number>;
export type PlayHistoryEntry = { trackId: string; playedAt: number };

export const TIME_PERIOD_LABELS: Record<TimePeriod, string> = {
  earlyMorning: "Early Morning",
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
  night: "Night",
  lateNight: "Late Night",
};

export const DEFAULT_TIME_MOODS: Record<TimePeriod, string> = {
  earlyMorning: "calm refreshing acoustic uplifting",
  morning: "upbeat energetic positive indie pop",
  afternoon: "focus mellow groove electronic",
  evening: "relaxed soulful sunset melodic",
  night: "night drive atmospheric deep electronic",
  lateNight: "dreamy ambient soft emotional",
};

export function getTimePeriod(date: Date = new Date()): TimePeriod {
  const hour = date.getHours();
  if (hour >= 5 && hour < 9) return "earlyMorning";
  if (hour >= 9 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 20) return "evening";
  if (hour >= 20) return "night";
  return "lateNight";
}

export function getMoodForPeriod(period: TimePeriod, customMoods: TimeVibeMoods = {}): string {
  return customMoods[period]?.trim() || DEFAULT_TIME_MOODS[period];
}

export function getVibePlaylistName(period: TimePeriod): string {
  return `${TIME_PERIOD_LABELS[period]} Vibe Mix`;
}

export function buildVibePlaylistDraft(period: TimePeriod, tracks: readonly Track[], existingNames: readonly string[] = []) {
  const baseName = getVibePlaylistName(period);
  const existing = new Set(existingNames.map((name) => name.toLocaleLowerCase()));
  let name = baseName;
  let suffix = 2;
  while (existing.has(name.toLocaleLowerCase())) name = `${baseName} ${suffix++}`;
  return { name, trackIds: uniquePlayableTracks(tracks).map((track) => track.id) };
}

export function getLibraryFallback(trackCount: number): string | null {
  if (trackCount < 1) return "Add local songs to your library to get suggestions.";
  if (trackCount < 3) return "Your library is small, so these suggestions use every available local song.";
  return null;
}

type RankOptions = {
  mood: string;
  favorites?: readonly string[];
  history?: readonly PlayHistoryEntry[];
  playCounts?: Readonly<Record<string, number>>;
  feedback?: Readonly<TrackFeedback>;
  seenIds?: readonly string[];
  limit?: number;
};

function isPlayableTrack(track: Track): boolean {
  return !!track
    && typeof track.id === "string"
    && !!track.id.trim()
    && typeof track.uri === "string"
    && !!track.uri.trim()
    && typeof track.title === "string"
    && !!track.title.trim()
    && typeof track.artist === "string"
    && typeof track.album === "string";
}

function uniquePlayableTracks(tracks: readonly Track[]): Track[] {
  const seen = new Set<string>();
  const result: Track[] = [];
  for (const track of tracks) {
    if (!isPlayableTrack(track) || seen.has(track.id)) continue;
    seen.add(track.id);
    result.push(track);
  }
  return result;
}

export function getPlayableTrackCount(tracks: readonly Track[]): number {
  return uniquePlayableTracks(tracks).length;
}

function moodWords(mood: string): string[] {
  return [...new Set(mood.toLocaleLowerCase().split(/[^\p{L}\p{N}]+/u).filter((word) => word.length > 2))];
}

export function rankTimeVibeTracks(tracks: readonly Track[], options: RankOptions): Track[] {
  const limit = Math.max(0, Math.floor(options.limit ?? 5));
  if (limit === 0) return [];
  const playableTracks = uniquePlayableTracks(tracks);
  const favorites = new Set(options.favorites ?? []);
  const seen = new Set(options.seenIds ?? []);
  const words = moodWords(options.mood);
  const recentIds = new Map<string, number>();
  [...(options.history ?? [])]
    .sort((a, b) => b.playedAt - a.playedAt)
    .slice(0, 10)
    .forEach((item, index) => {
      if (!recentIds.has(item.trackId)) recentIds.set(item.trackId, index);
    });

  const ranked = playableTracks.map((track, order) => {
    const haystack = `${track.title} ${track.artist} ${track.album}`.toLocaleLowerCase();
    const moodScore = words.reduce((score, word) => score + (haystack.includes(word) ? 2 : 0), 0);
    const favoriteScore = favorites.has(track.id) ? 1.5 : 0;
    const playCount = Math.max(0, options.playCounts?.[track.id] ?? 0);
    const playCountScore = Math.min(playCount, 8) * 0.35;
    const feedbackScore = Math.max(-1, Math.min(1, options.feedback?.[track.id] ?? 0)) * 7;
    const historyIndex = recentIds.get(track.id);
    const recentPenalty = historyIndex === undefined ? 0 : Math.max(0.5, 3 - historyIndex * 0.3);
    const seenPenalty = seen.has(track.id) ? 4 : 0;
    return {
      track,
      order,
      score: moodScore + favoriteScore + playCountScore + feedbackScore - recentPenalty - seenPenalty,
      disliked: (options.feedback?.[track.id] ?? 0) < 0,
      alreadyShown: seen.has(track.id),
    };
  });

  const compare = (a: (typeof ranked)[number], b: (typeof ranked)[number]) =>
    b.score - a.score || a.order - b.order;
  const preferred = ranked.filter((item) => !item.disliked).sort(compare);
  const disliked = ranked.filter((item) => item.disliked).sort(compare);
  const available = preferred.length ? [...preferred, ...disliked] : disliked;
  const notShown = available.filter((item) => !item.alreadyShown);
  const shown = available.filter((item) => item.alreadyShown);
  return [...notShown, ...shown].slice(0, limit).map((item) => item.track);
}
