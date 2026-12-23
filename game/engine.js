// Pure game logic (no DOM): runs at 60 steps per second, also in the Node tests.
import { TILE, ROWS } from './levels.js';

export const PW = 14, PH = 22;
const RUN = 2.6, ACC = 0.35, AIR_ACC = 0.25, FRICTION = 0.4;
const GRAV = 0.42, MAX_FALL = 8, JUMP = 8.3, JUMP2 = 7.2;
const COYOTE = 7, BUFFER = 7;

export function tileAt(level, tx, ty) {
  if (tx < 0 || tx >= level.width) return '#';
  if (ty < 0 || ty >= ROWS) return ' ';
  return level.grid[ty][tx];
}

export function makePlayer(tx, ty) {
  return { x: tx * TILE + 5, y: (ty + 1) * TILE - PH, vx: 0, vy: 0, dir: 1,
    ground: true, coyote: 0, buffer: 0, canDouble: true, held: false };
}

// One player physics step. Returns the events that occurred.
export function stepPlayer(level, p, input) {
  const ev = [];
  const want = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (want) {
    p.dir = want;
    p.vx += want * (p.ground ? ACC : AIR_ACC);
    p.vx = Math.max(-RUN, Math.min(RUN, p.vx));
  } else {
    const f = p.ground ? FRICTION : FRICTION / 3;
    p.vx = Math.abs(p.vx) <= f ? 0 : p.vx - Math.sign(p.vx) * f;
  }

  p.buffer = input.jump && !p.held ? BUFFER : Math.max(0, p.buffer - 1);
  p.coyote = p.ground ? COYOTE : Math.max(0, p.coyote - 1);
  if (p.ground) p.canDouble = true;
  if (p.buffer && p.coyote) {
    p.vy = -JUMP; p.buffer = 0; p.coyote = 0; p.ground = false; ev.push('jump');
  } else if (p.buffer && p.canDouble) {
    p.vy = -JUMP2; p.buffer = 0; p.canDouble = false; ev.push('double');
  }
  if (!input.jump && p.held && p.vy < -3) p.vy = -3; // short hop on early release
  p.held = !!input.jump;
  p.vy = Math.min(MAX_FALL, p.vy + GRAV);

  // X axis
  p.x += p.vx;
  const y0 = Math.floor(p.y / TILE), y1 = Math.floor((p.y + PH - 0.01) / TILE);
  for (let ty = y0; ty <= y1; ty++) {
    if (p.vx > 0) {
      const tx = Math.floor((p.x + PW - 0.01) / TILE);
      if (tileAt(level, tx, ty) === '#') { p.x = tx * TILE - PW; p.vx = 0; }
    } else if (p.vx < 0) {
      const tx = Math.floor(p.x / TILE);
      if (tileAt(level, tx, ty) === '#') { p.x = (tx + 1) * TILE; p.vx = 0; }
    }
  }

  // Y axis
  const prevBottom = p.y + PH;
  const wasGround = p.ground;
  p.y += p.vy;
  p.ground = false;
  const x0 = Math.floor(p.x / TILE), x1 = Math.floor((p.x + PW - 0.01) / TILE);
  for (let tx = x0; tx <= x1; tx++) {
    if (p.vy >= 0) {
      const ty = Math.floor((p.y + PH) / TILE), t = tileAt(level, tx, ty);
      if (t === '#' || (t === '=' && prevBottom <= ty * TILE + 0.01)) {
        p.y = ty * TILE - PH; p.vy = 0; p.ground = true;
      }
    } else {
      const ty = Math.floor(p.y / TILE);
      if (tileAt(level, tx, ty) === '#') { p.y = (ty + 1) * TILE; p.vy = 0; }
    }
  }
  if (p.ground && !wasGround) ev.push('land');
  return ev;
}

export function touchesSpikes(level, p) {
  const x0 = Math.floor((p.x + 3) / TILE), x1 = Math.floor((p.x + PW - 3) / TILE);
  const ty = Math.floor((p.y + PH - 1) / TILE);
  if (p.y + PH < ty * TILE + 10) return false;
  for (let tx = x0; tx <= x1; tx++) if (tileAt(level, tx, ty) === '^') return true;
  return false;
}

export const near = (p, tx, ty, r = 20) =>
  Math.hypot(p.x + PW / 2 - (tx + 0.5) * TILE, p.y + PH / 2 - (ty + 0.5) * TILE) < r;

// Bad Santa: strolls towards the player, then alternates two clearly announced attacks.
export const BOSS = { w: 28, h: 40, hp: 20 };
const FLOOR = 8 * TILE;

export class Game {
  constructor(level, collected = []) {
    this.level = level;
    this.collected = new Set(collected);
    this.flakes = level.flakes.map((f) => ({ ...f, taken: false }));
    this.flakeCount = 0;
    this.spawn = level.start;
    this.time = 0;
    this.thrown = 0;
    this.boss = level.boss && { hp: BOSS.hp, attacks: 0, heart: false };
    this.pickups = [];
    this.done = false;
    this.respawn();
  }

  respawn() {
    this.p = makePlayer(this.spawn.x, this.spawn.y);
    this.hp = 3; this.inv = 60; this.dead = 0; this.cooldown = 0;
    this.shots = [];
    this.gifts = [];
    // damage already dealt to the boss is kept, so every attempt makes progress
    if (this.boss && this.boss.hp > 0) Object.assign(this.boss, { x: this.level.boss.x * TILE, y: FLOOR - BOSS.h, dir: -1, state: 'walk', timer: 110, flash: 0 });
    this.enemies = this.level.enemies.map((e) => ({ ...e, px: e.x * TILE, py: e.y * TILE,
      ox: e.x * TILE, oy: e.y * TILE, dir: -1, alive: true, t: e.x }));
  }

  missing() { return this.level.symbols.filter((s) => !this.collected.has(s.kind)).map((s) => s.kind); }

  get open() { return !this.missing().length && !(this.boss && this.boss.hp > 0); }

  hitBoss(ev, damage) {
    const b = this.boss;
    b.hp = Math.max(0, b.hp - damage); b.flash = 14;
    ev.push({ type: 'bosshit', x: b.x + BOSS.w / 2, y: b.y + 14 });
    if (b.hp <= BOSS.hp / 2 && !b.heart) { b.heart = true; this.pickups.push({ x: 13.5, y: 6 }); }
    if (!b.hp) { b.state = 'beaten'; this.gifts = []; ev.push({ type: 'bossdown', x: b.x + BOSS.w / 2, y: b.y + 20 }); }
  }

  stepBoss(ev) {
    const b = this.boss, p = this.p;
    if (b.flash) b.flash--;
    if (b.state === 'beaten') return;
    const angry = b.hp <= BOSS.hp / 2, min = TILE, max = (this.level.width - 1) * TILE - BOSS.w;
    const toward = p.x + PW / 2 < b.x + BOSS.w / 2 ? -1 : 1;
    const go = (state, timer) => { b.state = state; b.timer = timer; };
    b.timer--;
    if (b.state === 'walk') {
      b.dir = toward; b.x += b.dir * (angry ? 0.8 : 0.6);
      if (b.timer <= 0) { go(b.attacks++ % 2 ? 'windup' : 'aim', 45); ev.push({ type: 'warn' }); }
    } else if (b.state === 'aim') {
      b.dir = toward;
      if (b.timer <= 0) go('throw', angry ? 100 : 70);
    } else if (b.state === 'throw') {
      b.dir = toward;
      if (b.timer % 34 === 0) {
        const x = b.x + BOSS.w / 2, y = b.y + 8, T = 72, g = 0.14;
        this.gifts.push({ x, y, vx: Math.max(-4, Math.min(4, (p.x + PW / 2 - x) / T)), vy: (FLOOR - 10 - y) / T - (g * T) / 2 });
        ev.push({ type: 'throw' });
      }
      if (b.timer <= 0) go('walk', 100);
    } else if (b.state === 'windup') {
      b.dir = toward;
      if (b.timer <= 0) { go('charge', 400); ev.push({ type: 'charge' }); }
    } else if (b.state === 'charge') {
      b.x += b.dir * (angry ? 3.5 : 3);
      if (b.x <= min || b.x >= max || b.timer <= 0) { go('dizzy', 130); ev.push({ type: 'crash' }); }
    } else if (b.state === 'dizzy' && b.timer <= 0) go('walk', 90);
    b.x = Math.max(min, Math.min(max, b.x));

    for (const s of this.shots) {
      if (s.life > 0 && s.x > b.x - 6 && s.x < b.x + BOSS.w + 6 && s.y > b.y && s.y < b.y + BOSS.h) { s.life = 0; this.hitBoss(ev, 1); if (!b.hp) return; }
    }
    if (p.x < b.x + BOSS.w && p.x + PW > b.x && p.y < b.y + BOSS.h && p.y + PH > b.y + 3) {
      if (p.vy > 0.5 && p.y + PH < b.y + 18) {
        p.vy = -7.5; p.canDouble = true; this.inv = Math.max(this.inv, 30);
        this.hitBoss(ev, 2); if (!b.hp) return;
      } else if (b.state !== 'dizzy') this.hurt(ev, b.x + BOSS.w / 2);
    }
    for (const q of this.gifts) {
      q.x += q.vx; q.y += q.vy; q.vy += 0.14;
      const shot = this.shots.find((s) => s.life > 0 && Math.hypot(s.x - q.x, s.y - q.y) < 15);
      if (shot) shot.life = 0;
      const hit = Math.abs(q.x - p.x - PW / 2) < 14 && Math.abs(q.y - p.y - PH / 2) < 17;
      if (hit) this.hurt(ev, q.x);
      if (shot || hit || q.y > FLOOR - 8) { q.gone = true; ev.push({ type: 'burst', x: q.x, y: q.y }); }
    }
    this.gifts = this.gifts.filter((q) => !q.gone);
  }

  hurt(ev, fromX) {
    if (this.inv) return;
    this.hp--; this.inv = 80; ev.push({ type: 'hurt' });
    if (this.hp <= 0) return this.die(ev);
    this.p.vy = -5; this.p.vx = this.p.x < fromX ? -2.6 : 2.6;
  }

  die(ev) { if (!this.dead) { this.dead = 45; ev.push({ type: 'die' }); } }

  step(input) {
    const ev = [], p = this.p, L = this.level;
    if (this.done) return ev;
    this.time++;
    if (this.dead) { if (--this.dead === 0) { this.respawn(); ev.push({ type: 'respawn' }); } return ev; }
    if (this.inv) this.inv--;
    if (this.cooldown) this.cooldown--;

    for (const type of stepPlayer(L, p, input)) ev.push({ type });
    if (p.y > ROWS * TILE + 30) { this.die(ev); return ev; }
    if (touchesSpikes(L, p)) this.hurt(ev, p.x + p.dir);

    if (input.fire && !this.cooldown) {
      this.cooldown = 22;
      this.shots.push({ x: p.x + PW / 2 + p.dir * 10, y: p.y + 11, dir: p.dir, life: 55, kind: this.thrown++ });
      ev.push({ type: 'fire' });
    }
    for (const s of this.shots) {
      s.x += s.dir * 5.5; s.life--;
      if (tileAt(L, Math.floor(s.x / TILE), Math.floor(s.y / TILE)) === '#') { s.life = 0; ev.push({ type: 'puff', x: s.x, y: s.y }); }
    }

    for (const e of this.enemies) {
      if (!e.alive) continue;
      e.t += 0.05;
      e.px += e.dir * (e.type === 'walker' ? 0.7 : 0.9);
      if (Math.abs(e.px - e.ox) > e.range * TILE) e.dir = e.px > e.ox ? -1 : 1;
      if (e.type === 'flyer') e.py = e.oy + Math.sin(e.t) * 14;
      for (const s of this.shots) {
        if (s.life > 0 && Math.abs(s.x - e.px - 12) < 18 && Math.abs(s.y - e.py - 13) < 17) {
          s.life = 0; e.alive = false; ev.push({ type: 'kill', x: e.px + 12, y: e.py + 12 });
        }
      }
      if (!e.alive) continue;
      const hit = p.x < e.px + 21 && p.x + PW > e.px + 3 && p.y < e.py + 24 && p.y + PH > e.py + 5;
      if (hit) {
        if (p.vy > 0.5 && p.y + PH < e.py + 17) {
          e.alive = false; p.vy = -6.5; p.canDouble = true;
          ev.push({ type: 'kill', x: e.px + 12, y: e.py + 12 });
        } else this.hurt(ev, e.px + 5);
      }
    }
    if (this.boss && !this.dead) this.stepBoss(ev);
    this.shots = this.shots.filter((s) => s.life > 0);
    this.pickups = this.pickups.filter((h) => {
      if (!near(p, h.x, h.y, 24)) return true;
      this.hp = 3; ev.push({ type: 'heart' });
      return false;
    });

    for (const f of this.flakes) if (!f.taken && near(p, f.x, f.y, 19)) {
      f.taken = true; this.flakeCount++; ev.push({ type: 'flake', x: (f.x + 0.5) * TILE, y: (f.y + 0.5) * TILE });
    }
    for (const s of L.symbols) if (!this.collected.has(s.kind) && near(p, s.x, s.y, 24)) {
      this.collected.add(s.kind);
      ev.push({ type: 'symbol', kind: s.kind, x: (s.x + 0.5) * TILE, y: (s.y + 0.5) * TILE });
    }
    for (const c of L.checkpoints) if (c.x > this.spawn.x && near(p, c.x, c.y, 26)) {
      this.spawn = c; this.hp = 3; ev.push({ type: 'checkpoint' });
    }
    if (near(p, L.exit.x, L.exit.y, 24)) {
      if (!this.open) ev.push({ type: 'locked' });
      else { this.done = true; ev.push({ type: 'exit' }); }
    }
    return ev;
  }
}
