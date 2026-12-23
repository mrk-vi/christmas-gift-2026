import { LEVELS, SYMBOLS, TILE } from './levels.js';
import { Game, BOSS } from './engine.js';
import * as art from './art.js';
import { initUnlock, showUnlock } from './unlock.js';
import { play, unlockAudio, toggleMute, muted } from './audio.js';

const $ = (id) => document.getElementById(id);
const canvas = $('game'), c = canvas.getContext('2d'), overlay = $('overlay');
const NAME = { tree: '🎄 tree', star: '⭐ star', bell: '🔔 bell', gift: '🎁 gift' };
const icon = (k, on) => `<img alt="${k}" class="${on ? 'on' : ''}" src="${art.ICON_URL[k]}">`;
const icons = (have) => `<div class="icons">${SYMBOLS.map((k) => icon(k, have(k))).join('')}</div>`;

// ---------- save data ----------
const SAVE = 'christmas-gift-progress-v2';
let progress = { level: 0, symbols: [] };
try {
  const s = JSON.parse(localStorage.getItem(SAVE));
  if (s && LEVELS[s.level] && Array.isArray(s.symbols)) progress = { level: s.level, symbols: s.symbols.filter((k) => SYMBOLS.includes(k)), done: s.done === true };
} catch {}
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(progress)); } catch {} };

// ---------- display ----------
// The game is drawn on a tiny canvas, 192 pixels tall, then enlarged with hard edges.
const buf = document.createElement('canvas'), low = buf.getContext('2d');
let vw = 600, view = { x: 0, y: 0, w: 0, h: 0 };
function resize() {
  const dpr = Math.min(3, devicePixelRatio || 1), w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
  const raw = Math.min(h / art.AH, w / 200), whole = Math.floor(raw); // portrait shows at least 200 pixels
  const k = whole / raw > 0.88 ? whole : raw;                         // whole-number zoom when it fits well
  buf.width = Math.min(640, Math.ceil(w / k)); buf.height = art.AH;
  vw = buf.width * art.UNIT;
  view = { w: buf.width * k, h: art.AH * k };
  view.x = Math.round((w - view.w) / 2); view.y = Math.round((h - view.h) * 0.5);
  if (h > w) view.y = Math.round(Math.min((h - view.h) * 0.3, Math.max(0, h - view.h - 230 * dpr))); // 230px: minimum shell height
  canvas.width = w; canvas.height = h;
  // in portrait the console shell fills the space under the picture
  document.documentElement.style.setProperty('--below', `${Math.floor((h - view.y - view.h) / dpr)}px`);
  canvas.style.width = innerWidth + 'px'; canvas.style.height = innerHeight + 'px';
}
addEventListener('resize', resize); resize();

// ---------- controls ----------
// The on-screen keys are the only input.
const buzz = () => { try { navigator.vibrate?.(9); } catch {} }; // tiny key click, where supported
const input = { left: false, right: false, jump: false, fire: false };
const releaseAll = () => { for (const k in input) input[k] = false; document.querySelectorAll('#controls .on').forEach((e) => e.classList.remove('on')); };
addEventListener('blur', releaseAll);
addEventListener('contextmenu', (e) => { if (!e.target.closest?.('textarea, #code')) e.preventDefault(); }); // keep paste and copy menus
// No browser zoom while playing: iOS ignores the viewport limits, so cancel the touches themselves.
// Pointer events still fire. Menus keep their normal taps.
for (const type of ['touchstart', 'touchmove', 'touchend']) {
  document.addEventListener(type, (e) => {
    if (e.cancelable && (e.touches.length > 1 || !e.target.closest?.('#overlay'))) e.preventDefault();
  }, { passive: false });
}
for (const type of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(type, (e) => e.preventDefault(), { passive: false });

// Pad: the finger can slide between arrows without lifting
const pad = $('pad');
const padMove = (e) => {
  const r = pad.getBoundingClientRect(), left = e.clientX < r.left + r.width / 2;
  if (input.left !== left || input.right === left) buzz();
  input.left = left; input.right = !left;
  pad.children[0].classList.toggle('on', left); pad.children[1].classList.toggle('on', !left);
};
const padEnd = () => { input.left = input.right = false; for (const s of pad.children) s.classList.remove('on'); };
pad.addEventListener('pointerdown', (e) => { pad.setPointerCapture(e.pointerId); padMove(e); });
pad.addEventListener('pointermove', (e) => { if (pad.hasPointerCapture(e.pointerId)) padMove(e); });
for (const t of ['pointerup', 'pointercancel']) pad.addEventListener(t, padEnd);
for (const k of ['jump', 'fire']) {
  const b = $(k), set = (v) => { input[k] = v; b.classList.toggle('on', v); };
  b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); set(true); buzz(); });
  for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, () => set(false));
}
const start = $('start');
start.addEventListener('pointerdown', (e) => { start.setPointerCapture(e.pointerId); start.classList.add('on'); buzz(); });
start.addEventListener('pointerup', () => { start.classList.remove('on'); if (game && !paused) help(); });
start.addEventListener('pointercancel', () => start.classList.remove('on'));

// ---------- HUD and screens ----------
let toastTimer;
function toast(text, ms = 2600) {
  $('toast').textContent = text; $('toast').classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('show'), ms);
}
function hud() {
  $('hearts').textContent = '♥'.repeat(Math.max(0, game.hp)) + '♡'.repeat(3 - Math.max(0, game.hp));
  $('symbols').innerHTML = SYMBOLS.map((k) => icon(k, game.collected.has(k))).join('');
}
function screen(html, actions) {
  releaseAll();
  $('hud').hidden = $('controls').hidden = true;
  $('toast').classList.remove('show');
  overlay.innerHTML = `<div class="card">${html}</div>`;
  for (const [id, fn] of Object.entries(actions)) $(id).onclick = () => { unlockAudio(); fn(); };
}

let paused = false, game = null, scene = LEVELS[progress.level], t = 0, cam = 0, aura = 0, firing = 0, shake = 0, particles = [], hinted = new Set(), lockedAt = -999;

// The camera may look past the level ends, so the hero is never hidden under the touch buttons.
function clampCam(x) {
  const width = scene.width * TILE, margin = scene.boss ? 0 : 5 * TILE;
  if (vw > width + margin * 2) return (width - vw) / 2;
  return Math.max(-margin, Math.min(width + margin - vw, x));
}
function startLevel(i) {
  progress.level = i; save();
  scene = LEVELS[i]; game = new Game(scene, progress.symbols);
  particles = []; hinted = new Set(); cam = clampCam(-999); paused = false; overlay.innerHTML = '';
  $('hud').hidden = false;
  $('controls').hidden = false;
  hud(); toast(scene.boss ? 'BAD SANTA: That gift is MINE, goblin!' : `Level ${i + 1}: ${scene.name}`);
}
function help() {
  paused = true;
  const row = (key, text) => `<b>${key}</b><span>${text}</span>`;
  screen(`<h2>Help</h2><div class="help">
    ${row('◀ ▶', 'Move')}
    ${row('A', 'Jump. Press again in mid-air for a double jump')}
    ${row('B', 'Throw energy')}
    ${row('Enemies', 'Hit them with energy or jump on their heads')}
    ${row('Lanterns', 'Checkpoints: they restore your hearts')}
    ${row('Portal', scene.boss ? 'Opens when Bad Santa is beaten' : 'Opens when you have both symbols of the level')}
    ${scene.boss ? row('Bad Santa', 'A "!" means an attack is coming. Jump over his charge, then strike while he is dizzy') : ''}
    </div><button id="go">Resume</button><div class="row"><button id="sound" class="link"></button><button id="again" class="link">Restart level</button></div>`,
  { go: resume, again: () => startLevel(progress.level), sound: () => { toggleMute(); label(); play('flake'); } });
  const label = () => { $('sound').textContent = `Sound: ${muted ? 'off' : 'on'}`; };
  label();
  overlay.firstChild.classList.add('wide');
}
function resume() {
  paused = false; overlay.innerHTML = '';
  $('hud').hidden = false; $('controls').hidden = false;
}
function reset() { progress = { level: 0, symbols: [] }; save(); startLevel(0); }

function title() {
  const resume = progress.level > 0 || progress.symbols.length;
  screen(`<h1>The Grumpy Goblin's Gift</h1>
    <div class="icons"><img class="hero" alt="" src="${art.HERO_URL}">${SYMBOLS.map((k) => icon(k, true)).join('')}</div><p>The grumpiest goblin on the mountain sealed away a Christmas gift. Now he regrets it. Help him gather the four symbols and awaken the key.</p>
    <button id="go">${resume ? 'Continue' : 'Start'}</button>
    ${resume ? '<button id="again" class="link">Start over</button>' : ''}
    <p class="small">A to jump, B to throw energy, START for help.<br>Turn your phone sideways for a wider view.</p>`,
  { go: () => startLevel(progress.level), ...(resume && { again: reset }) });
}
function levelDone() {
  const next = progress.level + 1;
  game = null;
  if (LEVELS[next]?.boss) {
    screen(`<h1>All four symbols!</h1>${icons(() => true)}<p>But someone wants that gift for himself. Jump over his charge, dodge the parcels, then strike.</p><button id="go">Face him</button>`, { go: () => startLevel(next) });
  } else if (LEVELS[next]) {
    screen(`<h1>Level complete!</h1>${icons((k) => progress.symbols.includes(k))}<p>Two symbols to go.</p><button id="go">Next</button>`, { go: () => startLevel(next) });
  } else finale();
}
function finale() {
  progress.done = true; save();
  showUnlock();
}
let party = 0; // frames of fireworks left
initUnlock({ screen, party: () => { party = 420; }, replay: () => { party = 0; reset(); } });

// ---------- game loop ----------
function burst(x, y, color, n = 12) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = 1 + Math.random() * 3; particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 30, color }); }
}
function handle(e) {
  play(e.type);
  const p = game.p;
  if (e.type === 'double') { aura = 22; burst(p.x + 7, p.y + 22, '#7ff0ff', 8); }
  if (e.type === 'fire') firing = 12;
  if (e.type === 'kill') burst(e.x, e.y, '#fff', 16);
  if (e.type === 'puff') burst(e.x, e.y, '#8fe3ff', 5);
  if (e.type === 'flake') burst(e.x, e.y, '#fff', 5);
  if (e.type === 'hurt') shake = 12;
  if (e.type === 'bosshit') { burst(e.x, e.y, '#ffcf56', 10); shake = 4; }
  if (e.type === 'burst') burst(e.x, e.y, '#ff5b6e', 10);
  if (e.type === 'crash') shake = 18;
  if (e.type === 'heart') { aura = 25; toast('Health restored', 1400); }
  if (e.type === 'bossdown') { burst(e.x, e.y, '#fff5bb', 60); shake = 25; toast('SANTA: Fine, you win. Merry Christmas! The portal is open', 5000); }
  if (e.type === 'checkpoint') toast('Checkpoint reached', 1500);
  if (e.type === 'symbol') {
    burst(e.x, e.y, art.COLORS[e.kind], 40); shake = 8; aura = 40;
    progress.symbols = [...game.collected]; save();
    toast(game.missing().length ? `You found the ${NAME[e.kind]}!` : `You found the ${NAME[e.kind]}! The portal is open`);
  }
  if (e.type === 'locked' && t - lockedAt > 150) { lockedAt = t; toast(!game.missing().length ? 'Defeat Bad Santa to open the portal' : `The portal is sealed. Missing: ${game.missing().map((k) => NAME[k]).join(', ')}`); }
  if (['hurt', 'respawn', 'symbol', 'checkpoint', 'die', 'heart'].includes(e.type)) hud();
  if (e.type === 'exit') levelDone();
}
function update() {
  if (paused) return;
  t++;
  if (aura) aura--; if (firing) firing--; if (shake) shake--;
  for (const q of particles) { q.x += q.vx; q.y += q.vy; q.vy += 0.08; q.life--; }
  particles = particles.filter((q) => q.life > 0);
  if (party && --party % 22 === 0) {
    burst(cam + (0.1 + Math.random() * 0.8) * vw, 30 + Math.random() * 110, Object.values(art.COLORS)[Math.floor(Math.random() * 4)], 45);
    play('flake');
  }
  if (!game) { cam = Math.min(cam + 0.5, scene.width * TILE - vw); return; }
  for (const e of game.step(input)) { if (!game) break; handle(e); }
  if (!game) return;
  for (const h of scene.hints) if (!hinted.has(h) && game.p.x > h.x * TILE && t > 0 && game.time > 100) { hinted.add(h); toast(h.text, 3800); }
  const target = game.p.x + 7 - vw * 0.42 + game.p.dir * vw * 0.06;
  cam += (clampCam(target) - cam) * 0.09;
}
function render() {
  const w = buf.width, jolt = () => (shake ? Math.round((Math.random() - 0.5) * 4) : 0);
  const at = (o) => [(o.x + 0.5) * TILE, (o.y + 0.5) * TILE];
  art.begin(low, cam, jolt(), jolt());
  art.drawBackground(scene.theme, w);
  art.drawWater(w, t);
  art.drawTiles(scene, w);
  for (const k of scene.checkpoints) art.drawCheckpoint(k.x * TILE, k.y * TILE, !!game && k.x <= game.spawn.x, t);
  art.drawExit(scene.exit.x * TILE, scene.exit.y * TILE, !!game && game.open, t);
  if (game) {
    for (const f of game.flakes) if (!f.taken) art.drawFlake(...at(f), t);
    for (const k of scene.symbols) if (!game.collected.has(k.kind)) art.drawSymbol(k.kind, ...at(k), t);
    for (const e of game.enemies) if (e.alive) art.drawEnemy(e, t);
    for (const h of game.pickups) art.drawHeart(...at(h), t);
    if (game.boss) art.drawBoss(game.boss, t);
    for (const q of game.gifts) art.drawThrown(q);
    for (const q of game.shots) art.drawShot(q, t);
    if (!game.dead) art.drawHero(game.p, t, { inv: game.inv, firing: firing > 0, aura });
  }
  for (const q of particles) art.drawParticle(q);
  art.drawSnow(w, t);
  if (game?.boss?.hp > 0) art.drawBossBar(game.boss, BOSS.hp, w);
  c.fillStyle = '#100e20'; c.fillRect(0, 0, canvas.width, canvas.height);
  c.imageSmoothingEnabled = false;
  c.drawImage(buf, view.x, view.y, view.w, view.h);
}
let last = 0, acc = 0;
function frame(now) {
  acc += Math.min(100, now - last); last = now;
  while (acc >= 1000 / 60) { update(); acc -= 1000 / 60; }
  render(); requestAnimationFrame(frame);
}
progress.done ? showUnlock() : title();
requestAnimationFrame(frame);
