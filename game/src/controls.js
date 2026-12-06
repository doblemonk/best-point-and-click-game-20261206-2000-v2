// Input: mouse and keyboard. A click on a spot makes Mira walk over and
// then use it; hovering names the spot beside the cursor. One job: turn
// input into game actions, never draw anything.
import { SPOTS } from './settings.js';
import { carries, pocketAdd, say, walkTo, newGame } from './state.js';
import { LINES, catLine } from './lines.js';
import { blip, chime, purr, thud } from './sfx.js';

function spotAt(x, y) {
  return SPOTS.find((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) || null;
}

function useSpot(game, id, nowMs) {
  const g = game;
  if (g.begunAtMs === null) g.begunAtMs = nowMs;
  g.clicks += 1;
  if (id === 'rug') {
    if (!g.done.rugLifted) {
      g.done.rugLifted = true;
      say(g, LINES.rugFirst.speaker, LINES.rugFirst.text, nowMs);
      chime();
    } else if (!g.done.keyTaken) {
      g.done.keyTaken = true;
      pocketAdd(g, 'key');
      say(g, LINES.keyTaken.speaker, LINES.keyTaken.text, nowMs);
      chime();
    } else {
      say(g, LINES.rugAgain.speaker, LINES.rugAgain.text, nowMs);
      blip();
    }
    return;
  }
  if (id === 'cat') {
    g.done.catMet = true;
    const line = catLine(g);
    say(g, line.speaker, line.text, nowMs);
    purr();
    return;
  }
  if (id === 'oil') {
    if (!g.done.oilTaken) {
      g.done.oilTaken = true;
      pocketAdd(g, 'oil');
      say(g, LINES.oilTaken.speaker, LINES.oilTaken.text, nowMs);
      chime();
    } else {
      say(g, LINES.oilAgain.speaker, LINES.oilAgain.text, nowMs);
      blip();
    }
    return;
  }
  if (id === 'lamp') {
    if (!carries(g, 'key')) {
      say(g, LINES.lampLocked.speaker, LINES.lampLocked.text, nowMs);
      thud();
    } else if (!carries(g, 'oil')) {
      say(g, LINES.lampDry.speaker, LINES.lampDry.text, nowMs);
      thud();
    } else {
      g.done.lampLit = true;
      g.wonAtMs = nowMs;
      g.screen = 'win';
      say(g, LINES.win.speaker, LINES.win.text, nowMs);
      chime();
    }
    return;
  }
}

// A click in scene space. On the title any click begins; in play, a spot
// click walks Mira there first and the spot is used on arrival.
export function onClick(game, x, y, nowMs) {
  if (game.screen === 'title') {
    game.screen = 'play';
    say(game, LINES.intro.speaker, LINES.intro.text, nowMs);
    blip();
    return;
  }
  if (game.screen === 'win') return;
  const spot = spotAt(x, y);
  if (!spot) return;
  walkTo(game, spot.walkTo, () => useSpot(game, spot.id, game.clockMs));
}

export function onMove(game, x, y) {
  game.mouse.x = x;
  game.mouse.y = y;
  if (game.screen !== 'play') {
    game.hovered = null;
    return;
  }
  const spot = spotAt(x, y);
  game.hovered = spot ? spot.id : null;
}

export function onKey(game, key, nowMs) {
  if ((key === 'Enter' || key === ' ') && game.screen === 'title') {
    game.screen = 'play';
    say(game, LINES.intro.speaker, LINES.intro.text, nowMs);
    blip();
    return;
  }
  if ((key === 'r' || key === 'R') && game.screen !== 'title') {
    // Start over, keeping the scene clock and the mouse where they are.
    const fresh = newGame();
    fresh.screen = 'play';
    fresh.clockMs = game.clockMs;
    fresh.mouse = game.mouse;
    Object.assign(game, fresh);
    say(game, LINES.intro.speaker, LINES.intro.text, nowMs);
    blip();
  }
}
