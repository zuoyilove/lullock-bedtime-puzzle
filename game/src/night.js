// The night itself: one object holding the ring, the sky, the breathing cue and the
// screen, and the one step that moves it forward. The renderer draws this object; the
// screenshot stager drives it; the main loop feeds it the player's turning.
import { BREATH, TILE_COUNT } from './config.js';
import { createRandom } from './random.js';
import { createRing, ringComplete, stepRing } from './ring.js';
import { nightDepth } from './dim.js';
import { createBreath, stepBreath } from './breath.js';
import { createSky, SCREEN_BREATH, SCREEN_GOODNIGHT, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Build a fresh night from a seed: title screen, shuffled ring, empty sky. */
export function createNight(seed) {
  const random = createRandom(seed);
  return {
    screen: SCREEN_TITLE,
    ring: createRing(random),
    sky: createSky(random),
    breath: null,
    depth: 0,
    time: 0,
    muted: false,
    /** Seconds since the last tile finished settling, before the breathing cue begins. */
    settlePause: 0,
  };
}

/** Begin a new night from `night`'s own seed line: fresh ring, straight into play. */
export function restartNight(night, seed) {
  const fresh = createNight(seed);
  fresh.screen = SCREEN_PLAY;
  night.screen = fresh.screen;
  night.ring = fresh.ring;
  night.sky = fresh.sky;
  night.breath = null;
  night.depth = 0;
  night.settlePause = 0;
}

/**
 * Move the night forward `dt` seconds while the ring turns at `velocity` radians a
 * second. Returns what happened: a settled phase, the breathing cue starting, or the
 * session ending — the main loop turns those into sound.
 */
export function stepNight(night, dt, velocity) {
  night.time += dt;
  if (night.screen === SCREEN_PLAY) {
    const settled = stepRing(night.ring, dt, velocity);
    night.depth = nightDepth(night.ring.settledCount, TILE_COUNT);
    if (settled !== -1) return { settled };
    if (ringComplete(night.ring)) {
      night.settlePause += dt;
      if (night.settlePause >= BREATH.pauseAfterLastSettle) {
        night.screen = SCREEN_BREATH;
        night.breath = createBreath();
        night.settlePause = 0;
        return { breathStarted: true };
      }
    }
    return {};
  }
  if (night.screen === SCREEN_BREATH && night.breath) {
    if (stepBreath(night.breath, dt)) {
      night.screen = SCREEN_GOODNIGHT;
      night.breath = null;
      return { goodnight: true };
    }
  }
  return {};
}
