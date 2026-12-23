// Levels are built with small helpers, so there are no ASCII maps to align by hand.
export const TILE = 24;
export const ROWS = 12;
export const SYMBOLS = ['tree', 'star', 'bell', 'gift'];

function build(id, name, width, theme, draw) {
  const grid = Array.from({ length: ROWS }, () => new Array(width).fill(' '));
  const L = { id, name, width, theme, grid, start: null, exit: null,
    symbols: [], flakes: [], enemies: [], checkpoints: [], hints: [], boss: null };
  const set = (x, y, c) => { if (grid[y] && x >= 0 && x < width) grid[y][x] = c; };
  draw({
    // solid ground from row `top` down to the bottom
    ground: (a, b, top = 10) => { for (let x = a; x <= b; x++) for (let y = top; y < ROWS; y++) set(x, y, '#'); },
    block: (x, y, w = 1, h = 1) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) set(x + i, y + j, '#'); },
    // one-way platform, can be jumped through from below
    plat: (x, y, w) => { for (let i = 0; i < w; i++) set(x + i, y, '='); },
    spikes: (x, y, w = 1) => { for (let i = 0; i < w; i++) set(x + i, y, '^'); },
    flakes: (x, y, n = 1) => { for (let i = 0; i < n; i++) L.flakes.push({ x: x + i, y }); },
    symbol: (kind, x, y) => L.symbols.push({ kind, x, y }),
    walker: (x, y, range) => L.enemies.push({ type: 'walker', x, y, range }),
    flyer: (x, y, range) => L.enemies.push({ type: 'flyer', x, y, range }),
    checkpoint: (x, y) => L.checkpoints.push({ x, y }),
    boss: (x) => { L.boss = { x }; },
    hint: (x, text) => L.hints.push({ x, text }),
    start: (x, y) => { L.start = { x, y }; },
    exit: (x, y) => { L.exit = { x, y }; },
  });
  return L;
}

export const LEVELS = [
  build('valley', 'The Snowy Valley', 112, 'sunset', (b) => {
    b.start(2, 9);
    b.ground(0, 19);
    b.hint(2, 'Find the tree and the star, then reach the portal');
    b.hint(9, 'A to jump. Press it again in mid-air!');
    b.block(12, 9); b.flakes(7, 8, 3);
    b.block(16, 8, 2, 2); b.flakes(16, 6, 2);
    b.ground(22, 38); b.flakes(20, 7, 2);
    b.hint(24, 'B to throw energy, or jump on enemies');
    b.walker(30, 9, 4);
    b.plat(33, 7, 3); b.flakes(33, 6, 3);
    b.ground(41, 58, 9);
    b.checkpoint(42, 8);
    // tree at the top of a platform staircase
    b.plat(45, 6, 3); b.plat(49, 4, 3); b.plat(53, 2, 3);
    b.symbol('tree', 54, 1);
    b.flakes(46, 5); b.flakes(50, 3);
    b.walker(51, 8, 4);
    b.ground(62, 80);
    b.plat(59, 7, 2);
    b.checkpoint(63, 9);
    b.spikes(68, 9, 2); b.flakes(68, 6, 2);
    b.walker(74, 9, 3);
    // star above the chasm
    b.ground(88, 111);
    b.plat(82, 8, 2); b.plat(85, 6, 2);
    b.symbol('star', 85, 3);
    b.checkpoint(89, 9);
    b.block(94, 8, 2, 2); b.block(96, 7, 2, 3);
    b.walker(102, 9, 3); b.flakes(99, 8, 4);
    b.exit(107, 9);
  }),

  build('peaks', 'The Floating Peaks', 134, 'night', (b) => {
    b.start(2, 9);
    b.ground(0, 12);
    b.hint(2, 'Two symbols left: the bell and the gift');
    b.plat(14, 8, 3); b.plat(19, 7, 3); b.flakes(14, 7, 3); b.flakes(19, 6, 3);
    b.ground(24, 34);
    b.flyer(29, 7, 3);
    b.checkpoint(25, 9);
    b.spikes(31, 9, 2);
    b.block(36, 8, 2, 4); b.block(40, 7, 2, 5); b.block(44, 6, 2, 6);
    b.flakes(36, 6, 2); b.flakes(40, 5, 2);
    // bell on a peak, guarded by a flying enemy
    b.plat(48, 4, 3); b.plat(52, 2, 4);
    b.symbol('bell', 54, 1);
    b.flyer(50, 2, 2);
    b.ground(48, 66);
    b.checkpoint(49, 9);
    b.walker(56, 9, 3); b.walker(62, 9, 3);
    b.plat(68, 8, 2); b.plat(72, 6, 2); b.plat(76, 8, 2);
    b.flakes(68, 7, 2); b.flakes(72, 5, 2); b.flakes(76, 7, 2);
    b.ground(80, 100);
    b.checkpoint(81, 9);
    // gift above a spike tunnel: the roof is the safer route
    b.block(86, 6, 10, 1);
    b.spikes(88, 9); b.spikes(91, 9); b.spikes(94, 9);
    b.symbol('gift', 91, 5);
    b.flyer(97, 7, 2);
    b.plat(102, 8, 3); b.plat(107, 6, 3); b.flyer(106, 4, 3);
    b.ground(112, 133);
    b.checkpoint(113, 9);
    b.walker(119, 9, 3); b.spikes(123, 9, 2); b.flakes(122, 6, 4);
    b.exit(129, 9);
  }),

  build('lair', "Bad Santa's Lair", 28, 'lair', (b) => {
    // raised floor: keeps the fight clear of the touch buttons
    b.start(3, 7);
    b.ground(0, 27, 8);
    b.plat(5, 5, 4); b.plat(19, 5, 4);
    b.boss(18);
    b.exit(25, 7);
  }),
];
