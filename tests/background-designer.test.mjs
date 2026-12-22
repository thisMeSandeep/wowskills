import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { crc32, deflateSync } from 'node:zlib';
import { contrast, fromOklch, hex, toHex, toOklch } from '../skills/background-designer/scripts/color.mjs';
import { measure } from '../skills/background-designer/scripts/check.mjs';
import { describe, faults, ramp } from '../skills/background-designer/scripts/palette.mjs';
import { readPng } from '../skills/background-designer/scripts/png.mjs';

const skill = fileURLToPath(new URL('../skills/background-designer/', import.meta.url));
// Writes an RGB PNG, using a different row filter on each line.
function png(w, h, at) {
  const px = Buffer.alloc(w * h * 3), raw = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px.set(at(x, y), (y * w + x) * 3);
  const get = (x, y) => x < 0 || y < 0 ? 0 : px[y * w * 3 + x];
  for (let y = 0; y < h; y++) { const f = y % 5; raw.push(f); for (let x = 0; x < w * 3; x++) { const a = get(x - 3, y), b = get(x, y - 1), c = x < 3 ? 0 : get(x - 3, y - 1), p = a + b - c, d = [a, b, c].map(v => Math.abs(p - v)), best = d[0] <= d[1] && d[0] <= d[2] ? a : d[1] <= d[2] ? b : c; raw.push((get(x, y) - [0, a, b, (a + b) >> 1, best][f]) & 255); } }
  const chunk = (k, d) => { const b = Buffer.concat([Buffer.from(k), d]), n = Buffer.alloc(4), c = Buffer.alloc(4); n.writeUInt32BE(d.length); c.writeUInt32BE(crc(b)); return Buffer.concat([n, b, c]); };
  const head = Buffer.alloc(13); head.writeUInt32BE(w); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(Buffer.from(raw))), chunk('IEND', Buffer.alloc(0))]);
}
const crc = b => crc32 ? crc32(b) : 0;   // the reader does not use it

test('colour maths matches known values and survives a round trip', () => {
  assert.equal(contrast([0, 0, 0], [255, 255, 255]), 21); assert.ok(Math.abs(contrast(hex('#2563EB'), [255, 255, 255]) - 5.17) < .01);
  for (const c of ['#93C5FD', '#D8C8FF', '#14532A', '#808080']) assert.equal(toHex(fromOklch(toOklch(hex(c)))), c);
  assert.throws(() => hex('blue'), /not a colour/);
});

test('ramps keep the given colour and get darker at every step', () => {
  for (const c of ['#93C5FD', '#E4572E', '#F9E784', '#18181B', '#FFFFFF', '#000000']) { const r = ramp(c); assert.equal(r.find(s => s.base).hex, c); assert.deepEqual(faults(r).filter(f => /not darker/.test(f)), [], c); }
  assert.deepEqual(faults([{ name: 200, hex: '#A7FAD2' }, { name: 300, hex: '#B6F7D4' }]), ['300 is not darker than 200']);
});

test('the palettes in the guide are in order, and their white text claims are true', () => {
  const rows = readFileSync(join(skill, 'references/colour.md'), 'utf8').split('\n').filter(l => /^\| (\d+|ink|Lightest) ?/.test(l)).map(l => l.split('|').slice(1, -1).map(c => c.trim().replaceAll('`', '')));
  const steps = rows.filter(r => /^\d+$/.test(r[0])), ink = rows.find(r => r[0] === 'ink'), first = rows.find(r => r[0].startsWith('Lightest')); assert.equal(steps.length, 10);
  for (let i = 1; i <= 5; i++) {
    const list = steps.map(r => ({ name: r[0], hex: r[i] })), d = describe(list); assert.deepEqual(faults(list), []);
    assert.equal(d.find(s => s.whiteText >= 4.5).name, first[i]); for (const s of list.slice(0, 4)) assert.ok(contrast(hex(ink[i]), hex(s.hex)) >= 7, s.hex);
  }
});

test('measuring finds low contrast and busy areas, and only inside the area', () => {
  const image = readPng(png(200, 100, (x, y) => x < 100 ? [20, 40, 120] : (x >> 2) + (y >> 2) & 1 ? [255, 255, 255] : [20, 40, 120]));
  const left = measure(image, '#fff', { area: [0, 0, .5, 1] }), right = measure(image, '#fff', { area: [.5, 0, 1, 1] });
  assert.equal(left.readable, true); assert.equal(left.average, '#142878'); assert.equal(left.detail, 0);
  assert.equal(right.contrast.lowest, 1); assert.equal(right.warnings.length, 2);
});

test('the command reports problems through its exit code and rejects bad input', t => {
  const dir = mkdtempSync(join(tmpdir(), 'bg ')); t.after(() => rmSync(dir, { recursive: true })); const file = join(dir, 'a.png'), run = (...a) => spawnSync(process.execPath, [join(skill, 'scripts/check.mjs'), ...a], { encoding: 'utf8' });
  writeFileSync(file, png(20, 20, () => [255, 255, 255]));
  assert.equal(run(file, '--text', '#111').status, 0); assert.equal(run(file, '--text', '#eee').status, 2);
  for (const a of [[file], [file, '--text', 'red'], [file, '--text', '#111', '--area', '1,0,0,1'], [join(skill, 'SKILL.md'), '--text', '#111']]) { const r = run(...a); assert.equal(r.status, 1); assert.match(r.stderr, /^Error: /); }
});

test('links resolve and the example pages are self-contained', () => {
  for (const f of ['SKILL.md', ...readdirSync(join(skill, 'references')).map(n => 'references/' + n)]) for (const [, l] of readFileSync(join(skill, f), 'utf8').matchAll(/\]\(([^)#]+)\)/g)) assert.ok(existsSync(join(skill, dirname(f), l)), `${f}: ${l}`);
  for (const f of readdirSync(join(skill, 'assets/examples'))) { const t = readFileSync(join(skill, 'assets/examples', f), 'utf8'); assert.doesNotMatch(t, /(?:src|href)="(?!#)|@import/); assert.match(t, /aria-hidden="true"/); }
});
