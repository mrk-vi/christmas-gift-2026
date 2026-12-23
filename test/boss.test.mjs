// A simple bot fights the boss through the real game loop.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, SYMBOLS } from '../game/levels.js';
import { Game, BOSS, makePlayer } from '../game/engine.js';

const level = LEVELS.find((l) => l.boss);

// `react` = how many frames late the bot notices things, to imitate a casual player
function fight(react) {
  const g = new Game(level, SYMBOLS), seen = [];
  let hits = 0, deaths = 0, frames = 0, hold = 0;
  while (g.boss.hp > 0 && frames < 60 * 240) {
    const { p, boss: b } = g;
    seen.push({ dx: b.x + BOSS.w / 2 - p.x - 7, state: b.state, gift: g.gifts.some((q) => Math.abs(q.x - p.x) < 60 && q.vy > 0) });
    const s = seen[Math.max(0, seen.length - 1 - react)], dist = Math.abs(s.dx), side = Math.sign(s.dx) || 1;
    if (!hold && ((s.state === 'charge' && dist < 95) || s.gift)) hold = 24;
    if (hold) hold--;
    const away = dist < 90 && s.state !== 'charge' && s.state !== 'dizzy';
    const move = s.state === 'charge' && dist < 95 ? side : away ? -side : p.dir !== side ? side : 0;
    for (const e of g.step({ left: move < 0, right: move > 0, jump: hold > 0, fire: frames % 40 < 5 })) {
      if (e.type === 'hurt') hits++;
      if (e.type === 'die') deaths++;
    }
    frames++;
  }
  return { won: g.boss.hp === 0, seconds: Math.round(frames / 60), hits, deaths };
}

for (const react of [6, 15, 25]) test(`boss can be beaten with a ${react}-frame reaction delay`, (t) => {
  const r = fight(react);
  t.diagnostic(JSON.stringify(r));
  assert.ok(r.won);
});

test('the boss is a threat to a player who stands still', () => {
  const g = new Game(level, SYMBOLS); let hurt = 0;
  for (let i = 0; i < 60 * 20; i++) hurt += g.step({}).filter((e) => e.type === 'hurt').length;
  assert.ok(hurt > 0);
});

test('damage dealt to the boss survives a respawn', () => {
  const g = new Game(level, SYMBOLS); g.boss.hp = 5; g.respawn();
  assert.equal(g.boss.hp, 5);
});

test('the final portal opens only once the boss is beaten', () => {
  const g = new Game(level, SYMBOLS);
  const visit = () => { g.p = makePlayer(level.exit.x, level.exit.y); g.step({}); return g.done; };
  assert.equal(visit(), false);
  g.hitBoss([], BOSS.hp);
  assert.equal(visit(), true);
});
