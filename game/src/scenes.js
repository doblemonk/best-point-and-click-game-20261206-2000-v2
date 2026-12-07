// Mira and the Lantern of Tides — staged scenes for the screenshots.
// scenes.js reads ?shot=cover|start|play|end (plus ?seed=) off the URL
// and poses a fresh game so one frozen frame tells that moment of the
// story. Nothing here plays: the clock is stopped, the dialogue never
// fades, and boot.js only has to paint once and raise __shotReady.
import { LINES, catLine } from './lines.js';
import { newGame, showLine, startFresh } from './state.js';

export const SHOT_NAMES = ['cover', 'start', 'play', 'end'];

// What the page asked for, or null for a normal live game.
export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const name = params.get('shot');
  if (!SHOT_NAMES.includes(name)) return null;
  const seed = Number(params.get('seed'));
  return { name, seed: Number.isFinite(seed) ? seed : 7 };
}

// Pose one frozen frame of the named moment. The clock sits at 1200 ms
// so rain, flame and beam render the same on every run.
export function stageShot(name, seed = 7) {
  const game = newGame(seed);
  game.frozen = true;
  game.clock = 1200;

  if (name === 'cover') {
    return game; // the title screen, untouched
  }

  startFresh(game);
  game.talk.until = Infinity;

  if (name === 'start') {
    return game; // a fresh run, the intro line on screen
  }

  if (name === 'play') {
    // Mid-game: rug lifted, key pocketed, Mira asking the cat.
    game.done.rugLifted = true;
    game.done.keyTaken = true;
    game.pocket = ['key'];
    game.mira.x = 845;
    game.mira.goal = null;
    showLine(game, catLine(game));
    game.talk.until = Infinity;
    return game;
  }

  // 'end': everything done, the lamp lit, the win panel up.
  game.done.rugLifted = true;
  game.done.keyTaken = true;
  game.done.oilTaken = true;
  game.done.lampLit = true;
  game.pocket = ['key', 'oil'];
  game.mira.x = 478;
  game.mode = 'won';
  game.startedAt = 0;
  game.wonAt = 72000;
  game.clicks = 6;
  showLine(game, LINES.win);
  game.talk.until = Infinity;
  return game;
}
