// The ring itself: eight moon tiles around the moon, each showing one phase of the moon,
// shuffled at the start of the night. The player turns the ring; the moonbeam at the top
// of the ring accepts the tiles one at a time, in phase order from new moon to last
// crescent. A tile that rests under the beam settles: it drifts up into the moon and
// becomes a star around it. There is no wrong move and no fail: a tile that is not next
// simply waits its turn.
import { PHASE_NAMES, RING, TILE_COUNT } from './config.js';
import { shuffle } from './random.js';

export const TILE_SETTLED = 'settled';
export const TILE_FLYING = 'flying';
export const TILE_WAITING = 'waiting';

/** The angle, in radians, of the moonbeam: straight up from the ring's centre. */
export const BEAM_ANGLE = -Math.PI / 2;

/** Build a fresh ring: shuffled phases, a gentle starting turn, nothing settled. */
export function createRing(random) {
  const phases = shuffle([0, 1, 2, 3, 4, 5, 6, 7], random);
  const tiles = phases.map((phase, index) => ({
    phase,
    /** Where the tile sits on the ring before any turning: evenly spaced. */
    home: (index / TILE_COUNT) * Math.PI * 2,
    state: TILE_WAITING,
    /** 0 to 1 along the drift up into the moon, once it starts flying. */
    flight: 0,
  }));
  return {
    tiles,
    /** How far the player has turned the ring from its start. */
    angle: random() * Math.PI * 2,
    velocity: 0,
    settledCount: 0,
    /** How long the next tile has rested under the beam. */
    dwell: 0,
  };
}

/** The phase the beam is waiting for next, or -1 once every tile has settled. */
export function nextPhase(ring) {
  return ring.settledCount >= TILE_COUNT ? -1 : ring.settledCount;
}

/** The tile holding `phase`, wherever it sits on the ring. */
export function tileForPhase(ring, phase) {
  return ring.tiles.find((tile) => tile.phase === phase);
}

/** Where a tile sits on the ring right now, in radians around the centre. */
export function tileAngle(ring, tile) {
  return tile.home + ring.angle;
}

/** The smallest distance, in radians, between two angles on the circle. */
export function angleGap(a, b) {
  let gap = (a - b) % (Math.PI * 2);
  if (gap > Math.PI) gap -= Math.PI * 2;
  if (gap < -Math.PI) gap += Math.PI * 2;
  return Math.abs(gap);
}

/**
 * Turn the ring by `velocity` radians a second for `dt` seconds, then settle whatever
 * the beam is owed. Returns the phase that settled on this step, or -1.
 */
export function stepRing(ring, dt, velocity) {
  ring.velocity = velocity;
  ring.angle += velocity * dt;
  let settled = -1;
  const wanted = nextPhase(ring);
  const tile = wanted === -1 ? undefined : tileForPhase(ring, wanted);
  if (tile && tile.state === TILE_WAITING) {
    if (angleGap(tileAngle(ring, tile), BEAM_ANGLE) <= RING.settleWindow) {
      ring.dwell += dt;
      if (ring.dwell >= RING.settleDwell) {
        tile.state = TILE_FLYING;
        tile.flight = 0;
        ring.dwell = 0;
        settled = tile.phase;
      }
    } else {
      ring.dwell = 0;
    }
  }
  for (const other of ring.tiles) {
    if (other.state !== TILE_FLYING) continue;
    other.flight += dt / RING.settleFlight;
    if (other.flight >= 1) {
      other.state = TILE_SETTLED;
      other.flight = 1;
      ring.settledCount += 1;
    }
  }
  return settled;
}

/** True once every tile has become a star around the moon. */
export function ringComplete(ring) {
  return ring.settledCount >= TILE_COUNT;
}

/** The name of the phase the beam is waiting for, for the hint line. */
export function nextPhaseName(ring) {
  const wanted = nextPhase(ring);
  return wanted === -1 ? '' : PHASE_NAMES[wanted];
}
