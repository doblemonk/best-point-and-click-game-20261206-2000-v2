// Mira and the Lantern of Tides — the front door.
// boot.js wires the page together: canvas, state, input, and the frame
// loop. It owns no game rules and no drawing; it only keeps time, asks
// state.js to advance it, asks paint.js to draw it, and keeps the
// screen-reader status line in step with the game.
import { STAGE } from './settings.js';
import { fmtTime, newGame, runTimeMs, tick } from './state.js';
import { drawGame } from './paint.js';
import { wireInput } from './controls.js';
import { shotFromUrl, stageShot } from './scenes.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');
canvas.width = STAGE.width;
canvas.height = STAGE.height;

// A ?shot= page is a staged still: pose it, paint once, raise the flag
// the screenshot runner waits on. Anything else is a live game.
const shot = shotFromUrl();
const game = shot ? stageShot(shot.name, shot.seed) : newGame(7);
wireInput(canvas, game);

// The status line, in plain words: what screen this is, and the line
// on the dialogue bar while playing. The play-test reads this element.
function statusText(g) {
  if (g.mode === 'title') {
    return 'Mira and the Lantern of Tides — press Enter or click to begin.';
  }
  if (g.mode === 'won') {
    return (
      `The light is lit! Finished in ${fmtTime(runTimeMs(g))} ` +
      `with ${g.clicks} clicks. Press R to play again.`
    );
  }
  const line = g.talk ? `${g.talk.speaker}: ${g.talk.text}` : 'Click a glowing spot to explore the lighthouse.';
  return `Playing. ${line}`;
}

let last = performance.now();
let painted = false;

function frame(now) {
  const dt = Math.min(100, now - last);
  last = now;
  tick(game, dt);
  drawGame(ctx, game);
  statusEl.textContent = statusText(game);
  if (shot && !painted) {
    painted = true;
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
