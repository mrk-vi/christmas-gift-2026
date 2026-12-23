// Synthesized sound effects: no audio files to download.
let ctx = null;
export let muted = false;
try { muted = localStorage.getItem('muted') === '1'; } catch {}
export function toggleMute() {
  muted = !muted;
  try { localStorage.setItem('muted', muted ? '1' : '0'); } catch {}
}

export function unlockAudio() {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
}
function tone(from, to, dur, type = 'square', vol = 0.05, delay = 0) {
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
}
const arp = (notes, step = 0.09) => notes.forEach((n, i) => tone(n, n, 0.22, 'triangle', 0.12, i * step));
const SOUNDS = {
  jump: () => tone(260, 520, 0.13),
  double: () => tone(420, 980, 0.18, 'sawtooth', 0.04),
  fire: () => tone(520, 760, 0.1, 'triangle', 0.1),
  puff: () => { tone(2600, 1400, 0.07, 'triangle', 0.06); tone(3200, 1900, 0.09, 'triangle', 0.05, 0.05); }, // breaking glass
  kill: () => tone(320, 60, 0.22),
  hurt: () => tone(200, 80, 0.25, 'sawtooth', 0.07),
  die: () => tone(400, 50, 0.6, 'triangle', 0.12),
  flake: () => tone(1050, 1500, 0.09, 'triangle', 0.08),
  checkpoint: () => arp([523, 784]),
  symbol: () => arp([523, 659, 784, 1047, 1319]),
  warn: () => { tone(700, 700, 0.08); tone(700, 700, 0.08, 'square', 0.05, 0.14); },
  throw: () => tone(300, 620, 0.15, 'triangle', 0.09),
  charge: () => tone(70, 190, 0.6, 'sawtooth', 0.09),
  crash: () => tone(150, 35, 0.4, 'square', 0.09),
  burst: () => tone(500, 120, 0.12, 'square', 0.03),
  bosshit: () => tone(240, 110, 0.12, 'square', 0.07),
  bossdown: () => { tone(300, 40, 0.8, 'sawtooth', 0.08); arp([523, 659, 784, 1047, 784, 1047, 1319], 0.13); },
  heart: () => arp([659, 880, 1175]),
  exit: () => arp([392, 523, 659, 784, 1047, 1319], 0.12),
};
export function play(name) { if (ctx && !muted) SOUNDS[name]?.(); }
