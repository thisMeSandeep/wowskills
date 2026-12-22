import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractImports } from '../skills/codebase-visualiser/scripts/languages.mjs';
import { cycles, importGraph, loadRepo, run } from '../skills/codebase-visualiser/scripts/scan.mjs';
import { checkClutter, checkImports, checkSource, checkStructure } from '../skills/codebase-visualiser/scripts/graph.mjs';

const skill = fileURLToPath(new URL('../skills/codebase-visualiser/', import.meta.url));
const example = () => JSON.parse(readFileSync(join(skill, 'assets/example.json'), 'utf8'));
const cli = (name, ...args) => spawnSync(process.execPath, [join(skill, 'scripts', name), ...args], { encoding: 'utf8' });
function repo(t, files) {
  const root = mkdtempSync(join(tmpdir(), 'cv-')); t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const [f, text] of Object.entries(files)) { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text); }
  return root;
}
const links = root => importGraph(loadRepo(root)).edges.map(e => `${e.from}:${e.line}>${e.to}`).sort();

test('imports resolve across languages, with line numbers', t => {
  const root = repo(t, {
    'web/tsconfig.json': '{ // comment\n "compilerOptions": { "paths": { "@/*": ["./src/*"], }, }, }',
    'web/src/a.ts': "const glob = 'src/**/*.ts';\nimport {\n  b,\n} from '@/b';\nimport type { C } from './c.js';\n// import './ghost';\nconst d = await import('./d');\nimport { x } from '@acme/lib';\n",
    'web/src/b.ts': '', 'web/src/c.ts': '', 'web/src/d/index.tsx': '', 'web/src/ghost.ts': '',
    'lib/package.json': '{"name":"@acme/lib","main":"dist/index.js"}', 'lib/src/index.ts': '',
    'py/app/__init__.py': '', 'py/app/main.py': 'from . import models\nfrom .db import (\n  connect,\n)\nfrom app.util import x\nimport os\n', 'py/app/models.py': '', 'py/app/db.py': '', 'py/app/util.py': '',
    'go/go.mod': 'module example.com/shop\n', 'go/main.go': 'package main\nimport (\n  "fmt"\n  db "example.com/shop/internal/db"\n)\n', 'go/internal/db/db.go': 'package db\n',
    'j/src/com/x/A.java': 'package com.x;\nimport com.x.y.B;\n', 'j/src/com/x/y/B.java': 'package com.x.y;\n',
    'rs/src/main.rs': 'mod net;\nuse crate::net::http::Client;\n', 'rs/src/net/mod.rs': 'pub mod http;\n', 'rs/src/net/http.rs': 'use super::super::net;\n',
    'rb/a.rb': "require_relative 'b'\n", 'rb/b.rb': '', 'c/a.c': '#include <stdio.h>\n#include "a.h"\n', 'c/a.h': '',
    'php/composer.json': '{"autoload":{"psr-4":{"App\\\\":"src/"}}}', 'php/src/A.php': '<?php\nuse App\\Db\\B;\n', 'php/src/Db/B.php': '',
    'node_modules/z/index.js': "import './y.js'", 'web/src/gen.ts': "// @generated\nimport './a';\n",
  });
  assert.deepEqual(links(root), [
    'c/a.c:2>c/a.h', 'go/main.go:4>go/internal/db/', 'j/src/com/x/A.java:2>j/src/com/x/y/B.java', 'php/src/A.php:2>php/src/Db/B.php',
    'py/app/main.py:1>py/app/models.py', 'py/app/main.py:2>py/app/db.py', 'py/app/main.py:5>py/app/util.py', 'rb/a.rb:1>rb/b.rb',
    'rs/src/main.rs:1>rs/src/net/mod.rs', 'rs/src/main.rs:2>rs/src/net/http.rs', 'rs/src/net/http.rs:1>rs/src/net/mod.rs', 'rs/src/net/mod.rs:1>rs/src/net/http.rs',
    'web/src/a.ts:4>web/src/b.ts', 'web/src/a.ts:5>web/src/c.ts', 'web/src/a.ts:7>web/src/d/index.tsx', 'web/src/a.ts:8>lib/src/index.ts',
  ]);
  assert.match(run(['overview', root]), /rs\/src\/net\/mod\.rs ⇄ rs\/src\/net\/http\.rs/);
});
test('survey commands find cycles, entry points and seams, and reject bad input', t => {
  assert.deepEqual(cycles([['a', 'b'], ['b', 'c'], ['c', 'a'], ['c', 'd'], ['e', 'e']].map(([from, to]) => ({ from, to }))).map(c => c.sort()), [['a', 'b', 'c'], ['e']]);
  assert.deepEqual(extractImports('a.txt', 'import "x"'), []);
  const root = repo(t, { 'server.js': "const app = express();\napp.get('/orders', list);\nqueue.publish('paid');\napp.listen(3000);\n", 'broken.js': "import './missing';\n" });
  const o = run(['overview', root, '--json']);
  assert.equal(o.entryPoints[0].file, 'server.js'); assert.deepEqual(o.unresolved, [{ from: 'broken.js', spec: './missing', line: 1 }]);
  const s = run(['seams', root, '--json']); assert.equal(s['http-route'][0].line, 2); assert.equal(s.queue[0].line, 3);
  for (const bad of [['deps', root], ['deps', root, 'nope.js'], ['outline', root, '../x'], ['what', root], ['overview', root, '--depth', '0'], ['overview', join(root, 'none')]]) assert.throws(() => run(bad));
});
test('the bundled example matches the scripts it describes', () => {
  const g = example(), s = checkStructure(g);
  assert.deepEqual(s.errors, []);
  assert.deepEqual(checkSource(g, skill).errors, [], 'run check.mjs --fix on assets/example.json after editing the scripts');
});
test('unsupported claims are rejected', t => {
  const root = repo(t, { 'a.js': "import { b } from './b.js';\n\nb();\nb();\n", 'b.js': 'export function b() {}\n' });
  const base = () => ({ version: 1, meta: { title: 'T', summary: 'S', coverage: 'All' }, nodes: [{ id: 'a', label: 'a', kind: 'file', summary: 'A.', file: 'a.js', entry: true }, { id: 'b', label: 'b', kind: 'file', summary: 'B.', file: 'b.js' }], edges: [{ from: 'a', to: 'b', type: 'calls', evidence: [{ file: 'a.js', text: 'b();', line: 3 }] }], views: [{ id: 'v', title: 'V', model: 'graph' }] });
  const structure = f => { const g = base(); f(g); return checkStructure(g).errors.join('\n'); }, source = f => { const g = base(); f(g.edges[0].evidence[0], g); return checkSource(g, root).errors.join('\n'); };
  assert.equal(structure(() => {}), ''); assert.equal(source(() => {}), '');
  assert.match(structure(g => delete g.edges[0].evidence), /need "evidence"/);
  assert.match(structure(g => { g.edges[0] = { from: 'a', to: 'b', type: 'calls', confidence: 'inferred' }; }), /need "why"/);
  assert.match(structure(g => g.edges[0].to = 'zzz'), /missing node/);
  assert.match(structure(g => g.edges[0].type = 'uses'), /unknown type/);
  assert.match(structure(g => { g.nodes[0].parent = 'b'; g.nodes[1].parent = 'a'; }), /loop/);
  assert.match(structure(g => g.nodes[1].parent = 'a'), /contains the other/);
  assert.match(structure(g => g.nodes[0].sumary = 'x'), /unknown field/);
  assert.match(structure(g => g.meta.sourceUrl = 'javascript:alert(1)//{file}'), /sourceUrl/);
  assert.match(source(e => e.text = 'c();'), /is not in a\.js/); assert.match(source(e => e.file = 'c.js'), /does not exist/);
  assert.match(source(e => e.file = '../../etc/hosts'), /root/); assert.match(source(e => delete e.line), /appears on lines 3, 4/); assert.match(source(e => e.line = 1), /on line 3/);
  assert.deepEqual(checkImports(base(), root), []); const g = base(); g.edges = []; assert.equal(checkImports(g, root).length, 1);
});
test('check --fix repairs lines, and build writes one safe page without overwriting', t => {
  const root = repo(t, { 'a.js': "// new first line\nconst html = '</script><script>alert(1)</script>';\nsend(html);\n" });
  const g = { version: 1, meta: { title: 'A <b> & $& map', summary: 'S', coverage: 'All' }, nodes: [{ id: 'a', label: '</script>', kind: 'file', summary: 'S.', file: 'a.js', line: 1, text: "const html = '</script><script>alert(1)</script>';", entry: true }, { id: 'x', label: 'x', kind: 'external', summary: 'X.' }], edges: [{ from: 'a', to: 'x', type: 'requests', evidence: [{ file: 'a.js', text: 'send(html);' }] }], views: [{ id: 'v', title: 'V', model: 'graph' }] };
  const input = join(root, 'g.json'), out = join(root, 'map.html'); writeFileSync(input, JSON.stringify(g));
  assert.equal(cli('build.mjs', input, out, '--root', root).status, 1); assert.equal(existsSync(out), false);
  assert.equal(cli('check.mjs', input, '--root', root, '--fix').status, 0);
  const fixed = JSON.parse(readFileSync(input, 'utf8')); assert.equal(fixed.nodes[0].line, 2); assert.equal(fixed.edges[0].evidence[0].line, 3);
  assert.equal(cli('build.mjs', input, out, '--root', root).status, 0);
  const html = readFileSync(out, 'utf8'); assert.equal(html.split('</script>').length, 3); assert.ok(html.includes('<title>A &lt;b&gt; &amp; $&amp; map</title>')); assert.doesNotMatch(html, /(?:src|href)="https?:|__GRAPH__|__TITLE__/);
  const data = JSON.parse(html.match(/id="graph">(.*?)<\/script>/s)[1]); assert.equal(data.nodes[0].label, '</script>'); assert.ok(data.snippets['a.js:3']);
  assert.match(cli('build.mjs', input, out, '--root', root).stderr, /already exists/);
  assert.equal(cli('build.mjs', input, out, '--root', root, '--no-source', '--force').status, 0); assert.ok(!readFileSync(out, 'utf8').includes('alert(1)'));
});
test('the skill runs from a copied folder whose path has spaces', t => {
  const root = repo(t, { 'x.txt': '' }), copy = join(root, 'my skills', 'codebase-visualiser'); cpSync(skill, copy, { recursive: true });
  const r = spawnSync(process.execPath, [join(copy, 'scripts/build.mjs'), join(copy, 'assets/example.json'), join(root, 'map.html'), '--root', copy], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr); assert.equal(spawnSync(process.execPath, [join(copy, 'scripts/scan.mjs'), 'overview', copy], { encoding: 'utf8' }).status, 0);
});

test('clutter is measured per picture, and minor edges do not count towards it', () => {
  const ids = ['a', 'b', 'c', 'd', 'e'], edges = ids.flatMap(from => ids.filter(to => to !== from).map(to => ({ from, to, type: 'calls' })));
  const g = { nodes: ids.map(id => ({ id, label: id, kind: 'module', summary: 'Part.' })), edges, views: [{ id: 'all', title: 'All', model: 'graph' }] };
  const out = checkClutter(g);
  assert.match(out[0], /view "all": draws 20 lines between 5 parts; aim for 8/);
  assert.match(out[1], /"a" \(8\)/);
  edges.slice(8).forEach(e => { e.minor = true; });
  assert.deepEqual(checkClutter(g), []);
  g.nodes.forEach(n => { n.label = 'index.ts'; });
  assert.match(checkClutter(g)[0], /5 nodes are called "index.ts"/);
});

test('clutter covers the inside of groups and wide flows', () => {
  const kids = Array.from({ length: 13 }, (_, i) => ({ id: `k${i}`, label: `k${i}`, kind: 'module', parent: 'top', summary: 'Part.' }));
  const g = { nodes: [{ id: 'top', label: 'Top', kind: 'app', summary: 'All.' }, ...kids], flows: [{ id: 'wide', steps: kids.slice(1).map((k, i) => ({ from: `k${i}`, to: k.id })) }] };
  const out = checkClutter(g).join('\n');
  assert.match(out, /inside "top": shows 13 parts/);
  assert.match(out, /flow "wide": has 13 participants/);
});

test('the bundled example is not cluttered', () => {
  assert.deepEqual(checkClutter(JSON.parse(readFileSync(join(skill, 'assets/example.json'), 'utf8'))), []);
});
