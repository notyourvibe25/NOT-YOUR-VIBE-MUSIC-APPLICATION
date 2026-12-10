import { describe, expect, it } from "vitest";

import { getPlayHistoryThreshold, shouldRecordPlay } from "../lib/music/play-history";

describe("local playback history threshold", () => {
  it("does not count selection or short playback", () => {
    expect(shouldRecordPlay(0, 180)).toBe(false);
    expect(shouldRecordPlay(29, 180)).toBe(false);
    expect(shouldRecordPlay(29, 0)).toBe(false);
  });

  it("counts at half of a short track or at 30 seconds for a long track", () => {
    expect(getPlayHistoryThreshold(20)).toBe(10);
    expect(shouldRecordPlay(9.9, 20)).toBe(false);
    expect(shouldRecordPlay(10, 20)).toBe(true);
    expect(shouldRecordPlay(60, 240, 2)).toBe(false);
    expect(shouldRecordPlay(30, 240, 29)).toBe(false);
    expect(getPlayHistoryThreshold(240)).toBe(30);
    expect(shouldRecordPlay(30, 240)).toBe(true);
  });

  it("uses a bounded default for tracks with unknown or invalid duration", () => {
    expect(getPlayHistoryThreshold(0)).toBe(30);
    expect(getPlayHistoryThreshold(Number.NaN)).toBe(30);
    expect(shouldRecordPlay(Number.NaN, 100)).toBe(false);
  });
});
