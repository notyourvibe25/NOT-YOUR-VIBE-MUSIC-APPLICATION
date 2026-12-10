import { describe, expect, it } from "vitest";

import {
  buildVibePlaylistDraft,
  getLibraryFallback,
  getMoodForPeriod,
  getPlayableTrackCount,
  getTimePeriod,
  rankTimeVibeTracks,
  type PlayHistoryEntry,
  type TimePeriod,
} from "../lib/music/time-vibe";
import type { Track } from "../lib/music/types";

const makeTrack = (id: string, title: string, uri = `file://${id}.mp3`): Track => ({
  id,
  uri,
  title,
  artist: "Local artist",
  album: "Device library",
  duration: 180,
  source: "device",
});

const localDate = (hour: number, minute = 0) => new Date(2026, 11, 9, hour, minute);

describe("local time-vibe periods", () => {
  it.each([
    [4, 59, "lateNight"], [5, 0, "earlyMorning"], [8, 59, "earlyMorning"], [9, 0, "morning"],
    [11, 59, "morning"], [12, 0, "afternoon"], [16, 59, "afternoon"], [17, 0, "evening"],
    [19, 59, "evening"], [20, 0, "night"], [23, 59, "night"], [0, 0, "lateNight"],
  ] as [number, number, TimePeriod][]) (
    "uses exact local boundary %i:%i",
    (hour, minute, expected) => expect(getTimePeriod(localDate(hour, minute))).toBe(expected),
  );

  it("uses local timezone fields and switches correctly over midnight", () => {
    const originalTimezone = process.env.TZ;
    try {
      process.env.TZ = "Asia/Yangon";
      const beforeMidnight = new Date(2026, 11, 9, 23, 59);
      const afterMidnight = new Date(2026, 11, 10, 0, 1);
      expect(beforeMidnight.getHours()).toBe(23);
      expect(getTimePeriod(beforeMidnight)).toBe("night");
      expect(getTimePeriod(afterMidnight)).toBe("lateNight");
    } finally {
      if (originalTimezone === undefined) delete process.env.TZ;
      else process.env.TZ = originalTimezone;
    }
  });

  it("supports a local mood override and defaults when it is blank", () => {
    expect(getMoodForPeriod("morning", { morning: "custom jazz" })).toBe("custom jazz");
    expect(getMoodForPeriod("morning", { morning: "  " })).toContain("upbeat");
  });
});

describe("local recommendation ranking", () => {
  const tracks = [
    makeTrack("a", "Morning Light Acoustic"),
    makeTrack("b", "Deep Night Drive"),
    makeTrack("c", "Mellow Focus Groove"),
    makeTrack("d", "Emotional Dream Ambient"),
    makeTrack("e", "Bright Pop Sunrise"),
  ];

  it("returns no invented entries for an empty or invalid library", () => {
    expect(rankTimeVibeTracks([], { mood: "calm" })).toEqual([]);
    expect(rankTimeVibeTracks([makeTrack("broken", "Missing", "")], { mood: "calm" })).toEqual([]);
    expect(getLibraryFallback(0)).toMatch(/Add local songs/);
  });

  it("filters malformed persisted entries and counts only unique playable tracks", () => {
    const malformed = { id: "broken", uri: null, title: "Broken", artist: "Artist", album: "Album" } as unknown as Track;
    const valid = makeTrack("valid", "Playable track");
    expect(rankTimeVibeTracks([malformed, valid, valid], { mood: "playable", limit: 5 }).map((track) => track.id)).toEqual(["valid"]);
    expect(getPlayableTrackCount([malformed, valid, valid])).toBe(1);
  });

  it("shows a clear fallback for small libraries and still returns available tracks", () => {
    expect(getLibraryFallback(2)).toMatch(/small/i);
    expect(rankTimeVibeTracks(tracks.slice(0, 2), { mood: "night", limit: 5 })).toHaveLength(2);
    expect(getLibraryFallback(4)).toBeNull();
  });

  it("ranks matches and adapts to favorites, play counts and positive feedback", () => {
    const baseline = rankTimeVibeTracks(tracks, { mood: "night drive", limit: 5 });
    expect(baseline[0]?.id).toBe("b");
    const personalized = rankTimeVibeTracks(tracks, {
      mood: "morning",
      favorites: ["d"],
      playCounts: { c: 4 },
      feedback: { d: 1 },
      limit: 5,
    });
    expect(personalized[0]?.id).toBe("d");
  });

  it("uses recent listening and negative feedback to reduce repeats", () => {
    const history: PlayHistoryEntry[] = [{ trackId: "b", playedAt: 20 }, { trackId: "a", playedAt: 10 }];
    const ranked = rankTimeVibeTracks(tracks, { mood: "night drive", history, feedback: { b: -1 }, limit: 5 });
    expect(ranked[0]?.id).not.toBe("b");
  });

  it("prefers unseen tracks on refresh while returning the full small-library set", () => {
    const initial = rankTimeVibeTracks(tracks, { mood: "ambient", limit: 2 });
    const refreshed = rankTimeVibeTracks(tracks, { mood: "ambient", seenIds: initial.map((track) => track.id), limit: 2 });
    expect(refreshed.every((track) => !initial.some((oldTrack) => oldTrack.id === track.id))).toBe(true);
    const small = rankTimeVibeTracks(tracks.slice(0, 2), { mood: "ambient", seenIds: ["a", "b"], limit: 5 });
    expect(small).toHaveLength(2);
  });

  it("deduplicates repeated ids and caps output to the requested playlist size", () => {
    const duplicate = makeTrack("a", "Different title duplicate");
    const result = rankTimeVibeTracks([tracks[0], duplicate, ...tracks.slice(1)], { mood: "morning", limit: 3 });
    expect(result).toHaveLength(3);
    expect(new Set(result.map((track) => track.id)).size).toBe(3);
  });

  it("builds a uniquely named local vibe playlist without duplicate or invalid tracks", () => {
    const draft = buildVibePlaylistDraft("morning", [tracks[0], tracks[0], makeTrack("invalid", "Broken", "")], ["Morning Vibe Mix", "Morning Vibe Mix 2"]);
    expect(draft.name).toBe("Morning Vibe Mix 3");
    expect(draft.trackIds).toEqual(["a"]);
  });
});
