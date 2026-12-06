// Seeded randomness (mulberry32) so the rain and the screenshot scenes
// fall the same way on every run for a given seed.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A value in [min, max) from a seeded generator.
export function range(rnd, min, max) {
  return min + rnd() * (max - min);
}

// One fixed set of raindrops for a seed: x, length, fall speed, sideways drift.
export function makeRain(seed, count, width, height) {
  const rnd = mulberry32(seed);
  const drops = [];
  for (let i = 0; i < count; i++) {
    drops.push({
      x: range(rnd, 0, width),
      y: range(rnd, 0, height),
      len: range(rnd, 10, 28),
      speed: range(rnd, 420, 680),
      drift: range(rnd, -70, -30),
    });
  }
  return drops;
}
