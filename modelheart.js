// modelHeart.js — wraps the existing legoHeart builder into the new system format
import { buildLegoHeart } from "./legoHeart.js";
import { HEART_DATA, HOTSPOT_POSITIONS } from "./heartData.js";

export function buildHeart() {
  const { root, groups, pieceCount } = buildLegoHeart();
  return { root, groups, pieceCount };
}

// Re-export hotspot positions and data under the new naming convention
export const HEART_HOTSPOTS = HOTSPOT_POSITIONS;
export const HEART_MODEL_DATA = HEART_DATA;
