// The dimming and quieting: one number, the night's depth, grows as tiles settle, and
// both the light level and the sound level are read off it. Nothing here ever jumps:
// the overlay darkens and the pad quiets in the same slow step as each settle.
import { DIM } from './config.js';

/** How far the night has deepened: 0 at the first turn, 1 when the last tile settles. */
export function nightDepth(settledCount, tileCount) {
  return Math.min(1, Math.max(0, settledCount / tileCount));
}

/** The dark veil's opacity over the scene at this depth. */
export function veilOpacity(depth) {
  return depth * DIM.overlayMax;
}

/** The light that is left, for the meter and the cottage window: 1 at dusk, near 0 at sleep. */
export function lightLevel(depth) {
  return 1 - depth;
}

/** The sound that is left: it never falls silent, it only gets very soft. */
export function soundLevel(depth) {
  return 1 - (1 - DIM.soundFloor) * depth;
}

/** How bright the stars shine: they come out as the sky darkens. */
export function starBrightness(depth) {
  return 0.45 + 0.55 * depth;
}
