import type { Track } from "@/lib/music/types";

export function getTrackFormat(track: Track): string {
  const name = track.filename || track.uri.split(/[?#]/, 1)[0] || "";
  const extension = name.match(/\.([a-z0-9]{2,5})$/i)?.[1];
  return extension ? extension.toUpperCase() : "Unknown";
}

export function getTrackFolder(track: Track): string | null {
  let value = track.uri.startsWith("file://") ? track.uri.slice(7) : track.filename || "";
  try {
    value = decodeURIComponent(value);
  } catch {
    // Keep the original URI text when a device provider returns malformed escaping.
  }
  const normalized = value.replace(/\\/g, "/");
  const index = normalized.lastIndexOf("/");
  if (index <= 0) return null;
  return normalized.slice(0, index);
}

export function parseOptionalNonNegativeInteger(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (!/^\d+$/.test(trimmed)) throw new Error("Enter a whole number 0 or greater, or leave the field blank.");
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed)) throw new Error("The number is outside the supported range.");
  return parsed;
}

export function formatFileSize(bytes: number | null | undefined): string {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes < 0) return "Unavailable";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let size = bytes;
  let unit = -1;
  do {
    size /= 1024;
    unit += 1;
  } while (size >= 1024 && unit < units.length - 1);
  return `${size.toFixed(size >= 10 ? 1 : 2)} ${units[unit]}`;
}
