#!/usr/bin/env node
// Render one scene with several seeds and lay them out as a numbered contact
// sheet, so the best variation can be chosen by eye.
import { readFileSync } from 'node:fs';
import { render } from './scene.mjs';
import { save, sheet } from './image.mjs';
import { layerSeed } from './noise.mjs';

const usage = `node variants.mjs SCENE.json SHEET.png [--count 6] [--from SEED] [--seeds 4,18,96] [--layer INDEX] [--size 360] [--force]

Changes the scene seed (or, with --layer, only that layer's seed) and renders each variation at
full size before shrinking it into a tile. Seeds run from --from (default: the scene seed) upward.
Prints which seed each numbered tile used and its warning count.`;

try {
  const args = process.argv.slice(2), files = [], o = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--force') o.force = true;
    else if (args[i] === '--help') o.help = true;
    else if (['--count', '--from', '--seeds', '--layer', '--size'].includes(args[i])) o[args[i].slice(2)] = args[++i];
    else if (args[i].startsWith('--')) throw Error('unknown option ' + args[i]);
    else files.push(args[i]);
  }
  if (o.help) { console.log(usage); process.exit(0); }
  const [input, out] = files;
  if (!input || !out?.toLowerCase().endsWith('.png') || files.length > 2) throw Error('usage: ' + usage.split('\n')[0]);
  const scene = JSON.parse(readFileSync(input, 'utf8'));
  const whole = (v, name, lo, hi) => { const n = Number(v); if (!Number.isInteger(n) || n < lo || n > hi) throw Error(`${name} must be a whole number from ${lo} to ${hi}`); return n; };
  const layer = o.layer === undefined ? undefined : whole(o.layer, '--layer', 0, (scene.layers?.length ?? 1) - 1);
  const base = layer === undefined ? scene.seed : scene.layers[layer].seed ?? layerSeed(scene.seed, layer);
  const seeds = o.seeds ? o.seeds.split(',').map(s => whole(s, '--seeds entry', 0, 4294967295))
    : Array.from({ length: whole(o.count ?? 6, '--count', 1, 64) }, (_, i) => (whole(o.from ?? base, '--from', 0, 4294967295) + i) >>> 0);
  const tiles = [], images = [];
  for (const seed of seeds) {
    const copy = structuredClone(scene);
    if (layer === undefined) copy.seed = seed; else copy.layers[layer].seed = seed;
    const r = render(copy), data = new Uint8Array(r.width * r.height * 4);
    for (let i = 0; i < r.width * r.height; i++) {
      for (let c = 0; c < 3; c++) data[i * 4 + c] = r.pixels[i * r.channels + c];
      data[i * 4 + 3] = r.channels === 4 ? r.pixels[i * 4 + 3] : 255;
    }
    images.push({ width: r.width, height: r.height, data });
    tiles.push({ tile: tiles.length + 1, seed, warnings: r.warnings.length });
  }
  const img = sheet(images, whole(o.size ?? 360, '--size', 32, 2048));
  save(img, out, o.force);
  console.log(JSON.stringify({ out, varied: layer === undefined ? 'scene seed' : `layers[${layer}].seed`, tiles }, null, 1));
} catch (err) {
  console.error('Art Forge:', err.code === 'EEXIST' ? 'output already exists; choose a new name or pass --force' : err.message);
  process.exitCode = 1;
}
