import type { Track } from "./types";
import type { EmbeddedMetadataRead } from "./embedded-audio-metadata";

export function applyEmbeddedAudioMetadata(
  track: Track,
  result: EmbeddedMetadataRead,
): Track {
  return {
    ...track,
    ...result.metadata,
    embeddedMetadataState: result.state,
  };
}
