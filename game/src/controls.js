// Mira and the Lantern of Tides — mouse and keyboard, translated.
// controls.js turns raw browser events into game requests: which spot
// the cursor rests on, where a click sends Mira, Enter to begin, R to
// play again. It decides nothing about the story; state.js does that.
import { SPOTS, STAGE } from './settings.js';
import { requestSpot, startFresh } from './state.js';

// Browser pixels on the canvas become 1280x720 scene pixels.
export function toScene(canvas, clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((clientX - r.left) * STAGE.width) / r.width,
    y: ((clientY - r.top) * STAGE.height) / r.height,
  };
}

// The spot whose rectangle holds this scene point, if any.
export function hitSpot(x, y) {
  for (const spot of SPOTS) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
  }
  return null;
}

export function wireInput(canvas, game) {
  canvas.addEventListener('mousemove', (event) => {
    const p = toScene(canvas, event.clientX, event.clientY);
    game.cursor = p;
    const spot = game.mode === 'playing' ? hitSpot(p.x, p.y) : null;
    game.hover = spot ? spot.id : null;
    canvas.style.cursor = spot ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    game.hover = null;
  });

  canvas.addEventListener('click', (event) => {
    const p = toScene(canvas, event.clientX, event.clientY);
    game.cursor = p;
    if (game.mode === 'title') {
      startFresh(game);
      return;
    }
    if (game.mode !== 'playing') return;
    game.clicks += 1;
    const spot = hitSpot(p.x, p.y);
    if (spot) {
      requestSpot(game, spot);
      return;
    }
    // Empty floor: walk over there, and stop chasing any spot.
    game.queued = null;
    game.mira.goal = Math.max(60, Math.min(STAGE.width - 60, p.x));
    game.mira.facing = game.mira.goal >= game.mira.x ? 1 : -1;
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && game.mode === 'title') {
      startFresh(game);
    }
    if ((event.key === 'r' || event.key === 'R') && game.mode !== 'title') {
      startFresh(game);
    }
  });
}
