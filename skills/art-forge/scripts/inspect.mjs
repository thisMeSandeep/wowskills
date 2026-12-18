#!/usr/bin/env node
// Look at a render the way a reviewer would: whole, small, cropped, gridded,
// side by side, or as numbers.
import { load, save, crop, fit, guides, sheet, dominant } from './image.mjs';
import { oklab, rgbToHex } from './color.mjs';

const usage = `node inspect.mjs view IMAGE.png OUT.png [--size 768] [--crop x0,y0,x1,y1] [--grid thirds|golden|quarters|center] [--force]
node inspect.mjs sheet OUT.png IMAGE.png IMAGE.png ... [--size 480] [--force]
node inspect.mjs stats IMAGE.png

view   Fit the image (or a crop of it, in canvas fractions) to --size pixels on its long side.
       Shrinking averages pixels like a thumbnail; enlarging a crop keeps hard pixel edges.
sheet  Numbered tiles of several images, for comparing drafts or a series.
stats  JSON: lightness percentiles, edge density, the brightest region and dominant colours.`;

function options(args) {
  const opts = { files: [] };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--force') opts.force = true;
    else if (['--size', '--crop', '--grid'].includes(a)) { if (args[i + 1] === undefined) throw Error(a + ' needs a value'); opts[a.slice(2)] = args[++i]; }
    else if (a.startsWith('--')) throw Error('unknown option ' + a);
    else opts.files.push(a);
  }
  if (opts.size !== undefined && !(Number.isInteger(+opts.size) && +opts.size >= 16 && +opts.size <= 8192)) throw Error('--size must be a whole number from 16 to 8192');
  if (opts.crop !== undefined) {
    opts.crop = opts.crop.split(',').map(Number);
    if (opts.crop.length !== 4 || opts.crop.some(v => !Number.isFinite(v) || v < 0 || v > 1)) throw Error('--crop takes four fractions from 0 to 1: x0,y0,x1,y1');
  }
  return opts;
}

function stats(path) {
  const img = load(path), { width: w, height: h, data } = img, step = Math.max(1, Math.floor(Math.sqrt(w * h / 60000)));
  const L = (x, y) => { const o = (y * w + x) * 4; return oklab([data[o], data[o + 1], data[o + 2]])[0]; };
  const values = [];
  let edges = 0, opaque = 0, n = 0;
  for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
    n++;
    if (data[(y * w + x) * 4 + 3] < 128) continue;
    opaque++;
    const v = L(x, y); values.push([v, x, y]);
    if (x + 1 < w && Math.abs(L(x + 1, y) - v) > 0.06) edges++;
  }
  const sorted = values.map(v => v[0]).sort((a, b) => a - b), q = f => +(sorted[Math.min(sorted.length - 1, Math.floor(f * sorted.length))] ?? 0).toFixed(3);
  const top = values.sort((a, b) => b[0] - a[0]).slice(0, Math.max(1, Math.floor(values.length * 0.02)));
  const centre = [top.reduce((s, v) => s + v[1], 0) / top.length / w, top.reduce((s, v) => s + v[2], 0) / top.length / h].map(v => +v.toFixed(3));
  return {
    file: path, width: w, height: h, opaque: +(opaque / n).toFixed(3),
    lightness: { p5: q(0.05), p25: q(0.25), median: q(0.5), p75: q(0.75), p95: q(0.95) },
    edgeDensity: +(edges / Math.max(1, opaque)).toFixed(4),
    brightest: centre,
    colors: dominant(img, 8).map(c => ({ hex: rgbToHex(c.rgb), share: +c.share.toFixed(3), lightness: +oklab(c.rgb)[0].toFixed(3) }))
  };
}

try {
  const [command, ...rest] = process.argv.slice(2), o = options(rest);
  if (!command || command === '--help') console.log(usage);
  else if (command === 'view') {
    const [input, out] = o.files;
    if (!input || !out?.toLowerCase().endsWith('.png') || o.files.length > 2) throw Error('usage: ' + usage.split('\n')[0]);
    let img = load(input);
    if (o.crop) img = crop(img, o.crop);
    img = fit(img, +(o.size ?? 768));
    if (o.grid) guides(img, o.grid);
    save(img, out, o.force);
    console.log(JSON.stringify({ out, width: img.width, height: img.height }));
  } else if (command === 'sheet') {
    const [out, ...inputs] = o.files;
    if (!out?.toLowerCase().endsWith('.png') || !inputs.length) throw Error('usage: ' + usage.split('\n')[1]);
    const img = sheet(inputs.map(load), +(o.size ?? 480));
    save(img, out, o.force);
    console.log(JSON.stringify({ out, width: img.width, height: img.height, tiles: inputs.map((file, i) => ({ tile: i + 1, file })) }));
  } else if (command === 'stats') {
    if (o.files.length !== 1) throw Error('usage: ' + usage.split('\n')[2]);
    console.log(JSON.stringify(stats(o.files[0]), null, 1));
  } else throw Error(`unknown command "${command}"\n` + usage);
} catch (err) {
  console.error('Art Forge:', err.code === 'EEXIST' ? 'output already exists; choose a new name or pass --force' : err.message);
  process.exitCode = 1;
}
