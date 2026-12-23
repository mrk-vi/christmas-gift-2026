#!/usr/bin/env node
// Builds fonts/goblin.ttf from the hand-drawn 5-pixel-wide glyphs below. Usage: node scripts/make-font.mjs
// Each character of a glyph is one row, top to bottom: a base-32 digit whose 5 bits are the pixels.
// Rows 1-7 stand above the baseline, rows 8-9 hang below it.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const G = {
  A: 'ehhvhhh', B: 'uhhuhhu', C: 'ehggghe', D: 'uhhhhhu', E: 'vgguggv', F: 'vgguggg', G: 'ehgnhhe', H: 'hhhvhhh', I: 'e44444e', J: '72222ic', K: 'hikokih', L: 'ggggggv', M: 'hrllhhh',
  N: 'hhpljhh', O: 'ehhhhhe', P: 'uhhuggg', Q: 'ehhhlid', R: 'uhhukih', S: 'fgge11u', T: 'v444444', U: 'hhhhhhe', V: 'hhhhha4', W: 'hhhllla', X: 'hha4ahh', Y: 'hhha444', Z: 'v1248gv',
  0: 'ehjlphe', 1: '4c4444e', 2: 'eh1248v', 3: 'v2421he', 4: '26aiv22', 5: 'vgu11he', 6: '68guhhe', 7: 'v124888', 8: 'ehhehhe', 9: 'ehhf12c',
  a: '00e1fhf', b: 'ggmphhu', c: '00egghe', d: '11djhhf', e: '00ehvge', f: '698s888', g: '00fhhhf1e', h: 'ggmphhh', i: '40c444e', j: '2062222ic', k: 'ggikoki', l: 'c44444e', m: '00qllhh',
  n: '00mphhh', o: '00ehhhe', p: '00uhhhugg', q: '00fhhhf11', r: '00mpggg', s: '00fge1u', t: '88s8896', u: '00hhhjd', v: '00hhha4', w: '00hhlla', x: '00ha4ah', y: '00hhhhf1e', z: '00v248v',
  ' ': '', '!': '4444404', '"': 'aaa', '#': 'aavavaa', $: '4fke5u4', '%': 'op248j3', '&': 'cik8lid', "'": '448', '(': '2488842', ')': '8422248', '*': '04lel4', '+': '044v44',
  ',': '00000c48', '-': '000e', '.': '00000cc', '/': '01248g', ':': '0cc0cc', ';': '0cc0c48', '<': '248g842', '=': '00v0v', '>': '8421248', '?': 'eh12404', '@': 'ehnlnge',
  '[': 'e88888e', '\\': '0g8421', ']': 'e22222e', '^': '4ah', _: '000000v', '`': '842', '{': '6448446', '|': '4444444', '}': 'c44244c', '~': '008l2',
  à: '84e1fhf', è: '84ehvge', é: '24ehvge', ì: '84c444e', ò: '84ehhhe', ù: '84hhhjd', È: '84vgugv', É: '24vgugv', À: '84ehvhh', Ì: '84e444e', Ò: '84ehhhe', Ù: '84hhhhe', '’': '448', '♥': '0avve4', '♡': '0alha4', '◀': '017v71', '▶': '0gsvsg',
};
const PX = 100, EM = 1000, ASC = 800, DESC = 200;

function outline(rows) {
  const lit = [...rows].map((ch) => parseInt(ch, 32)), used = lit.reduce((a, b) => a | b, 0);
  if (!used) return { width: 4 * PX, boxes: [] };
  const left = 4 - Math.floor(Math.log2(used)), right = 4 - Math.log2(used & -used), boxes = [];
  lit.forEach((bits, y) => {
    for (let x = left; x <= right; x++) {
      if (!((bits >> (4 - x)) & 1)) continue;
      const from = x; while (x < right && (bits >> (3 - x)) & 1) x++;
      boxes.push([(from - left) * PX, (6 - y) * PX, (x + 1 - left) * PX, (7 - y) * PX]); // x0 y0 x1 y1
    }
  });
  return { width: (right - left + 2) * PX, boxes };
}
const u16 = (...v) => Buffer.from(v.flatMap((n) => [(n >> 8) & 255, n & 255]));
const u32 = (...v) => Buffer.concat(v.map((n) => { const b = Buffer.alloc(4); b.writeUInt32BE(n >>> 0); return b; }));
const cat = (...b) => Buffer.concat(b);

const chars = Object.keys(G).sort((a, b) => a.codePointAt(0) - b.codePointAt(0));
const glyphs = [{ width: 600, boxes: [[0, 0, 500, 100], [0, 600, 500, 700], [0, 100, 100, 600], [400, 100, 500, 600]] }, ...chars.map((c) => outline(G[c]))];
const bounds = (boxes) => [Math.min(...boxes.map((b) => b[0])), Math.min(...boxes.map((b) => b[1])), Math.max(...boxes.map((b) => b[2])), Math.max(...boxes.map((b) => b[3]))];
const glyf = glyphs.map(({ boxes }) => {
  if (!boxes.length) return Buffer.alloc(0);
  const points = boxes.flatMap(([a, b, c, d]) => [[a, b], [a, d], [c, d], [c, b]]); // clockwise
  const delta = (k) => u16(...points.map((p, i) => p[k] - (i ? points[i - 1][k] : 0)));
  const g = cat(u16(boxes.length, ...bounds(boxes)), u16(...boxes.map((_, i) => i * 4 + 3)), u16(0), Buffer.alloc(points.length, 1), delta(0), delta(1));
  return cat(g, Buffer.alloc((4 - (g.length % 4)) % 4));
});
let offset = 0;
const loca = u32(0, ...glyf.map((g) => (offset += g.length)));
const box = bounds(glyphs.flatMap((g) => g.boxes)), widest = Math.max(...glyphs.map((g) => g.width));
const codes = chars.map((c) => c.codePointAt(0)), seg = codes.length + 1, pow = 2 ** Math.floor(Math.log2(seg));
const sub = cat(u16(seg * 2, pow * 2, Math.log2(pow), seg * 2 - pow * 2), u16(...codes, 0xffff), u16(0), u16(...codes, 0xffff), u16(...codes.map((c, i) => i + 1 - c), 1), u16(...new Array(seg).fill(0)));
const names = [[1, 'Goblin'], [2, 'Regular'], [3, 'Goblin 1'], [4, 'Goblin'], [5, 'Version 1.0'], [6, 'Goblin']].map(([id, s]) => [id, Buffer.from(s, 'utf16le').swap16()]);
let nameAt = 0;
const tables = {
  'OS/2': cat(u16(4, 500, 400, 5, 0, 650, 600, 0, 75, 650, 600, 0, 350, 50, 300, 0), Buffer.alloc(10), u32(1, 0, 0, 0), Buffer.from('GBLN'), u16(64, codes[0], codes.at(-1), ASC, -DESC, 0, ASC, DESC), u32(1, 0), u16(500, 700, 0, 32, 1)),
  cmap: cat(u16(0, 1, 3, 1), u32(12), u16(4, sub.length + 6, 0), sub),
  glyf: cat(...glyf),
  head: cat(u32(0x10000, 0x10000, 0, 0x5f0f3cf5), u16(3, EM), Buffer.alloc(16), u16(...box, 0, 8, 2, 1, 0)),
  hhea: cat(u32(0x10000), u16(ASC, -DESC, 0, widest, 0, 0, box[2], 1, 0, 0, 0, 0, 0, 0, 0, glyphs.length)),
  hmtx: cat(...glyphs.map((g) => u16(g.width, 0))),
  loca,
  maxp: cat(u32(0x10000), u16(glyphs.length, Math.max(...glyphs.map((g) => g.boxes.length * 4)), Math.max(...glyphs.map((g) => g.boxes.length)), 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0)),
  name: cat(u16(0, names.length, 6 + names.length * 12), ...names.map(([id, b]) => { const r = u16(3, 1, 0x409, id, b.length, nameAt); nameAt += b.length; return r; }), ...names.map((n) => n[1])),
  post: cat(u32(0x30000, 0), u16(-100, 50), u32(0, 0, 0, 0, 0)),
};
const checksum = (b) => { const p = cat(b, Buffer.alloc((4 - (b.length % 4)) % 4)); let s = 0; for (let i = 0; i < p.length; i += 4) s = (s + p.readUInt32BE(i)) >>> 0; return s; };
const tags = Object.keys(tables), top = 2 ** Math.floor(Math.log2(tags.length));
let at = 12 + tags.length * 16;
const directory = [], body = [];
for (const tag of tags) {
  const b = tables[tag], pad = (4 - (b.length % 4)) % 4;
  directory.push(cat(Buffer.from(tag), u32(checksum(b), at, b.length))); body.push(b, Buffer.alloc(pad)); at += b.length + pad;
}
const font = cat(u32(0x10000), u16(tags.length, top * 16, Math.log2(top), (tags.length - top) * 16), ...directory, ...body);
const headAt = font.indexOf(directory[tags.indexOf('head')]);
font.writeUInt32BE((0xb1b0afba - checksum(font)) >>> 0, font.readUInt32BE(headAt + 8) + 8);
const out = join(dirname(fileURLToPath(import.meta.url)), '../fonts');
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'goblin.ttf'), font);
console.log(`fonts/goblin.ttf: ${glyphs.length} glyphs, ${font.length} bytes`);
