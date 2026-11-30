// Everything the player sees, painted on one canvas: the dusk sky, the moon, the ring of
// moon tiles, the beam that accepts them, the hills and the little cottage below, and
// the four screens — title, play, breathing cue, goodnight. The scene is drawn from the
// state alone, so the same frame can be replayed for a screenshot.
import {
  BREATH, FIELD, MOON, PALETTE, PHASE_NAMES, RING, TILE_COUNT,
} from './config.js';
import { angleGap, BEAM_ANGLE, TILE_FLYING, TILE_SETTLED, TILE_WAITING, nextPhaseName, tileAngle } from './ring.js';
import { lightLevel, soundLevel, starBrightness, veilOpacity } from './dim.js';
import { breathSwell, breathWords } from './breath.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATH = 'breath';
export const SCREEN_GOODNIGHT = 'goodnight';

/** Build the sky's fixed furniture from a seed: stars and the moon's craters. */
export function createSky(random) {
  const stars = [];
  for (let index = 0; index < 80; index += 1) {
    stars.push({
      x: random() * FIELD.width,
      y: random() * 420,
      radius: 0.8 + random() * 1.6,
      twinkle: random() * Math.PI * 2,
      speed: 0.3 + random() * 0.7,
    });
  }
  const craters = [];
  for (let index = 0; index < 6; index += 1) {
    craters.push({
      x: (random() - 0.5) * 90,
      y: (random() - 0.5) * 90,
      radius: 6 + random() * 12,
    });
  }
  return { stars, craters };
}

/** Make a renderer for `canvas`; `draw(state)` paints one frame. */
export function createRenderer(canvas) {
  const context = canvas.getContext('2d');

  function fit() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.width = Math.floor(FIELD.width * scale);
    canvas.height = Math.floor(FIELD.height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
  }

  function drawPhaseDisc(x, y, radius, phase, alpha) {
    const lit = [0, 0.25, 0.5, 0.75, 1, 0.75, 0.5, 0.25][phase];
    const waxing = phase <= 4;
    context.save();
    context.globalAlpha = alpha;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fillStyle = '#2c3157';
    context.fill();
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.clip();
    context.fillStyle = PALETTE.moon;
    const edge = waxing ? x + radius - lit * radius * 2 : x - radius + lit * radius * 2;
    context.fillRect(waxing ? edge : x - radius, y - radius, lit * radius * 2, radius * 2);
    context.restore();
  }

  function drawTile(state, tile) {
    const centre = { x: RING.centreX, y: RING.centreY };
    let x;
    let y;
    let radius = RING.tileRadius;
    let alpha = 1;
    if (tile.state === TILE_FLYING) {
      const fromAngle = tileAngle(state.ring, tile);
      const fromX = centre.x + Math.cos(fromAngle) * RING.radius;
      const fromY = centre.y + Math.sin(fromAngle) * RING.radius;
      const ease = tile.flight * tile.flight * (3 - 2 * tile.flight);
      x = fromX + (MOON.x - fromX) * ease;
      y = fromY + (MOON.y - fromY) * ease;
      radius = RING.tileRadius * (1 - 0.55 * ease);
      alpha = 1 - ease * 0.85;
    } else {
      const angle = tileAngle(state.ring, tile);
      x = centre.x + Math.cos(angle) * RING.radius;
      y = centre.y + Math.sin(angle) * RING.radius;
    }
    context.save();
    context.globalAlpha = alpha;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fillStyle = PALETTE.tile;
    context.fill();
    context.lineWidth = 3;
    context.strokeStyle = PALETTE.tileEdge;
    context.stroke();
    drawPhaseDisc(x, y, radius * 0.52, tile.phase, 1);
    context.restore();
  }

  function drawSettledStar(state, tile) {
    const settledIndex = state.ring.tiles.filter((other) => other.state === TILE_SETTLED && other.phase < tile.phase).length;
    const angle = (settledIndex / TILE_COUNT) * Math.PI * 2 - Math.PI / 2 + 0.35;
    const x = MOON.x + Math.cos(angle) * MOON.starOrbit;
    const y = MOON.y + Math.sin(angle) * MOON.starOrbit;
    const twinkle = 0.75 + 0.25 * Math.sin(state.time * 1.4 + tile.phase * 1.7);
    context.save();
    context.globalAlpha = twinkle;
    context.fillStyle = PALETTE.tileSettled;
    context.beginPath();
    for (let point = 0; point < 8; point += 1) {
      const pointAngle = (point / 8) * Math.PI * 2 - Math.PI / 2;
      const pointRadius = point % 2 === 0 ? 9 : 3.5;
      const px = x + Math.cos(pointAngle) * pointRadius;
      const py = y + Math.sin(pointAngle) * pointRadius;
      if (point === 0) context.moveTo(px, py);
      else context.lineTo(px, py);
    }
    context.closePath();
    context.fill();
    context.restore();
  }

  function drawScene(state) {
    const depth = state.depth;
    // Dusk sky, deep indigo above, mauve where the day went down.
    const sky = context.createLinearGradient(0, 0, 0, FIELD.height);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.55, PALETTE.skyMid);
    sky.addColorStop(1, PALETTE.skyLow);
    context.fillStyle = sky;
    context.fillRect(0, 0, FIELD.width, FIELD.height);

    // Stars come out as the night deepens.
    const brightness = starBrightness(depth);
    for (const star of state.sky.stars) {
      const twinkle = 0.6 + 0.4 * Math.sin(state.time * star.speed + star.twinkle);
      context.globalAlpha = brightness * twinkle * 0.9;
      context.fillStyle = '#f2ead8';
      context.beginPath();
      context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;

    // The moon, glowing softly, with its craters.
    const glow = context.createRadialGradient(MOON.x, MOON.y, MOON.radius * 0.4, MOON.x, MOON.y, MOON.radius * 2.4);
    glow.addColorStop(0, 'rgba(232, 196, 122, 0.35)');
    glow.addColorStop(1, 'rgba(232, 196, 122, 0)');
    context.fillStyle = glow;
    context.fillRect(MOON.x - MOON.radius * 2.4, MOON.y - MOON.radius * 2.4, MOON.radius * 4.8, MOON.radius * 4.8);
    context.beginPath();
    context.arc(MOON.x, MOON.y, MOON.radius, 0, Math.PI * 2);
    context.fillStyle = PALETTE.moon;
    context.fill();
    context.fillStyle = 'rgba(190, 160, 110, 0.35)';
    for (const crater of state.sky.craters) {
      context.beginPath();
      context.arc(MOON.x + crater.x, MOON.y + crater.y, crater.radius, 0, Math.PI * 2);
      context.fill();
    }

    // The moonbeam at the top of the ring, breathing almost too slowly to notice.
    const beamPulse = 0.75 + 0.25 * Math.sin(state.time * 0.5);
    const beamTop = { x: RING.centreX, y: RING.centreY - RING.radius - 8 };
    const beamWidth = 34;
    context.save();
    context.globalAlpha = 0.55 * beamPulse;
    const beam = context.createLinearGradient(0, beamTop.y - 60, 0, beamTop.y + 30);
    beam.addColorStop(0, 'rgba(242, 216, 148, 0)');
    beam.addColorStop(1, 'rgba(242, 216, 148, 0.8)');
    context.fillStyle = beam;
    context.beginPath();
    context.moveTo(beamTop.x - beamWidth, beamTop.y + 30);
    context.lineTo(beamTop.x + beamWidth, beamTop.y + 30);
    context.lineTo(beamTop.x + 14, beamTop.y - 60);
    context.lineTo(beamTop.x - 14, beamTop.y - 60);
    context.closePath();
    context.fill();
    context.restore();

    // The ring's track, then its waiting tiles.
    context.beginPath();
    context.arc(RING.centreX, RING.centreY, RING.radius, 0, Math.PI * 2);
    context.lineWidth = 2;
    context.strokeStyle = 'rgba(125, 130, 179, 0.35)';
    context.stroke();
    for (const tile of state.ring.tiles) {
      if (tile.state === TILE_WAITING || tile.state === TILE_FLYING) drawTile(state, tile);
      if (tile.state === TILE_SETTLED) drawSettledStar(state, tile);
    }

    // Hills, and the little cottage whose one window dims with the night.
    context.fillStyle = PALETTE.hillFar;
    context.beginPath();
    context.moveTo(0, 620);
    context.quadraticCurveTo(320, 560, 640, 610);
    context.quadraticCurveTo(960, 655, 1280, 600);
    context.lineTo(1280, 720);
    context.lineTo(0, 720);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.hillNear;
    context.beginPath();
    context.moveTo(0, 680);
    context.quadraticCurveTo(420, 630, 820, 675);
    context.quadraticCurveTo(1060, 700, 1280, 665);
    context.lineTo(1280, 720);
    context.lineTo(0, 720);
    context.closePath();
    context.fill();
    const cottageX = 1010;
    const cottageY = 622;
    context.fillStyle = '#12102a';
    context.fillRect(cottageX, cottageY, 64, 44);
    context.beginPath();
    context.moveTo(cottageX - 6, cottageY);
    context.lineTo(cottageX + 32, cottageY - 22);
    context.lineTo(cottageX + 70, cottageY);
    context.closePath();
    context.fill();
    context.globalAlpha = 0.25 + 0.75 * lightLevel(depth);
    context.fillStyle = '#f2d894';
    context.fillRect(cottageX + 24, cottageY + 16, 16, 16);
    context.globalAlpha = 1;
  }

  function drawMeters(state) {
    const depth = state.depth;
    const rows = [
      { label: 'light', level: lightLevel(depth), colour: PALETTE.meterLight },
      { label: 'sound', level: soundLevel(depth), colour: PALETTE.meterSound },
    ];
    context.textAlign = 'left';
    context.textBaseline = 'middle';
    rows.forEach((row, index) => {
      const y = 668 + index * 26;
      context.font = '15px ' + 'system-ui, sans-serif';
      context.fillStyle = PALETTE.muted;
      context.fillText(row.label, 36, y);
      context.fillStyle = PALETTE.meterTrack;
      context.fillRect(96, y - 6, 110, 10);
      context.fillStyle = row.colour;
      context.fillRect(96, y - 6, 110 * row.level, 10);
    });
    context.font = '14px system-ui, sans-serif';
    context.fillStyle = PALETTE.faint;
    context.textAlign = 'right';
    context.fillText(state.muted ? 'sound off · M to turn on' : 'sound on · M to mute', 1244, 694);
  }

  function drawHint(state) {
    const depth = state.depth;
    const wanted = state.ring.settledCount;
    const rowY = 660;
    const startX = FIELD.width / 2 - ((TILE_COUNT - 1) * 34) / 2;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = '16px system-ui, sans-serif';
    context.fillStyle = PALETTE.muted;
    const label = wanted >= TILE_COUNT ? 'every moon is home' : `next: ${PHASE_NAMES[wanted]}`;
    context.fillText(label, FIELD.width / 2, rowY - 34);
    for (let phase = 0; phase < TILE_COUNT; phase += 1) {
      const x = startX + phase * 34;
      const settled = phase < wanted;
      if (phase === wanted) {
        const pulse = 0.5 + 0.5 * Math.sin(state.time * 1.8);
        context.beginPath();
        context.arc(x, rowY, 17 + pulse * 3, 0, Math.PI * 2);
        context.strokeStyle = `rgba(232, 196, 122, ${0.35 + 0.35 * pulse})`;
        context.lineWidth = 2;
        context.stroke();
      }
      if (settled) {
        context.beginPath();
        context.arc(x, rowY, 13, 0, Math.PI * 2);
        context.strokeStyle = PALETTE.tileSettled;
        context.lineWidth = 2;
        context.stroke();
      }
      drawPhaseDisc(x, rowY, 11, phase, 1);
    }
    context.font = '15px system-ui, sans-serif';
    context.fillStyle = PALETTE.faint;
    context.fillText('turn the ring — bring the next moon up to the beam', FIELD.width / 2, rowY + 34);
  }

  function drawTitle(state) {
    drawScene({ ...state, depth: 0 });
    context.fillStyle = 'rgba(12, 14, 29, 0.55)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = PALETTE.text;
    context.font = '64px system-ui, sans-serif';
    context.fillText('Lullock', FIELD.width / 2, 250);
    context.font = '22px system-ui, sans-serif';
    context.fillStyle = PALETTE.muted;
    context.fillText('a bedtime puzzle', FIELD.width / 2, 306);
    context.font = '18px system-ui, sans-serif';
    context.fillStyle = PALETTE.text;
    context.fillText('Turn the ring, slowly. Settle the eight moons in order,', FIELD.width / 2, 380);
    context.fillText('and the night dims and quiets as you go.', FIELD.width / 2, 408);
    context.fillStyle = PALETTE.muted;
    context.fillText('Drag the ring, or hold ← → · M for sound', FIELD.width / 2, 458);
    const pulse = 0.6 + 0.4 * Math.sin(state.time * 1.6);
    context.fillStyle = `rgba(242, 234, 216, ${pulse})`;
    context.font = '20px system-ui, sans-serif';
    context.fillText('click to begin', FIELD.width / 2, 520);
  }

  function drawBreath(state) {
    drawScene(state);
    context.fillStyle = `rgba(12, 14, 29, ${veilOpacity(1) * 0.9})`;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    const swell = breathSwell(state.breath);
    const radius = 70 + 95 * swell;
    context.save();
    context.globalAlpha = 0.9;
    context.beginPath();
    context.arc(FIELD.width / 2, MOON.y, radius, 0, Math.PI * 2);
    context.fillStyle = 'rgba(232, 196, 122, 0.10)';
    context.fill();
    context.lineWidth = 3;
    context.strokeStyle = PALETTE.moonGlow;
    context.stroke();
    context.restore();
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = PALETTE.text;
    context.font = '34px system-ui, sans-serif';
    context.fillText(breathWords(state.breath), FIELD.width / 2, MOON.y);
    context.font = '16px system-ui, sans-serif';
    context.fillStyle = PALETTE.muted;
    context.fillText(`breath ${Math.min(state.breath.breath, BREATH.count)} of ${BREATH.count}`, FIELD.width / 2, 500);
    context.fillText('let the night finish the rest', FIELD.width / 2, 530);
  }

  function drawGoodnight(state) {
    drawScene({ ...state, depth: 1 });
    context.fillStyle = 'rgba(12, 14, 29, 0.62)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = PALETTE.text;
    context.font = '56px system-ui, sans-serif';
    context.fillText('Goodnight.', FIELD.width / 2, 320);
    context.font = '20px system-ui, sans-serif';
    context.fillStyle = PALETTE.muted;
    context.fillText('the night will keep the rest.', FIELD.width / 2, 380);
    const pulse = 0.6 + 0.4 * Math.sin(state.time * 1.6);
    context.fillStyle = `rgba(242, 234, 216, ${pulse})`;
    context.font = '17px system-ui, sans-serif';
    context.fillText('press any key to begin again', FIELD.width / 2, 440);
  }

  function draw(state) {
    fit();
    context.clearRect(0, 0, FIELD.width, FIELD.height);
    if (state.screen === SCREEN_TITLE) {
      drawTitle(state);
      return;
    }
    if (state.screen === SCREEN_BREATH) {
      drawBreath(state);
      return;
    }
    if (state.screen === SCREEN_GOODNIGHT) {
      drawGoodnight(state);
      return;
    }
    drawScene(state);
    // The night's veil: the whole scene darkens as tiles settle.
    const veil = veilOpacity(state.depth);
    if (veil > 0) {
      context.fillStyle = `rgba(8, 10, 24, ${veil})`;
      context.fillRect(0, 0, FIELD.width, FIELD.height);
    }
    drawHint(state);
    drawMeters(state);
  }

  return { draw };
}

// Re-exported for the shots module's sake: how far a tile sits from the beam.
export { angleGap, BEAM_ANGLE };
