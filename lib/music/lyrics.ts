export type LyricLine = { timeMs: number | null; text: string };

export type ParsedLyrics = {
  kind: "timed" | "plain";
  lines: LyricLine[];
  offsetMs: number;
};

const TIME_TAG = /\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g;
const OFFSET_TAG = /^\[offset:([+-]?\d+)\]$/i;

function fractionToMs(value: string | undefined): number {
  if (!value) return 0;
  if (value.length === 1) return Number(value) * 100;
  if (value.length === 2) return Number(value) * 10;
  return Number(value.slice(0, 3));
}

export function parseLyrics(source: string): ParsedLyrics {
  const output: LyricLine[] = [];
  let offsetMs = 0;
  for (const rawLine of source.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const offset = line.match(OFFSET_TAG);
    if (offset) {
      const parsed = Number(offset[1]);
      if (Number.isFinite(parsed)) offsetMs = parsed;
      continue;
    }
    const timestamps = [...line.matchAll(TIME_TAG)];
    if (!timestamps.length) {
      if (!/^\[[a-z]+:.*\]$/i.test(line)) output.push({ timeMs: null, text: line });
      continue;
    }
    const text = line.replace(TIME_TAG, "").trim();
    for (const match of timestamps) {
      const minutes = Number(match[1]);
      const seconds = Number(match[2]);
      if (seconds > 59) continue;
      const timeMs = minutes * 60_000 + seconds * 1_000 + fractionToMs(match[3]);
      output.push({ timeMs, text });
    }
  }
  if (!output.some((line) => line.timeMs !== null)) {
    return { kind: "plain", lines: output, offsetMs: 0 };
  }
  return {
    kind: "timed",
    lines: output.filter((line) => line.timeMs !== null)
      .sort((a, b) => (a.timeMs ?? 0) - (b.timeMs ?? 0)),
    offsetMs,
  };
}

export function getCurrentLyricIndex(
  lyrics: ParsedLyrics,
  currentTimeSeconds: number,
  userOffsetMs = 0,
): number {
  if (lyrics.kind !== "timed" || !Number.isFinite(currentTimeSeconds)) return -1;
  const effectiveTime = currentTimeSeconds * 1_000 - lyrics.offsetMs - userOffsetMs;
  let low = 0;
  let high = lyrics.lines.length - 1;
  let result = -1;
  while (low <= high) {
    const middle = (low + high) >> 1;
    const time = lyrics.lines[middle]?.timeMs;
    if (time !== null && time !== undefined && time <= effectiveTime) {
      result = middle;
      low = middle + 1;
    } else {
      high = middle - 1;
    }
  }
  return result;
}
