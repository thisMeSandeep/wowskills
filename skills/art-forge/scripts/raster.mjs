// Coverage rasteriser. Shapes write coverage (0..255) into a mask, combined
// by maximum, so marks inside one layer never double up. The layer is then
// composited once. Anti-aliasing uses 16 sub-scanlines with exact horizontal
// span coverage for fills, and a distance field for strokes and dots.

const SUB = 16;

export class Raster {
  constructor(w, h, antialias) {
    this.w = w; this.h = h; this.aa = antialias;
    this.cov = new Uint8Array(w * h);
    this.tv = null;          // optional per-pixel gradient position
    this.direct = new Float32Array(w + 2);
    this.diff = new Float32Array(w + 2);
    this.reset();
  }
  reset() { this.x0 = this.w; this.y0 = this.h; this.x1 = 0; this.y1 = 0; }
  get empty() { return this.x1 <= this.x0 || this.y1 <= this.y0; }
  get box() { return [this.x0, this.y0, this.x1, this.y1]; }
  useT() { if (!this.tv) this.tv = new Float32Array(this.w * this.h); }
  touch(x0, y0, x1, y1) {
    this.x0 = Math.min(this.x0, Math.max(0, x0)); this.y0 = Math.min(this.y0, Math.max(0, y0));
    this.x1 = Math.max(this.x1, Math.min(this.w, x1)); this.y1 = Math.max(this.y1, Math.min(this.h, y1));
  }
  clear() {
    if (this.empty) return this.reset();
    for (let y = this.y0; y < this.y1; y++) {
      this.cov.fill(0, y * this.w + this.x0, y * this.w + this.x1);
      if (this.tv) this.tv.fill(0, y * this.w + this.x0, y * this.w + this.x1);
    }
    this.reset();
  }
  put(i, c, t) {
    const v = c >= 1 ? 255 : (c * 255 + 0.5) | 0;
    if (v > this.cov[i]) { this.cov[i] = v; if (this.tv && t !== undefined) this.tv[i] = t; }
  }

  // Fill closed contours (arrays of [x, y] in pixels). rule: 'nonzero' or 'evenodd'.
  fill(contours, rule = 'nonzero', t) {
    const { w, h } = this, edges = [];
    let minY = Infinity, maxY = -Infinity;
    for (const c of contours) {
      for (let i = 0; i < c.length; i++) {
        const a = c[i], b = c[(i + 1) % c.length];
        if (a[1] === b[1] || !Number.isFinite(a[0] + a[1] + b[0] + b[1])) continue;
        const down = b[1] > a[1], top = down ? a : b, bot = down ? b : a;
        edges.push({ y0: top[1], y1: bot[1], x0: top[0], slope: (bot[0] - top[0]) / (bot[1] - top[1]), dir: down ? 1 : -1, x: 0 });
        minY = Math.min(minY, top[1]); maxY = Math.max(maxY, bot[1]);
      }
    }
    if (!edges.length) return;
    edges.sort((p, q) => p.y0 - q.y0);
    const sub = this.aa ? SUB : 1, q = 1 / sub, { direct, diff } = this;
    const rowStart = Math.max(0, Math.floor(minY)), rowEnd = Math.min(h, Math.ceil(maxY));
    const pending = edges.filter(e => e.y1 > rowStart);
    let next = 0, active = [];
    let bx0 = w, bx1 = 0, by0 = h, by1 = 0;
    for (let y = rowStart; y < rowEnd; y++) {
      let lo = w + 1, hi = -1;
      for (let k = 0; k < sub; k++) {
        const sy = this.aa ? y + (k + 0.5) * q : y + 0.5;
        while (next < pending.length && pending[next].y0 <= sy) active.push(pending[next++]);
        let n = 0;
        for (let i = 0; i < active.length; i++) {
          const e = active[i];
          if (e.y1 <= sy) continue;
          active[n++] = e;
        }
        active.length = n;
        for (const e of active) e.x = e.x0 + (sy - e.y0) * e.slope;
        for (let i = 1; i < n; i++) {           // nearly sorted: insertion sort is linear
          const e = active[i]; let j = i - 1;
          while (j >= 0 && active[j].x > e.x) { active[j + 1] = active[j]; j--; }
          active[j + 1] = e;
        }
        let wind = 0, start = 0;
        for (let i = 0; i < n; i++) {
          const e = active[i];
          const was = rule === 'evenodd' ? (wind & 1) : wind !== 0;
          wind += rule === 'evenodd' ? 1 : e.dir;
          const now = rule === 'evenodd' ? (wind & 1) : wind !== 0;
          if (!was && now) start = e.x;
          else if (was && !now) {
            let a = Math.max(0, start), b = Math.min(w, e.x);
            if (!this.aa) { a = Math.max(0, Math.ceil(start - 0.5)); b = Math.min(w, Math.ceil(e.x - 0.5)); }
            if (b <= a) continue;
            const ia = Math.floor(a), ib = Math.floor(b);
            if (!this.aa) { diff[ia] += 1; diff[ib] -= 1; }
            else if (ia === ib) direct[ia] += (b - a) * q;
            else {
              direct[ia] += (ia + 1 - a) * q;
              diff[ia + 1] += q; diff[ib] -= q;
              if (ib < w) direct[ib] += (b - ib) * q;
            }
            lo = Math.min(lo, ia); hi = Math.max(hi, ib);
          }
        }
      }
      if (hi < 0) continue;
      let run = 0;
      const row = y * w;
      for (let x = lo; x <= Math.min(hi + 1, w); x++) {
        run += diff[x];
        const c = direct[x] + run;
        direct[x] = 0; diff[x] = 0;
        if (x < w && c > 0.002) {
          this.put(row + x, c, t);
          if (x < bx0) bx0 = x; if (x + 1 > bx1) bx1 = x + 1;
        }
      }
      if (y < by0) by0 = y; by1 = y + 1;
    }
    if (bx1 > bx0) this.touch(bx0, by0, bx1, by1);
  }

  // A round-capped segment of half-width r. value scales its coverage; t0..t1 is the
  // gradient position along it when the layer colours by position on a path.
  segment(ax, ay, bx, by, r, value = 1, t0, t1 = t0) {
    const { w, h } = this, pad = r + 1.5;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - pad)), x1 = Math.min(w, Math.ceil(Math.max(ax, bx) + pad));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by) - pad)), y1 = Math.min(h, Math.ceil(Math.max(ay, by) + pad));
    if (x1 <= x0 || y1 <= y0) return;
    const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy;
    const thin = r < 0.5, peak = thin ? 2 * r : 1, hard = Math.max(r, 0.5);
    for (let y = y0; y < y1; y++) {
      const py = y + 0.5 - ay;
      for (let x = x0; x < x1; x++) {
        const px = x + 0.5 - ax;
        const s = len2 ? Math.max(0, Math.min(1, (px * dx + py * dy) / len2)) : 0;
        const d = Math.hypot(px - s * dx, py - s * dy);
        let c;
        if (!this.aa) c = d <= hard ? 1 : 0;
        else c = thin ? peak * Math.max(0, 1 - d) : Math.max(0, Math.min(1, r + 0.5 - d));
        if (c > 0) this.put(y * w + x, c * value, t0 === undefined ? undefined : t0 + (t1 - t0) * s);
      }
    }
    this.touch(x0, y0, x1, y1);
  }

  dot(x, y, r, value = 1) { this.segment(x, y, x, y, r, value); }

  // Stroke a polyline. ts gives the gradient position at each point (optional).
  polyline(points, r, closed = false, ts, value = 1) {
    const n = points.length;
    if (n === 1) return this.dot(points[0][0], points[0][1], r, value);
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const a = points[i], b = points[(i + 1) % n];
      this.segment(a[0], a[1], b[0], b[1], r, value, ts?.[i], ts?.[(i + 1) % n]);
    }
  }
}
