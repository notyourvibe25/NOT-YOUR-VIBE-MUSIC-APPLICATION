import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AppState } from "react-native";

import {
  DEFAULT_TIME_MOODS,
  getLibraryFallback,
  getMoodForPeriod,
  getPlayableTrackCount,
  getTimePeriod,
  rankTimeVibeTracks,
  TIME_PERIOD_LABELS,
  type PlayHistoryEntry,
  type TimePeriod,
  type TimeVibeMoods,
  type TrackFeedback,
} from "@/lib/music/time-vibe";
import type { Track } from "@/lib/music/types";

const MOOD_STORAGE_KEY = "nyv:time-vibe-moods:v1";
const RECOMMENDATION_LIMIT = 5;

function localScope(date: Date, period: TimePeriod) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}-${period}`;
}

export function useTimeVibe(
  tracks: Track[],
  favorites: string[],
  history: PlayHistoryEntry[],
  playCounts: Record<string, number>,
  feedback: TrackFeedback,
) {
  const [now, setNow] = useState(() => new Date());
  const [customMoods, setCustomMoods] = useState<TimeVibeMoods>({});
  const [seenSuggestions, setSeenSuggestions] = useState<{ scope: string; ids: string[] }>({ scope: "", ids: [] });
  const period = getTimePeriod(now);
  const scope = localScope(now, period);
  const mood = getMoodForPeriod(period, customMoods);

  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(MOOD_STORAGE_KEY)
      .then((raw) => {
        if (!active || !raw) return;
        const parsed = JSON.parse(raw) as TimeVibeMoods;
        const next: TimeVibeMoods = {};
        for (const key of Object.keys(DEFAULT_TIME_MOODS) as TimePeriod[]) {
          if (typeof parsed?.[key] === "string") next[key] = parsed[key]?.slice(0, 80);
        }
        setCustomMoods(next);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const updateNow = () => setNow(new Date());
    const timer = setInterval(updateNow, 30_000);
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") updateNow();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (seenSuggestions.scope !== scope) setSeenSuggestions({ scope, ids: [] });
  }, [scope, seenSuggestions.scope]);

  const suggestions = useMemo(
    () => rankTimeVibeTracks(tracks, {
      mood,
      favorites,
      history,
      playCounts,
      feedback,
      seenIds: seenSuggestions.scope === scope ? seenSuggestions.ids : [],
      limit: RECOMMENDATION_LIMIT,
    }),
    [tracks, mood, favorites, history, playCounts, feedback, seenSuggestions, scope],
  );

  const setMood = useCallback((value: string) => {
    const clean = value.trim().slice(0, 80);
    setCustomMoods((current) => {
      const next = { ...current };
      if (clean) next[period] = clean;
      else delete next[period];
      void AsyncStorage.setItem(MOOD_STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
      return next;
    });
  }, [period]);

  const refreshSuggestions = useCallback(() => {
    setSeenSuggestions((current) => {
      const currentIds = current.scope === scope ? current.ids : [];
      return { scope, ids: [...new Set([...currentIds, ...suggestions.map((track) => track.id)])] };
    });
    setNow(new Date());
  }, [scope, suggestions]);

  return {
    now,
    period,
    periodLabel: TIME_PERIOD_LABELS[period],
    mood,
    suggestions,
    fallback: getLibraryFallback(getPlayableTrackCount(tracks)),
    setMood,
    refreshSuggestions,
  };
}
