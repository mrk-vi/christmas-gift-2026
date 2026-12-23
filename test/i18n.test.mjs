import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { allText, tr, switchLanguage } from '../game/i18n.js';
import { LEVELS } from '../game/levels.js';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
test('Italian is the default and both languages are complete', () => {
  assert.equal(tr('start'), 'Inizia'); switchLanguage(); assert.equal(tr('start'), 'Start'); switchLanguage();
  assert.deepEqual(Object.keys(allText.en), Object.keys(allText.it));
  for (const k of Object.keys(allText.it)) assert.equal((allText.it[k].match(/\{\d\}/g) ?? []).length, (allText.en[k].match(/\{\d\}/g) ?? []).length, k);
});
test('every text used by the game exists', () => {
  const used = [...(read('game/main.js') + read('game/unlock.js')).matchAll(/tr\('(\w+)'/g)].map((m) => m[1]);
  for (const k of [...used, ...LEVELS.flatMap((l) => [l.name, ...l.hints.map((h) => h.text)])]) assert.ok(allText.it[k], k);
});
test('the pixel font covers every letter, capitals included', () => {
  const font = read('scripts/make-font.mjs'), has = (ch) => new RegExp(`(^|[\\s,{'"])${ch.replace(/[^\w]/g, '\\$&')}['"]?: '`, 'm').test(font);
  const letters = new Set(Object.values(allText).flatMap((t) => Object.values(t)).join('').replace(/<br>/g, '').match(/\p{L}/gu).flatMap((c) => [c, c.toUpperCase()]));
  for (const ch of letters) assert.ok(has(ch), ch);
});
