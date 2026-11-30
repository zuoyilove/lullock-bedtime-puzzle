// The screenshot scenes behind ?shot=start|dimmed|breath. Each one plays the real rules
// forward from a fresh night, steered by a simple autopilot that turns the ring toward
// the tile the beam is waiting for, so the frame is what a real session looks like and
// the same seed always gives the same frame.
import { RING, STEP } from './config.js';
import { BEAM_ANGLE, nextPhase, tileAngle, tileForPhase } from './ring.js';
import { stepNight } from './night.js';
import { SCREEN_BREATH, SCREEN_PLAY } from './render.js';

const SAMPLE = STEP;
/** How long, in simulated seconds, a scene is allowed to play before giving up. */
const LIMIT_SECONDS = 600;

/** The signed turn, in radians, that brings `angle` to the beam: negative turns left. */
function signedGap(angle) {
  let gap = (BEAM_ANGLE - angle) % (Math.PI * 2);
  if (gap > Math.PI) gap -= Math.PI * 2;
  if (gap < -Math.PI) gap += Math.PI * 2;
  return gap;
}

/** Turn the ring toward the tile the beam waits for, gently, and hold still under it. */
function autopilotVelocity(night) {
  const wanted = nextPhase(night.ring);
  if (wanted === -1) return 0;
  const tile = tileForPhase(night.ring, wanted);
  const gap = signedGap(tileAngle(night.ring, tile));
  if (Math.abs(gap) < 0.04) return 0;
  return Math.sign(gap) * Math.min(RING.keySpeed, Math.abs(gap) * 2);
}

/** Play the night forward until `done(night)` is true, or the limit runs out. */
function playUntil(night, done) {
  for (let step = 0; step < LIMIT_SECONDS / SAMPLE; step += 1) {
    stepNight(night, SAMPLE, autopilotVelocity(night));
    if (done(night)) return;
  }
}

/**
 * Set `night` to the named scene (start, dimmed or breath; any other name is start)
 * and return the screen to draw over it.
 */
export function stageShot(name, night) {
  night.screen = SCREEN_PLAY;
  if (name === 'dimmed') {
    playUntil(night, (state) => state.ring.settledCount >= 6);
    for (let step = 0; step < 30; step += 1) stepNight(night, SAMPLE, 0);
    return SCREEN_PLAY;
  }
  if (name === 'breath') {
    playUntil(night, (state) => state.screen === SCREEN_BREATH);
    playUntil(night, (state) => state.breath !== null && state.breath.phase === 'in' && state.breath.elapsed >= 2);
    return SCREEN_BREATH;
  }
  for (let step = 0; step < 5 * 60; step += 1) stepNight(night, SAMPLE, 0);
  return SCREEN_PLAY;
}
