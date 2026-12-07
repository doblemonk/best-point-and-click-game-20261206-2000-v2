// Mira and the Lantern of Tides — everything the eye sees.
// paint.js draws the whole scene from the state: the lighthouse room,
// the storm outside the window, Mira, Sable, the lamp and the words.
// It reads state, never changes it; the picture is a pure function of
// the game plus the clock, so a frozen clock paints the same frame twice.
import { BELONGINGS, COLORS, FLOOR_LINE, SPOTS, STAGE } from './settings.js';
import { fmtTime, runTimeMs, spotById } from './state.js';

// Rounded-rectangle path (so the code never depends on ctx.roundRect).
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Greedy word wrap: lines of at most maxWidth pixels.
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// The one entry point: paint the current frame.
export function drawGame(ctx, g) {
  drawRoom(ctx, g);
  drawWindow(ctx, g);
  drawShelf(ctx, g);
  drawRug(ctx, g);
  drawLamp(ctx, g);
  drawSable(ctx, g);
  drawMira(ctx, g);
  if (g.mode === 'playing') drawRings(ctx, g);
  drawPocket(ctx, g);
  drawTalk(ctx, g);
  if (g.mode === 'playing') drawHoverName(ctx, g);
  if (g.mode === 'title') drawTitle(ctx, g);
  if (g.mode === 'won') drawWin(ctx, g);
}

// --- the room ----------------------------------------------------------------

function drawRoom(ctx, g) {
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_LINE);
  wall.addColorStop(0, COLORS.wallHi);
  wall.addColorStop(1, COLORS.wallLo);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, STAGE.width, FLOOR_LINE);

  // A dark beam runs along the top of the wall.
  ctx.fillStyle = '#1c120a';
  ctx.fillRect(0, 0, STAGE.width, 34);
  ctx.fillStyle = 'rgba(201, 162, 75, 0.35)';
  ctx.fillRect(0, 34, STAGE.width, 3);

  const floor = ctx.createLinearGradient(0, FLOOR_LINE, 0, STAGE.height);
  floor.addColorStop(0, COLORS.floorHi);
  floor.addColorStop(1, COLORS.floorLo);
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_LINE, STAGE.width, STAGE.height - FLOOR_LINE);

  // Floorboards: long seams and staggered joints.
  ctx.strokeStyle = 'rgba(20, 12, 6, 0.55)';
  ctx.lineWidth = 2;
  for (let y = FLOOR_LINE + 24; y < STAGE.height; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(STAGE.width, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(20, 12, 6, 0.35)';
  for (let i = 0; i < 9; i++) {
    const x = 90 + i * 140 + (i % 2) * 70;
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_LINE + 24);
    ctx.lineTo(x, FLOOR_LINE + 50);
    ctx.stroke();
  }
  // Warm lamplight spills on the boards once the lamp burns.
  if (g.done.lampLit) {
    const spill = ctx.createRadialGradient(480, FLOOR_LINE, 10, 480, FLOOR_LINE, 340);
    spill.addColorStop(0, 'rgba(255, 220, 130, 0.28)');
    spill.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = spill;
    ctx.fillRect(120, FLOOR_LINE, 720, STAGE.height - FLOOR_LINE);
  }
}

// --- the window, the storm, the ship ------------------------------------------

const WINDOW = { x: 760, y: 150, w: 200, h: 370 };
const STARS = [
  [790, 180], [830, 205], [900, 175], [940, 220], [810, 250], [880, 265],
  [930, 300], [785, 320], [850, 330], [915, 360], [800, 385], [940, 405],
];

function drawWindow(ctx, g) {
  const { x, y, w, h } = WINDOW;
  const seaTop = y + 290;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const sky = ctx.createLinearGradient(0, y, 0, seaTop);
  sky.addColorStop(0, COLORS.nightHi);
  sky.addColorStop(1, COLORS.nightLo);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, seaTop - y);

  // Fixed stars, and a small moon over the water.
  ctx.fillStyle = 'rgba(240, 235, 210, 0.85)';
  for (const [sx, sy] of STARS) {
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.fillStyle = '#e8dfc0';
  ctx.beginPath();
  ctx.arc(x + 158, y + 52, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.nightHi;
  ctx.beginPath();
  ctx.arc(x + 148, y + 46, 17, 0, Math.PI * 2);
  ctx.fill();

  const sea = ctx.createLinearGradient(0, seaTop, 0, y + h);
  sea.addColorStop(0, COLORS.seaHi);
  sea.addColorStop(1, COLORS.seaLo);
  ctx.fillStyle = sea;
  ctx.fillRect(x, seaTop, w, y + h - seaTop);

  // Two slow wave lines on the water.
  ctx.strokeStyle = 'rgba(160, 200, 215, 0.35)';
  ctx.lineWidth = 2;
  for (const wy of [seaTop + 22, seaTop + 52]) {
    ctx.beginPath();
    for (let px = x; px <= x + w; px += 8) {
      const py = wy + Math.sin(px * 0.05 + g.clock * 0.0016) * 3;
      if (px === x) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  // The ship, bobbing out on the water, waiting for the light. It keeps
  // to the left of the glass so Sable, on the sill, never hides it.
  const bob = Math.sin(g.clock * 0.0012) * 3;
  const sx = x + 42;
  const sy = seaTop + 12 + bob;
  ctx.fillStyle = '#0c0a08';
  ctx.beginPath();
  ctx.moveTo(sx - 30, sy);
  ctx.lineTo(sx + 30, sy);
  ctx.lineTo(sx + 21, sy + 12);
  ctx.lineTo(sx - 21, sy + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(sx - 2, sy - 32, 4, 32);
  ctx.beginPath();
  ctx.moveTo(sx + 2, sy - 30);
  ctx.lineTo(sx + 26, sy - 9);
  ctx.lineTo(sx + 2, sy - 6);
  ctx.closePath();
  ctx.fill();

  // Rain, slanted by the wind, only inside the glass.
  ctx.strokeStyle = 'rgba(185, 205, 225, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (const drop of g.rain) {
    if (drop.x < x || drop.x > x + w || drop.y < y || drop.y > y + h) continue;
    ctx.moveTo(drop.x, drop.y);
    ctx.lineTo(drop.x + drop.drift * 0.03, drop.y + drop.len);
  }
  ctx.stroke();

  // Lightning: a rare white flash across the glass.
  const flash = Math.sin(g.clock * 0.00021);
  if (flash > 0.985) {
    ctx.fillStyle = `rgba(235, 240, 255, ${((flash - 0.985) / 0.015) * 0.22})`;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();

  // The wooden frame and the sill Sable sits on.
  ctx.fillStyle = '#17100a';
  ctx.fillRect(x - 10, y - 10, w + 20, 12);
  ctx.fillRect(x - 10, y + h - 2, w + 20, 12);
  ctx.fillRect(x - 10, y - 10, 12, h + 20);
  ctx.fillRect(x + w - 2, y - 10, 12, h + 20);
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(x - 18, y + h + 8, w + 36, 14);
}

// --- the shelf, the jar, the oil can ------------------------------------------

function drawShelf(ctx, g) {
  // A shelf board high on the right wall.
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(1000, 118, 176, 12);
  ctx.fillStyle = '#2e1e10';
  ctx.fillRect(1000, 130, 176, 5);

  // The blue jar the oil can hides behind.
  ctx.fillStyle = '#2c4d7a';
  rr(ctx, 1032, 66, 44, 54, 8);
  ctx.fill();
  ctx.fillStyle = '#3f6ea6';
  rr(ctx, 1040, 58, 28, 12, 5);
  ctx.fill();

  // The oil can, until Mira takes it.
  if (!g.done.oilTaken) {
    drawOilCan(ctx, 1096, 84);
  }
}

// A brass oil can with a spout and a loop handle.
function drawOilCan(ctx, cx, top) {
  ctx.fillStyle = '#b98a3e';
  rr(ctx, cx - 18, top, 36, 34, 6);
  ctx.fill();
  ctx.fillStyle = '#8a6a2e';
  ctx.beginPath();
  ctx.moveTo(cx + 18, top + 8);
  ctx.lineTo(cx + 34, top - 4);
  ctx.lineTo(cx + 38, top + 2);
  ctx.lineTo(cx + 18, top + 16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a6a2e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx - 18, top + 12, 10, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#d8b25e';
  ctx.fillRect(cx - 6, top - 6, 12, 6);
}

// --- the rug and the key under it ----------------------------------------------

function drawRug(ctx, g) {
  if (!g.done.rugLifted) {
    ctx.fillStyle = COLORS.rugRed;
    rr(ctx, 100, 584, 320, 106, 6);
    ctx.fill();
    ctx.strokeStyle = COLORS.rugTrim;
    ctx.lineWidth = 5;
    rr(ctx, 110, 592, 300, 90, 4);
    ctx.stroke();
    // A row of diamonds down the middle.
    ctx.fillStyle = 'rgba(201, 162, 75, 0.75)';
    for (let i = 0; i < 5; i++) {
      const cx = 140 + i * 65;
      const cy = 637;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 16);
      ctx.lineTo(cx + 16, cy);
      ctx.lineTo(cx, cy + 16);
      ctx.lineTo(cx - 16, cy);
      ctx.closePath();
      ctx.fill();
    }
    return;
  }
  // Lifted: the rug lies folded to one side, the boards bare.
  ctx.fillStyle = '#5d2727';
  ctx.beginPath();
  ctx.moveTo(100, 690);
  ctx.lineTo(180, 596);
  ctx.lineTo(330, 596);
  ctx.lineTo(410, 690);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = COLORS.rugTrim;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(180, 596);
  ctx.lineTo(330, 596);
  ctx.stroke();
  // The brass key, shining where the rug hid it.
  if (!g.done.keyTaken) {
    drawKey(ctx, 252, 648);
  }
}

// A small brass key: bow, shaft, two teeth.
function drawKey(ctx, cx, cy) {
  ctx.strokeStyle = COLORS.brass;
  ctx.fillStyle = COLORS.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx - 12, cy, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 4, cy);
  ctx.lineTo(cx + 18, cy);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 12, cy);
  ctx.lineTo(cx + 12, cy + 7);
  ctx.moveTo(cx + 18, cy);
  ctx.lineTo(cx + 18, cy + 7);
  ctx.stroke();
}

// --- the great lamp ------------------------------------------------------------

function drawLamp(ctx, g) {
  const cx = 480;
  const lit = g.done.lampLit;
  const flick = 0.85 + 0.15 * Math.sin(g.clock * 0.021);

  if (lit) {
    // The beam sweeps out toward the window, slow and wide.
    const sweep = Math.sin(g.clock * 0.0006) * 42;
    const beam = ctx.createLinearGradient(cx, 330, 980, 330 + sweep);
    beam.addColorStop(0, 'rgba(255, 232, 150, 0.55)');
    beam.addColorStop(1, 'rgba(255, 232, 150, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(cx, 316);
    ctx.lineTo(980, 238 + sweep);
    ctx.lineTo(980, 430 + sweep);
    ctx.closePath();
    ctx.fill();
    // A warm halo around the glass.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const halo = ctx.createRadialGradient(cx, 360, 8, cx, 360, 190);
    halo.addColorStop(0, `rgba(255, 214, 126, ${0.5 * flick})`);
    halo.addColorStop(1, 'rgba(255, 214, 126, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - 200, 160, 400, 400);
    ctx.restore();
  }

  // Base, post and cap in brass.
  ctx.fillStyle = COLORS.brass;
  ctx.beginPath();
  ctx.moveTo(cx - 44, FLOOR_LINE);
  ctx.lineTo(cx - 30, 586);
  ctx.lineTo(cx + 30, 586);
  ctx.lineTo(cx + 44, FLOOR_LINE);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6a2e';
  ctx.fillRect(cx - 8, 428, 16, 160);
  ctx.fillStyle = COLORS.brass;
  ctx.beginPath();
  ctx.arc(cx, 300, 26, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(cx - 26, 296, 52, 8);
  ctx.fillStyle = '#8a6a2e';
  ctx.beginPath();
  ctx.arc(cx, 272, 6, 0, Math.PI * 2);
  ctx.fill();

  // The glass chamber: dark glass, or lit glass with a flame.
  if (lit) {
    const glow = ctx.createLinearGradient(0, 304, 0, 428);
    glow.addColorStop(0, COLORS.glassLit);
    glow.addColorStop(1, '#ffb347');
    ctx.fillStyle = glow;
  } else {
    ctx.fillStyle = COLORS.glassDark;
  }
  rr(ctx, cx - 44, 304, 88, 124, 10);
  ctx.fill();
  ctx.strokeStyle = '#6e5220';
  ctx.lineWidth = 3;
  rr(ctx, cx - 44, 304, 88, 124, 10);
  ctx.stroke();
  // The little hatch Mira unlocks with the key.
  ctx.strokeStyle = 'rgba(20, 12, 6, 0.6)';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - 12, 396, 24, 26);

  if (lit) {
    drawFlame(ctx, cx, 386, flick);
  }
}

// A teardrop flame in three layers.
function drawFlame(ctx, cx, cy, flick) {
  const layers = [
    { color: COLORS.flameEdge, s: 1.0 },
    { color: COLORS.flameMid, s: 0.66 },
    { color: COLORS.flameCore, s: 0.36 },
  ];
  for (const layer of layers) {
    const h = 34 * layer.s * flick;
    const w = 15 * layer.s;
    ctx.fillStyle = layer.color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - h);
    ctx.bezierCurveTo(cx + w, cy - h * 0.4, cx + w * 0.8, cy + h * 0.45, cx, cy + h * 0.4);
    ctx.bezierCurveTo(cx - w * 0.8, cy + h * 0.45, cx - w, cy - h * 0.4, cx, cy - h);
    ctx.fill();
  }
}

// --- Sable the cat ---------------------------------------------------------------

function drawSable(ctx, g) {
  const cx = 865;
  const sillY = 508;
  const sway = Math.sin(g.clock * 0.0015) * 5;

  // Tail, curled up beside the body, swaying slowly.
  ctx.strokeStyle = COLORS.catFur;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 24, sillY - 8);
  ctx.quadraticCurveTo(cx - 58, sillY - 34, cx - 46 + sway, sillY - 62);
  ctx.stroke();

  // Sitting body and head.
  ctx.fillStyle = COLORS.catFur;
  ctx.beginPath();
  ctx.ellipse(cx, sillY - 26, 26, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, sillY - 62, 17, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(cx - 14, sillY - 72);
  ctx.lineTo(cx - 18, sillY - 88);
  ctx.lineTo(cx - 4, sillY - 76);
  ctx.closePath();
  ctx.moveTo(cx + 14, sillY - 72);
  ctx.lineTo(cx + 18, sillY - 88);
  ctx.lineTo(cx + 4, sillY - 76);
  ctx.closePath();
  ctx.fill();
  // Green eyes, watching Mira.
  ctx.fillStyle = COLORS.catEye;
  ctx.beginPath();
  ctx.arc(cx - 6, sillY - 64, 3, 0, Math.PI * 2);
  ctx.arc(cx + 6, sillY - 64, 3, 0, Math.PI * 2);
  ctx.fill();
  // Whiskers.
  ctx.strokeStyle = 'rgba(243, 230, 200, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 14, sillY - 58);
  ctx.lineTo(cx - 30, sillY - 62);
  ctx.moveTo(cx - 14, sillY - 54);
  ctx.lineTo(cx - 30, sillY - 52);
  ctx.moveTo(cx + 14, sillY - 58);
  ctx.lineTo(cx + 30, sillY - 62);
  ctx.moveTo(cx + 14, sillY - 54);
  ctx.lineTo(cx + 30, sillY - 52);
  ctx.stroke();
}

// --- Mira ----------------------------------------------------------------------

function drawMira(ctx, g) {
  const m = g.mira;
  const moving = m.goal !== null;
  const bob = moving ? Math.sin(g.clock * 0.03) * 2 : 0;
  const x = m.x;
  const feet = FLOOR_LINE + bob * 0.4;

  // Soft shadow on the boards.
  ctx.fillStyle = 'rgba(10, 6, 4, 0.45)';
  ctx.beginPath();
  ctx.ellipse(x, FLOOR_LINE + 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cloak: wide at the floor, narrow at the shoulders.
  ctx.fillStyle = COLORS.cloak;
  ctx.beginPath();
  ctx.moveTo(x - 13, feet - 58);
  ctx.quadraticCurveTo(x - 26, feet - 20, x - 24, feet);
  ctx.lineTo(x + 24, feet);
  ctx.quadraticCurveTo(x + 26, feet - 20, x + 13, feet - 58);
  ctx.closePath();
  ctx.fill();

  // Head, hair, and a red scarf with its tail behind her.
  ctx.fillStyle = COLORS.skin;
  ctx.beginPath();
  ctx.arc(x, feet - 68, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.hair;
  ctx.beginPath();
  ctx.arc(x, feet - 70, 13, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - 11, feet - 62, 5, 0, Math.PI * 2);
  ctx.arc(x + 11, feet - 62, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.scarf;
  ctx.fillRect(x - 14, feet - 58, 28, 7);
  ctx.beginPath();
  ctx.moveTo(x - m.facing * 12, feet - 54);
  ctx.lineTo(x - m.facing * 30, feet - 40 + bob);
  ctx.lineTo(x - m.facing * 26, feet - 34 + bob);
  ctx.lineTo(x - m.facing * 8, feet - 48);
  ctx.closePath();
  ctx.fill();
}

// --- hotspot rings, pocket, talk, hover ------------------------------------------

function usableSpots(g) {
  return SPOTS.filter((s) => s.id !== 'oil' || !g.done.oilTaken);
}

function drawRings(ctx, g) {
  const pulse = 0.55 + 0.3 * Math.sin(g.clock * 0.006);
  ctx.setLineDash([9, 7]);
  for (const spot of usableSpots(g)) {
    const cx = spot.x + spot.w / 2;
    const cy = spot.y + spot.h / 2;
    const hot = g.hover === spot.id;
    ctx.strokeStyle = COLORS.ring;
    ctx.globalAlpha = hot ? 1 : pulse;
    ctx.lineWidth = hot ? 3 : 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, spot.w / 2 + 12, spot.h / 2 + 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.setLineDash([]);
}

function drawPocket(ctx, g) {
  ctx.fillStyle = COLORS.pocketBg;
  rr(ctx, 16, 16, 196, 96, 10);
  ctx.fill();
  ctx.fillStyle = COLORS.inkDim;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('POCKET', 30, 34);
  const slots = [
    { x: 28, y: 42 },
    { x: 112, y: 42 },
  ];
  slots.forEach((slot, i) => {
    ctx.fillStyle = COLORS.slotBg;
    rr(ctx, slot.x, slot.y, 64, 56, 8);
    ctx.fill();
    ctx.strokeStyle = COLORS.slotEdge;
    ctx.lineWidth = 2;
    rr(ctx, slot.x, slot.y, 64, 56, 8);
    ctx.stroke();
    const item = g.pocket[i];
    if (!item) return;
    const label = BELONGINGS[item].label;
    if (item === 'key') drawKey(ctx, slot.x + 32, slot.y + 24);
    else drawOilCan(ctx, slot.x + 32, slot.y + 10);
    ctx.fillStyle = COLORS.ink;
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, slot.x + 32, slot.y + 50);
  });
  ctx.textAlign = 'left';
}

function drawTalk(ctx, g) {
  if (!g.talk) return;
  ctx.fillStyle = COLORS.sayBg;
  rr(ctx, 24, 646, 1232, 62, 10);
  ctx.fill();
  ctx.strokeStyle = COLORS.sayEdge;
  ctx.lineWidth = 2;
  rr(ctx, 24, 646, 1232, 62, 10);
  ctx.stroke();
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = COLORS.ink;
  const lines = wrapText(ctx, `${g.talk.speaker}: ${g.talk.text}`, 1180);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 44, 672 + i * 21);
  });
}

function drawHoverName(ctx, g) {
  if (!g.hover) return;
  const spot = spotById(g.hover);
  if (!spot) return;
  const label = spot.name;
  ctx.font = 'bold 14px Georgia, serif';
  const w = ctx.measureText(label).width + 16;
  const x = Math.min(g.cursor.x + 14, STAGE.width - w - 8);
  const y = Math.max(g.cursor.y - 30, 8);
  ctx.fillStyle = 'rgba(12, 10, 8, 0.85)';
  rr(ctx, x, y, w, 24, 6);
  ctx.fill();
  ctx.fillStyle = COLORS.ink;
  ctx.fillText(label, x + 8, y + 17);
}

// --- title and win screens -------------------------------------------------------

function drawTitle(ctx, g) {
  ctx.fillStyle = 'rgba(8, 6, 4, 0.62)';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.ink;
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText('Mira and the Lantern of Tides', STAGE.width / 2, 248);
  ctx.strokeStyle = COLORS.sayEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(440, 272);
  ctx.lineTo(840, 272);
  ctx.stroke();
  ctx.fillStyle = COLORS.inkDim;
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('One dark lamp. One brave girl. One stormy night.', STAGE.width / 2, 312);
  const glow = 0.75 + 0.25 * Math.sin(g.clock * 0.004);
  ctx.globalAlpha = glow;
  ctx.fillStyle = COLORS.ink;
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Press Enter or click to begin', STAGE.width / 2, 372);
  ctx.globalAlpha = 1;
  // A little lit lantern, glowing under the words.
  const cx = STAGE.width / 2;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const halo = ctx.createRadialGradient(cx, 470, 6, cx, 470, 90);
  halo.addColorStop(0, 'rgba(255, 214, 126, 0.5)');
  halo.addColorStop(1, 'rgba(255, 214, 126, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(cx - 100, 370, 200, 200);
  ctx.restore();
  ctx.fillStyle = COLORS.glassLit;
  rr(ctx, cx - 22, 438, 44, 58, 8);
  ctx.fill();
  ctx.fillStyle = COLORS.brass;
  ctx.fillRect(cx - 26, 430, 52, 8);
  ctx.fillRect(cx - 26, 496, 52, 8);
  drawFlame(ctx, cx, 478, 0.9 + 0.1 * Math.sin(g.clock * 0.02));
  ctx.textAlign = 'left';
}

function drawWin(ctx, g) {
  ctx.fillStyle = 'rgba(8, 6, 4, 0.45)';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  // The panel sits high so the lit lamp and its beam stay in view below it.
  ctx.fillStyle = 'rgba(12, 10, 8, 0.92)';
  rr(ctx, 330, 48, 620, 220, 16);
  ctx.fill();
  ctx.strokeStyle = COLORS.brass;
  ctx.lineWidth = 3;
  rr(ctx, 330, 48, 620, 220, 16);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.flameCore;
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText('The light is lit', STAGE.width / 2, 122);
  ctx.fillStyle = COLORS.ink;
  ctx.font = '18px Georgia, serif';
  ctx.fillText('The beam is sweeping the water — the ship will see us.', STAGE.width / 2, 168);
  ctx.fillStyle = COLORS.inkDim;
  ctx.font = '20px Georgia, serif';
  ctx.fillText(`Time ${fmtTime(runTimeMs(g))}  ·  ${g.clicks} clicks`, STAGE.width / 2, 208);
  const glow = 0.75 + 0.25 * Math.sin(g.clock * 0.004);
  ctx.globalAlpha = glow;
  ctx.fillStyle = COLORS.ink;
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Press R to play again', STAGE.width / 2, 246);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}
