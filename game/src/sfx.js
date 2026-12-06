// Sound: small WebAudio blips, no audio files. The context only wakes up
// after the first click or keypress, and every call is safe before that.
let ctx = null;

function audio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

function note(freq, durMs, type, gain) {
  const c = audio();
  if (!c) return;
  try {
    if (c.state === 'suspended') void c.resume();
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + durMs / 1000);
    osc.connect(g);
    g.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + durMs / 1000);
  } catch {
    // Sound is garnish; a failure never breaks the game.
  }
}

export function blip() {
  note(620, 70, 'sine', 0.08);
}

export function thud() {
  note(140, 160, 'triangle', 0.12);
}

// Sable's purr: a low, soft rumble for when Mira talks to the cat.
export function purr() {
  note(90, 320, 'sawtooth', 0.04);
  setTimeout(() => note(110, 280, 'sawtooth', 0.035), 140);
}

export function chime() {
  note(660, 140, 'sine', 0.1);
  setTimeout(() => note(990, 220, 'sine', 0.1), 110);
}
