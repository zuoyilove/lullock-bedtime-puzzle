// Boot and the one loop: the night advances in fixed 1/60 s steps (several in a slow
// frame, none in a fast one), and the renderer paints what is there. The night moves
// between four screens: title, play, breathing cue and goodnight.
//
// ?seed=N fixes the night's shuffle. ?shot=start|dimmed|breath (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { RING, STEP } from './config.js';
import { createNight, restartNight, stepNight } from './night.js';
import { createNightSound, playSettleChime, setBreathTone, setNightLevel, setSoundMuted, unlockSound } from './audio.js';
import { ACTION_RESTART, ACTION_START, ACTION_TOGGLE_SOUND, createInput, inputVelocity, takeActions } from './input.js';
import { createRenderer, SCREEN_BREATH, SCREEN_GOODNIGHT, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { breathSwell } from './breath.js';
import { nextPhaseName } from './ring.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const night = createNight(seed);
const renderer = createRenderer(canvas);
const sound = createNightSound();

function announce(text) {
  status.textContent = text;
}

function describeNight() {
  if (night.screen === SCREEN_TITLE) return 'Lullock, a bedtime puzzle. Turn the ring slowly, settle the eight moons in order, and let the night dim.';
  if (night.screen === SCREEN_BREATH) return 'All eight moons are home. Breathe in, breathe out, three slow breaths.';
  if (night.screen === SCREEN_GOODNIGHT) return 'Goodnight. The night will keep the rest.';
  const settled = night.ring.settledCount;
  return `${settled} of 8 moons settled. Next: ${nextPhaseName(night.ring)}. The night grows darker and quieter as you go.`;
}

function runShot(name) {
  const screen = stageShot(name, night);
  night.screen = screen;
  announce(describeNight());
  let painted = 0;
  function paint() {
    renderer.draw(night);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, { x: RING.centreX, y: RING.centreY });
  let accumulator = 0;
  let last = performance.now();
  let lastAnnounced = '';

  function frame(now) {
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    accumulator += elapsed;
    for (const action of takeActions(input)) {
      if (action === ACTION_START) {
        unlockSound(sound);
        if (night.screen === SCREEN_TITLE) {
          night.screen = SCREEN_PLAY;
        } else if (night.screen === SCREEN_GOODNIGHT) {
          restartNight(night, Math.floor(Math.random() * 4294967296));
          setNightLevel(sound, 0);
        }
      } else if (action === ACTION_TOGGLE_SOUND) {
        unlockSound(sound);
        night.muted = !night.muted;
        setSoundMuted(sound, night.muted);
        setNightLevel(sound, night.depth);
      } else if (action === ACTION_RESTART && night.screen === SCREEN_GOODNIGHT) {
        restartNight(night, Math.floor(Math.random() * 4294967296));
        setNightLevel(sound, 0);
      }
    }
    while (accumulator >= STEP) {
      accumulator -= STEP;
      const event = stepNight(night, STEP, night.screen === SCREEN_PLAY ? inputVelocity(input) : 0);
      if (event.settled !== undefined && event.settled !== -1) {
        playSettleChime(sound, night.ring.settledCount);
        setNightLevel(sound, night.depth);
      }
      if (event.breathStarted) setBreathTone(sound, 0, true);
      if (event.goodnight) setBreathTone(sound, 0, false);
    }
    if (night.screen === SCREEN_BREATH && night.breath) {
      setBreathTone(sound, breathSwell(night.breath), true);
    }
    const description = describeNight();
    if (description !== lastAnnounced) {
      lastAnnounced = description;
      announce(description);
    }
    renderer.draw(night);
    requestAnimationFrame(frame);
  }
  announce(describeNight());
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
