// Layer types: their fields and how each paints. A build function either
// draws coverage into ctx.raster ("mask" layers) or returns a per-pixel alpha
// function over a box ("field" layers, for soft light, fog and patterns).
import { num, int, oneOf, bool, list, hex, point, box, coord, required as R } from './schema.mjs';
import { ellipse, rect, smooth, bounds, pine, broadleaf } from './shapes.mjs';
import { hash, fbm, smoothstep, gauss } from './noise.mjs';
import { hexToRgb } from './color.mjs';

const angle = num(-360, 360, 0);
const arc = list(num(-720, 720), 2, 2);
const stroke = num(0.0001, 0.5);

export const shapeFields = {
  orb: { x: R(coord), y: R(coord), radius: R(num(0.001, 2)), arc, wedge: bool(false) },
  ellipse: { x: R(coord), y: R(coord), rx: R(num(0.001, 2)), ry: R(num(0.001, 2)), rotate: angle, arc, wedge: bool(false) },
  rect: { x: R(coord), y: R(coord), w: R(num(0.0001, 3)), h: R(num(0.0001, 3)), radius: num(0, 1, 0), rotate: angle },
  polygon: { points: R(list(point, 3, 20000)), smooth: bool(false) }
};

// Outline of a shape definition (a layer or a clip shape), in pixels.
export function outline(d, { w, h, unit }) {
  if (d.type === 'orb' || d.type === 'ellipse') {
    const cx = d.x * w, cy = d.y * h, rx = (d.radius ?? d.rx) * unit, ry = (d.radius ?? d.ry) * unit;
    if (!d.arc) return { points: ellipse(cx, cy, rx, ry, d.rotate), closed: true };
    const points = ellipse(cx, cy, rx, ry, d.rotate, d.arc[0], d.arc[1]);
    if (d.wedge) points.push([cx, cy]);
    return { points, closed: !!d.wedge };
  }
  if (d.type === 'rect') return { points: rect(d.x * w, d.y * h, d.w * w, d.h * h, d.radius * unit, d.rotate), closed: true };
  const points = d.points.map(([x, y]) => [x * w, y * h]);
  return { points: d.smooth ? smooth(points, true).points : points, closed: true };
}

function shape(l, ctx) {
  const { points, closed } = outline(l, ctx);
  const r = l.stroke ? l.stroke * ctx.unit / 2 : 0;
  if (r) ctx.raster.polyline(points, r, closed);
  else ctx.raster.fill([points], l.type === 'polygon' ? 'evenodd' : 'nonzero');
  const [x0, y0, x1, y1] = bounds(points), frame = [x0 - r, y0 - r, x1 + r, y1 + r];
  // Circle geometry for tangency checks: outer edge, and the arc that exists (if partial).
  const circle = l.type === 'orb' ? [l.x * ctx.w, l.y * ctx.h, l.radius * ctx.unit + r, l.arc] : null;
  return { kind: 'mask', color: ctx.paint(l, frame), geo: { frame, circle } };
}

function ridgeLine(l, ctx, rand) {
  const { w, h } = ctx, p = l.profile, rough = l.roughness, top = new Float32Array(w);
  // Start with the art-directed silhouette, then add finer octaves.
  for (let x = 0; x < w; x++) {
    const t = x / (w - 1) * (p.length - 1), a = Math.min(p.length - 2, Math.floor(t));
    top[x] = h * (p[a] + (p[a + 1] - p[a]) * (t - a));
  }
  for (let step = 1; step <= 1024; step *= 2) {
    let a = rand() - 0.5, b = rand() - 0.5;
    for (let x = 0; x < w; x++) {
      const t = x * step / w * 6;
      if (x > 0 && Math.floor(t) > Math.floor((x - 1) * step / w * 6)) { a = b; b = rand() - 0.5; }
      top[x] += (a + (b - a) * (t % 1)) * rough * h / step ** 0.72;
    }
    if (step * 6 >= w) break;
  }
  return top;
}

export const types = {
  orb: { fields: { ...shapeFields.orb, stroke }, build: shape },
  ellipse: { fields: { ...shapeFields.ellipse, stroke }, build: shape },
  rect: { fields: { ...shapeFields.rect, stroke }, build: shape },
  polygon: { fields: { ...shapeFields.polygon, stroke }, build: shape },

  line: {
    fields: { points: R(list(point, 2, 20000)), size: num(0.0001, 0.1, 0.003), smooth: bool(false) },
    build(l, ctx) {
      let points = l.points.map(([x, y]) => [x * ctx.w, y * ctx.h]), at = points.map((_, i) => i);
      if (l.smooth && points.length > 2) ({ points, at } = smooth(points, false));
      const along = l.gradient === undefined && l.color.length > 1, n = l.points.length - 1;
      if (along) ctx.raster.useT();
      ctx.raster.polyline(points, l.size * ctx.unit / 2, false, along ? at.map(a => a / n) : undefined);
      const frame = bounds(points);
      return { kind: 'mask', color: ctx.paint(l, frame, along ? 'index' : undefined), geo: { frame } };
    }
  },

  ridge: {
    frame: 'crest',
    fields: { profile: R(list(coord, 2, 1000)), roughness: num(0, 0.5, 0.08), trees: num(0, 0.5, 0), forest: oneOf(['pine', 'round'], 'pine') },
    build(l, ctx) {
      const { w, h, unit, raster, rand } = ctx, top = ridgeLine(l, ctx, rand);
      const contour = [[-2, top[0]]];
      for (let x = 0; x < w; x++) contour.push([x + 0.5, top[x]]);
      contour.push([w + 2, top[w - 1]], [w + 2, h + 2], [-2, h + 2]);
      raster.fill([contour]);
      if (l.trees) {
        const trees = [], count = Math.min(w * 1.5, w * 18 / (l.trees * unit));
        for (let i = 0; i < count; i++) {
          const x = Math.floor(rand() * w), size = unit * l.trees * (0.18 + 0.82 * rand());
          const base = top[x] + Math.max(2, size * 0.06);
          if (base - size > h) continue;
          if (l.forest === 'round') trees.push(...broadleaf(x + 0.5, base, size, rand));
          else trees.push(pine(x + 0.5, base, size, rand));
        }
        raster.fill(trees);
      }
      return { kind: 'mask', color: ctx.paint(l, [0, Math.min(...top), w, h], undefined, top), geo: { top, frame: [0, Math.min(...top), w, h] } };
    }
  },

  lake: {
    fields: { y: R(num(0, 1)), x: R(coord), light: R(hex), reflect: num(0, 1, 0), ripple: num(0, 1, 0.5) },
    build(l, ctx) {
      const { w, h, unit, rand, seed, aa } = ctx, top = l.y * h, cx = l.x * w, light = hexToRgb(l.light);
      const first = Math.floor(top), phase = [], shift = [];
      for (let y = first; y < h; y++) {
        const t = Math.max(0, (y - top) / Math.max(1, h - top - 1));
        phase.push(rand() * 8); shift.push((rand() - 0.5) * unit * (0.03 + 0.14 * t));
      }
      const base = ctx.paint(l, [0, top, w, h]), mirror = [0, 0, 0];
      return {
        kind: 'field', box: [0, first, w, h], geo: { frame: [0, top, w, h] },
        alpha: (x, y) => aa ? Math.min(1, y + 1 - top) : (y + 0.5 >= top ? 1 : 0),
        color(x, y, i, o) {
          const t = base(x, y, i, o), r = y - first;
          if (l.reflect) {
            // Mirror what is already painted above the waterline, broken up by ripples.
            const wobble = shift[r] * l.ripple * 0.6 + Math.sin(y * 0.9 + phase[r]) * l.ripple * unit * 0.002 * (1 + 3 * t);
            ctx.sample(x + wobble, 2 * top - y - 1, mirror);
            const k = l.reflect * (1 - 0.55 * t);
            for (let c = 0; c < 3; c++) o[c] += (mirror[c] - o[c]) * k;
          }
          const d = Math.abs(x - cx - shift[r]) / unit;
          if (d < (0.01 + 0.11 * t) * hash(x, y, seed) && hash(x, y, seed + 1) > 0.24) { o[0] = light[0]; o[1] = light[1]; o[2] = light[2]; return t; }
          const k = 0.045 * (1 + Math.cos(x / unit * 34 + phase[r])) * hash(x, y, seed + 2);
          for (let c = 0; c < 3; c++) o[c] += (light[c] - o[c]) * k;
          return t;
        }
      };
    }
  },

  stars: {
    frame: 'canvas', soft: true,
    fields: { count: R(int(1, 50000)), size: num(0.0001, 0.1, 0.002), band: num(0.001, 2), angle, x: num(-1, 2, 0.5), y: num(-1, 2, 0.5) },
    build(l, ctx) {
      const { w, h, unit, raster, rand } = ctx, s = l.size * unit;
      const a = l.angle * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), span = Math.hypot(w, h);
      for (let i = 0; i < l.count; i++) {
        let x = rand() * w, y = rand() * h;
        if (l.band) {
          const along = (x / w - 0.5) * span, across = gauss(rand) * l.band * unit / 2;
          x = l.x * w + along * dx - across * dy; y = l.y * h + along * dy + across * dx;
        }
        const r = s * (0.38 + rand() * 0.62), bright = 0.2 + 0.8 * rand();
        raster.dot(x, y, Math.max(0.5, r * 0.28), bright);
        if (rand() < 0.09) {
          raster.segment(x - r, y, x + r, y, 0.35, bright);
          raster.segment(x, y - r, x, y + r, 0.35, bright);
        }
      }
      return { kind: 'mask', color: ctx.paint(l, [0, 0, w, h]), geo: {} };
    }
  },

  rain: {
    frame: 'canvas', soft: true,
    fields: { count: R(int(1, 50000)), size: num(0.0001, 0.1, 0.025), angle: num(-80, 80, 15.6) },
    build(l, ctx) {
      const { w, h, unit, raster, rand } = ctx, s = l.size * unit, slant = Math.tan(l.angle * Math.PI / 180);
      const r = Math.max(0.5, unit * 0.0005);
      for (let i = 0; i < l.count; i++) {
        const x = rand() * w, y = rand() * h, len = s * (0.38 + rand() * 0.62);
        raster.segment(x, y, x - len * slant, y + len, r);
      }
      return { kind: 'mask', color: ctx.paint(l, [0, 0, w, h]), geo: {} };
    }
  },

  birds: {
    frame: 'canvas',
    fields: { count: R(int(1, 50000)), x: R(coord), y: R(coord), size: num(0.0001, 0.1, 0.025), spread: num(0.01, 2, 0.24) },
    build(l, ctx) {
      const { w, h, unit, raster, rand } = ctx, s = l.size * unit, cx = l.x * w, cy = l.y * h;
      for (let i = 0; i < l.count; i++) {
        const a = cx + (rand() - 0.5) * l.spread * w, b = cy + (rand() - 0.5) * l.spread * 0.375 * h;
        const r = s * (0.38 + rand() * 0.62), tilt = (rand() - 0.5) * 0.44, pts = [];
        for (let k = -6; k <= 6; k++) {
          const j = k / 6 * r;
          pts.push([a + j, b - 0.36 * r * Math.sin(2 * Math.abs(j) / r) + j * tilt]);
        }
        raster.polyline(pts, Math.max(0.5, r * 0.055));
      }
      const frame = [cx - l.spread * w / 2 - s, cy - l.spread * 0.19 * h - s, cx + l.spread * w / 2 + s, cy + l.spread * 0.19 * h + s];
      return { kind: 'mask', color: ctx.paint(l, [0, 0, w, h]), geo: { frame } };
    }
  },

  waves: {
    fields: { y: R(coord), count: R(int(1, 500)), amplitude: R(num(0, 1)), cycles: R(num(0, 16)), gap: R(num(0, 1)), size: num(0.0001, 0.1, 0.002) },
    build(l, ctx) {
      const { w, h, unit, raster } = ctx, y = l.y * h, amp = l.amplitude * unit, gap = l.gap * unit;
      const across = l.gradient === undefined && l.color.length > 1;
      if (across) raster.useT();
      let lo = Infinity, hi = -Infinity;
      for (let i = 0; i < l.count; i++) {
        const t = i / Math.max(1, l.count - 1), pts = [];
        for (let x = 0; x <= w + 1; x += 2) {
          const u = x / w * l.cycles * Math.PI * 2, v = y + i * gap + amp * (Math.sin(u + t * 2) + 0.32 * Math.sin(u * 1.7 - t));
          pts.push([x, v]); lo = Math.min(lo, v); hi = Math.max(hi, v);
        }
        raster.polyline(pts, l.size * unit / 2, false, across ? pts.map(() => t) : undefined);
      }
      return { kind: 'mask', color: ctx.paint(l, [0, lo, w, hi], across ? 'index' : undefined), geo: { frame: [0, lo, w, hi] } };
    }
  },

  glow: {
    blend: 'screen', soft: true, fixedGradient: 'glows always shade from the centre outward',
    fields: { x: R(coord), y: R(coord), radius: R(num(0.001, 3)), falloff: num(0.2, 8, 2) },
    build(l, ctx) {
      const cx = l.x * ctx.w, cy = l.y * ctx.h, r = l.radius * ctx.unit, look = ctx.lookup(l);
      return {
        kind: 'field', box: [cx - r, cy - r, cx + r, cy + r], geo: { frame: [cx - r, cy - r, cx + r, cy + r] },
        alpha(x, y) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / r; return d >= 1 ? 0 : (1 - d) ** l.falloff; },
        color: (x, y, i, o) => look(Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / r, o)
      };
    }
  },

  haze: {
    soft: true,
    fields: { y: R(coord), height: R(num(0.001, 3)), wisps: num(0, 1, 0), scale: num(0.01, 2, 0.2), angle, x: num(-1, 2, 0.5) },
    build(l, ctx) {
      const { w, h, unit, seed } = ctx, cx = l.x * w, cy = l.y * h, half = l.height * h / 2, s = l.scale * unit;
      const a = l.angle * Math.PI / 180, sin = Math.sin(a), cos = Math.cos(a);
      const frame = l.angle ? [0, 0, w, h] : [0, cy - half, w, cy + half];
      return {
        kind: 'field', box: frame, geo: { frame },
        alpha(x, y) {
          const u = (-(x + 0.5 - cx) * sin + (y + 0.5 - cy) * cos) / half;   // distance across the band
          if (u <= -1 || u >= 1) return 0;
          let v = (1 - u * u) ** 2;
          if (l.wisps) v *= 1 - l.wisps + l.wisps * smoothstep(0.3, 0.7, fbm((x + 0.5) / (s * 3), (y + 0.5) / s, seed, 4));
          return v;
        },
        color: ctx.paint(l, frame)
      };
    }
  },

  clouds: {
    soft: true,
    fields: { y: R(coord), height: R(num(0.01, 3)), cover: num(0, 1, 0.5), scale: num(0.01, 2, 0.25), stretch: num(1, 10, 3), softness: num(0, 1, 0.25) },
    build(l, ctx) {
      const { w, h, unit, seed } = ctx, cy = l.y * h, half = l.height * h / 2, s = l.scale * unit;
      const threshold = 0.66 - 0.36 * l.cover, soft = 0.003 + 0.1 * l.softness, frame = [0, cy - half, w, cy + half];
      return {
        kind: 'field', box: frame, geo: { frame },
        alpha(x, y) {
          const u = (y + 0.5 - cy) / half;
          if (u <= -1 || u >= 1) return 0;
          const v = fbm((x + 0.5) / (s * l.stretch), (y + 0.5) / s, seed, 5) - smoothstep(0.35, 1, Math.abs(u)) * 0.6;
          return smoothstep(threshold - soft, threshold + soft, v);
        },
        color: ctx.paint(l, frame)
      };
    }
  },

  pattern: {
    fields: {
      pattern: R(oneOf(['stripes', 'dots', 'grid', 'checker', 'halftone', 'rings'])),
      spacing: R(num(0.002, 1)), fill: num(0, 1, 0.5), angle, area: { ...box, def: [0, 0, 1, 1] }
    },
    build(l, ctx) {
      const { w, h, unit, aa } = ctx, [ax0, ay0, ax1, ay1] = l.area, frame = [ax0 * w, ay0 * h, ax1 * w, ay1 * h];
      const p = l.spacing * unit, cx = (frame[0] + frame[2]) / 2, cy = (frame[1] + frame[3]) / 2;
      const a = l.angle * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a), paint = ctx.paint(l, frame);
      const cover = (half, d) => aa ? (half >= 0.5 ? Math.max(0, Math.min(1, half + 0.5 - d)) : 2 * half * Math.max(0, 1 - d)) : (d <= half ? 1 : 0);
      const band = v => Math.abs(((v % p) + p) % p - p / 2);       // distance from the band centre
      const o = new Float32Array(3);
      return {
        kind: 'field', box: frame, geo: { frame },
        alpha(x, y, i) {
          if (x + 0.5 < frame[0] || x + 0.5 > frame[2] || y + 0.5 < frame[1] || y + 0.5 > frame[3]) return 0;
          const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = dx * cos + dy * sin, v = -dx * sin + dy * cos;
          switch (l.pattern) {
            case 'stripes': return cover(l.fill * p / 2, band(v));
            case 'grid': return Math.max(cover(l.fill * p / 2, band(u)), cover(l.fill * p / 2, band(v)));
            case 'rings': return cover(l.fill * p / 2, band(Math.hypot(dx, dy)));
            case 'dots': return cover(l.fill * p / 2, Math.hypot(band(u) - p / 2, band(v) - p / 2));
            case 'halftone': {
              const t = Math.max(0, Math.min(1, paint(x, y, i, o)));
              return cover(Math.sqrt(t) * l.fill * p * 0.72, Math.hypot(band(u) - p / 2, band(v) - p / 2));
            }
            case 'checker': {
              const parity = (Math.floor(u / p) + Math.floor(v / p)) & 1, e = Math.min(p / 2 - band(u), p / 2 - band(v));
              return aa && e < 0.5 ? 0.5 + (parity ? 1 : -1) * e : parity;
            }
          }
        },
        color: paint
      };
    }
  },

  skyline: {
    frame: 'crest',
    fields: { y: R(coord), height: R(num(0.01, 2)), width: num(0.005, 0.5, 0.06), windows: num(0, 1, 0), light: hex, variety: num(0, 1, 0.5) },
    build(l, ctx) {
      const { w, h, unit, raster, rand, seed } = ctx, ground = l.y * h, tall = l.height * h, avg = l.width * unit;
      const buildings = [], contours = [];
      for (let x = -rand() * avg; x < w;) {
        const bw = avg * (0.55 + 0.9 * rand()), bh = tall * (0.28 + 0.72 * rand() ** 0.8);
        const b = { x0: x, x1: x + bw, top: ground - bh };
        buildings.push(b);
        contours.push([[b.x0, b.top], [b.x1, b.top], [b.x1, h + 2], [b.x0, h + 2]]);
        if (rand() < l.variety) {
          const kind = rand(), mid = x + bw * (0.3 + 0.4 * rand());
          if (kind < 0.4) {
            const sw = bw * (0.45 + 0.3 * rand()), sh = bh * (0.08 + 0.14 * rand()), sx = Math.min(b.x1 - sw, Math.max(b.x0, mid - sw / 2));
            contours.push([[sx, b.top - sh], [sx + sw, b.top - sh], [sx + sw, b.top + 1], [sx, b.top + 1]]);
          } else if (kind < 0.7) {
            const aw = Math.max(0.6, bw * 0.025), ah = bh * (0.15 + 0.25 * rand());
            contours.push([[mid - aw, b.top - ah], [mid + aw, b.top - ah], [mid + aw, b.top + 1], [mid - aw, b.top + 1]]);
          } else contours.push([[x + bw * 0.2, b.top + 1], [x + bw / 2, b.top - bh * (0.18 + 0.25 * rand())], [x + bw * 0.8, b.top + 1]]);
        }
        x += bw * (0.72 + 0.24 * rand());   // always overlap: no slivers of sky between buildings
      }
      raster.fill(contours);
      const top = new Float32Array(w).fill(h), owner = new Int32Array(w).fill(-1);
      buildings.forEach((b, k) => {
        for (let x = Math.max(0, Math.floor(b.x0)); x < Math.min(w, Math.ceil(b.x1)); x++)
          if (b.top < top[x]) { top[x] = b.top; owner[x] = k; }
      });
      const body = ctx.paint(l, [0, Math.min(...top), w, h], undefined, top);
      const lit = l.windows ? hexToRgb(l.light ?? '#ffd98a') : null;
      const cell = Math.max(2.5, avg / 6), cellH = cell * 1.35, margin = cell * 0.6;
      const color = (x, y, i, o) => {
        const t = body(x, y, i, o), k = owner[x];
        if (!lit || k < 0 || y >= ground - cell * 0.3) return t;
        const b = buildings[k], lx = x + 0.5 - b.x0 - margin, ly = y + 0.5 - b.top - cell * 0.8;
        if (lx < 0 || ly < 0) return t;
        const col = Math.floor(lx / cell), row = Math.floor(ly / cellH), fx = lx / cell - col, fy = ly / cellH - row;
        if (col >= Math.floor((b.x1 - b.x0 - 2 * margin) / cell) || fx < 0.28 || fx > 0.72 || fy < 0.3 || fy > 0.72) return t;
        if (hash(k * 977 + col, row, seed) >= l.windows) return t;
        const dim = 0.25 * hash(k, row * 31 + col, seed + 7);
        for (let c = 0; c < 3; c++) o[c] = lit[c] + (o[c] - lit[c]) * dim;
        return t;
      };
      return { kind: 'mask', color, geo: { top, frame: [0, Math.min(...top), w, h] } };
    }
  }
};
