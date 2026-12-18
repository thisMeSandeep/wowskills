// Outline builders. Every function returns points in pixels.
const RAD = Math.PI / 180;

export function rotate(points, cx, cy, degrees) {
  if (!degrees) return points;
  const c = Math.cos(degrees * RAD), s = Math.sin(degrees * RAD);
  return points.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
}

// Angles in degrees, 0 at three o'clock, increasing clockwise on screen.
export function ellipse(cx, cy, rx, ry, rot = 0, from = 0, to = 360) {
  const sweep = Math.abs(to - from), full = sweep >= 360;
  const perimeter = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2) * Math.min(sweep, 360) / 360;
  const n = Math.max(8, Math.min(4096, Math.ceil(perimeter / 1.5)));
  const pts = [];
  for (let i = 0; i < (full ? n : n + 1); i++) {
    const a = (from + (to - from) * i / n) * RAD;
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return rotate(pts, cx, cy, rot);
}

export function rect(x, y, w, h, radius = 0, rot = 0) {
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  let pts;
  if (r < 0.25) pts = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  else {
    pts = [];
    const corners = [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]];
    for (const [cx, cy, start] of corners) pts.push(...ellipse(cx, cy, r, r, 0, start, start + 90));
  }
  return rotate(pts, x + w / 2, y + h / 2, rot);
}

// Catmull-Rom spline through the points. Returns points and, for each, its
// position along the original point list (0 .. n-1), for colouring by index.
export function smooth(points, closed) {
  const n = points.length, out = [], at = [];
  const get = i => closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))];
  const segments = closed ? n : n - 1;
  for (let i = 0; i < segments; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    const steps = Math.max(2, Math.min(64, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 3)));
    for (let k = 0; k < steps; k++) {
      const t = k / steps, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
      at.push(i + t);
    }
  }
  if (!closed) { out.push(points[n - 1]); at.push(n - 1); }
  return { points: out, at };
}

export function bounds(points) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of points) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return [x0, y0, x1, y1];
}

// A conifer: stacked drooping tiers, asymmetric, base at (x, base).
export function pine(x, base, height, rand) {
  const tiers = Math.max(3, Math.min(11, Math.round(height / 7)));
  const top = base - height, step = height * 0.9 / tiers, right = [], left = [];
  for (let i = 1; i <= tiers; i++) {
    const y = top + step * i, spread = height * (0.05 + 0.17 * i / tiers);
    const notch = y - step * 0.45;
    right.push([x + spread * 0.42 * (0.8 + 0.4 * rand()), notch], [x + spread * (0.75 + 0.5 * rand()), y + step * 0.15]);
    left.push([x - spread * 0.42 * (0.8 + 0.4 * rand()), notch], [x - spread * (0.75 + 0.5 * rand()), y + step * 0.15]);
  }
  const trunk = Math.max(0.6, height * 0.025);
  return [[x, top], ...right, [x + trunk, base], [x - trunk, base], ...left.reverse()];
}

// A broadleaf tree: a few overlapping canopy discs on a short trunk.
export function broadleaf(x, base, height, rand) {
  const r = height * (0.26 + 0.08 * rand()), cy = base - height + r, contours = [];
  const lobes = 2 + Math.floor(rand() * 3);
  contours.push(ellipse(x, cy, r, r * (0.9 + 0.15 * rand())));
  for (let i = 0; i < lobes; i++) {
    const a = (rand() * 2 - 1) * 1.2, rr = r * (0.55 + 0.3 * rand());
    contours.push(ellipse(x + Math.sin(a) * r * 0.75, cy + r * (0.15 + 0.35 * rand()), rr, rr));
  }
  const trunk = Math.max(0.6, height * 0.035);
  contours.push([[x - trunk, cy], [x + trunk, cy], [x + trunk, base], [x - trunk, base]]);
  return contours;
}
