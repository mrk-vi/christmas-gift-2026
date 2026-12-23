// 16-bit style pixel art, all original. Sprites are text grids baked into small canvases.
// One art pixel is 1.5 world units, so a 24-unit tile is 16 pixels wide.
import { TILE, ROWS, SYMBOLS } from './levels.js';

export const UNIT = 1.5;
export const AH = (ROWS * TILE) / UNIT; // 192 rows of pixels
const T16 = 16;
const INK = '#17102b';
export const COLORS = { note1: '#4fdc84', note2: '#ffcf56', note3: '#ff9d3c', note4: '#ff5b6e' };

const rnd = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dither = (x, y, v) => v * 16 > BAYER[(y & 3) * 4 + (x & 3)];
const px = (v) => Math.round(v / UNIT);
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

// ---------- sprites ----------
const PAL = {
  R: '#e8433f', r: '#a32645', W: '#fff9eb', w: '#c3cdf0', s: '#8f9bd6', G: '#7ccb3a', g: '#3f8a3a', L: '#c4ec62',
  E: '#ffffff', K: '#241536', N: '#2c1a3a', P: '#a45cf0', p: '#6a35b0', O: '#ff9d3c', V: '#35c2b0', v: '#1f7f8c',
  B: '#5a86f2', b: '#3553b8', C: '#a9e6ff', c: '#5fb2e8', Y: '#ffcf56', y: '#d87936', H: '#fff5bb', T: '#825133', t: '#573350', F: '#f2b48c', f: '#d9606a', A: '#ff2f4d',
};
function bake(rows, flip = false) {
  const h = rows.length, w = Math.max(...rows.map((r) => r.length));
  const at = (x, y) => { const k = rows[y]?.[flip ? w - 1 - x : x]; return k && k !== '.' ? k : null; };
  const [c, g] = sheet(w + 2, h + 2);
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
    const k = at(x, y);
    if (k) g.fillStyle = PAL[k];
    else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) g.fillStyle = INK; // automatic outline
    else continue;
    g.fillRect(x + 1, y + 1, 1, 1);
  }
  return c;
}
const both = (rows) => ({ 1: bake(rows), '-1': bake(rows, true) });

const GOBLIN = [
  '......RRRR......',
  '....RRRRRRR.....',
  '...RRrWWRRRR....',
  '..RRrrRRWWRRR...',
  'WWrr.RRRRRRRR...',
  'WW..WWWWWWWWWW..',
  '....wwwwwwwwWW..',
  '.g..GGGGKKGGG...',
  'ggg.GGGGGKKKKG..',
  '.gggGGGGEEKGG...',
  '..ggGGGGEEKLLNN.',
  '...GGGGGGLLLLNN.',
  '...GGgGGGLKKKL..',
  '....gGgGGKLLL...',
  '....PPPPPPPPP...',
  '....pGGGLLLGp...',
  '....GGGgLLLGG...',
  '...GGgGgGLLGG...',
  '....gGGGgGGG....',
];
const HERO = {
  idle: both([...GOBLIN, '....gg...gg.....', '....ggg..ggg....']),
  run1: both([...GOBLIN, '...gg.....gg....', '..ggg......ggg..']),
  run2: both([...GOBLIN, '......ggg.......', '.....gggg.......']),
  jump: both([...GOBLIN, '...ggg...ggg....', '...g.....g......']),
};
const SNOWMAN = both([
  '......KKKK......',
  '......KKKK......',
  '......RRRR......',
  '....KKKKKKKK....',
  '.....WWWWWw.....',
  '....WWKWWKWw....',
  '....WWWWOOOO....',
  '....WWWWWOOw....',
  '...VVVVVVVVVv...',
  '...WWWWWVvWWw...',
  '..WWWWKWVvWWws..',
  '..WWWWWWWWWWws..',
  '..WWWWKWWWWwws..',
  '...WWWWWWWwws...',
  '....wwwwsss.....',
]);
const BAT = [
  bake(['C......BB......C', 'CC....BBBB....CC', 'CCC..BBBBBB..CCC', '.CCCBEEBBEEBCCC.', '..cCBERBBREBCc..', '...cBBBBBBBBc...', '.....bEBBEb.....', '......bbbb......', '.......bb.......']),
  bake(['.......BB.......', '......BBBB......', '.....BBBBBB.....', '..CCBEEBBEEBCC..', '.CCCBERBBREBCCC.', 'CCCcBBBBBBBBcCCC', 'CCc..bEBBEb..cCC', 'C.....bbbb.....C', '.......bb.......']),
];
const SANTA = [
  '..........RRRRR.........', '........RRRRRRRR........', '......RRRrrRRRRRR.......', '.WWW.RRrr..RRRRRRR......', '.WWWrrr...RRRRRRRRR.....',
  '.WWW.....WWWWWWWWWWW....', '.........wwwwwwwwwww....', '.........FKKFFFFFKK.....', '.........FFKKFFFKKF.....', '........WFFEAFFFEAFF....',
  '........WWFFFFffFFWW....', '.......WWWWWWWffWWWWW...', '.......WWWWKKKKKKWWWW...', '.......wWWWKEKEKKWWWw...', '......RRwWWWWWWWWWWwRR..',
  '....RRRRRwWWWWWWWWwRRRR.', '...RRRRRRRwWWWWWWwRRRRRR', '...RRRrRRRRwwWWwwRRRrRRR', '...RRRrRRRRRRWWRRRRRrRRR', '...WWWrRRRRRRWWRRRRRrWWW',
  '...KKKrKKKKKYYYYKKKKrKKK', '...KKK.KKKKKYKKYKKKK.KKK', '.......RRRRRYYYYRRRR....', '.......WWWWWWWWWWWWW....',
];
const STAND = ['........RRRR...RRRR.....', '........KKKK...KKKK.....', '........KKKKK..KKKKK....'];
const STEP = ['.......RRRR.....RRRR....', '......KKKK......KKKK....', '......KKKKK.....KKKKK...'];
const swap = (rows) => SANTA.map((r, i) => rows[i] ?? r);
const NICE = swap({ 7: '.........FFFFFFFFFF.....', 8: '.........FFKFFFFKFF.....', 9: '........WFKFKFFKFKFF....', 12: '.......WWWWKKKKKWWWWW...', 13: '.......wWWWWfffWWWWWw...' });
const BOSS_ART = {
  stand: both([...SANTA, ...STAND]), step: both([...SANTA, ...STEP]), nice: both([...NICE, ...STAND]),
  flash: both([...SANTA, ...STAND].map((r) => r.replace(/[^.]/g, 'E'))),
};
const HEART = bake(['.RR...RR.', 'RHRR.RRRR', 'RHRRRRRRr', 'RRRRRRRRr', '.RRRRRRr.', '..RRRRr..', '...RRr...', '....r....']);
const ITEMS = {
  gift: bake(['..YY...YY..', '.Y..Y.Y..Y.', '..YYYYYYY..', 'RRRRHYYRRRr', 'RRRRHYYRRRr', 'rrrrryyrrrr', '.RRRHYYRRr.', '.RRRHYYRRr.', '.RRRHYYRRr.', '.RRRHYYRRr.', '.rrrryyrrr.']),
};
// The letter that came with the gift, torn up by Bad Santa: handwriting, a sprig of holly and a heart.
const PAPER = Array.from({ length: 26 }, (_, y) => Array.from({ length: 26 }, (_, x) => {
  const heart = ['.R.R.', 'RRRRR', 'RRRRR', '.RRR.', '..R..'][y - 19]?.[x - 18], holly = ['.GG.GG', 'GgGRGg', '.gRRg.', '..R...'][y - 2]?.[x - 18];
  if (heart === 'R') return 'R';
  if (holly && holly !== '.') return holly;
  if (y === 4 && x > 2 && x < 14) return x === 7 ? 'W' : 'P';
  if (y === 5 && [3, 6, 9, 12].includes(x)) return 'P';
  if ([8, 11, 15, 18, 21].includes(y) && x > 2 && x < (y > 17 ? 15 : 23)) return rnd(x * 5 + y) < 0.2 ? 'W' : 'b';
  return x === 0 || y === 0 || x === 25 || y === 25 ? 'w' : 'W';
}).join(''));
SYMBOLS.forEach((kind, i) => {
  const half = 13, right = i % 2, low = i > 1, torn = (k) => Math.floor(rnd(k * 3 + i * 17) * 2.6); // ragged inner edges
  const rows = PAPER.slice(low ? half : 0, low ? undefined : half).map((r) => [...(right ? r.slice(half) : r.slice(0, half))]);
  rows.forEach((row, y) => row.forEach((_, x) => {
    const dx = right ? x : row.length - 1 - x, dy = low ? y : rows.length - 1 - y;
    if (dx < torn(y) || dy < torn(x + 40)) row[x] = '.';
  }));
  ITEMS[kind] = bake(rows.map((r) => r.join('')));
});
export const LETTER_URL = bake(PAPER).toDataURL();
// stolen Christmas baubles, the goblin's ammunition
const BAUBLES = ['Rr', 'Bb', 'Yy', 'Pp', 'Vv'].map(([X, x]) => bake(['...s...', '..sWs..', '.XWXXx.', 'XWXXXXx', 'HHHHHHH', 'XXXXXxx', '.XXxxx.', '..xxx..'].map((r) => r.replaceAll('X', X).replaceAll('x', x))));
export const BAUBLE_COLORS = ['#e8433f', '#5a86f2', '#ffcf56', '#a45cf0', '#35c2b0', '#fff9eb'];
export const GIFT_URL = ITEMS.gift.toDataURL();
const FLAKE = bake(['...W...', '.W.C.W.', '..CWC..', 'WCWWWCW', '..CWC..', '.W.C.W.', '...W...']);
const lamp = (glass, core) => bake(['..TTT..', '.TTTTT.', `.${glass}${core}${core}${core}${glass}.`, `.${glass}${core}${core}${core}${glass}.`, `.${glass}${glass}${core}${glass}${glass}.`, '.TTTTT.', '...T...', '...T...', '...T...', '...T...', '..TTT..', '.ttttt.']);
const LAMP = { on: lamp('Y', 'H'), off: lamp('b', 'K') };

export const ICON_URL = Object.fromEntries(SYMBOLS.map((k) => [k, ITEMS[k].toDataURL()]));
const DEVICE = bake(['.sssssssss.', 'sWsssssssss', 'sKKKKKKKKKs', 'sKGGKGKGGKs', 'sKGKKKKKGKs', 'sKKKGGGKKKs', 'sKGKGGGKGKs', 'sKGKKKKKGKs', 'sKGGKGKGGKs', 'sKKKKKKKKKs', 'sssssssssss', 'ssRRsssYYss', 'ssRRsssYYss', 'sssssssssss', '.bbbbbbbbb.']);
export const DEVICE_URL = DEVICE.toDataURL();
export const HERO_URL = HERO.idle[1].toDataURL();

// ---------- scenery ----------
const THEMES = {
  sunset: { sky: ['#1c1840', '#33205c', '#5c2d74', '#93407e', '#d15a7a', '#f58a5e', '#ffbf62'], far: ['#8d4a80', '#a85f86'], mid: ['#4f2c63', '#6b3a72'], near: '#2f1d49',
    cap: '#ffd9c2', sun: ['#fff5bb', '#ffce4d'], rock: ['#4a3358', '#392844', '#644468', '#2a1d38'] },
  lair: { sky: ['#12081f', '#260c33', '#451242', '#6d1a4a', '#9c2848', '#c8433f', '#ea7440'], far: ['#5a1f4c', '#74305a'], mid: ['#34123a', '#4a1c4a'], near: '#1c0a26',
    cap: '#ffc9bd', sun: ['#ffd9a0', '#f0603c'], rock: ['#4b2a4a', '#381d3b', '#6d3f62', '#220f28'] },
  night: { sky: ['#0b0a20', '#11123a', '#1a1e58', '#263078', '#364a98', '#4c6cb8', '#6c97cf'], far: ['#33458c', '#4259a3'], mid: ['#212a66', '#2d3a7e'], near: '#141842',
    cap: '#cfe4ff', sun: ['#fffbdf', '#c9d8ff'], rock: ['#343a70', '#282c5a', '#4a5290', '#1c1f45'] },
};
const cache = {};
const once = (key, make) => (cache[key] ??= make());

function skyLayer(name, w) {
  return once(`sky${name}${w}`, () => {
    const [c, g] = sheet(w, AH), { sky, sun } = THEMES[name], bands = sky.length - 1;
    for (let y = 0; y < AH; y++) for (let x = 0; x < w; x++) {
      const v = Math.min(bands - 0.001, (y / 165) * bands), i = Math.floor(v), f = v - i;
      // flat bands with a dithered seam, like an old limited-palette display
      g.fillStyle = sky[f > 0.6 && dither(x, y, (f - 0.6) * 2.5) ? i + 1 : i];
      g.fillRect(x, y, 1, 1);
    }
    for (let i = 0; i < w / 5; i++) { g.fillStyle = i % 4 ? '#b9a9e0' : '#fff9eb'; g.fillRect(Math.floor(rnd(i) * w), Math.floor(rnd(i + 300) ** 1.6 * 95), 1, 1); }
    for (let i = 0; i < w / 60; i++) { const x = Math.floor(rnd(i + 40) * w), y = 8 + Math.floor(rnd(i + 70) * 50); g.fillStyle = '#fff9eb'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); }
    const cx = Math.floor(w * 0.74), cy = name === 'night' ? 42 : 98, r = name === 'night' ? 15 : 24;
    for (let y = -r; y <= r; y++) {
      if (name === 'sunset' && y > 4 && y % 5 === 0) continue; // striped setting sun
      const half = Math.floor(Math.sqrt(r * r - y * y));
      for (let x = -half; x <= half; x++) { g.fillStyle = sun[dither(x + 64, y + 64, (y + r) / (2 * r)) ? 1 : 0]; g.fillRect(cx + x, cy + y, 1, 1); }
    }
    for (let i = 0; i < 16; i++) { // thin cloud streaks
      const x = Math.floor(rnd(i + 11) * w), y = 58 + Math.floor(rnd(i + 21) * 70), l = 14 + Math.floor(rnd(i + 31) * 44);
      g.fillStyle = sky[Math.min(bands, Math.floor((y / 165) * bands) + 1)];
      g.fillRect(x, y, l, 1); g.fillRect(x + 5, y + 1, l - 9, 2); g.fillRect(x + 12, y + 3, l >> 1, 1);
    }
    return c;
  });
}
const LOOP = 512; // width of the repeating parallax layers
function peaksLayer(name, which) {
  return once(`peaks${name}${which}`, () => {
    const T = THEMES[name], [c, g] = sheet(LOOP, AH), far = which === 'far', [base, lit] = T[which];
    const n = far ? 7 : 6, peaks = Array.from({ length: n }, (_, i) => ({ x: ((i + rnd(i + (far ? 3 : 50)) * 0.6) * LOOP) / n, top: (far ? 72 : 104) + rnd(i + (far ? 9 : 60)) * 34 }));
    for (let x = 0; x < LOOP; x++) {
      let y = AH, side = 0, top = 0;
      for (const p of peaks) for (const o of [-LOOP, 0, LOOP]) {
        const d = x - p.x - o, py = p.top + Math.abs(d) * (far ? 1.25 : 1.05) + (rnd(Math.floor(x / 3) + p.top) - 0.5) * 5;
        if (py < y) { y = py; side = d; top = p.top; }
      }
      y = Math.floor(y);
      for (let k = y; k < AH; k++) {
        const snow = k < top + 17 + rnd(Math.floor(x / 2) + 7) * 9;
        const light = side < 0 ? dither(x, k, 0.75 - (k - y) / 70) : false;
        g.fillStyle = snow ? (side < 0 ? T.cap : lit) : light ? lit : base;
        g.fillRect(x, k, 1, 1);
      }
    }
    return c;
  });
}
function villageLayer(name) {
  return once(`village${name}`, () => {
    const T = THEMES[name], [c, g] = sheet(LOOP, AH);
    g.fillStyle = T.near;
    for (let x = 0; x < LOOP; x++) { const y = 158 + Math.round(Math.sin((x / LOOP) * Math.PI * 6) * 5); g.fillRect(x, y, 1, AH - y); }
    for (let i = 0; i < 34; i++) { // pine silhouettes
      const x = 8 + Math.floor((i * (LOOP - 16)) / 34 + rnd(i) * 8), h = 16 + Math.floor(rnd(i + 5) * 20);
      for (let k = 0; k < h; k++) { const w = 1 + Math.floor((k % 6) * 0.7 + k * 0.2); g.fillRect(x - w, 162 - h + k, w * 2 + 1, 1); }
    }
    for (let i = 0; i < 5; i++) { // cabins with lit windows
      const x = 40 + i * 98 + Math.floor(rnd(i + 80) * 20), y = 144;
      g.fillStyle = INK; g.fillRect(x, y, 26, 24); for (let k = 0; k < 9; k++) g.fillRect(x - 4 + k * 1.5, y - k, 34 - k * 3, 1);
      g.fillRect(x + 19, y - 12, 4, 8);
      g.fillStyle = T.cap; for (let k = 0; k < 3; k++) g.fillRect(x + 6 + k * -3, y - 7 + k * 2, 5, 2);
      g.fillStyle = '#ffce4d'; g.fillRect(x + 4, y + 5, 5, 6); g.fillRect(x + 16, y + 5, 5, 6);
      g.fillStyle = '#d87936'; g.fillRect(x + 6, y + 5, 1, 6); g.fillRect(x + 18, y + 5, 1, 6);
    }
    return c;
  });
}

function rockTile(name, v, exposed) {
  return once(`rock${name}${v}${exposed}`, () => {
    const [c, g] = sheet(T16, T16), [mid, dark, light, deep] = THEMES[name].rock;
    g.fillStyle = mid; g.fillRect(0, 0, 16, 16);
    for (let row = 0; row < 3; row++) { // uneven stones
      const y = row * 6 - 1, shift = row % 2 ? 5 : 0;
      for (let i = -1; i < 3; i++) {
        const x = i * 9 + shift, k = rnd(v * 31 + row * 7 + i);
        g.fillStyle = k > 0.6 ? dark : mid; g.fillRect(x, y, 8, 5);
        g.fillStyle = light; g.fillRect(x + 1, y, 5, 1);
        g.fillStyle = deep; g.fillRect(x, y + 5, 9, 1); g.fillRect(x + 8, y, 1, 6);
      }
    }
    if (v === 3 && !exposed) { g.fillStyle = '#35c2b0'; g.fillRect(6, 7, 3, 3); g.fillStyle = '#c8fff0'; g.fillRect(6, 7, 1, 1); }
    if (v === 5 && !exposed) { g.fillStyle = '#ffcf56'; g.fillRect(9, 4, 2, 2); g.fillRect(5, 10, 2, 1); }
    if (exposed) {
      for (let x = 0; x < 16; x++) {
        const d = 4 + Math.floor(rnd(x + v * 17) * 4);
        g.fillStyle = '#fff9eb'; g.fillRect(x, 0, 1, d);
        g.fillStyle = '#c3cdf0'; g.fillRect(x, d - 2, 1, 2);
        g.fillStyle = '#8f9bd6'; g.fillRect(x, d, 1, 1);
      }
    }
    return c;
  });
}
const PLANK = once('plank', () => {
  const [c, g] = sheet(16, 12);
  g.fillStyle = INK; g.fillRect(0, 3, 16, 7); g.fillRect(3, 9, 3, 3);
  g.fillStyle = '#825133'; g.fillRect(0, 4, 16, 4); g.fillStyle = '#b8743f'; g.fillRect(0, 4, 16, 1);
  g.fillStyle = '#573350'; g.fillRect(0, 8, 16, 1); g.fillRect(8, 5, 1, 3);
  g.fillStyle = '#fff9eb'; g.fillRect(0, 0, 16, 3); g.fillStyle = '#c3cdf0'; g.fillRect(0, 3, 16, 1); g.fillRect(2, 4, 3, 1); g.fillRect(11, 4, 2, 1);
  return c;
});
const ICE = once('ice', () => {
  const [c, g] = sheet(16, 16);
  for (let i = 0; i < 2; i++) for (let y = 0; y < 11; y++) {
    const w = Math.floor(y / 3) + 1, x = i * 8 + 4 - w;
    g.fillStyle = INK; g.fillRect(x - 1, 5 + y, w * 2 + 2, 1);
    g.fillStyle = '#5fb2e8'; g.fillRect(x, 5 + y, w * 2, 1);
    g.fillStyle = '#e8faff'; g.fillRect(x, 5 + y, w, 1);
  }
  return c;
});

// ---------- drawing (g is the low-res context) ----------
let g = null, cam = 0, oy = 0;
export function begin(ctx, camera, shakeX = 0, shakeY = 0) { g = ctx; cam = px(camera) + shakeX; oy = shakeY; }
const blit = (img, x, y) => g.drawImage(img, x - cam, y + oy);
const rect = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x - cam, y + oy, w, h); };

export function drawBackground(theme, w) {
  g.drawImage(skyLayer(theme, w), 0, 0);
  [[peaksLayer(theme, 'far'), 0.12], [peaksLayer(theme, 'mid'), 0.28], [villageLayer(theme), 0.5]].forEach(([img, k]) => {
    for (let x = -(Math.floor(cam * k) % LOOP + LOOP) % LOOP; x < w; x += LOOP) g.drawImage(img, x, 0);
  });
}
export function drawWater(w, t) { // icy water at the bottom of the pits
  g.fillStyle = '#1f4f9c'; g.fillRect(0, 180, w, 12);
  for (let x = 0; x < w; x++) {
    const wx = x + cam, y = 179 + Math.round(Math.sin(wx * 0.18 + t * 0.05) * 1.2);
    g.fillStyle = '#c8f4ff'; g.fillRect(x, y, 1, 1); g.fillStyle = '#5fb2e8'; g.fillRect(x, y + 1, 1, 2);
    if ((wx + (t >> 3)) % 23 < 6) { g.fillStyle = '#3b7fd0'; g.fillRect(x, 186, 1, 1); }
  }
}
export function drawTiles(level, w) {
  const a = Math.floor(cam / T16), b = Math.ceil((cam + w) / T16);
  // beyond both ends of the level there is a solid cliff
  const cell = (x, y) => (x >= 0 && x < level.width ? level.grid[y][x] : y >= 5 ? '#' : ' ');
  for (let y = 0; y < ROWS; y++) for (let x = a; x <= b; x++) {
    const k = cell(x, y), X = x * T16, Y = y * T16;
    if (k === '#') {
      blit(rockTile(level.theme, Math.floor(rnd(x * 7 + y * 13) * 7), y === 0 || cell(x, y - 1) !== '#'), X, Y);
      if (cell(x - 1, y) !== '#') rect(X, Y, 1, T16, INK);
      if (cell(x + 1, y) !== '#') rect(X + 15, Y, 1, T16, INK);
    } else if (k === '=') blit(PLANK, X, Y);
    else if (k === '^') blit(ICE, X, Y);
  }
}
const centered = (img, wx, wy, dy = 0) => blit(img, px(wx) - (img.width >> 1), px(wy) - (img.height >> 1) + dy);
export function drawFlake(x, y, t) { centered(FLAKE, x, y, Math.round(Math.sin(t * 0.06 + x))); }
export function drawSymbol(kind, x, y, t) {
  const cx = px(x), cy = px(y) + Math.round(Math.sin(t * 0.05) * 2), r = 13 + (t >> 4) % 2;
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    const d = Math.hypot(i, j) / r;
    if (d < 1 && dither(i + 64, j + 64, (1 - d) * 0.8)) rect(cx + i, cy + j, 1, 1, COLORS[kind]);
  }
  blit(ITEMS[kind], cx - (ITEMS[kind].width >> 1), cy - (ITEMS[kind].height >> 1));
}
export function drawCheckpoint(x, y, active, t) {
  const X = px(x) + 4, Y = px(y) + 3;
  if (active) for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) {
    const d = Math.hypot(i, j) / (9 + (t >> 3) % 2);
    if (d < 1 && dither(i + 64, j + 64, (1 - d) * 0.7)) rect(X + 4 + i, Y + 4 + j, 1, 1, '#ffb84d');
  }
  blit(active ? LAMP.on : LAMP.off, X, Y - 1);
}
export function drawExit(x, y, open, t) {
  const X = px(x) - 6, Y = px(y) - 18; // 28 x 34 stone arch
  rect(X + 3, Y - 1, 22, 35, INK); rect(X - 1, Y + 5, 30, 29, INK);
  rect(X + 4, Y, 20, 6, '#8f7aa8'); rect(X, Y + 6, 28, 28, '#8f7aa8'); rect(X + 4, Y, 20, 1, '#c3bcd9'); rect(X, Y + 6, 4, 1, '#c3bcd9');
  for (let k = 0; k < 4; k++) { rect(X, Y + 12 + k * 6, 5, 1, '#514055'); rect(X + 23, Y + 9 + k * 6, 5, 1, '#514055'); }
  rect(X + 5, Y + 5, 18, 29, INK);
  if (open) {
    for (let j = 0; j < 27; j++) for (let i = 0; i < 16; i++) {
      const v = (Math.sin(Math.hypot(i - 7.5, (j - 13) * 0.7) * 0.9 - t * 0.12) + 1) / 2;
      rect(X + 6 + i, Y + 6 + j, 1, 1, dither(i, j, v) ? '#fff5bb' : '#ff9d3c');
    }
  } else {
    for (let i = 0; i < 4; i++) rect(X + 7 + i * 4, Y + 6, 2, 28, '#5d6aa8');
    rect(X + 9, Y + 17, 10, 9, INK); rect(X + 10, Y + 18, 8, 7, '#ffcf56'); rect(X + 13, Y + 20, 2, 3, INK);
  }
  rect(X, Y + 4, 4, 2, '#fff9eb'); rect(X + 24, Y + 4, 4, 2, '#fff9eb'); rect(X + 4, Y - 2, 20, 2, '#fff9eb');
}
export function drawEnemy(e, t) {
  const cx = px(e.px + 12), feet = px(e.py + 24);
  if (e.type === 'walker') { const img = SNOWMAN[e.dir]; blit(img, cx - 9, feet - img.height + 1 - ((t >> 3) % 2)); }
  else blit(BAT[(t >> 3) % 2], cx - 9, feet - 14);
}
export function drawBoss(b, t) {
  const cx = px(b.x + 14), feet = px(b.y + 40), moving = b.state === 'walk' || b.state === 'charge';
  const warn = b.state === 'aim' || b.state === 'windup';
  const pose = b.state === 'beaten' ? 'nice' : b.flash > 8 ? 'flash' : moving && (t >> (b.state === 'charge' ? 2 : 3)) % 2 ? 'step' : 'stand';
  const img = BOSS_ART[pose][b.dir], top = feet - img.height + 1;
  blit(img, cx - (img.width >> 1) + (warn ? (t >> 1) % 2 : 0), top);
  if (warn && (t >> 2) % 2) { rect(cx - 2, top - 13, 5, 12, INK); rect(cx - 1, top - 12, 3, 6, '#ffcf56'); rect(cx - 1, top - 4, 3, 2, '#ffcf56'); }
  if (b.state === 'charge') for (let i = 0; i < 4; i++) rect(cx - b.dir * (16 + i * 5 + (t % 4)), feet - 3 - (i * 7) % 18, 5, 1, '#fff9eb');
  if (b.state === 'dizzy') for (let i = 0; i < 3; i++) { const a = t * 0.12 + i * 2.1; rect(cx + Math.round(Math.cos(a) * 12) - 1, top - 2 + Math.round(Math.sin(a) * 3), 3, 3, '#ffcf56'); }
  if (b.state === 'beaten') blit(HEART, cx - 5, top - 12 - ((t >> 4) % 2));
}
export function drawBossBar(b, max, w) {
  const W = 98, X = (w - W) >> 1, Y = 27, n = Math.round((94 * b.hp) / max);
  g.fillStyle = INK; g.fillRect(X, Y, W, 7);
  g.fillStyle = '#574974'; g.fillRect(X + 1, Y + 1, W - 2, 5);
  g.fillStyle = '#a32645'; g.fillRect(X + 2, Y + 2, n, 3); g.fillStyle = '#ff5b6e'; g.fillRect(X + 2, Y + 2, n, 1);
}
export function drawThrown(q) { centered(ITEMS.gift, q.x, q.y); }
export function drawHeart(x, y, t) { centered(HEART, x, y, Math.round(Math.sin(t * 0.07) * 2)); }
export function drawShot(s, t) {
  for (let i = 1; i < 4; i++) if ((t + i) % 3) rect(px(s.x) - s.dir * (5 + i * 3), px(s.y) + ((i * 3 + (t >> 1)) % 5) - 2, 1, 1, i % 2 ? '#fff5bb' : '#ffcf56'); // glitter
  centered(BAUBLES[s.kind % BAUBLES.length], s.x, s.y);
}
export function drawHero(p, t, { inv = 0, firing = false, aura = 0 } = {}) {
  if (inv && (t >> 2) % 2) return;
  const cx = px(p.x + 7), feet = px(p.y + 22), d = p.dir, moving = Math.abs(p.vx) > 0.4;
  const pose = !p.ground ? 'jump' : !moving ? 'idle' : ['run1', 'idle', 'run2', 'idle'][(t >> 2) % 4];
  const y = feet - 21 - (p.ground && moving && (t >> 2) % 2 ? 1 : 0);
  if (aura) for (let i = -11; i <= 11; i++) { // flickering energy
    const h = Math.floor((25 - Math.abs(i) * 1.3) * (0.7 + rnd(i * 3 + (t >> 1)) * 0.6) * Math.min(1, aura / 10));
    for (let k = 0; k < h; k++) if (dither(i + 64, k, 1 - k / (h + 4))) rect(cx + i, feet - k, 1, 1, k < h * 0.4 ? '#fff5bb' : '#9cf05a');
  }
  for (let i = 0; i < 8; i++) { // scarf tail in the wind
    const sx = cx - d * (4 + i), sy = y + 14 + Math.round(Math.sin(t * 0.22 - i * 0.7) * (i / 5) - (p.vy * i) / 14);
    rect(sx, sy - 1, 1, 4, INK); rect(sx, sy, 1, 2, i % 4 === 3 ? '#ffcf56' : '#a45cf0');
  }
  blit(HERO[pose][d], cx - 9, y - 1);
  const ax = d > 0 ? cx : cx - 7; // arm
  if (firing) { rect(ax, y + 14, 9, 4, INK); rect(ax, y + 15, 8, 2, '#3f8a3a'); }
}
export function drawParticle(q) { rect(px(q.x), px(q.y), q.life > 14 ? 2 : 1, q.life > 14 ? 2 : 1, q.color); }
export function drawSnow(w, t) {
  for (let i = 0; i < 46; i++) {
    const x = (((i * 97 + Math.round(Math.sin(t * 0.01 + i) * 12) - Math.round(cam * 0.7)) % w) + w) % w, y = Math.floor(i * 37 + t * (0.28 + (i % 5) * 0.09)) % AH;
    g.fillStyle = i % 3 ? '#c3cdf0' : '#fff9eb'; g.fillRect(x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2);
  }
}
