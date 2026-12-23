// Draws QR codes as a phone camera would see them (tilted, blurred, noisy, badly lit) and reads them back.
import test from 'node:test';
import assert from 'node:assert/strict';
import { encodeQr, decodeMatrix, readQr } from '../game/qr.js';

let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const KEY = 'K7QF9XMT2A0BCDEFGHJK12345MNPQRSTVWXYZ0123456789ABCDEF';

export function photo(text, { turn = 0, tilt = 0, size = 260, noise = 0, blur = 0, shade = 0 }, W = 480, H = 480) {
  const m = encodeQr(text), n = m.length, img = new Float32Array(W * H), cos = Math.cos(turn), sin = Math.sin(turn);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let v = 0;
    for (const [a, b] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) {
      const X = x + a - W / 2, Y = y + b - H / 2, z = 1 + (tilt * Y) / H, u = ((X * cos + Y * sin) * z / size + 0.5) * n, w = ((Y * cos - X * sin) * z / size + 0.5) * n;
      const inside = u >= -4 && w >= -4 && u < n + 4 && w < n + 4;
      v += inside ? (m[Math.floor(w)]?.[Math.floor(u)] ? 30 : 215) : 120;
    }
    img[y * W + x] = v / 4;
  }
  let out = img;
  for (let k = 0; k < blur; k++) { const b = out.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { let s = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += out[(y + j) * W + x + i]; b[y * W + x] = s / 9; } out = b; }
  const rgba = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) { const v = out[i] * (1 - shade * ((i % W) / W)) + (rnd() - 0.5) * noise; rgba[i * 4] = rgba[i * 4 + 1] = rgba[i * 4 + 2] = v; rgba[i * 4 + 3] = 255; }
  return [rgba, W, H];
}

test('every size survives a round trip', () => {
  for (const n of [1, 14, 15, 26, 27, 42, 43, 62, 63, 84, 85, 106]) { const s = 'aB3-'.repeat(27).slice(0, n); assert.equal(decodeMatrix(encodeQr(s)), s); }
  assert.throws(() => encodeQr('x'.repeat(107)));
});
test('damaged modules are repaired', () => {
  const m = encodeQr(KEY);
  for (let r = 10; r < 15; r++) for (let c = 10; c < 16; c++) m[r][c] = 0;
  assert.equal(decodeMatrix(m), KEY);
});
test('reads clean photos at any rotation', () => {
  for (let i = 0; i < 12; i++) assert.equal(readQr(...photo(KEY, { turn: (i * Math.PI) / 6 + 0.1 })), KEY, `turn ${i}`);
});
test('reads most realistic photos', (t) => {
  let ok = 0; const total = 40;
  for (let i = 0; i < total; i++) ok += readQr(...photo(KEY, { turn: (rnd() - 0.5) * 1.2, tilt: (rnd() - 0.5) * 0.6, size: 150 + rnd() * 170, noise: rnd() * 60, blur: Math.floor(rnd() * 3), shade: rnd() * 0.6 })) === KEY;
  t.diagnostic(`${ok}/${total} single frames`);
  assert.ok(ok >= total * 0.85);
});
test('finds nothing in pictures without a code', () => {
  for (let i = 0; i < 5; i++) assert.equal(readQr(Uint8ClampedArray.from({ length: 320 * 240 * 4 }, () => rnd() * 255), 320, 240), null);
});
