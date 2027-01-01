import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { check } from '../skills/concept-visualiser/scripts/spec.mjs';
import { draw, page } from '../skills/concept-visualiser/scripts/render.mjs';
import { layout } from '../skills/concept-visualiser/scripts/layout.mjs';

const skill = fileURLToPath(new URL('../skills/concept-visualiser/', import.meta.url)), examples = join(skill, 'assets/examples');
const read = f => JSON.parse(readFileSync(join(examples, f), 'utf8'));
const base = { type: 'diagram', title: 'T', takeaway: 'K' };

// Enough of an XML check to catch an unclosed or crossed tag.
function wellFormed(svg) {
  const stack = []; let end = 0;
  for (const m of svg.matchAll(/<(\/?)([a-z]+)((?:\s+[\w:-]+="[^"<]*")*)\s*(\/?)>/gi)) {
    assert.doesNotMatch(svg.slice(end, m.index), /[<>]/, `broken tag near ${svg.slice(end, end + 80)}`); end = m.index + m[0].length;
    if (m[1]) assert.equal(stack.pop(), m[2]); else if (!m[4]) stack.push(m[2]);
  }
  assert.deepEqual(stack, []);
}

test('bundled examples and the examples in the guide draw without warnings', () => {
  const guide = [...readFileSync(join(skill, 'references/format.md'), 'utf8').matchAll(/```json\n([\s\S]*?)```/g)].map(m => JSON.parse(m[1]));
  for (const p of [...readdirSync(examples).map(read), ...guide]) {
    assert.deepEqual(check(p), { errors: [], warnings: [] }, p.title);
    for (const theme of ['light', 'dark', 'page']) { const r = draw(p, theme); assert.deepEqual(r.notes, [], p.title); assert.doesNotMatch(r.svg, /NaN|undefined|Infinity/); wellFormed(r.svg); }
    wellFormed(page(p).match(/<svg id="v"[\s\S]*?<\/g><\/svg>(?=\n<header)/)[0]);
  }
});

test('mistakes are reported with their place', () => {
  assert.match(check({ ...base, nodes: [{ id: 'a', label: 'A', colour: 'red' }] }).errors[0], /node "a": unknown field "colour"/);
  assert.match(check({ ...base, nodes: [{ id: 'a', label: 'A' }], edges: [{ from: 'a', to: 'b' }] }).errors[0], /"to" is not a node/);
  assert.match(check({ type: 'pie' }).errors[0], /type/);
  const many = Array.from({ length: 14 }, (_, i) => ({ id: `n${i}`, label: `N${i}` }));
  assert.match(check({ ...base, nodes: many }).warnings.join(), /14 nodes/);
  assert.doesNotMatch(check({ ...base, nodes: many }, { canvas: true }).warnings.join(), /14 nodes/);
});

test('arrows avoid boxes and boxes do not overlap, including loops, groups and long links', () => {
  const nodes = Array.from({ length: 10 }, (_, i) => ({ id: `n${i}`, label: `N${i}`, ...(i > 2 && i < 6 && { group: 'g' }) })), pairs = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 0], [0, 6], [2, 8]];
  for (const direction of ['right', 'down']) {
    const L = layout({ direction, nodes, groups: [{ id: 'g', label: 'Group' }], edges: pairs.map(([a, b]) => ({ from: `n${a}`, to: `n${b}` })) }, new Map(nodes.map(n => [n.id, { w: 200, h: 60 }]))), boxes = [...L.box];
    assert.equal(L.failed.length, 0); assert.equal(L.paths.size, pairs.length);
    boxes.forEach(([, a], i) => boxes.slice(i + 1).forEach(([, b]) => assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y)));
    for (const line of L.paths.values()) for (let i = 1; i < line.length; i++) for (const [, b] of boxes) {
      const [p, q] = [line[i - 1], line[i]];
      assert.ok(!(Math.max(p[0], q[0]) > b.x && Math.min(p[0], q[0]) < b.x + b.w && Math.max(p[1], q[1]) > b.y && Math.min(p[1], q[1]) < b.y + b.h), 'an arrow runs through a box');
    }
  }
});

test('text from the picture cannot become markup or script', () => {
  const p = { ...base, title: '</script><img src=x>', nodes: [{ id: 'a', label: '<b>A</b>' }, { id: 'b', label: 'B' }], edges: [{ from: 'a', to: 'b' }], steps: [{ title: '</script><script>alert(1)</script>', focus: ['a'] }] };
  const html = page(p); assert.doesNotMatch(html, /<img|<b>A|<script>alert/); assert.equal(html.match(/<\/script>/g).length, 1);
});

test('the command writes files, refuses to overwrite and rejects bad input', t => {
  const dir = mkdtempSync(join(tmpdir(), 'concept test ')); t.after(() => rmSync(dir, { recursive: true, force: true }));
  const run = (...a) => spawnSync(process.execPath, [join(skill, 'scripts/draw.mjs'), ...a], { encoding: 'utf8' }), svg = join(dir, 'a.svg'), html = join(dir, 'a.html');
  assert.equal(run(join(examples, 'ci-cd.json'), svg, html).status, 0); assert.ok(existsSync(svg) && existsSync(html));
  assert.match(run(join(examples, 'ci-cd.json'), svg).stderr, /already exists/);
  writeFileSync(join(dir, 'bad.json'), JSON.stringify({ ...base, nodes: [] })); const bad = run(join(dir, 'bad.json'), join(dir, 'b.svg'));
  assert.equal(bad.status, 1); assert.ok(!existsSync(join(dir, 'b.svg')));
});

test('a board puts pictures on one canvas without overlap, and steps through each', () => {
  const pictures = ['ci-cd.json', 'oauth-login.json', 'hash-map-resize.json', 'url-shortener.json'].map(read), p = { type: 'board', title: 'T', takeaway: 'K', pictures };
  assert.deepEqual(check(p), { errors: [], warnings: [] });
  const r = draw(p, 'page'); wellFormed(r.svg); assert.equal((r.body.match(/class="pic"/g)).length, 4);
  assert.deepEqual(r.steps.filter(s => s.section).map(s => s.pic), [0, 1, 2, 3]); assert.ok(r.steps.length > 8);
  assert.match(check({ ...p, pictures: [p, pictures[0]] }).errors[0], /pictures\[0\]: a board cannot hold/);
  assert.match(check({ ...p, pictures: [{ ...pictures[0], nodes: [{ id: 'a' }] }] }).errors.join(), /pictures\[0\]: node "a"/);
});

test('the page script is valid and a large diagram is laid out in reasonable time', () => {
  const nodes = Array.from({ length: 60 }, (_, i) => ({ id: `n${i}`, label: `N${i}` })), edges = nodes.slice(1).map((n, i) => ({ from: `n${i >> 1}`, to: n.id })), t = Date.now();
  const html = page({ ...base, nodes, edges }); assert.ok(Date.now() - t < 20000); new Function(html.match(/<script>([\s\S]*)<\/script>/)[1]);
});
