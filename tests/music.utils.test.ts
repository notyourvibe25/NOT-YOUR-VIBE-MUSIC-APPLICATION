import { describe, expect, it } from "vitest";

import {
  getPlayHistoryThreshold,
  parseTrackFilename,
} from "../lib/music/music-utils";

describe("local music helpers", () => {
  it("splits an Artist - Title filename without losing a hyphen in the title", () => {
    expect(parseTrackFilename("Night Drive - Part 2 - Again.mp3")).toEqual({
      artist: "Night Drive",
      title: "Part 2 - Again",
    });
  });

  it("normalizes underscores and provides safe labels when filename metadata is absent", () => {
    expect(parseTrackFilename("No_Artist_Tag.flac")).toEqual({
      artist: "Unknown artist",
      title: "No Artist Tag",
    });
    expect(parseTrackFilename(".mp3")).toEqual({
      artist: "Unknown artist",
      title: "Unknown track",
    });
  });

  it("requires a meaningful portion of a short track before counting a play", () => {
    expect(getPlayHistoryThreshold(10)).toBe(5);
    expect(getPlayHistoryThreshold(50)).toBe(25);
    expect(getPlayHistoryThreshold(240)).toBe(30);
    expect(getPlayHistoryThreshold(0)).toBe(30);
    expect(getPlayHistoryThreshold(Number.NaN)).toBe(30);
  });
});
