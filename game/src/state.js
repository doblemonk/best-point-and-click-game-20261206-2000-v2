// The game's state, and the only functions allowed to change it:
// a fresh game, walking, talking, carrying. No drawing, no input here.
import { PACE } from './settings.js';

export function newGame() {
  return {
    screen: 'title', // 'title' | 'play' | 'win'
    clockMs: 0, // scene clock, runs while the game is open
    begunAtMs: null, // set by the first action after the title
    clicks: 0,
    mira: { x: 640, y: 618, facing: -1, walking: false, targetX: null, onArrive: null },
    pocket: [], // item ids in pickup order: 'key', 'oil'
    done: {
      rugLifted: false, // the key under the rug is showing
      keyTaken: false,
      oilTaken: false,
      catMet: false, // Sable has spoken at least once
      lampLit: false,
    },
    line: null, // { speaker, text, untilMs } or null
    hovered: null, // spot id under the mouse, or null
    mouse: { x: 0, y: 0 },
    wonAtMs: null,
  };
}

export function carries(game, id) {
  return game.pocket.includes(id);
}

export function pocketAdd(game, id) {
  if (!carries(game, id)) game.pocket.push(id);
}

// Mira walks toward x; `then` runs the moment she arrives.
export function walkTo(game, x, then) {
  game.mira.targetX = x;
  game.mira.onArrive = then;
  game.mira.walking = true;
  game.mira.facing = x < game.mira.x ? -1 : 1;
}

export function stepWalk(game, dtMs) {
  const m = game.mira;
  if (!m.walking || m.targetX === null) return;
  const stride = (PACE.walkPxPerSec * dtMs) / 1000;
  const rest = m.targetX - m.x;
  if (Math.abs(rest) <= stride) {
    m.x = m.targetX;
    m.walking = false;
    m.targetX = null;
    const then = m.onArrive;
    m.onArrive = null;
    if (then) then();
  } else {
    m.x += Math.sign(rest) * stride;
  }
}

export function say(game, speaker, text, nowMs) {
  game.line = { speaker, text, untilMs: nowMs + PACE.lineHoldMs };
}

export function fadeLine(game, nowMs) {
  if (game.line && nowMs > game.line.untilMs) game.line = null;
}

// Whole seconds from the first action to the win, for the win screen.
export function elapsedSecs(game) {
  const end = game.wonAtMs ?? game.clockMs;
  const start = game.begunAtMs ?? 0;
  return Math.max(0, Math.round((end - start) / 1000));
}
