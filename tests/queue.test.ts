import { describe, expect, it } from "vitest";

import {
  getIndexAfterQueueMove,
  getIndexAfterQueueRemoval,
  insertQueueNext,
  moveQueueItem,
  removeQueueItem,
} from "../lib/music/queue";

describe("local playback queue helpers", () => {
  it("inserts Play Next immediately after the current item", () => {
    expect(insertQueueNext(["a", "b", "c"], 1, "x")).toEqual(["a", "b", "x", "c"]);
    expect(insertQueueNext(["a", "b"], -1, "x")).toEqual(["x", "a", "b"]);
  });

  it("removes a queued track and keeps unaffected order", () => {
    expect(removeQueueItem(["a", "b", "c"], 1)).toEqual(["a", "c"]);
    expect(removeQueueItem(["a", "b"], 9)).toEqual(["a", "b"]);
  });

  it("reorders queue items without losing any item", () => {
    expect(moveQueueItem(["a", "b", "c"], 2, 0)).toEqual(["c", "a", "b"]);
    expect(moveQueueItem(["a", "b", "c"], 0, 2)).toEqual(["b", "c", "a"]);
  });

  it("adjusts current playback index after removal and reorder", () => {
    expect(getIndexAfterQueueRemoval(2, 0, 3)).toBe(1);
    expect(getIndexAfterQueueRemoval(1, 1, 2)).toBe(1);
    expect(getIndexAfterQueueRemoval(0, 0, 0)).toBe(-1);
    expect(getIndexAfterQueueMove(1, 0, 2)).toBe(0);
    expect(getIndexAfterQueueMove(1, 2, 0)).toBe(2);
    expect(getIndexAfterQueueMove(2, 2, 0)).toBe(0);
  });
});
