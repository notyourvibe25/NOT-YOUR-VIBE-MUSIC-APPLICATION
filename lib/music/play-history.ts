export function getPlayHistoryThreshold(durationSeconds: number): number {
  return Number.isFinite(durationSeconds) && durationSeconds > 0
    ? Math.min(30, Math.max(1, durationSeconds * 0.5))
    : 30;
}

export function shouldRecordPlay(currentSeconds: number, durationSeconds: number, elapsedSessionSeconds = Number.POSITIVE_INFINITY): boolean {
  const threshold = getPlayHistoryThreshold(durationSeconds);
  return Number.isFinite(currentSeconds) && currentSeconds >= threshold && elapsedSessionSeconds >= threshold;
}
