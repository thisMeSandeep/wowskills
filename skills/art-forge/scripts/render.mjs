#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { render } from './scene.mjs';
import { png } from './png.mjs';

const usage = 'node render.mjs SCENE.json OUTPUT.png [--force] [--layers]';
const args = process.argv.slice(2), flags = args.filter(a => a.startsWith('--')), [input, out] = args.filter(a => !a.startsWith('--'));
try {
  if (flags.includes('--help')) console.log(usage + `

Renders a scene to PNG and prints a JSON report. Act on every entry in "warnings".
  --force   overwrite OUTPUT.png if it exists
  --layers  add per-layer coverage to the report (pixels painted and still visible)`);
  else {
    if (!input || !out?.toLowerCase().endsWith('.png') || flags.some(f => f !== '--force' && f !== '--layers')) throw Error('usage: ' + usage);
    let scene;
    try { scene = JSON.parse(readFileSync(input, 'utf8')); }
    catch (e) { throw Error(e.code === 'ENOENT' ? `cannot find ${input}` : `${input} is not valid JSON: ${e.message}`); }
    const result = render(scene), { pixels, width, height, scale, channels } = result;
    const bytes = png(pixels, width, height, scale, channels);
    writeFileSync(out, bytes, { flag: flags.includes('--force') ? 'w' : 'wx' });
    const report = { out, width: width * scale, height: height * scale, seed: scene.seed, bytes: bytes.length, ms: result.ms, warnings: result.warnings };
    if (flags.includes('--layers')) report.layers = result.layers.map(r => ({
      index: r.index, type: r.type, ...(r.name ? { name: r.name } : {}),
      painted: +(r.painted / (width * height)).toFixed(4), visible: +(r.visible / (width * height)).toFixed(4)
    }));
    console.log(JSON.stringify(report, null, 1));
  }
} catch (err) {
  console.error('Art Forge:', err.code === 'EEXIST' ? `${out} already exists; choose a new name or pass --force` : err.message);
  process.exitCode = 1;
}
