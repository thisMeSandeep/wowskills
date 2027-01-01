import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { check } from '../skills/teach-me/scripts/check.mjs';
import { lessonOf, page } from '../skills/teach-me/scripts/build.mjs';

const skill = fileURLToPath(new URL('../skills/teach-me/', import.meta.url)), examples = join(skill, 'assets/examples');
const warn = body => check(`<h1>T</h1>${body}`).warnings.join('\n'), fail = body => check(`<h1>T</h1>${body}`).errors.join('\n');

test('bundled lessons and the diagram in the guide pass their own checks', () => {
  for (const f of readdirSync(examples)) { const r = check(readFileSync(join(examples, f), 'utf8')); assert.deepEqual([r.errors, r.warnings], [[], []], f); }
  const figure = readFileSync(join(skill, 'references/page.md'), 'utf8').match(/```html\n([\s\S]*?)```/)[1];
  assert.equal(fail(figure) + warn(figure), '');
});

test('writing that is hard to follow is reported', () => {
  assert.match(warn('<p>The server keeps writing. That’s the whole trick.</p>'), /stock phrase "That's the whole"/);
  assert.match(warn('<p>It stays open. No new request. No polling. Messages arrive.</p>'), /4 short sentences in a row/);
  assert.match(warn('<p>Think of it like a phone line between two houses.</p>'), /analogy/);
  assert.match(warn('<p>This is not just a cache for pages.</p>'), /contrast/);
  assert.match(warn('<p>The server waits — then it answers.</p>'), /1 dashes/);
  assert.match(warn('<p>The CDN stores a copy.</p>'), /CDN/);
  assert.doesNotMatch(warn('<p>A Content Delivery Network (CDN) stores a copy, and the CDN is near the reader.</p>'), /CDN/);
  assert.equal(warn('<p>Run <code>a — b</code> first.</p><pre><code>That\'s it — done</code></pre>'), '');
});

test('broken structure stops the build', () => {
  assert.match(check('<p>x</p>').errors[0], /exactly one <h1>/);
  assert.match(fail('<p>a <strong>b</p>'), /does not close <strong>/);
  assert.match(fail('<pre><code>const a = <div>;</code></pre>'), /&lt;/);
  assert.match(fail('<script>1</script>'), /not allowed/);
  assert.match(fail('<img src="https://example.com/a.png">'), /offline/);
});

test('labels that do not fit a picture are reported', () => {
  const svg = s => `<svg viewBox="0 0 680 100" aria-label="x">${s}</svg>`;
  assert.match(warn(svg('<rect x="0" y="0" width="60" height="40"/><text class="mid" x="30" y="25">A very long label</text>')), /wider than its box/);
  assert.match(warn(svg('<text x="640" y="25">Outside the edge</text>')), /outside the picture/);
  assert.match(warn(svg('<text x="0" y="25">First</text><text x="10" y="28">Second</text>')), /overlaps/);
});

test('a page is complete, offline and can be built again from itself', () => {
  const lesson = '<h1>Cats &amp; $& dogs</h1>\n<table><tbody><tr><td>$1</td></tr></tbody></table>', html = page(lesson);
  assert.match(html, /<title>Cats &amp; \$&amp; dogs<\/title>/); assert.match(html, /<td>\$1<\/td>/); assert.doesNotMatch(html, /\{\{|(?:src|href)="http/);
  assert.equal(page(lessonOf(html)), html);
});

test('the command writes a page and protects existing files', () => {
  const dir = mkdtempSync(join(tmpdir(), 'teach-test-')), out = join(dir, 'a.html');
  const run = (...a) => spawnSync(process.execPath, [join(skill, 'scripts/build.mjs'), ...a], { encoding: 'utf8' });
  try {
    const src = join(examples, 'inflation.html');
    assert.equal(JSON.parse(run(src, out).stdout).pictures, 1);
    assert.match(run(src, out).stderr, /already exists/);
    assert.equal(run(out, out, '--force').status, 0);
    writeFileSync(join(dir, 'bad.html'), '<p>x</p>'); assert.equal(run(join(dir, 'bad.html')).status, 1);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
