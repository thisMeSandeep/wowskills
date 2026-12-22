#!/usr/bin/env node
// Measures whether text can be read on a finished background.
// check.mjs shot.png --text '#FFFFFF' [--area x0,y0,x1,y1] [--large]
import { readFileSync, realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { hex, luminance, ratio, toHex } from './color.mjs';
import { readPng } from './png.mjs';

export function measure({ w, h, rgb, clear }, text, { area = [0, 0, 1, 1], large = false } = {}) {
  const [x0, y0, x1, y1] = [area[0] * w, area[1] * h, area[2] * w, area[3] * h].map(Math.round), W = x1 - x0, H = y1 - y0; if (W < 4 || H < 4) throw new Error('the area is too small to measure');
  const t = luminance(hex(text)), lum = new Float64Array(W * H), sum = [0, 0, 0];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = ((y + y0) * w + x + x0) * 3, c = [rgb[i], rgb[i + 1], rgb[i + 2]]; lum[y * W + x] = luminance(c); for (let k = 0; k < 3; k++) sum[k] += c[k]; }
  const need = large ? 3 : 4.5, ratios = Float64Array.from(lum, v => ratio(v, t)).sort(), low = ratios[Math.floor(ratios.length * .01)];   // ignore the odd stray pixel
  // Detail: how much neighbouring blocks about the size of a letter stroke differ in lightness, 0 to 100.
  const S = Math.max(2, Math.round(w / 360)), cols = Math.floor(W / S), rows = Math.floor(H / S), cell = new Float64Array(cols * rows); let diff = 0, n = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { let v = 0; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) v += lum[(r * S + y) * W + c * S + x]; cell[r * cols + c] = 100 * Math.cbrt(v / S / S); }
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const v = cell[r * cols + c]; if (c) { diff += Math.abs(v - cell[r * cols + c - 1]); n++; } if (r) { diff += Math.abs(v - cell[(r - 1) * cols + c]); n++; } }
  const detail = n ? diff / n : 0, failing = ratios.findIndex(v => v >= need), share = failing < 0 ? 1 : failing / ratios.length, warnings = [];
  if (low < need) warnings.push(`contrast falls to ${Math.floor(low * 10) / 10}:1 and needs ${need}:1; ${Math.max(1, Math.round(share * 100))}% of the area is too close to the text colour`);
  if (detail > 2.5) warnings.push('the area is busy behind the text; calm it, or move the text to a quieter part');
  if (clear) warnings.push('the image has see-through pixels, which were measured without what is behind them; use a screenshot of the page');
  const round = v => Math.round(v * 10) / 10;
  return { average: toHex(sum.map(v => v / lum.length)), contrast: { lowest: Math.floor(low * 10) / 10, middle: round(ratios[ratios.length >> 1]), needed: need }, detail: round(detail), readable: !warnings.length, warnings };
}
export function main(argv) {
  let file, text, area, large = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--text') text = argv[++i]; else if (a === '--large') large = true;
    else if (a === '--area') { area = String(argv[++i]).split(',').map(Number); if (area.length !== 4 || area.some(v => !(v >= 0 && v <= 1)) || area[0] >= area[2] || area[1] >= area[3]) throw new Error('--area takes left,top,right,bottom as parts of the image, such as 0.2,0.2,0.8,0.6'); }
    else if (a.startsWith('--') || file) throw new Error(`unknown argument "${a}"`); else file = a;
  }
  if (!file || !text) throw new Error("usage: check.mjs shot.png --text '#FFFFFF' [--area 0.2,0.2,0.8,0.6] [--large]");
  return measure(readPng(readFileSync(file)), text, { area, large });
}
if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) try { const r = main(process.argv.slice(2)); console.log(JSON.stringify(r, null, 2)); if (!r.readable) process.exitCode = 2; } catch (e) { console.error(`Error: ${e.message}`); process.exitCode = 1; }
