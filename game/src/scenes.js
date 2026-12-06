// Screenshot autopilot: ?shot=start|cover|play|end&seed=N stages the game
// into a fixed state and raises window.__shotReady once it is painted.
// These are real renders of the game's own code, staged the way a player
// would reach them.
import { LINES } from './lines.js';
import { pocketAdd, say } from './state.js';

export function stageShot(game, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  const now = game.clockMs;
  if (shot === 'start') {
    game.screen = 'title';
  } else if (shot === 'cover') {
    // The fullest frame: both things in the pocket, Sable talking, Mira
    // standing at the lamp, every spot outlined.
    game.screen = 'play';
    game.done.rugLifted = true;
    game.done.keyTaken = true;
    game.done.oilTaken = true;
    pocketAdd(game, 'key');
    pocketAdd(game, 'oil');
    game.mira.x = 478;
    game.mira.facing = 1;
    game.begunAtMs = 0;
    game.clicks = 3;
    // Hover the lamp so the cover shows its ring and name label too.
    game.hovered = 'lamp';
    game.mouse = { x: 480, y: 300 };
    say(game, LINES.catHasOil.speaker, LINES.catHasOil.text, now);
  } else if (shot === 'play') {
    // Mid-puzzle: the key is found and the cat points at the shelf.
    game.screen = 'play';
    game.done.rugLifted = true;
    game.done.keyTaken = true;
    pocketAdd(game, 'key');
    game.mira.x = 300;
    game.mira.facing = 1;
    game.begunAtMs = 0;
    game.clicks = 2;
    say(game, LINES.catHasKey.speaker, LINES.catHasKey.text, now);
  } else if (shot === 'end') {
    // The win: the lamp is lit, the beam is out, the ship turns away.
    game.screen = 'win';
    game.done.rugLifted = true;
    game.done.keyTaken = true;
    game.done.oilTaken = true;
    game.done.lampLit = true;
    pocketAdd(game, 'key');
    pocketAdd(game, 'oil');
    game.mira.x = 478;
    game.mira.facing = 1;
    game.begunAtMs = 0;
    game.wonAtMs = 74000;
    game.clockMs = 74000;
    game.clicks = 4;
    say(game, LINES.win.speaker, LINES.win.text, now);
  } else {
    return false;
  }
  return true;
}
