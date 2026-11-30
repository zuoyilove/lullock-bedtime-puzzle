// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.
// The palette is a low-contrast dusk: deep indigo, mauve and warm gold, chosen to stay
// readable as the night overlay darkens it.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** How many moon tiles the ring holds, and the order they settle in (new moon to last crescent). */
export const TILE_COUNT = 8;
export const PHASE_NAMES = [
  'new moon',
  'young crescent',
  'half moon',
  'gibbous moon',
  'full moon',
  'waning gibbous',
  'old half moon',
  'last crescent',
];

/** The ring the player turns: centre, radius, and how fast it is ever allowed to turn. */
export const RING = {
  centreX: 640,
  centreY: 350,
  radius: 218,
  tileRadius: 46,
  /** Radians a second: the ring never spins, it glides. */
  maxSpeed: 1.6,
  keySpeed: 0.8,
  /** How close, in radians, a tile must sit to the moonbeam to settle. */
  settleWindow: 0.14,
  /** Seconds the next tile must rest under the beam before it settles. */
  settleDwell: 0.35,
  /** Seconds a settling tile takes to drift up into the moon. */
  settleFlight: 1.2,
};

/** The moon the settled tiles drift into, and the stars they become around it. */
export const MOON = { x: 640, y: 350, radius: 86, starOrbit: 132 };

/** The breathing cue that closes the session: seconds in, seconds out, breaths. */
export const BREATH = { inhale: 4, exhale: 6, count: 3, pauseAfterLastSettle: 1.0 };

/** How dark and quiet the night gets once every tile has settled. */
export const DIM = { overlayMax: 0.58, soundFloor: 0.25 };

export const PALETTE = {
  backdrop: '#0c0e1d',
  skyTop: '#232a4a',
  skyMid: '#3a3560',
  skyLow: '#6b5578',
  hillFar: '#241f3d',
  hillNear: '#191630',
  moon: '#f4e6bd',
  moonGlow: '#e8c47a',
  beam: '#f2d894',
  tile: '#4a4f78',
  tileEdge: '#7d82b3',
  tileSettled: '#e8c47a',
  text: '#f2ead8',
  muted: '#b3a9c9',
  faint: '#8b84a8',
  meterTrack: '#3a3560',
  meterLight: '#f2d894',
  meterSound: '#9fc4e8',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
