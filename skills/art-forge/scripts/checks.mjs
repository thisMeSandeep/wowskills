// Post-render review: turns problems that are easy to miss when you cannot
// see the image well into warnings with a suggested fix.

const label = r => `layers[${r.index}] ${r.type}${r.name ? ` "${r.name}"` : ''}`;
const pct = v => (Math.abs(v) * 100).toFixed(1) + '%';
const onArc = (arc, deg) => {
  if (!arc) return true;
  const [a, b] = [Math.min(...arc), Math.max(...arc)];
  if (b - a >= 360) return true;
  const t = ((deg - a) % 360 + 360) % 360;
  return t <= b - a;
};
const FRAMED = new Set(['orb', 'ellipse', 'rect', 'polygon', 'birds']);

export function review({ layers, w, h, unit, values, reserves }) {
  const warnings = [], tol = 0.012 * unit;
  const live = layers.filter(r => r.touched);

  for (const r of layers) {
    if (!r.touched) { warnings.push(`${label(r)} paints nothing on the canvas. Check its coordinates, size, opacity, fade and clip.`); continue; }
    if (!r.soft && r.painted > w * h * 0.0005 && r.visible / r.painted < 0.03)
      warnings.push(`${label(r)} is ${pct(1 - r.visible / r.painted)} hidden by later layers. Move it, reorder the layers or remove it.`);
    if (!r.soft && r.opacity >= 0.35 && r.dN >= 12 && r.dSum / r.dN < 0.03)
      warnings.push(`${label(r)} barely differs from what lies behind it (mean OKLab difference ${(r.dSum / r.dN).toFixed(3)}; distinct silhouettes usually need 0.05 or more). Separate their values, or confirm the subtlety is intended.`);
  }

  // Circles whose edges almost meet read as accidents.
  const circles = live.filter(r => r.geo.circle);
  for (let i = 0; i < circles.length; i++) for (let j = i + 1; j < circles.length; j++) {
    const [x1, y1, r1, arc1] = circles[i].geo.circle, [x2, y2, r2, arc2] = circles[j].geo.circle;
    const d = Math.hypot(x1 - x2, y1 - y2), outer = d - r1 - r2, inner = Math.max(r1, r2) - d - Math.min(r1, r2);
    // Where the edges meet, seen from each centre; a partial arc only counts if it reaches there.
    const toward = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, inner1 = r1 < r2 && Math.abs(inner) < tol;
    if (!onArc(arc1, inner1 ? toward + 180 : toward) || !onArc(arc2, inner1 || Math.abs(inner) >= tol ? toward + 180 : toward)) continue;
    if (Math.abs(outer) < tol) warnings.push(`${label(circles[i])} and ${label(circles[j])} nearly touch at their edges (${outer < 0 ? 'overlap' : 'gap'} of ${pct(outer / unit)} of the short side). Overlap them decisively or leave clear space.`);
    else if (Math.abs(inner) < tol && d > 1) warnings.push(`${label(circles[i])} and ${label(circles[j])} nearly touch on the inside edge. Nest one clearly inside or move it out.`);
  }

  // A disc grazing a crest drawn in front of it.
  for (const c of circles) for (const r of live.filter(q => q.geo.top && q.index > c.index)) {
    const [cx, cy, rad, arc] = c.geo.circle;
    if (!onArc(arc, 90)) continue;                 // its lower edge is a chord, not the curve
    let gap = Infinity;
    for (let x = Math.max(0, Math.ceil(cx - rad)); x < Math.min(w, cx + rad); x++)
      gap = Math.min(gap, r.geo.top[x] - (cy + Math.sqrt(Math.max(0, rad * rad - (x + 0.5 - cx) ** 2))));
    if (Number.isFinite(gap) && Math.abs(gap) < tol)
      warnings.push(`${label(c)} ${gap > 0 ? 'hovers just above' : 'dips only a sliver behind'} the crest of ${label(r)} (${pct(gap / unit)}). Sink it clearly behind the ridge or lift it clear.`);
  }

  // Shapes that nearly touch, or are barely cropped by, the frame.
  for (const r of live.filter(q => FRAMED.has(q.type) && q.geo.frame && !q.soft)) {
    const [x0, y0, x1, y1] = r.geo.frame, sides = [];
    if (x1 - x0 < 0.7 * w) sides.push(['left', x0], ['right', w - x1]);
    if (y1 - y0 < 0.7 * h) sides.push(['top', y0], ['bottom', h - y1]);
    for (const [side, gap] of sides) {
      if (Math.abs(gap) <= 0.5) continue;      // aligned to the edge on purpose
      if (gap > 0 && gap < 0.015 * unit) warnings.push(`${label(r)} sits ${pct(gap / unit)} from the ${side} edge, which reads as a tangent. Move it inward or crop it boldly.`);
      else if (gap <= 0 && gap > -0.015 * unit) warnings.push(`${label(r)} is cropped by a sliver at the ${side} edge. Move it inward or crop it boldly.`);
    }
  }

  // Ridge crests that run together merge into one silhouette.
  const crests = live.filter(r => r.geo.top);
  for (let i = 0; i < crests.length; i++) for (let j = i + 1; j < crests.length; j++) {
    const a = crests[i].geo.top, b = crests[j].geo.top;
    let close = 0;
    for (let x = 0; x < w; x++)
      if (a[x] >= 0 && a[x] < h && Math.abs(a[x] - b[x]) < 0.004 * h) close++;
    if (close > 0.12 * w) warnings.push(`The crests of ${label(crests[i])} and ${label(crests[j])} run together over ${pct(close / w)} of the width. Separate their profiles so each ridge reads.`);
  }

  if (values.p95 - values.p5 < 0.22)
    warnings.push(`Values span only ${values.p5.toFixed(2)}–${values.p95.toFixed(2)} in OKLab lightness (5th–95th percentile), so the image will read flat as a thumbnail. Darken the foreground or brighten the light source.`);

  for (const r of reserves)
    if (r.std > 0.07 || r.edges > 0.02)
      warnings.push(`Reserved area [${r.box.join(', ')}] is busy (lightness spread ${r.std.toFixed(3)}, edge density ${pct(r.edges)}), so text placed there will fight the image. Quiet it or move the reserve.`);

  return warnings;
}
