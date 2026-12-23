// Explores the levels with the real physics and checks that symbols and portal are reachable,
// also when walking back from the portal. Usage: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, SYMBOLS, TILE, ROWS } from '../game/levels.js';
import { Game, makePlayer, stepPlayer, touchesSpikes, near, tileAt } from '../game/engine.js';

function explore(level, from) {
  const found = new Set(), seen = new Set();
  const goals = [...level.symbols.map((s) => [s.kind, s, 24]), ['exit', level.exit, 24],
    ...level.checkpoints.map((c, i) => ['cp' + i, c, 26])];
  const queue = [makePlayer(from.x, from.y)];
  const inputs = [-1, 0, 1].flatMap((d) => [false, true].map((jump) => ({ left: d < 0, right: d > 0, jump })));
  while (queue.length && found.size < goals.length) {
    const s = queue.pop();
    for (const input of inputs) {
      const p = { ...s };
      let ok = true;
      for (let i = 0; i < 7 && ok; i++) {
        stepPlayer(level, p, input);
        if (p.y > ROWS * TILE || touchesSpikes(level, p)) ok = false;
        else for (const [n, g, r] of goals) if (near(p, g.x, g.y, r)) found.add(n);
      }
      if (!ok) continue;
      const key = [p.x / 8 | 0, p.y / 8 | 0, Math.round(p.vy / 2), Math.sign(p.vx), p.canDouble, p.held].join();
      if (!seen.has(key)) { seen.add(key); queue.push(p); }
    }
  }
  return goals.map((g) => g[0]).filter((n) => !found.has(n));
}

for (const level of LEVELS) {
  test(`${level.name}: everything reachable from the start`, () => assert.deepEqual(explore(level, level.start), []));
  test(`${level.name}: can walk back from the portal`, () => assert.deepEqual(explore(level, level.exit), []));
  test(`${level.name}: objects rest on ground and not inside walls`, () => {
    for (const o of [level.start, level.exit, ...level.checkpoints, ...level.enemies.filter((e) => e.type === 'walker')])
      assert.equal(tileAt(level, o.x, o.y + 1), '#', JSON.stringify(o));
    for (const o of [...level.flakes, ...level.symbols, ...level.checkpoints, ...level.enemies])
      assert.equal(tileAt(level, o.x, o.y), ' ', JSON.stringify(o));
    for (const e of level.enemies.filter((e) => e.type === 'walker'))
      for (let x = e.x - e.range; x <= e.x + e.range; x++) {
        assert.equal(tileAt(level, x, e.y), ' ', `enemy inside an obstacle at ${x}`);
        assert.equal(tileAt(level, x, e.y + 1), '#', `enemy over a gap at ${x}`);
      }
  });
}

test('all 4 symbols exist exactly once', () =>
  assert.deepEqual(LEVELS.flatMap((l) => l.symbols.map((s) => s.kind)).sort(), [...SYMBOLS].sort()));

test('the portal stays closed without the symbols and opens with all of them', () => {
  const L = LEVELS[0];
  const run = (have) => { const g = new Game(L, have); g.p = makePlayer(L.exit.x, L.exit.y); g.step({}); return g.done; };
  assert.equal(run([]), false);
  assert.equal(run(['note1']), false);
  assert.equal(run(['note1', 'note2']), true);
});
