// The breathing cue that closes the session: a circle that swells as the player breathes
// in and falls as they breathe out, paced to slow breaths, three breaths and done. The
// cue is the whole ending: no result, no score, just the breath and then goodnight.
import { BREATH } from './config.js';

/** Start a fresh breathing cue: first breath, breathing in, no time spent yet. */
export function createBreath() {
  return { breath: 1, phase: 'in', elapsed: 0 };
}

/**
 * Move the cue forward `dt` seconds. Returns true on the breath that ends the cue.
 * `phase` is 'in' or 'out'; `elapsed` is the seconds spent in this phase.
 */
export function stepBreath(breath, dt) {
  breath.elapsed += dt;
  const limit = breath.phase === 'in' ? BREATH.inhale : BREATH.exhale;
  if (breath.elapsed < limit) return false;
  breath.elapsed = 0;
  if (breath.phase === 'in') {
    breath.phase = 'out';
    return false;
  }
  breath.phase = 'in';
  breath.breath += 1;
  return breath.breath > BREATH.count;
}

/** How swollen the circle is right now: 0 at the start of a breath in, 1 at its top. */
export function breathSwell(breath) {
  if (breath.phase === 'in') return Math.min(1, breath.elapsed / BREATH.inhale);
  return 1 - Math.min(1, breath.elapsed / BREATH.exhale);
}

/** The words under the circle for this moment of the breath. */
export function breathWords(breath) {
  return breath.phase === 'in' ? 'breathe in…' : 'breathe out…';
}
