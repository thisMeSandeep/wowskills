#!/usr/bin/env node
import fs from 'node:fs';
import { checkClutter, checkSource, checkStructure, EDGE_TYPES } from './graph.mjs';

const HELP = `Usage: node build.mjs graph.json map.html --root REPO [--no-source] [--force]

Verifies the graph against the source, then writes one self-contained HTML file.
  --no-source  leave quoted code and surrounding lines out of the page
  --force      replace an existing output file`;

// A few lines around each citation, so a reader can confirm a claim without opening the file.
function snippets(g, root) {
  const out = {}, cache = new Map();
  const add = (file, o) => {
    if (!file || !o.line) return;
    if (!cache.has(file)) cache.set(file, fs.readFileSync(`${root}/${file}`, 'utf8').split('\n'));
    const lines = cache.get(file), end = Math.min(o.endLine ?? o.line, o.line + 15, lines.length), from = Math.max(1, o.line - 1), to = Math.min(lines.length, Math.max(end, o.line + 2));
    out[`${file}:${o.line}`] = { from, hit: [o.line, end], lines: lines.slice(from - 1, to).map(l => l.length > 240 ? l.slice(0, 240) + ' …' : l) };
  };
  for (const n of g.nodes) add(n.file, n);
  for (const x of [...(g.edges ?? []), ...(g.flows ?? []).flatMap(f => f.steps)]) for (const e of x.evidence ?? []) add(e.file, e);
  return out;
}

try {
  const args = process.argv.slice(2), flags = new Set(), pos = []; let root;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--root') root = args[++i];
    else if (['--no-source', '--force', '--help'].includes(args[i])) flags.add(args[i]);
    else if (args[i].startsWith('--')) throw new Error(`Unknown option ${args[i]}`);
    else pos.push(args[i]);
  }
  if (flags.has('--help') || !args.length) console.log(HELP);
  else {
    const [input, output] = pos;
    if (pos.length !== 2 || !root) throw new Error('Give graph.json, an output .html path and --root REPO');
    if (!/\.html?$/i.test(output)) throw new Error('The output must end in .html');
    const g = JSON.parse(fs.readFileSync(input, 'utf8')), s = checkStructure(g);
    if (!s.errors.length) s.errors.push(...checkSource(g, root).errors);
    if (s.errors.length) throw new Error(`${s.errors.length} problem(s); nothing was written. Run check.mjs for the full list.\n  ${s.errors.slice(0, 8).join('\n  ')}`);
    g.meta.generated ??= new Date().toISOString().slice(0, 10);
    const data = { ...g, edgeTypes: EDGE_TYPES, snippets: {} };
    if (!flags.has('--no-source')) data.snippets = snippets(g, root);
    else {
      data.nodes = g.nodes.map(({ text, ...n }) => ({ ...n, ...(n.members && { members: n.members.map(({ text: _, ...m }) => m) }) }));
      const strip = x => ({ ...x, ...(x.evidence && { evidence: x.evidence.map(({ text, ...e }) => e) }) });
      data.edges = (g.edges ?? []).map(strip); data.flows = (g.flows ?? []).map(f => ({ ...f, steps: f.steps.map(strip) }));
    }
    const json = JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    const title = g.meta.title.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
    const html = fs.readFileSync(new URL('../assets/template.html', import.meta.url), 'utf8').replace('__TITLE__', () => title).replace('__GRAPH__', () => json);
    fs.writeFileSync(output, html, { flag: flags.has('--force') ? 'w' : 'wx' });
    console.log(JSON.stringify({ output, bytes: Buffer.byteLength(html), nodes: g.nodes.length, edges: g.edges?.length ?? 0, flows: g.flows?.length ?? 0, sourceIncluded: !flags.has('--no-source'), warnings: s.warnings, clutter: checkClutter(g) }, null, 2));
  }
} catch (e) { console.error(`Error: ${e.code === 'EEXIST' ? `${e.path} already exists. Choose another name or pass --force` : e.message}`); process.exitCode = 1; }
