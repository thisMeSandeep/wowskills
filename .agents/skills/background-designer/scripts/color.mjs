// Colour maths: hex, OKLCH and WCAG contrast.
export const hex = s => {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(s).trim()); if (!m) throw new Error(`"${s}" is not a colour such as #93C5FD`);
  const h = m[1].length === 3 ? [...m[1]].map(c => c + c).join('') : m[1]; return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
};
export const toHex = rgb => '#' + rgb.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase();
const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => 255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055);
const LIN = Float64Array.from({ length: 256 }, (_, i) => lin(i));
export const luminance = ([r, g, b]) => .2126 * LIN[r] + .7152 * LIN[g] + .0722 * LIN[b];
export const ratio = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
export const contrast = (a, b) => ratio(luminance(a), luminance(b));
export function toOklch(rgb) {
  const [r, g, b] = rgb.map(lin), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const L = .2104542553 * l + .793617785 * m - .0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return [L, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360];
}
function linear([L, C, H]) {
  const a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
}
// Reduces chroma until the colour exists on screen, keeping its lightness and hue.
export function fromOklch([L, C, H]) {
  const ok = c => linear([L, c, H]).every(v => v >= -.0005 && v <= 1.0005); let lo = 0, hi = C;
  if (!ok(C)) { for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; ok(mid) ? lo = mid : hi = mid; } C = lo; }
  return linear([L, C, H]).map(v => Math.round(Math.max(0, Math.min(255, gam(Math.max(0, v))))));
}
