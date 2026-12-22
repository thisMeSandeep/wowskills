#!/usr/bin/env node
import fs from 'node:fs';
import { checkClutter, checkImports, checkSource, checkStructure } from './graph.mjs';

const HELP = `Usage: node check.mjs graph.json --root REPO [--fix] [--json]

Checks the graph format, then confirms every file, line and quoted fragment against the source in REPO,
lists imports between mapped files that the map leaves out, and measures how crowded each picture is.
  --fix   fill in missing line numbers and repair drifted ones, saving graph.json
Exits 1 when there are errors.`;
try {
  const args = process.argv.slice(2), flags = new Set(), pos = []; let root;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--root') root = args[++i];
    else if (['--fix', '--json', '--help'].includes(args[i])) flags.add(args[i]);
    else if (args[i].startsWith('--')) throw new Error(`Unknown option ${args[i]}`);
    else pos.push(args[i]);
  }
  if (flags.has('--help') || !args.length) console.log(HELP);
  else {
    if (pos.length !== 1 || !root) throw new Error('Give one graph file and --root REPO');
    const original = fs.readFileSync(pos[0], 'utf8'), g = JSON.parse(original);
    let { errors, warnings } = checkStructure(g), fixed = [], claims = 0, missing = [], clutter = [];
    if (!errors.length) {
      const s = checkSource(g, root, { fix: flags.has('--fix') });
      ({ errors, fixed, claims } = s); warnings.push(...s.warnings); missing = checkImports(g, root); clutter = checkClutter(g);
      if (fixed.length) fs.writeFileSync(pos[0], JSON.stringify(g, null, /\n {4}"/.test(original) && !/\n {2}"/.test(original) ? 4 : 2) + '\n');
    }
    const stats = { nodes: g.nodes?.length, edges: g.edges?.length ?? 0, inferred: g.edges?.filter(e => e.confidence === 'inferred').length ?? 0, flows: g.flows?.length ?? 0, views: g.views?.length ?? 0, quotedClaims: claims };
    if (flags.has('--json')) console.log(JSON.stringify({ stats, errors, warnings, clutter, unmappedImports: missing, fixed }, null, 2));
    else {
      const show = (t, l) => l.length && console.log(`\n${t} (${l.length})\n${l.map(x => '  ' + x).join('\n')}`);
      console.log(Object.entries(stats).map(([k, v]) => `${k} ${v}`).join(', '));
      show('Errors', errors); show('Warnings', warnings); show('Clutter: fix before building, see references/design.md', clutter); show('Imports the map leaves out', missing); show('Lines updated', fixed);
      if (!errors.length) console.log('\nEvery quoted fragment was found in the source. This proves the quotes exist, not that they mean what the edge says.');
    }
    if (errors.length) process.exitCode = 1;
  }
} catch (e) { console.error(`Error: ${e.message}`); process.exitCode = 1; }
