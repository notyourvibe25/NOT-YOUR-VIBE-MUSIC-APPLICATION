export function parseTrackFilename(filename: string) {
  const withoutExtension = filename
    .replace(/\.[^/.]+$/, "")
    .replace(/[_]+/g, " ")
    .trim();
  const parts = withoutExtension.split(" - ");
  if (parts.length > 1) {
    return {
      artist: parts[0].trim() || "Unknown artist",
      title: parts.slice(1).join(" - ").trim() || "Unknown track",
    };
  }
  return {
    artist: "Unknown artist",
    title: withoutExtension || "Unknown track",
  };
}

export function getPlayHistoryThreshold(durationSeconds: number) {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) return 30;
  return Math.min(30, Math.max(5, durationSeconds * 0.5));
}
