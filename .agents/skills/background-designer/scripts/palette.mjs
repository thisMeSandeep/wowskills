#!/usr/bin/env node
// palette.mjs ramp '#93C5FD'                 a ramp of background tones built around one colour
// palette.mjs check '#EEF6FF' '#DBEAFE' ...  checks that a ramp gets darker evenly, and what text each step can carry
import { realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { contrast, fromOklch, hex, toHex, toOklch } from './color.mjs';

const STEPS = [[50, .977, .16], [100, .95, .32], [200, .905, .6], [300, .845, .9], [400, .765, 1.12], [500, .685, 1.25], [600, .6, 1.28], [700, .51, 1.16], [800, .425, .95], [900, .345, .72], [950, .255, .5]];
const WHITE = [255, 255, 255], r2 = v => Math.floor(v * 100) / 100;
// The colour given stays exactly as it is, at the step closest to its lightness.
export function ramp(base) {
  const rgb = hex(base), [L, C, H] = toOklch(rgb), at = STEPS.reduce((b, s, i) => Math.abs(s[1] - L) < Math.abs(STEPS[b][1] - L) ? i : b, 0);
  return STEPS.map(([name, l, c], i) => ({ name, base: i === at, hex: toHex(i === at ? rgb : fromOklch([l, C * c / STEPS[at][2], H])) }));
}
export function describe(list) {
  const rgb = list.map(s => hex(s.hex)), ink = rgb.at(-1);
  return list.map((s, i) => { const [L, C, H] = toOklch(rgb[i]); return { ...s, oklch: `${(L * 100).toFixed(1)}% ${C.toFixed(3)} ${H.toFixed(0)}`, darkestText: r2(contrast(rgb[i], ink)), whiteText: r2(contrast(rgb[i], WHITE)) }; });
}
export function faults(list) {
  const L = list.map(s => toOklch(hex(s.hex))[0]), out = [];
  for (let i = 1; i < L.length; i++) { if (L[i] >= L[i - 1]) out.push(`${list[i].name} is not darker than ${list[i - 1].name}`); else if (L[i - 1] - L[i] < .015) out.push(`${list[i - 1].name} and ${list[i].name} look the same`); }
  return out;
}
export function main(argv) {
  const [cmd, ...colours] = argv; let list;
  if (cmd === 'ramp' && colours.length === 1) list = ramp(colours[0]);
  else if (cmd === 'check' && colours.length > 1) list = colours.map((c, i) => ({ name: colours.length >= 10 && STEPS[i] ? STEPS[i][0] : i + 1, hex: toHex(hex(c)) }));
  else throw new Error("usage: palette.mjs ramp '#93C5FD' | palette.mjs check '#EEF6FF' '#DBEAFE' ...");
  return { steps: describe(list), warnings: faults(list) };
}
if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) try { console.log(JSON.stringify(main(process.argv.slice(2)), null, 2)); } catch (e) { console.error(`Error: ${e.message}`); process.exitCode = 1; }
