#!/usr/bin/env node
// Browsers may keep old files for minutes after a release. This writes a version, computed from the
// contents, next to every file name used by index.html, so a plain reload always gets matching files.
// Usage: node scripts/stamp.mjs   (run before every commit; the tests check it)
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(root, f), 'utf8');

export function stamped() {
  const modules = readdirSync(join(root, 'game')).filter((f) => f.endsWith('.js')).sort();
  const clean = read('style.css').replace(/goblin\.ttf(\?v=\w+)?/, 'goblin.ttf'), hash = createHash('sha256').update(clean).update(readFileSync(join(root, 'fonts/goblin.ttf')));
  for (const f of modules) hash.update(f).update(read(`game/${f}`));
  const v = hash.digest('hex').slice(0, 10);
  const map = JSON.stringify({ imports: Object.fromEntries(modules.map((f) => [`./game/${f}`, `./game/${f}?v=${v}`])) });
  const html = read('index.html').replace(/<script type="importmap">.*?<\/script>\n/s, '')
    .replace(/style\.css(\?v=\w+)?/, `style.css?v=${v}`).replace(/game\/main\.js(\?v=\w+)?"/, `game/main.js?v=${v}"`)
    .replace('</head>', `<script type="importmap">${map}</script>\n</head>`);
  return { 'index.html': html, 'style.css': clean.replace('goblin.ttf', `goblin.ttf?v=${v}`), version: v };
}
export const isCurrent = () => { const s = stamped(); return read('index.html') === s['index.html'] && read('style.css') === s['style.css']; };
export function stamp() { const s = stamped(); for (const f of ['index.html', 'style.css']) writeFileSync(join(root, f), s[f]); return s.version; }
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(`Version ${stamp()}`);
