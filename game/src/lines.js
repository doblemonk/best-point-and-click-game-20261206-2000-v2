// Every line the game can say. Sable remembers: what the cat tells Mira
// changes once she holds the key, and again once she carries the oil.
export const LINES = {
  intro: {
    speaker: 'Mira',
    text: 'The lamp is dark and the storm is howling. Somewhere out there a ship is hunting for our light — I have to light it before the rocks find it first.',
  },
  rugFirst: {
    speaker: 'Mira',
    text: 'A brass key, tucked under the rug! Grandfather always hid things where the draught could not steal them.',
  },
  rugAgain: {
    speaker: 'Mira',
    text: 'Only floorboards and dust under there now. The key is safe in my pocket.',
  },
  keyTaken: {
    speaker: 'Mira',
    text: 'Brass key — it should fit the lamp’s little hatch. The notches feel right.',
  },
  oilTaken: {
    speaker: 'Mira',
    text: 'The oil can, full to the brim. The lamp will drink well tonight.',
  },
  oilAgain: {
    speaker: 'Mira',
    text: 'Nothing left on the shelf but the blue jar and dust.',
  },
  lampLocked: {
    speaker: 'Mira',
    text: 'The hatch is locked tight. I need the key first.',
  },
  lampDry: {
    speaker: 'Mira',
    text: 'The lamp is bone dry. It needs oil before it can burn.',
  },
  win: {
    speaker: 'Mira',
    text: 'It’s lit! The beam is sweeping the water — the ship will see us. Grandfather would be so proud.',
  },
  catFirst: {
    speaker: 'Sable',
    text: 'Mrrp. The lamp is thirsty, and it drinks oil, not rain. Its hatch is locked too, in case you were wondering.',
  },
  catHasKey: {
    speaker: 'Sable',
    text: 'You found the key! The oil can sits on the shelf, behind the blue jar. I watched Grandfather put it there.',
  },
  catKeyShowing: {
    speaker: 'Sable',
    text: 'You lifted the rug — the key is right there, shining. Take it before the draught changes its mind.',
  },
  catHasOil: {
    speaker: 'Sable',
    text: 'Light it, Mira. The ship is close — I can hear its bell in the storm.',
  },
  catAfterWin: {
    speaker: 'Sable',
    text: 'Mrrp. I always knew you were a keeper.',
  },
};

// Sable's line, picked from what Mira has already done.
export function catLine(game) {
  if (game.done.lampLit) return LINES.catAfterWin;
  if (game.pocket.includes('oil')) return LINES.catHasOil;
  if (game.pocket.includes('key')) return LINES.catHasKey;
  if (game.done.rugLifted) return LINES.catKeyShowing;
  return LINES.catFirst;
}
