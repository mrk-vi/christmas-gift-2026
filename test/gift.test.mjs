import test from 'node:test';
import assert from 'node:assert/strict';
import { newKey, normalizeKey, seal, open } from '../game/crypto.js';
import { SEALED } from '../game/gift-data.js';

test('the right key opens the gift, however it is typed', async () => {
  const key = newKey(), gift = { code: 'TEST-CODE', message: 'héllo' }, sealed = await seal(gift, key);
  for (const k of [key, key.toLowerCase(), key.replaceAll('-', ' '), key.replaceAll('0', 'o').replaceAll('1', 'l')]) assert.deepEqual(await open(sealed, k), gift);
});
test('wrong or malformed keys fail', async () => {
  const sealed = await seal({ code: 'x', message: '' }, newKey());
  await assert.rejects(open(sealed, newKey()));
  await assert.rejects(open(sealed, 'short'));
  assert.equal(normalizeKey('https://example.com/'), null);
});
test('ciphertext never shows the secret or its length', async () => {
  const key = newKey(), a = await seal({ code: 'A', message: '' }, key), b = await seal({ code: 'A'.repeat(40), message: '' }, key);
  assert.equal(a.data.length, b.data.length); assert.notEqual(a.iv, b.iv);
});
test('the published gift file holds only ciphertext', () => assert.deepEqual(Object.keys(SEALED), ['iv', 'data']));
test('keys carry 260 bits and do not repeat', () => {
  const keys = Array.from({ length: 200 }, newKey);
  assert.equal(new Set(keys).size, 200);
  for (const k of keys) assert.match(k, /^([0-9A-HJKMNP-TV-Z]{4}-){12}[0-9A-HJKMNP-TV-Z]{4}$/);
});
