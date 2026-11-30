// What the player's hands do: drag the ring around its centre, or hold an arrow key to
// turn it slowly. A drag follows the pointer's angle around the centre, damped so the
// ring can never be flung; the keys turn it at one unhurried speed. Nothing here is a
// race: the ring's speed is capped in config, and letting go lets it coast to a stop.
import { RING } from './config.js';

export const ACTION_START = 'start';
export const ACTION_TOGGLE_SOUND = 'toggle-sound';
export const ACTION_RESTART = 'restart';

/**
 * Listen on `canvas` and report, each frame, how fast the ring should turn and which
 * named action the player just asked for. `centre` is the ring's centre in canvas pixels.
 */
export function createInput(canvas, centre) {
  const input = {
    dragging: false,
    lastPointerAngle: 0,
    targetVelocity: 0,
    heldKey: 0,
    actions: [],
  };

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left - centre.x;
    const y = event.clientY - rect.top - centre.y;
    return Math.atan2(y, x);
  }

  function angleDelta(now, before) {
    let delta = now - before;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    return delta;
  }

  canvas.addEventListener('pointerdown', (event) => {
    input.dragging = true;
    input.lastPointerAngle = pointerAngle(event);
    input.actions.push(ACTION_START);
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!input.dragging) return;
    const angle = pointerAngle(event);
    const delta = angleDelta(angle, input.lastPointerAngle);
    input.lastPointerAngle = angle;
    // The pointer's turn over one frame, capped: a flung pointer still only glides.
    input.targetVelocity = Math.max(-RING.maxSpeed, Math.min(RING.maxSpeed, delta * 60));
  });
  function endDrag() {
    input.dragging = false;
    input.targetVelocity = 0;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') input.heldKey = -1;
    if (event.key === 'ArrowRight') input.heldKey = 1;
    if (event.key === ' ' || event.key === 'Enter') input.actions.push(ACTION_START);
    if (event.key === 'm' || event.key === 'M') input.actions.push(ACTION_TOGGLE_SOUND);
    if (event.key === 'r' || event.key === 'R') input.actions.push(ACTION_RESTART);
    if (event.key.startsWith('Arrow')) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft' && input.heldKey === -1) input.heldKey = 0;
    if (event.key === 'ArrowRight' && input.heldKey === 1) input.heldKey = 0;
  });
  return input;
}

/** How fast the ring should turn this frame: the drag, the held key, or a coast to rest. */
export function inputVelocity(input) {
  if (input.dragging) return input.targetVelocity;
  if (input.heldKey !== 0) return input.heldKey * RING.keySpeed;
  return 0;
}

/** Take the actions queued since the last frame, oldest first. */
export function takeActions(input) {
  const actions = input.actions;
  input.actions = [];
  return actions;
}
