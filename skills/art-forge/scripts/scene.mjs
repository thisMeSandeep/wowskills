// Scene validation, layer compositing and finishing (vignette, grain,
// palette reduction). The canvas holds 16 bits per channel so soft gradients
// and faint layers do not band; output is rounded to 8 bits at the end.
import { Raster } from './raster.mjs';
import { types, shapeFields, outline } from './layers.mjs';
import * as S from './schema.mjs';
import { gradientTable, SIZE, hexToRgb, blends, oklab, deltaE } from './color.mjs';
import { stream, layerSeed, hash, smoothstep } from './noise.mjs';
import { review } from './checks.mjs';

export const LIMITS = { pixels: 25_000_000, side: 8192, output: 40_000_000 };

function shapes(v, path) {
  const many = Array.isArray(v), items = many ? v : [v];
  if (!items.length || items.length > 64) S.fail(path, 'must be a shape object or an array of 1–64 shapes');
  return items.map((c, i) => {
    const p = many ? `${path}[${i}]` : path;
    if (!c || typeof c !== 'object' || !Object.hasOwn(shapeFields, c.type))
      S.fail(p + '.type', `must be one of "orb", "ellipse", "rect", "polygon", got ${JSON.stringify(c?.type)}`);
    return S.object(c, { type: S.str, ...shapeFields[c.type] }, p);
  });
}

function boxes(v, path) {
  const many = Array.isArray(v) && Array.isArray(v[0]);
  return (many ? v : [v]).map((b, i) => S.value(b, S.box, many ? `${path}[${i}]` : path));
}

const sceneFields = {
  width: S.required(S.int(16, LIMITS.side)), height: S.required(S.int(16, LIMITS.side)),
  seed: S.required(S.int(0, 4294967295)),
  background: S.required(S.custom((v, p) => v === 'transparent' ? v : S.value(v, S.paint, p))),
  layers: S.required(S.custom((v, p) => { if (!Array.isArray(v) || v.length > 5000) S.fail(p, 'must be an array of up to 5000 layers'); return v; })),
  scale: S.int(1, 32, 1), grain: S.num(0, 1, 0), vignette: S.num(0, 1, 0),
  palette: S.list(S.hex, 2, 256), dither: S.num(0, 1, 0), antialias: S.bool(),
  interpolate: S.oneOf(['srgb', 'oklab'], 'srgb'), reserve: S.custom(boxes), title: S.str, notes: S.str
};

const common = {
  type: S.str, color: S.required(S.paint), opacity: S.num(0, 1, 1), seed: S.int(0, 4294967295),
  name: S.str, note: S.str, blend: S.oneOf(Object.keys(blends)), gradient: S.gradient,
  frame: S.oneOf(['shape', 'canvas', 'crest']), fade: S.list(S.num(0, 1), 2, 64),
  clip: S.custom(shapes), cut: S.custom(shapes)
};

function layer(raw, index, seed) {
  const path = `layers[${index}]`;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) S.fail(path, 'must be an object');
  if (!Object.hasOwn(types, raw.type)) S.fail(path + '.type', `must be one of ${Object.keys(types).join(', ')}, got ${JSON.stringify(raw.type)}`);
  const T = types[raw.type], l = S.object(raw, { ...common, ...T.fields }, path);
  if (T.fixedGradient && (l.gradient !== undefined || l.frame !== undefined)) S.fail(path, `cannot take gradient or frame: ${T.fixedGradient}`);
  if (l.frame === 'crest' && T.frame !== 'crest') S.fail(path + '.frame', '"crest" applies only to ridge and skyline layers');
  l.frame ??= l.gradient !== undefined && T.frame === 'crest' && l.gradient !== 'down' ? 'shape' : T.frame ?? 'shape';
  if (l.frame === 'crest' && l.gradient !== undefined && l.gradient !== 'down') S.fail(path + '.gradient', 'must be "down" with frame "crest"');
  l.seed ??= layerSeed(seed, index);
  l.blend ??= T.blend ?? 'normal';
  return l;
}

export function parse(input) {
  const s = S.object(input, sceneFields, 'scene');
  const { width: w, height: h, scale } = s;
  if (w * h > LIMITS.pixels) S.fail('scene', `is ${w}×${h} = ${w * h} pixels; the limit is ${LIMITS.pixels}. Render smaller, or render small and set scale.`);
  if (Math.max(w, h) * scale > LIMITS.side || w * h * scale * scale > LIMITS.output)
    S.fail('scene.scale', `makes a ${w * scale}×${h * scale} image; each side must stay within ${LIMITS.side} and the total within ${LIMITS.output} pixels`);
  s.layers = s.layers.map((l, i) => layer(l, i, s.seed));
  s.antialias ??= scale === 1;
  return s;
}

export function render(input) {
  const started = performance.now();
  const s = parse(input), { width: w, height: h, scale, seed } = s, unit = Math.min(w, h), aa = s.antialias;
  const rgb = new Uint16Array(w * h * 3), alpha = s.background === 'transparent' ? new Uint16Array(w * h) : null;
  if (!alpha) {
    const table = gradientTable(s.background.map(hexToRgb), s.interpolate);
    for (let y = 0; y < h; y++) {
      const k = Math.round(y / (h - 1) * (SIZE - 1)) * 3, c = [0, 1, 2].map(j => table[k + j] * 257 + 0.5);
      for (let x = 0, i = y * w * 3; x < w; x++, i += 3) { rgb[i] = c[0]; rgb[i + 1] = c[1]; rgb[i + 2] = c[2]; }
    }
  }

  const raster = new Raster(w, h, aa), owner = new Uint16Array(w * h), reports = [];
  let clipR = null, cutR = null;

  function position(l, frame, mode, top) {
    if (mode === 'index') { const tv = raster.tv; return (x, y, i) => tv[i]; }
    if (l.frame === 'crest') return (x, y) => (y + 0.5 - top[x]) / (h - 1);
    const [x0, y0, x1, y1] = l.frame === 'canvas' ? [0, 0, w, h] : frame, g = l.gradient ?? 'down';
    if (g === 'radial') {
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.max(x1 - x0, y1 - y0) / 2 || 1;
      return (x, y) => Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / r;
    }
    const deg = typeof g === 'number' ? g : { down: 0, right: 90, up: 180, left: 270 }[g];
    const dx = Math.sin(deg * Math.PI / 180), dy = Math.cos(deg * Math.PI / 180);
    const p = [x0 * dx + y0 * dy, x1 * dx + y0 * dy, x0 * dx + y1 * dy, x1 * dx + y1 * dy];
    const lo = Math.min(...p), span = Math.max(...p) - lo || 1;
    return (x, y) => ((x + 0.5) * dx + (y + 0.5) * dy - lo) / span;
  }
  function lookup(l) {
    const table = gradientTable(l.color.map(hexToRgb), s.interpolate);
    return (t, o) => {
      const k = (t <= 0 ? 0 : t >= 1 ? SIZE - 1 : (t * (SIZE - 1) + 0.5) | 0) * 3;
      o[0] = table[k]; o[1] = table[k + 1]; o[2] = table[k + 2];
      return t;
    };
  }
  function paint(l, frame, mode, top) {
    const at = position(l, frame, mode, top), look = lookup(l);
    return (x, y, i, o) => look(at(x, y, i), o);
  }

  // Read the canvas as painted so far (used by reflections).
  function sample(x, y, o) {
    const k = (Math.max(0, Math.min(h - 1, Math.round(y))) * w + Math.max(0, Math.min(w - 1, Math.round(x)))) * 3;
    o[0] = rgb[k] / 257; o[1] = rgb[k + 1] / 257; o[2] = rgb[k + 2] / 257;
  }

  function composite(l, built, index) {
    let [x0, y0, x1, y1] = built.kind === 'mask' ? raster.box : built.box;
    if (l.clip) { const b = clipR.box; x0 = Math.max(x0, b[0]); y0 = Math.max(y0, b[1]); x1 = Math.min(x1, b[2]); y1 = Math.min(y1, b[3]); }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(w, Math.ceil(x1)); y1 = Math.min(h, Math.ceil(y1));
    const fade = l.fade && gradientTable(l.fade.map(v => [v, v, v])), blend = blends[l.blend], op = l.opacity;
    const cov = raster.cov, mask = built.kind === 'mask', src = new Float32Array(3), before = [0, 0, 0], after = [0, 0, 0];
    const stat = { painted: 0, touched: 0, dSum: 0, dN: 0 };
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const i = y * w + x;
        let a = mask ? cov[i] / 255 : built.alpha(x, y, i);
        if (!(a > 0)) continue;
        if (l.clip) a *= clipR.cov[i] / 255;
        if (l.cut) a *= 1 - cutR.cov[i] / 255;
        a *= op;
        if (a <= 0.0004) continue;
        const t = built.color(x, y, i, src);
        if (fade) { a *= fade[(t <= 0 ? 0 : t >= 1 ? SIZE - 1 : (t * (SIZE - 1) + 0.5) | 0) * 3]; if (a <= 0.0004) continue; }
        stat.touched++;
        const k = i * 3, sample = a >= 0.5 && ((x * 7 + y * 13) & 15) === 0;
        if (sample) for (let c = 0; c < 3; c++) before[c] = rgb[k + c] / 257;
        if (!alpha) {
          for (let c = 0; c < 3; c++) {
            const b = rgb[k + c] / 65535, sc = Math.max(0, Math.min(1, src[c] / 255)), r = blend ? blend(sc, b) : sc;
            rgb[k + c] = (b + (r - b) * a) * 65535 + 0.5;
          }
        } else {
          const ab = alpha[i] / 65535, ao = a + ab * (1 - a);
          for (let c = 0; c < 3; c++) {
            const b = rgb[k + c] / 65535, sc = Math.max(0, Math.min(1, src[c] / 255)), cs = blend ? (1 - ab) * sc + ab * blend(sc, b) : sc;
            rgb[k + c] = (a * cs + ab * (1 - a) * b) / ao * 65535 + 0.5;
          }
          alpha[i] = ao * 65535 + 0.5;
        }
        if (a >= 0.5) { owner[i] = index + 1; stat.painted++; }
        if (sample) {
          for (let c = 0; c < 3; c++) after[c] = rgb[k + c] / 257;
          stat.dSum += deltaE(oklab(before), oklab(after)); stat.dN++;
        }
      }
    }
    return stat;
  }

  s.layers.forEach((l, index) => {
    const ctx = { w, h, unit, aa, raster, rand: stream(l.seed), seed: l.seed, paint, lookup, sample };
    const built = types[l.type].build(l, ctx);
    if (l.clip) { clipR ??= new Raster(w, h, aa); for (const c of l.clip) clipR.fill([outline(c, ctx).points]); }
    if (l.cut) { cutR ??= new Raster(w, h, aa); for (const c of l.cut) cutR.fill([outline(c, ctx).points]); }
    const stat = composite(l, built, index);
    raster.clear(); clipR?.clear(); cutR?.clear();
    reports.push({ index, type: l.type, name: l.name, opacity: l.opacity, soft: !!types[l.type].soft || l.blend !== 'normal' || !!l.fade, geo: built.geo, ...stat, visible: 0 });
  });
  for (let i = 0; i < owner.length; i++) if (owner[i]) reports[owner[i] - 1].visible++;

  // Measure values before texture is added: thumbnails read the underlying design.
  const L = (x, y) => { const k = (y * w + x) * 3; return oklab([rgb[k] / 257, rgb[k + 1] / 257, rgb[k + 2] / 257])[0]; };
  const step = Math.max(1, Math.floor(Math.sqrt(w * h / 40000))), values = [];
  for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) if (!alpha || alpha[y * w + x] > 32768) values.push(L(x, y));
  values.sort((a, b) => a - b);
  const pick = q => values.length ? values[Math.min(values.length - 1, Math.floor(q * values.length))] : 0;
  const reserves = (s.reserve ?? []).map(b => {
    const [x0, y0, x1, y1] = [b[0] * w, b[1] * h, b[2] * w, b[3] * h].map(Math.round);
    const xa = Math.max(0, Math.min(x0, x1)), xb = Math.min(w - 1, Math.max(x0, x1)), ya = Math.max(0, Math.min(y0, y1)), yb = Math.min(h, Math.max(y0, y1));
    const st = Math.max(1, Math.floor(Math.sqrt((xb - xa) * (yb - ya) / 20000)));
    let n = 0, sum = 0, sq = 0, edges = 0;
    for (let y = ya; y < yb; y += st) for (let x = xa; x < xb; x += st) {
      const v = L(x, y); n++; sum += v; sq += v * v;
      if (Math.abs(L(x + 1, y) - v) > 0.06) edges++;
    }
    const mean = n ? sum / n : 0;
    return { box: b, std: n ? Math.sqrt(Math.max(0, sq / n - mean * mean)) : 0, edges: n ? edges / n : 0 };
  });

  if (s.vignette) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const r = Math.hypot((x + 0.5) / w - 0.5, (y + 0.5) / h - 0.5) / Math.SQRT1_2;
    const f = 1 - s.vignette * 0.75 * smoothstep(0.3, 1.05, r), k = (y * w + x) * 3;
    for (let c = 0; c < 3; c++) rgb[k + c] *= f;
  }
  if (s.grain) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = (hash(x, y, seed) + hash(x, y, seed + 1) + hash(x, y, seed + 2) - 1.5) * s.grain * 64 * 257, k = (y * w + x) * 3;
    for (let c = 0; c < 3; c++) rgb[k + c] = Math.max(0, Math.min(65535, rgb[k + c] + v));
  }

  const channels = alpha ? 4 : 3, pixels = new Uint8Array(w * h * channels);
  const bayer = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const pal = s.palette?.map(hexToRgb), labs = pal?.map(oklab), cache = pal && new Int16Array(1 << 18).fill(-1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, k = i * 3, o = i * channels;
    if (pal) {
      const off = s.dither ? ((bayer[(y & 7) * 8 + (x & 7)] + 0.5) / 64 - 0.5) * s.dither * 64 : 0;
      const c = [0, 1, 2].map(j => Math.max(0, Math.min(255, rgb[k + j] / 257 + off)));
      const key = (c[0] >> 2) << 12 | (c[1] >> 2) << 6 | (c[2] >> 2);
      if (cache[key] < 0) {
        const lab = oklab([(c[0] >> 2) * 4 + 2, (c[1] >> 2) * 4 + 2, (c[2] >> 2) * 4 + 2]);
        let best = 0;
        labs.forEach((p, j) => { if (deltaE(p, lab) < deltaE(labs[best], lab)) best = j; });
        cache[key] = best;
      }
      pixels.set(pal[cache[key]], o);
    } else {
      const u = hash(x, y, seed ^ 0x51ed27);   // random rounding: smooth gradients without banding
      for (let c = 0; c < 3; c++) pixels[o + c] = Math.min(255, Math.floor(rgb[k + c] / 257 + u));
    }
    if (alpha) pixels[o + 3] = Math.round(alpha[i] / 257);
  }

  const warnings = review({ layers: reports, w, h, unit, values: { p5: pick(0.05), p50: pick(0.5), p95: pick(0.95) }, reserves });
  return { pixels, width: w, height: h, scale, channels, warnings, layers: reports, ms: Math.round(performance.now() - started) };
}
