#!/usr/bin/env node
// Colour arithmetic that is error-prone to do by eye: perceptual ramps for
// depth layers, contrast checks, tonal scales and palettes taken from images.
import { isHex, hexToRgb, rgbToHex, oklab, fromOklab, ramp, contrastRatio, deltaE } from './color.mjs';
import { load, dominant } from './image.mjs';

const usage = `node palette.mjs ramp FROM TO [STEPS=5] [--srgb]   evenly spaced colours, in OKLab unless --srgb
node palette.mjs contrast A B                       WCAG ratio and OKLab lightness and colour difference
node palette.mjs shades HEX [STEPS=7]               dark-to-light tones of one hue
node palette.mjs mix A B T                          A blended toward B by T (0..1) in OKLab
node palette.mjs extract IMAGE.png [COUNT=6]        dominant colours of an image, most common first`;

const color = (v, name) => { if (!isHex(v)) throw Error(`${name} must be a "#RRGGBB" colour, got ${JSON.stringify(v)}`); return v; };
const count = (v, def, lo, hi) => { const n = v === undefined ? def : Number(v); if (!Number.isInteger(n) || n < lo || n > hi) throw Error(`count must be a whole number from ${lo} to ${hi}`); return n; };

try {
  const args = process.argv.slice(2), flags = args.filter(a => a.startsWith('--')), [command, ...rest] = args.filter(a => !a.startsWith('--'));
  let result;
  if (!command || flags.includes('--help')) { console.log(usage); process.exit(0); }
  else if (command === 'ramp') result = ramp(color(rest[0], 'FROM'), color(rest[1], 'TO'), count(rest[2], 5, 2, 64), flags.includes('--srgb') ? 'srgb' : 'oklab');
  else if (command === 'contrast') {
    const a = hexToRgb(color(rest[0], 'A')), b = hexToRgb(color(rest[1], 'B')), la = oklab(a), lb = oklab(b);
    const ratio = contrastRatio(a, b);
    result = { ratio: +ratio.toFixed(2), lightnessDifference: +Math.abs(la[0] - lb[0]).toFixed(3), colorDifference: +deltaE(la, lb).toFixed(3),
      text: ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'large text only' : 'too low for text' };
  } else if (command === 'shades') {
    const [, a, b] = oklab(hexToRgb(color(rest[0], 'HEX'))), n = count(rest[1], 7, 2, 64);
    result = Array.from({ length: n }, (_, i) => { const L = 0.18 + 0.76 * i / (n - 1), k = Math.min(1, 1.6 * Math.min(L, 1 - L) + 0.25); return rgbToHex(fromOklab([L, a * k, b * k])); });
  } else if (command === 'mix') {
    const t = Number(rest[2]);
    if (!(t >= 0 && t <= 1)) throw Error('T must be a number from 0 to 1');
    const a = oklab(hexToRgb(color(rest[0], 'A'))), b = oklab(hexToRgb(color(rest[1], 'B')));
    result = rgbToHex(fromOklab(a.map((v, i) => v + (b[i] - v) * t)));
  } else if (command === 'extract') {
    if (!rest[0]) throw Error('usage: ' + usage.split('\n')[4]);
    result = dominant(load(rest[0]), count(rest[1], 6, 1, 32)).map(c => ({ hex: rgbToHex(c.rgb), share: +c.share.toFixed(3) }));
  } else throw Error(`unknown command "${command}"\n` + usage);
  console.log(JSON.stringify(result));
} catch (err) {
  console.error('Art Forge:', err.message);
  process.exitCode = 1;
}
