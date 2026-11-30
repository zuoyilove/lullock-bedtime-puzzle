// The sound of the night, made as it plays: a soft low pad that hums under everything
// and a single quiet chime when a tile settles. No audio file is loaded; every tone is
// an oscillator the page starts on the player's first touch, so the page stays silent
// until then and the sound can only ever get quieter as the night deepens.
import { soundLevel } from './dim.js';

/**
 * Build the night's sound. Nothing starts until `unlock()` runs from a user gesture;
 * before that the page is silent, as browsers require.
 */
export function createNightSound() {
  const sound = {
    context: null,
    padGain: null,
    chimeGain: null,
    breathGain: null,
    breathOsc: null,
    muted: false,
    /** 0 to 1: how much of the pad's volume is left, set from the night's depth. */
    level: 1,
  };
  return sound;
}

/** Start the audio graph from a user gesture; safe to call more than once. */
export function unlockSound(sound) {
  if (sound.context) {
    if (sound.context.state === 'suspended') void sound.context.resume();
    return;
  }
  let context;
  try {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    context = new AudioContext();
  } catch {
    return;
  }
  sound.context = context;

  // The pad: two low sines a fifth apart, through a low-pass filter, breathing almost
  // too slowly to notice. It sits far under everything else.
  const padGain = context.createGain();
  padGain.gain.value = 0;
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  filter.connect(padGain);
  padGain.connect(context.destination);
  for (const frequency of [98, 147]) {
    const osc = context.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    osc.connect(filter);
    osc.start();
  }
  const lfo = context.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = context.createGain();
  lfoGain.gain.value = 0.012;
  lfo.connect(lfoGain);
  lfoGain.connect(padGain.gain);
  lfo.start();
  sound.padGain = padGain;

  // The chime bus: one note at a time, each fading out over a second and a half.
  const chimeGain = context.createGain();
  chimeGain.gain.value = 0.9;
  chimeGain.connect(context.destination);
  sound.chimeGain = chimeGain;

  // The breathing tone: a very soft sine that follows the breathing circle up and down.
  const breathOsc = context.createOscillator();
  breathOsc.type = 'sine';
  breathOsc.frequency.value = 220;
  const breathGain = context.createGain();
  breathGain.gain.value = 0;
  breathOsc.connect(breathGain);
  breathGain.connect(context.destination);
  breathOsc.start();
  sound.breathOsc = breathOsc;
  sound.breathGain = breathGain;
}

/** Let the pad follow the night: quieter with every tile that settles. */
export function setNightLevel(sound, depth) {
  sound.level = soundLevel(depth);
  if (!sound.context || !sound.padGain) return;
  const target = sound.muted ? 0 : 0.05 * sound.level;
  sound.padGain.gain.setTargetAtTime(target, sound.context.currentTime, 1.2);
}

/** One soft chime when a tile settles, a little higher and quieter each time. */
export function playSettleChime(sound, settledCount) {
  if (!sound.context || !sound.chimeGain) return;
  const now = sound.context.currentTime;
  const osc = sound.context.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = 523.25 * Math.pow(2, settledCount / 24);
  const gain = sound.context.createGain();
  const peak = (sound.muted ? 0 : 0.16) * sound.level;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(peak, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
  osc.connect(gain);
  gain.connect(sound.chimeGain);
  osc.start(now);
  osc.stop(now + 1.7);
}

/** The breathing tone follows the circle: up as it swells, down as it falls. */
export function setBreathTone(sound, swell, active) {
  if (!sound.context || !sound.breathGain || !sound.breathOsc) return;
  const now = sound.context.currentTime;
  const target = active && !sound.muted ? 0.012 + 0.02 * swell : 0;
  sound.breathGain.gain.setTargetAtTime(target, now, 0.8);
  sound.breathOsc.frequency.setTargetAtTime(220 + 110 * swell, now, 0.8);
}

/** Silence everything, or bring it back; the toggle the player reaches with M. */
export function setSoundMuted(sound, muted) {
  sound.muted = muted;
  if (!sound.context || !sound.padGain) return;
  const now = sound.context.currentTime;
  sound.padGain.gain.setTargetAtTime(muted ? 0 : 0.05 * sound.level, now, 0.4);
  if (muted && sound.breathGain) sound.breathGain.gain.setTargetAtTime(0, now, 0.3);
}
