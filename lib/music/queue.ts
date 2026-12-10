export function insertQueueNext<T>(queue: readonly T[], currentIndex: number, item: T): T[] {
  const next = [...queue];
  next.splice(Math.max(0, Math.min(currentIndex + 1, next.length)), 0, item);
  return next;
}

export function removeQueueItem<T>(queue: readonly T[], index: number): T[] {
  if (index < 0 || index >= queue.length) return [...queue];
  return queue.filter((_, itemIndex) => itemIndex !== index);
}

export function moveQueueItem<T>(queue: readonly T[], from: number, to: number): T[] {
  if (from < 0 || from >= queue.length || to < 0 || to >= queue.length || from === to) return [...queue];
  const next = [...queue];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function getIndexAfterQueueRemoval(currentIndex: number, removedIndex: number, nextLength: number): number {
  if (nextLength < 1 || currentIndex < 0) return -1;
  if (removedIndex < currentIndex) return currentIndex - 1;
  if (removedIndex > currentIndex) return currentIndex;
  return Math.min(currentIndex, nextLength - 1);
}

export function getIndexAfterQueueMove(currentIndex: number, from: number, to: number): number {
  if (currentIndex < 0 || from === to) return currentIndex;
  if (currentIndex === from) return to;
  if (from < currentIndex && to >= currentIndex) return currentIndex - 1;
  if (from > currentIndex && to <= currentIndex) return currentIndex + 1;
  return currentIndex;
}
