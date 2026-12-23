// QR codes from scratch: encoder and camera-image reader. Versions 1 to 6 (up to 106 bytes at level M).
// Matrices are arrays of rows holding 1 (dark) or 0 (light).

// ---------- GF(256) and Reed-Solomon ----------
const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++) { EXP[i] = EXP[i + 255] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
const inv = (a) => EXP[255 - LOG[a]];

function rsParity(data, count) {
  let gen = [1]; // highest power first
  for (let i = 0; i < count; i++) {
    const next = [...gen, 0];
    for (let j = 0; j < gen.length; j++) next[j + 1] ^= mul(gen[j], EXP[i]);
    gen = next;
  }
  const rest = [...data, ...new Array(count).fill(0)];
  for (let i = 0; i < data.length; i++) { const k = rest[i]; if (k) for (let j = 0; j < gen.length; j++) rest[i + j] ^= mul(gen[j], k); }
  return rest.slice(data.length);
}
const evalLow = (poly, x) => { let y = 0; for (let i = poly.length - 1; i >= 0; i--) y = mul(y, x) ^ poly[i]; return y; };
// Corrects `block` in place. Returns false when there are too many errors.
function rsCorrect(block, count) {
  const syndromes = () => Array.from({ length: count }, (_, i) => block.reduce((y, v) => mul(y, EXP[i]) ^ v, 0));
  const syn = syndromes();
  if (syn.every((s) => !s)) return true;
  let loc = [1], prev = [1], errors = 0, gap = 1, last = 1; // Berlekamp-Massey, lowest power first
  for (let n = 0; n < count; n++) {
    let d = syn[n];
    for (let i = 1; i <= errors; i++) d ^= mul(loc[i] ?? 0, syn[n - i]);
    if (!d) { gap++; continue; }
    const old = loc.slice(), k = mul(d, inv(last));
    while (loc.length < prev.length + gap) loc.push(0);
    prev.forEach((v, i) => { loc[i + gap] ^= mul(k, v); });
    if (2 * errors <= n) { errors = n + 1 - errors; prev = old; last = d; gap = 1; } else gap++;
  }
  if (errors * 2 > count) return false;
  const omega = new Array(count).fill(0);
  for (let i = 0; i < count; i++) for (let j = 0; j <= i && j < loc.length; j++) omega[i] ^= mul(syn[i - j], loc[j]);
  const slope = loc.map((v, i) => (i % 2 ? v : 0)).slice(1); // formal derivative
  let fixed = 0;
  for (let i = 0; i < block.length; i++) {
    const power = block.length - 1 - i, xi = EXP[(255 - power) % 255];
    if (evalLow(loc, xi)) continue;
    const bottom = evalLow(slope, xi);
    if (!bottom) return false;
    block[i] ^= mul(EXP[power], mul(evalLow(omega, xi), inv(bottom))); fixed++;
  }
  return fixed === errors && syndromes().every((s) => !s);
}

// ---------- layout ----------
const LEVELS = ['M', 'L', 'H', 'Q']; // index = the two level bits of the standard
const TOTAL = [26, 44, 70, 100, 134, 172];
const ECC = { // [parity codewords per block, blocks] for versions 1..6
  L: [[7, 1], [10, 1], [15, 1], [20, 1], [26, 1], [18, 2]],
  M: [[10, 1], [16, 1], [26, 1], [18, 2], [24, 2], [16, 4]],
  Q: [[13, 1], [22, 1], [18, 2], [26, 2], [18, 4], [24, 4]],
  H: [[17, 1], [28, 1], [22, 2], [16, 4], [22, 4], [28, 4]],
};
const MASKS = [
  (r, c) => (r + c) % 2, (r) => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => ((r >> 1) + Math.floor(c / 3)) % 2,
  (r, c) => ((r * c) % 2) + ((r * c) % 3), (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2, (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2,
];
const FORMATS = Array.from({ length: 32 }, (_, v) => {
  let rest = v << 10;
  for (let i = 14; i >= 10; i--) if ((rest >> i) & 1) rest ^= 0x537 << (i - 10);
  return ((v << 10) | rest) ^ 0x5412;
});
// cells of the two format copies, most significant bit first
const formatCells = (n) => [
  [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]],
  [[n - 1, 8], [n - 2, 8], [n - 3, 8], [n - 4, 8], [n - 5, 8], [n - 6, 8], [n - 7, 8], ...Array.from({ length: 8 }, (_, i) => [8, n - 8 + i])],
];
// fixed patterns; null marks the cells free for data
function template(version) {
  const n = 17 + 4 * version, m = Array.from({ length: n }, () => new Array(n).fill(null));
  for (const [r0, c0] of [[0, 0], [0, n - 7], [n - 7, 0]]) for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) {
    if (m[r0 + r]?.[c0 + c] === undefined) continue;
    const ring = Math.max(Math.abs(r - 3), Math.abs(c - 3));
    m[r0 + r][c0 + c] = ring === 2 || ring === 4 ? 0 : 1;
  }
  for (let i = 8; i < n - 8; i++) m[6][i] = m[i][6] = i % 2 ? 0 : 1;
  if (version > 1) for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) m[n - 7 + r][n - 7 + c] = Math.max(Math.abs(r), Math.abs(c)) === 1 ? 0 : 1;
  for (const copy of formatCells(n)) for (const [r, c] of copy) m[r][c] = 0;
  m[n - 8][8] = 1;
  return m;
}
// data cells in reading order: two-column strips, right to left, alternating up and down
function* dataCells(tpl) {
  const n = tpl.length;
  let up = true;
  for (let right = n - 1; right > 0; right -= 2) {
    if (right === 6) right--;
    for (let i = 0; i < n; i++) for (const c of [right, right - 1]) { const r = up ? n - 1 - i : i; if (tpl[r][c] === null) yield [r, c]; }
    up = !up;
  }
}
function blockSizes(version, level) {
  const [parity, blocks] = ECC[level][version - 1], total = TOTAL[version - 1], short = Math.floor(total / blocks), long = total % blocks;
  return { parity, data: Array.from({ length: blocks }, (_, i) => short - parity + (i >= blocks - long ? 1 : 0)) };
}

// ---------- encoder (byte mode, level M) ----------
function penalty(m) {
  const n = m.length; let score = 0, dark = 0;
  const lines = [...m, ...m.map((_, c) => m.map((row) => row[c]))].map((l) => l.join(''));
  for (const l of lines) {
    for (const run of l.match(/0+|1+/g)) if (run.length >= 5) score += run.length - 2;
    for (let i = 0; i + 11 <= n; i++) { const s = l.slice(i, i + 11); if (s === '10111010000' || s === '00001011101') score += 40; }
  }
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { dark += m[r][c]; if (r && c && m[r][c] === m[r - 1][c] && m[r][c] === m[r][c - 1] && m[r][c] === m[r - 1][c - 1]) score += 3; }
  return score + Math.floor(Math.abs((dark * 20) / (n * n) - 10)) * 10;
}
export function encodeQr(text) {
  const bytes = [...new TextEncoder().encode(text)];
  const version = [1, 2, 3, 4, 5, 6].find((v) => blockSizes(v, 'M').data.reduce((a, b) => a + b) >= bytes.length + 2);
  if (!version) throw new Error('Text too long for this QR encoder');
  const { parity, data } = blockSizes(version, 'M'), room = data.reduce((a, b) => a + b);
  const bits = ['0100', bytes.length.toString(2).padStart(8, '0'), ...bytes.map((b) => b.toString(2).padStart(8, '0')), '0000'].join('');
  const words = bits.match(/.{8}/g).map((b) => parseInt(b, 2));
  for (let pad = 0xec; words.length < room; pad ^= 0xec ^ 0x11) words.push(pad);
  let at = 0;
  const blocks = data.map((size) => words.slice(at, (at += size))), checks = blocks.map((b) => rsParity(b, parity)), stream = [];
  for (let i = 0; i < Math.max(...data); i++) for (const b of blocks) if (i < b.length) stream.push(b[i]);
  for (let i = 0; i < parity; i++) for (const c of checks) stream.push(c[i]);
  const tpl = template(version), cells = [...dataCells(tpl)];
  let best = null;
  MASKS.forEach((mask, k) => {
    const m = tpl.map((row) => row.slice());
    cells.forEach(([r, c], i) => { m[r][c] = (((stream[i >> 3] ?? 0) >> (7 - (i & 7))) & 1) ^ (mask(r, c) === 0 ? 1 : 0); });
    for (const copy of formatCells(m.length)) copy.forEach(([r, c], i) => { m[r][c] = (FORMATS[k] >> (14 - i)) & 1; }); // level M = bits 00
    const score = penalty(m);
    if (!best || score < best.score) best = { m, score };
  });
  return best.m;
}

// ---------- decoder: matrix to text ----------
const ones = (v) => { let n = 0; for (; v; v &= v - 1) n++; return n; };
// Returns null when unreadable, '' when valid but not in byte mode.
export function decodeMatrix(m) {
  const n = m.length, version = (n - 17) / 4;
  let format = 0, off = 99;
  for (const copy of formatCells(n)) {
    const got = copy.reduce((v, [r, c]) => (v << 1) | m[r][c], 0);
    FORMATS.forEach((f, i) => { const d = ones(f ^ got); if (d < off) { off = d; format = i; } });
  }
  if (off > 3) return null;
  const mask = MASKS[format & 7], { parity, data } = blockSizes(version, LEVELS[format >> 3]);
  const words = new Array(TOTAL[version - 1]).fill(0);
  let i = 0;
  for (const [r, c] of dataCells(template(version))) { if (i >> 3 < words.length) words[i >> 3] |= (m[r][c] ^ (mask(r, c) === 0 ? 1 : 0)) << (7 - (i & 7)); i++; }
  const blocks = data.map(() => []);
  let at = 0;
  for (let k = 0; k < Math.max(...data); k++) data.forEach((size, b) => { if (k < size) blocks[b].push(words[at++]); });
  for (let k = 0; k < parity; k++) for (const b of blocks) b.push(words[at++]);
  if (!blocks.every((b) => rsCorrect(b, parity))) return null;
  const bits = blocks.flatMap((b, k) => b.slice(0, data[k])).map((b) => b.toString(2).padStart(8, '0')).join('');
  if (bits.slice(0, 4) !== '0100') return '';
  const length = parseInt(bits.slice(4, 12), 2);
  if (12 + length * 8 > bits.length) return null;
  return new TextDecoder().decode(Uint8Array.from({ length }, (_, k) => parseInt(bits.substr(12 + k * 8, 8), 2)));
}

// ---------- reader: image to matrix ----------
function toGray(rgba, w, h) {
  const g = new Uint8Array(w * h);
  for (let i = 0; i < g.length; i++) g[i] = (rgba[i * 4] * 77 + rgba[i * 4 + 1] * 150 + rgba[i * 4 + 2] * 29) >> 8;
  return g;
}
// dark where a pixel is darker than its surroundings: copes with shadows and gradients
function localThreshold(g, w, h) {
  const sum = new Float64Array((w + 1) * (h + 1)), out = new Uint8Array(w * h), R = Math.max(12, Math.min(w, h) >> 3);
  for (let y = 0; y < h; y++) for (let x = 0, row = 0; x < w; x++) { row += g[y * w + x]; sum[(y + 1) * (w + 1) + x + 1] = sum[y * (w + 1) + x + 1] + row; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1);
    const s = sum[y1 * (w + 1) + x1] - sum[y0 * (w + 1) + x1] - sum[y1 * (w + 1) + x0] + sum[y0 * (w + 1) + x0];
    out[y * w + x] = g[y * w + x] < (s / ((x1 - x0) * (y1 - y0))) * 0.92 ? 1 : 0;
  }
  return out;
}
// one threshold for the whole picture (Otsu): better for very large codes
function globalThreshold(g) {
  const hist = new Array(256).fill(0);
  for (const v of g) hist[v]++;
  let all = 0; hist.forEach((c, v) => { all += c * v; });
  let below = 0, sum = 0, best = -1, cut = 128;
  for (let v = 0; v < 256; v++) {
    below += hist[v]; sum += v * hist[v];
    if (!below || below === g.length) continue;
    const gap = sum / below - (all - sum) / (g.length - below), score = below * (g.length - below) * gap * gap;
    if (score > best) { best = score; cut = v; }
  }
  return g.map((v) => (v <= cut ? 1 : 0));
}
// the three big corner squares: dark-light-dark-light-dark runs of 1:1:3:1:1
function goodRuns(r) {
  const unit = (r[0] + r[1] + r[2] + r[3] + r[4]) / 7;
  if (unit < 0.9) return 0;
  const slack = unit * 0.6 + 0.4;
  return Math.abs(r[0] - unit) < slack && Math.abs(r[1] - unit) < slack && Math.abs(r[2] - 3 * unit) < 2.2 * slack && Math.abs(r[3] - unit) < slack && Math.abs(r[4] - unit) < slack ? unit : 0;
}
function crossCheck(bin, w, h, x, y, dx, dy) { // walks both ways from a centre; returns the refined centre offset
  const at = (k) => { const X = x + dx * k, Y = y + dy * k; return X < 0 || Y < 0 || X >= w || Y >= h ? -1 : bin[Y * w + X]; };
  if (at(0) !== 1) return null;
  const side = (dir) => {
    const runs = [0, 0, 0]; let k = dir;
    for (let i = 0; i < 3; i++) { const want = i === 1 ? 0 : 1; while (at(k) === want) { runs[i]++; k += dir; } if (!runs[i] && i) return null; }
    return runs;
  };
  const a = side(-1), b = side(1);
  if (!a || !b) return null;
  const unit = goodRuns([a[2], a[1], a[0] + b[0] + 1, b[1], b[2]]);
  return unit ? { shift: (b[0] - a[0]) / 2, unit } : null;
}
function findCorners(bin, w, h) {
  const found = [];
  for (let y = 1; y < h; y += 2) {
    const runs = []; let start = 0;
    for (let x = 1; x <= w; x++) {
      if (x < w && bin[y * w + x] === bin[y * w + x - 1]) continue;
      runs.push(x - start); start = x;
      if (bin[y * w + x - 1] !== 1 || runs.length < 5) continue;
      const r = runs.slice(-5);
      if (!goodRuns(r)) continue;
      const cx = Math.round(x - r[4] - r[3] - r[2] / 2 - 0.5), v = crossCheck(bin, w, h, cx, y, 0, 1);
      if (!v) continue;
      const cy = Math.round(y + v.shift), u = crossCheck(bin, w, h, cx, cy, 1, 0);
      if (!u) continue;
      const p = { x: cx + u.shift + 0.5, y: y + v.shift + 0.5, unit: (u.unit + v.unit) / 2, n: 1 };
      const twin = found.find((q) => Math.hypot(q.x - p.x, q.y - p.y) < 2.5 * q.unit);
      if (twin) { for (const k of ['x', 'y', 'unit']) twin[k] = (twin[k] * twin.n + p[k]) / (twin.n + 1); twin.n++; } else found.push(p);
    }
  }
  return found.sort((a, b) => b.n - a.n).slice(0, 9);
}
function triples(points) { // best-looking right-angled, equal-sided triangles first
  const list = [], d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  for (let i = 0; i < points.length; i++) for (let j = i + 1; j < points.length; j++) for (let k = j + 1; k < points.length; k++) {
    const t = [points[i], points[j], points[k]], sides = [d(t[1], t[2]), d(t[0], t[2]), d(t[0], t[1])], top = sides.indexOf(Math.max(...sides));
    const corner = t[top], [p, q] = t.filter((_, z) => z !== top), a = d(corner, p), b = d(corner, q), units = t.map((z) => z.unit);
    if (Math.min(a, b) < 8 * Math.min(...units)) continue;
    const score = Math.abs(a - b) / Math.max(a, b) + Math.abs(sides[top] / Math.hypot(a, b) - 1) * 2 + (Math.max(...units) / Math.min(...units) - 1) * 0.5;
    if (score > 1.3) continue;
    const turn = (p.x - corner.x) * (q.y - corner.y) - (p.y - corner.y) * (q.x - corner.x);
    list.push({ score, tl: corner, tr: turn > 0 ? p : q, bl: turn > 0 ? q : p });
  }
  return list.sort((a, b) => a.score - b.score).slice(0, 6);
}
function homography(from, to) { // maps 4 points onto 4 points (Gaussian elimination)
  const A = [];
  from.forEach(([x, y], i) => { const [X, Y] = to[i]; A.push([x, y, 1, 0, 0, 0, -x * X, -y * X, X], [0, 0, 0, x, y, 1, -x * Y, -y * Y, Y]); });
  for (let c = 0; c < 8; c++) {
    let p = c; for (let r = c; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    if (Math.abs(A[p][c]) < 1e-9) return null;
    [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 9; k++) A[r][k] -= f * A[c][k]; }
  }
  const v = A.map((row, i) => row[8] / row[i]);
  return (x, y) => { const z = v[6] * x + v[7] * y + 1; return [(v[0] * x + v[1] * y + v[2]) / z, (v[3] * x + v[4] * y + v[5]) / z]; };
}
function tryTriple(bin, w, h, { tl, tr, bl }) {
  const dark = (x, y) => { x = Math.floor(x); y = Math.floor(y); return x >= 0 && y >= 0 && x < w && y < h ? bin[y * w + x] : 0; };
  const across = Math.hypot(tr.x - tl.x, tr.y - tl.y), guess = across / ((tl.unit + tr.unit + bl.unit) / 3);
  const versions = [1, 2, 3, 4, 5, 6].sort((a, b) => Math.abs(10 + 4 * a - guess) - Math.abs(10 + 4 * b - guess));
  for (const version of versions) {
    const n = 17 + 4 * version, s = n - 7;
    const ux = [(tr.x - tl.x) / s, (tr.y - tl.y) / s], uy = [(bl.x - tl.x) / s, (bl.y - tl.y) / s];
    const flat = (c, r) => [tl.x + (c - 3.5) * ux[0] + (r - 3.5) * uy[0], tl.y + (c - 3.5) * ux[1] + (r - 3.5) * uy[1]];
    const maps = [];
    if (version > 1) { // the small alignment square gives the fourth point, needed when the camera is tilted
      let best = 19, hits = [];
      for (let dr = -4; dr <= 4; dr += 0.25) for (let dc = -4; dc <= 4; dc += 0.25) {
        let ok = 0;
        for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) ok += dark(...flat(n - 6.5 + dc + c, n - 6.5 + dr + r)) === (Math.max(Math.abs(r), Math.abs(c)) === 1 ? 0 : 1) ? 1 : 0;
        if (ok > best) { best = ok; hits = []; }
        if (ok === best) hits.push([dc, dr]);
      }
      if (hits.length) { // average the hits around the one nearest to the expected place
        const near = hits.reduce((a, b) => (Math.hypot(...b) < Math.hypot(...a) ? b : a));
        const group = hits.filter((p) => Math.hypot(p[0] - near[0], p[1] - near[1]) < 1.3), mean = (k) => group.reduce((t, p) => t + p[k], 0) / group.length;
        const map = homography([[3.5, 3.5], [n - 3.5, 3.5], [3.5, n - 3.5], [n - 6.5, n - 6.5]], [[tl.x, tl.y], [tr.x, tr.y], [bl.x, bl.y], flat(n - 6.5 + mean(0), n - 6.5 + mean(1))]);
        if (map) maps.push(map);
      }
    }
    maps.push(flat);
    for (const map of maps) {
      let timing = 0;
      for (let i = 8; i < n - 8; i++) timing += (dark(...map(i + 0.5, 6.5)) === (i % 2 ? 0 : 1)) + (dark(...map(6.5, i + 0.5)) === (i % 2 ? 0 : 1));
      if (timing < (n - 16) * 2 * 0.75) continue; // wrong version or not a code
      const text = decodeMatrix(Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => {
        const v = [[0.5, 0.5], [0.3, 0.5], [0.7, 0.5], [0.5, 0.3], [0.5, 0.7]].reduce((t, [a, b]) => t + dark(...map(c + a, r + b)), 0);
        return v >= 3 ? 1 : 0;
      })));
      if (text !== null) return text;
    }
  }
  return null;
}
// Returns the text of a QR code in an RGBA picture, '' for a code of an unsupported kind, null if none is found.
export function readQr(rgba, w, h) {
  const gray = toGray(rgba, w, h);
  for (const threshold of [localThreshold, globalThreshold]) {
    const bin = threshold(gray, w, h);
    for (const t of triples(findCorners(bin, w, h))) { const text = tryTriple(bin, w, h, t); if (text !== null) return text; }
  }
  return null;
}
