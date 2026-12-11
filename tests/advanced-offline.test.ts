import { describe, expect, it } from "vitest";
import type { Track } from "../lib/music/types";
import { getCurrentLyricIndex, parseLyrics } from "../lib/music/lyrics";
import { createPlaylistBackup, restorePlaylistBackup } from "../lib/music/playlist-backup";
import { buildDiscoveryName, rankSmartShuffle } from "../lib/music/smart-shuffle";
import { applyLocalMetadataUpdate } from "../lib/music/local-metadata";
import { formatFileSize, getTrackFolder, getTrackFormat, parseOptionalNonNegativeInteger } from "../lib/music/track-info";

const tracks: Track[] = [
  { id: "a", uri: "file:///music/a.mp3", title: "A", artist: "Artist", album: "Album", duration: 60, source: "device", filename: "a.mp3" },
  { id: "b", uri: "file:///music/b.flac", title: "B", artist: "Artist", album: "Album", duration: 60, source: "device", filename: "b.flac" },
];

describe("offline advanced features", () => {
  it("parses timed and plain lyrics, offset and active line", () => {
    const timed = parseLyrics("[offset:500]\n[00:01.20]First\n[00:03.00][00:04.00]Second");
    expect(timed.kind).toBe("timed");
    expect(timed.lines).toHaveLength(3);
    expect(getCurrentLyricIndex(timed, 1.8)).toBe(0);
    expect(getCurrentLyricIndex(timed, 3.6)).toBe(1);
    expect(getCurrentLyricIndex(timed, 3.6, 1000)).toBe(0);
    expect(parseLyrics("Line one\nLine two").lines.map((line) => line.text)).toEqual(["Line one", "Line two"]);
  });

  it("exports no audio bytes or device paths and restores local matches once", () => {
    const backup = createPlaylistBackup([{ id: "p", name: "Mix", trackIds: ["a", "a", "missing"], createdAt: 1 }], tracks, new Date("2025-01-01T00:00:00Z"));
    const restored = restorePlaylistBackup(backup, tracks, [], () => "restored");
    expect(restored[0]?.trackIds).toEqual(["a"]);
    expect(restored[0]?.missingTracks?.[0]?.id).toBe("missing");
    expect(JSON.stringify(backup)).not.toContain("file:///music");
    expect(restorePlaylistBackup(backup, tracks, restored, () => "duplicate")).toEqual([]);
    expect(() => restorePlaylistBackup({}, tracks, [])).toThrow(/not a supported/);
  });

  it("safely skips malformed optional fields and preserves distinct missing-only playlists", () => {
    const backup = {
      format: "not-your-vibe-playlists",
      version: 1,
      playlists: [
        { name: "Lost", tracks: [{ id: "missing-a", title: "Song A", artist: { invalid: true }, album: 42 }] },
        { name: "Lost", tracks: [{ id: "missing-b", title: "Song B" }] },
      ],
    };
    const restored = restorePlaylistBackup(backup, tracks, [], (index) => `restored-${index}`);
    expect(restored).toHaveLength(2);
    expect(restored.map((playlist) => playlist.missingTracks?.[0]?.id)).toEqual(["missing-a", "missing-b"]);
    expect(restorePlaylistBackup(backup, tracks, restored)).toEqual([]);
  });

  it("prioritizes undiscovered tracks and excludes no local data", () => {
    const ranked = rankSmartShuffle(tracks, {
      history: [{ trackId: "a", playedAt: 1000 }],
      playCounts: { a: 10 },
      now: 2000,
      random: () => 0,
    });
    expect(ranked.map((track) => track.id)).toEqual(["b", "a"]);
    expect(buildDiscoveryName(["Local Discover 2025-01-02"], new Date(2025, 0, 2))).toBe("Local Discover 2025-01-02 2");
  });

  it("uses local mood terms and weights Daily Mix toward familiar listening", () => {
    const moodTracks: Track[] = [
      { ...tracks[0]!, title: "Quiet night drive", artist: "Ambient", album: "Atmosphere" },
      { ...tracks[1]!, title: "Bright pop", artist: "Dance", album: "Upbeat" },
    ];
    const localMood = rankSmartShuffle(moodTracks, { mood: "night drive", random: () => 0 });
    expect(localMood[0]?.id).toBe("a");
    const familiarMix = rankSmartShuffle(moodTracks, {
      mood: "night drive",
      mode: "dailyMix",
      favorites: ["b"],
      playCounts: { b: 12 },
      random: () => 0,
    });
    expect(familiarMix[0]?.id).toBe("b");
  });

  it("clears app-local overrides and validates integer metadata fields", () => {
    const updated = applyLocalMetadataUpdate(tracks[0]!, { title: "Edited", trackNumber: 4, year: 2020 }, {
      title: "",
      trackNumber: null,
      year: null,
    });
    expect(updated.track).toEqual(tracks[0]);
    expect(updated.override).toEqual({});
    expect(parseOptionalNonNegativeInteger(" 7 ")).toBe(7);
    expect(parseOptionalNonNegativeInteger("  ")).toBeNull();
    expect(() => parseOptionalNonNegativeInteger("2.5")).toThrow(/whole number/);
  });

  it("reports only available file information", () => {
    expect(getTrackFormat(tracks[1]!)).toBe("FLAC");
    expect(getTrackFolder(tracks[0]!)).toBe("/music");
    expect(getTrackFolder({ ...tracks[0]!, uri: "file:///music/%E0%A4" })).toBe("/music");
    expect(formatFileSize(1048576)).toBe("1.00 MB");
    expect(formatFileSize(undefined)).toBe("Unavailable");
  });
});
