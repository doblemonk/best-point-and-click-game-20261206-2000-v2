// Mira and the Lantern of Tides — the numbers every other module reads.
// One place for the scene size, the palette, the clickable spots and the
// two things Mira can carry. Nothing here draws or decides anything.
export const STAGE = { width: 1280, height: 720 };
export const FLOOR_LINE = 618;

export const COLORS = {
  wallHi: '#41301f',
  wallLo: '#261a11',
  floorHi: '#503722',
  floorLo: '#2e1e11',
  nightHi: '#1a2a47',
  nightLo: '#33465f',
  seaHi: '#1e3d47',
  seaLo: '#10242e',
  flameCore: '#ffd67e',
  flameMid: '#ff9040',
  flameEdge: '#cc5220',
  brass: '#c9a24b',
  glassLit: '#ffe9a8',
  glassDark: '#4a3a20',
  rugRed: '#7d3030',
  rugTrim: '#c9a24b',
  catFur: '#15100d',
  catEye: '#a5d97c',
  cloak: '#314e6e',
  scarf: '#c63c2c',
  skin: '#eab98d',
  hair: '#3b2517',
  beamGlow: 'rgba(255, 232, 150, 0.5)',
  sayBg: 'rgba(12, 10, 8, 0.84)',
  sayEdge: '#c9a24b',
  pocketBg: 'rgba(20, 14, 10, 0.8)',
  slotBg: '#3b2b1a',
  slotEdge: '#8a6f3f',
  ring: 'rgba(255, 210, 122, 0.9)',
  ink: '#f3e6c8',
  inkDim: '#cbb98f',
};

// The four things the mouse can use, in 1280x720 scene space.
// walkTo is where Mira stops before she uses the spot.
export const SPOTS = [
  { id: 'rug', name: 'The old rug', x: 100, y: 584, w: 320, h: 106, walkTo: 250 },
  { id: 'cat', name: 'Sable the cat', x: 795, y: 384, w: 140, h: 116, walkTo: 845 },
  { id: 'oil', name: 'The oil can', x: 1024, y: 44, w: 112, h: 76, walkTo: 1055 },
  { id: 'lamp', name: 'The great lamp', x: 414, y: 194, w: 132, h: 426, walkTo: 478 },
];

export const PACE = {
  walkPxPerSec: 460,
  lineHoldMs: 4200,
  rainCount: 90,
  flickerHz: 9,
  lightning: 0.985, // sin(clock * 0.00021) above this flashes the window
};

// The inventory strip shows exactly these two slots, in this order.
export const BELONGINGS = {
  key: { id: 'key', label: 'Brass key', color: '#d8b25e' },
  oil: { id: 'oil', label: 'Oil can', color: '#b98a3e' },
};
