// Mira and the Lantern of Tides — one play session, as data.
// state.js owns what a run looks like: where Mira stands, what she
// carries, what she has already done, and which line is on screen.
// It never draws anything and never touches the network; the other
// modules ask it to move Mira, use a spot, or start a fresh run.
import { LINES, catLine } from './lines.js';
import { PACE, SPOTS, STAGE } from './settings.js';
import { blip, chime, purr, thud } from './sfx.js';
import { makeRain } from './seed.js';

// A brand-new session: title screen, Mira mid-room, pockets empty.
export function newGame(seed = 7) {
  return {
    seed,
    mode: 'title', // 'title' | 'playing' | 'won'
    clock: 0, // scene time in ms; drives rain, flame and the beam
    frozen: false, // screenshot staging stops the clock
    startedAt: 0, // clock value when this run began
    wonAt: 0, // clock value when the lamp was lit
    clicks: 0, // canvas clicks during this run
    pocket: [], // 'key' and/or 'oil', in pickup order
    done: { rugLifted: false, keyTaken: false, oilTaken: false, lampLit: false },
    mira: { x: 640, goal: null, facing: 1 },
    queued: null, // spot id Mira is walking toward
    hover: null, // spot id under the cursor
    cursor: { x: 0, y: 0 },
    talk: null, // { speaker, text, until }
    rain: makeRain(seed, PACE.rainCount, STAGE.width, STAGE.height),
  };
}

// Put a line on the dialogue bar for one hold, then let it fade.
export function showLine(game, entry) {
  game.talk = { speaker: entry.speaker, text: entry.text, until: game.clock + PACE.lineHoldMs };
}

// Begin (or begin again): empty pockets, Mira home, the intro line.
export function startFresh(game) {
  game.mode = 'playing';
  game.startedAt = game.clock;
  game.wonAt = 0;
  game.clicks = 0;
  game.pocket = [];
  game.done = { rugLifted: false, keyTaken: false, oilTaken: false, lampLit: false };
  game.mira = { x: 640, goal: null, facing: 1 };
  game.queued = null;
  game.hover = null;
  showLine(game, LINES.intro);
}

// One frame of time: rain falls, Mira walks, old lines fade.
export function tick(game, dtMs) {
  if (game.frozen) return;
  game.clock += dtMs;
  const dt = dtMs / 1000;
  for (const drop of game.rain) {
    drop.y += drop.speed * dt;
    drop.x += drop.drift * dt;
    if (drop.y > STAGE.height) {
      drop.y -= STAGE.height;
      drop.x = ((drop.x % STAGE.width) + STAGE.width) % STAGE.width;
    }
  }
  if (game.talk && game.clock > game.talk.until) game.talk = null;
  stepWalk(game, dt);
}

// Mira walks toward her goal; arriving somewhere queued uses the spot.
function stepWalk(game, dt) {
  const m = game.mira;
  if (m.goal === null) return;
  const step = PACE.walkPxPerSec * dt;
  const dx = m.goal - m.x;
  if (Math.abs(dx) <= step) {
    m.x = m.goal;
    m.goal = null;
    if (game.queued) {
      const spot = spotById(game.queued);
      game.queued = null;
      if (spot) useSpot(game, spot);
    }
    return;
  }
  m.facing = dx > 0 ? 1 : -1;
  m.x += Math.sign(dx) * step;
}

// Ask Mira to walk to a spot and use it when she gets there.
export function requestSpot(game, spot) {
  if (game.mode !== 'playing') return;
  game.queued = spot.id;
  game.mira.goal = spot.walkTo;
  game.mira.facing = spot.walkTo >= game.mira.x ? 1 : -1;
}

// What happens when Mira reaches a spot and uses it.
function useSpot(game, spot) {
  if (spot.id === 'rug') {
    if (!game.done.rugLifted) {
      game.done.rugLifted = true;
      showLine(game, LINES.rugFirst);
      thud();
    } else if (!game.done.keyTaken) {
      game.done.keyTaken = true;
      game.pocket.push('key');
      showLine(game, LINES.keyTaken);
      blip();
    } else {
      showLine(game, LINES.rugAgain);
    }
    return;
  }
  if (spot.id === 'cat') {
    showLine(game, catLine(game));
    purr();
    return;
  }
  if (spot.id === 'oil') {
    if (!game.done.oilTaken) {
      game.done.oilTaken = true;
      game.pocket.push('oil');
      showLine(game, LINES.oilTaken);
      blip();
    } else {
      showLine(game, LINES.oilAgain);
    }
    return;
  }
  if (spot.id === 'lamp') {
    if (!game.pocket.includes('key')) {
      showLine(game, LINES.lampLocked);
      thud();
    } else if (!game.pocket.includes('oil')) {
      showLine(game, LINES.lampDry);
    } else {
      game.done.lampLit = true;
      game.mode = 'won';
      game.wonAt = game.clock;
      showLine(game, LINES.win);
      chime();
    }
  }
}

export function spotById(id) {
  return SPOTS.find((s) => s.id === id) ?? null;
}

// How long this run took, in milliseconds.
export function runTimeMs(game) {
  const end = game.mode === 'won' ? game.wonAt : game.clock;
  return Math.max(0, end - game.startedAt);
}

// "1:12" style clock for the win screen.
export function fmtTime(ms) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
