// Colour parsing, gradient tables, OKLab conversion and blend modes.

export const isHex = v => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
export const hexToRgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
export const rgbToHex = rgb => '#' + rgb.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

const toLinear = c => (c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const toSrgb = c => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.max(0, c) ** (1 / 2.4) - 0.055);

// sRGB 0..255 to OKLab, where L runs 0..1 and is perceptually even.
export function oklab(rgb) {
  const [r, g, b] = rgb.map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
  ];
}

export function fromOklab([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  ].map(v => Math.max(0, Math.min(255, toSrgb(v))));
}

export const deltaE = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
export const luminance = rgb => oklab(rgb)[0];

// WCAG 2 contrast ratio, useful for text-on-art checks.
export function contrastRatio(p, q) {
  const rel = rgb => { const [r, g, b] = rgb.map(toLinear); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const [hi, lo] = [rel(p), rel(q)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}

// A gradient is a lookup table of SIZE colours (floats 0..255), stops evenly spaced.
export const SIZE = 1024;
export function gradientTable(stops, space = 'srgb') {
  const table = new Float32Array(SIZE * 3);
  const pts = space === 'oklab' && stops.length > 1 ? stops.map(oklab) : stops;
  for (let k = 0; k < SIZE; k++) {
    let c;
    if (pts.length === 1) c = pts[0];
    else {
      const p = k / (SIZE - 1) * (pts.length - 1), i = Math.min(Math.floor(p), pts.length - 2), f = p - i;
      c = pts[i].map((v, j) => v + (pts[i + 1][j] - v) * f);
    }
    if (space === 'oklab' && pts.length > 1) c = fromOklab(c);
    table.set(c, k * 3);
  }
  return table;
}

export function ramp(a, b, steps, space = 'oklab') {
  const table = gradientTable([hexToRgb(a), hexToRgb(b)], space);
  return Array.from({ length: steps }, (_, i) => {
    const k = Math.round(i / Math.max(1, steps - 1) * (SIZE - 1)) * 3;
    return rgbToHex([table[k], table[k + 1], table[k + 2]]);
  });
}

// Separable blend modes from the W3C compositing spec; s is the layer, b the backdrop, both 0..1.
export const blends = {
  normal: null,
  multiply: (s, b) => s * b,
  screen: (s, b) => s + b - s * b,
  overlay: (s, b) => b <= 0.5 ? 2 * s * b : 1 - 2 * (1 - s) * (1 - b),
  'soft-light': (s, b) => s <= 0.5 ? b - (1 - 2 * s) * b * (1 - b)
    : b + (2 * s - 1) * ((b <= 0.25 ? ((16 * b - 12) * b + 4) * b : Math.sqrt(b)) - b),
  add: (s, b) => Math.min(1, s + b),
  darken: (s, b) => Math.min(s, b),
  lighten: (s, b) => Math.max(s, b),
  difference: (s, b) => Math.abs(s - b)
};
