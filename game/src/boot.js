// Boot and loop: size the canvas, run the clock, paint every frame.
// A ?shot= query stages a fixed scene for screenshots; otherwise the game
// opens on its title screen.
import { STAGE, PACE } from './settings.js';
import { newGame, stepWalk, fadeLine } from './state.js';
import { paint } from './paint.js';
import { onClick, onMove, onKey } from './controls.js';
import { stageShot } from './scenes.js';
import { makeRain } from './seed.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '7');
const rain = makeRain(seed, PACE.rainCount, 600, 390);

const game = newGame();
const staged = stageShot(game, params);

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = STAGE.width * dpr;
  canvas.height = STAGE.height * dpr;
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function toScene(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * STAGE.width,
    y: ((e.clientY - r.top) / r.height) * STAGE.height,
  };
}

function describe(game) {
  if (game.screen === 'title') return 'Mira and the Lantern of Tides. Title screen. Click or press Enter to begin.';
  if (game.screen === 'win') return 'The light is lit. The ship is safe. Press R to play again.';
  const held = game.pocket.length ? game.pocket.join(' and ') : 'nothing';
  return `Playing. Mira carries ${held}. ${game.line ? game.line.speaker + ' says: ' + game.line.text : 'Click a glowing outline.'}`;
}

let last = performance.now();
let shotPainted = false;
function frame(now) {
  const dt = Math.min(now - last, 100);
  last = now;
  game.clockMs += dt;
  stepWalk(game, dt);
  fadeLine(game, game.clockMs);
  paint(ctx, game, rain);
  canvas.style.cursor = game.hovered ? 'pointer' : 'default';
  status.textContent = describe(game);
  if (staged && !shotPainted) {
    shotPainted = true;
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

resize();
window.addEventListener('resize', resize);
canvas.addEventListener('click', (e) => {
  const p = toScene(e);
  onClick(game, p.x, p.y, game.clockMs);
});
canvas.addEventListener('mousemove', (e) => {
  const p = toScene(e);
  onMove(game, p.x, p.y);
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ' || e.key === 'r' || e.key === 'R') onKey(game, e.key, game.clockMs);
});
requestAnimationFrame(frame);
