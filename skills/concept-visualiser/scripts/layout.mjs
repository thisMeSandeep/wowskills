// Places boxes in ranks, nests groups, and routes arrows around boxes on a 10px grid.
const G = 10, snap = v => Math.round(v / G) * G;

// Approximate text width for Inter, Helvetica and Arial, slightly generous so text never spills.
export function textWidth(s, size, bold) {
  let w = 0;
  for (const c of String(s)) w += /[iljI.,:;'|!]/.test(c) ? .27 : /[ftr()[\]\/\- ]/.test(c) ? .34 : /[mwMW@%]/.test(c) ? .87 : /[A-Z]/.test(c) ? .69 : c > '\u2e7f' ? 1 : .555;
  return w * size * (bold ? 1.05 : 1.04);
}
export function wrap(text, width, size, bold) {
  const out = []; let line = '';
  for (let word of String(text ?? '').split(/\s+/).filter(Boolean)) {
    if (line && textWidth(line + ' ' + word, size, bold) > width) { out.push(line); line = ''; }
    while (textWidth(word, size, bold) > width) { let n = word.length - 1; while (n > 1 && textWidth(word.slice(0, n), size, bold) > width) n--; out.push(word.slice(0, n)); word = word.slice(n); }
    line = line ? line + ' ' + word : word;
  }
  if (line) out.push(line); return out;
}

function ranked(items, pairs, dir, gapMain, gapCross) {
  const R = dir === 'right', W = R ? 'w' : 'h', H = R ? 'h' : 'w', ids = items.map(t => t.id), out = new Map(ids.map(i => [i, []])), dag = [], mark = new Map();
  for (const [a, b] of pairs) if (!out.get(a).includes(b)) out.get(a).push(b);
  const indeg = id => pairs.filter(p => p[1] === id).length;
  const visit = v => { mark.set(v, 1); for (const b of out.get(v)) if (mark.get(b) === 1) dag.push([b, v]); else { dag.push([v, b]); if (!mark.has(b)) visit(b); } mark.set(v, 2); };
  [...ids].sort((a, b) => (indeg(a) > 0) - (indeg(b) > 0)).forEach(i => mark.has(i) || visit(i));
  const rank = new Map(ids.map(i => [i, 0]));
  for (let go = true, n = 0; go && n++ <= ids.length;) { go = false; for (const [a, b] of dag) if (rank.get(b) <= rank.get(a)) { rank.set(b, rank.get(a) + 1); go = true; } }
  for (const i of ids) if (!dag.some(e => e[1] === i)) { const r = Math.min(...dag.filter(e => e[0] === i).map(e => rank.get(e[1]))); if (isFinite(r)) rank.set(i, r - 1); }
  const rows = [], put = (r, c) => { (rows[r] ??= []).push(c); return c; };
  const cell = new Map(items.map(t => [t.id, put(rank.get(t.id), { id: t.id, s: t[H], m: t[W], up: [], dn: [] })]));
  for (const [a, b] of dag) { let prev = cell.get(a); for (let r = rank.get(a) + 1; r < rank.get(b); r++) { const d = put(r, { s: 0, m: 0, up: [prev], dn: [] }); prev.dn.push(d); prev = d; } prev.dn.push(cell.get(b)); cell.get(b).up.push(prev); }
  for (let i = 0; i < rows.length; i++) rows[i] ??= [];
  const avg = (q, k, d) => q.length ? q.reduce((x, c) => x + c[k], 0) / q.length : d, index = () => rows.forEach(r => r.forEach((c, i) => c.o = i));
  const crossings = () => { let n = 0; for (const r of rows) { const e = r.flatMap(c => c.dn.map(d => [c.o, d.o])); e.forEach((x, i) => e.slice(i + 1).forEach(y => { if ((x[0] - y[0]) * (x[1] - y[1]) < 0) n++; })); } return n; };
  index(); let best = crossings(), keep = rows.map(r => [...r]);
  for (let p = 0; p < 12 && best; p++) {
    for (const r of p % 2 ? [...rows].reverse() : rows) { r.forEach(c => c.b = avg(p % 2 ? c.dn : c.up, 'o', c.o)); r.sort((x, y) => x.b - y.b || x.o - y.o); r.forEach((c, i) => c.o = i); }
    const n = crossings(); if (n < best) { best = n; keep = rows.map(r => [...r]); }
  }
  keep.forEach((r, i) => rows[i] = r); index();
  const sep = (a, b) => (a.s + b.s) / 2 + (a.id && b.id ? gapCross : 30);
  for (const r of rows) { let y = 0; r.forEach((c, i) => c.y = y += i ? sep(r[i - 1], c) : 0); r.forEach(c => c.y -= y / 2); }
  for (let p = 0; p < 24; p++) for (const r of p % 2 ? [...rows].reverse() : rows) {
    if (!r.length) continue; const want = r.map(c => avg(p > 19 ? [...c.up, ...c.dn] : p % 2 ? c.dn : c.up, 'y', c.y)), f = [], b = [];
    r.forEach((c, i) => f[i] = i ? Math.max(want[i], f[i - 1] + sep(r[i - 1], c)) : want[i]);
    for (let i = r.length - 1; i >= 0; i--) b[i] = i < r.length - 1 ? Math.min(want[i], b[i + 1] - sep(r[i], r[i + 1])) : want[i];
    r.forEach((c, i) => c.y = (f[i] + b[i]) / 2);
  }
  const at = new Map(), real = rows.flat().filter(c => c.id), lo = Math.min(...real.map(c => c.y - c.s / 2)); let m = 0, cross = 0;
  for (const r of rows) { const t = Math.max(0, ...r.map(c => c.m)); for (const c of r) if (c.id) { const a = snap(m + (t - c.m) / 2), b = snap(c.y - c.s / 2 - lo); at.set(c.id, R ? { x: a, y: b } : { x: b, y: a }); cross = Math.max(cross, b + c.s); } m += t + gapMain; }
  m -= gapMain; return { at, w: R ? m : cross, h: R ? cross : m };
}

const PAD = 20, HEAD = 40, up20 = v => Math.ceil(v / 20) * 20;
function arrange(p, sizes, dir) {
  const groups = new Map((p.groups ?? []).map(g => [g.id, g])), nodes = new Map(p.nodes.map(n => [n.id, n])), edges = p.edges ?? [], box = new Map();
  const labelRoom = (list, d) => d === 'right' ? Math.max(70, up20(Math.max(0, ...list.map(e => e.label ? textWidth(e.label, 12.5, true) + 8 : 0)) + 50)) : list.some(e => e.label) ? (list.length > 3 ? 80 : 60) : 50;
  const inner = new Map();
  for (const [id, g] of groups) {
    const mine = p.nodes.filter(n => n.group === id), own = edges.filter(e => nodes.get(e.from).group === id && nodes.get(e.to).group === id), d = g.direction ?? (dir === 'right' ? 'down' : 'right');
    // Parts with no arrows between them stack along the group's direction.
    const l = own.length ? ranked(mine.map(n => ({ id: n.id, ...sizes.get(n.id) })), own.map(e => [e.from, e.to]), d, labelRoom(own, d), 40) : (() => { const at = new Map(); let c = 0, big = Math.max(...mine.map(n => sizes.get(n.id)[d === 'down' ? 'w' : 'h'])); for (const n of mine) { const s = sizes.get(n.id); at.set(n.id, d === 'down' ? { x: snap((big - s.w) / 2), y: c } : { x: c, y: snap((big - s.h) / 2) }); c += (d === 'down' ? s.h : s.w) + 30; } c -= 30; return { at, w: d === 'down' ? big : c, h: d === 'down' ? c : big }; })();
    const w = up20(Math.max(l.w, textWidth(g.label, 14, true)) + PAD * 2), h = up20(l.h + HEAD + PAD); inner.set(id, { ...l, w, h, dx: snap((w - l.w) / 2) });
  }
  const top = n => n.group ?? n.id, seen = new Set(), items = [];
  for (const n of p.nodes) if (!seen.has(top(n))) { seen.add(top(n)); const s = n.group ? inner.get(n.group) : sizes.get(n.id); items.push({ id: top(n), w: s.w, h: s.h }); }
  const outer = edges.filter(e => top(nodes.get(e.from)) !== top(nodes.get(e.to)));
  const l = ranked(items, outer.map(e => [top(nodes.get(e.from)), top(nodes.get(e.to))]), dir, labelRoom(outer, dir), 50), frames = [];
  for (const it of items) {
    const q = l.at.get(it.id), g = inner.get(it.id); if (!g) { box.set(it.id, { ...q, w: it.w, h: it.h }); continue; }
    frames.push({ id: it.id, label: groups.get(it.id).label, x: q.x, y: q.y, w: g.w, h: g.h });
    for (const [id, a] of g.at) box.set(id, { x: q.x + g.dx + a.x, y: q.y + HEAD + a.y, ...sizes.get(id) });
  }
  return { box, frames, w: l.w, h: l.h, dir };
}

class Heap { a = []; push(k, v) { const a = this.a; a.push([k, v]); let i = a.length - 1; while (i) { const p = (i - 1) >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }
  pop() { const a = this.a, r = a[0], l = a.pop(); if (a.length) { a[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= a.length) break; if (c + 1 < a.length && a[c + 1][0] < a[c][0]) c++; if (a[i][0] <= a[c][0]) break; [a[i], a[c]] = [a[c], a[i]]; i = c; } } return r; } }
const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];   // right, down, left, up
// Cheapest path on the grid: short, few bends, clear of boxes, and not on top of other arrows.
function route(p, lay) {
  const M = 80, cols = Math.ceil((lay.w + M * 2) / G) + 1, rows = Math.ceil((lay.h + M * 2) / G) + 1, n = cols * rows, wall = new Uint8Array(n), cost = new Float32Array(n), used = [new Uint8Array(n), new Uint8Array(n)], ports = new Map();
  const at = (x, y) => Math.round((y + M) / G) * cols + Math.round((x + M) / G), each = (b, r, f) => { for (let y = b.y - r; y <= b.y + b.h + r; y += G) for (let x = b.x - r; x <= b.x + b.w + r; x += G) if (x >= -M && y >= -M && x <= lay.w + M && y <= lay.h + M) f(at(x, y)); };
  for (const b of lay.box.values()) { each(b, 10, i => cost[i] += 3); each(b, 0, i => wall[i] = 1); }
  for (const f of lay.frames) { each({ x: f.x, y: f.y, w: Math.max(0, snap(textWidth(f.label, 14, true) + 20)), h: 30 }, 0, i => cost[i] += 12); for (const y of [f.y, f.y + f.h]) each({ x: f.x, y, w: f.w, h: 0 }, 0, i => cost[i] += 2); for (const x of [f.x, f.x + f.w]) each({ x, y: f.y, w: 0, h: f.h }, 0, i => cost[i] += 2); }
  const kind = new Map(p.nodes.map(x => [x.id, x.kind])), prefer = lay.dir === 'right' ? 0 : 1;
  const doors = (id, out) => { const b = lay.box.get(id), r = []; for (let d = 0; d < 4; d++) { const flat = d % 2 === 0, len = flat ? b.h : b.w, offs = kind.get(id) === 'decision' ? [0] : [0, -20, 20, -40, 40].filter(o => Math.abs(o) <= len / 2 - 20); for (const o of offs) { const x = d === 0 ? b.x + b.w : d === 2 ? b.x : b.x + b.w / 2 + o, y = d === 1 ? b.y + b.h : d === 3 ? b.y : b.y + b.h / 2 + o, key = `${id}|${d}|${o}`, X = x + DIR[d][0] * 20, Y = y + DIR[d][1] * 20; if (wall[at(X, Y)] || wall[at(x + DIR[d][0] * 10, y + DIR[d][1] * 10)]) continue; r.push({ x, y, X, Y, d, key, c: Math.abs(o) * .15 + (ports.get(key) ? 40 : 0) + (d === (out ? prefer : (prefer + 2) % 4) ? 0 : 16) }); } } return r; };
  const dist = e => { const a = lay.box.get(e.from), b = lay.box.get(e.to); return Math.abs(a.x + a.w / 2 - b.x - b.w / 2) + Math.abs(a.y + a.h / 2 - b.y - b.h / 2); };
  const paths = new Map(), failed = [];
  for (const e of [...(p.edges ?? [])].sort((a, b) => dist(a) - dist(b))) {
    const best = new Float32Array(n * 4).fill(Infinity), from = new Int32Array(n * 4).fill(-1), start = new Map(), goal = new Map(), q = new Heap();
    for (const s of doors(e.from, true)) { const k = at(s.X, s.Y) * 4 + s.d; if (s.c < best[k]) { best[k] = s.c; start.set(k, s); q.push(s.c, k); } }
    for (const t of doors(e.to, false)) { const i = at(t.X, t.Y); (goal.get(i) ?? goal.set(i, []).get(i)).push(t); }
    let end = null, endCost = Infinity;
    while (q.a.length) {
      const [c, k] = q.pop(); if (c > best[k]) continue; if (c >= endCost) break; const i = k >> 2, d = k & 3;
      for (const t of goal.get(i) ?? []) { const turn = (t.d + 2) % 4; if (turn === (d + 2) % 4) continue; const f = c + t.c + (turn === d ? 0 : 9); if (f < endCost) { endCost = f; end = { k, t }; } }
      const x = i % cols, y = (i / cols) | 0;
      for (let nd = 0; nd < 4; nd++) {
        if (nd === (d + 2) % 4) continue; const X = x + DIR[nd][0], Y = y + DIR[nd][1]; if (X < 0 || Y < 0 || X >= cols || Y >= rows) continue; const j = Y * cols + X; if (wall[j]) continue;
        const axis = nd % 2, side = axis ? 1 : cols;
        const f = c + 1 + cost[j] + (nd === d ? 0 : 9) + (used[axis][j] ? 45 : 0) + (used[1 - axis][j] ? 14 : 0) + (used[axis][j - side] || used[axis][j + side] ? 5 : 0);
        const m = j * 4 + nd; if (f < best[m]) { best[m] = f; from[m] = k; q.push(f, m); }
      }
    }
    if (!end) { failed.push(e); continue; }
    const cells = []; let k = end.k; for (;;) { cells.unshift(k); if (from[k] < 0) break; k = from[k]; }
    const s = start.get(k), pts = [[s.x, s.y], ...cells.map(c => [((c >> 2) % cols) * G - M, (((c >> 2) / cols) | 0) * G - M]), [end.t.x, end.t.y]];
    ports.set(s.key, 1); ports.set(end.t.key, 1);
    const line = pts.filter((q, i) => !i || i === pts.length - 1 || !((pts[i - 1][0] === q[0] && q[0] === pts[i + 1][0]) || (pts[i - 1][1] === q[1] && q[1] === pts[i + 1][1])));
    for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]], axis = a[0] === b[0] ? 1 : 0, len = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); for (let t = 0; t <= len; t += G) used[axis][at(a[0] + (b[0] - a[0]) * t / len, a[1] + (b[1] - a[1]) * t / len)] = 1; }
    paths.set(e, line);
  }
  return { paths, failed };
}

const hit = (a, b, m = 0) => a.x < b.x + b.w + m && a.x + a.w + m > b.x && a.y < b.y + b.h + m && a.y + a.h + m > b.y;
const segs = l => l.slice(1).map((b, i) => [l[i], b]);
function labels(p, lay, paths) {
  const placed = [], lost = [], tips = [...paths.values()].map(l => ({ x: l.at(-1)[0] - 11, y: l.at(-1)[1] - 11, w: 22, h: 22 })), solid = [...lay.box.values(), ...lay.frames.map(f => ({ x: f.x, y: f.y, w: textWidth(f.label, 14, true) + 24, h: 30 }))];
  for (const [e, line] of [...paths].sort((a, b) => a[1].length - b[1].length)) {
    if (!e.label) continue; const w = textWidth(e.label, 12.5, true) + 18, h = 24; let best = null;
    for (const [a, b] of segs(line)) for (const t of [.5, .4, .6, .3, .7, .2, .8]) {
      const len = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]), flat = a[1] === b[1], x = a[0] + (b[0] - a[0]) * t - w / 2, y = a[1] + (b[1] - a[1]) * t - h / 2, r = { x, y, w, h, e };
      if (solid.some(s => hit(r, s, 3)) || tips.some(s => hit(r, s)) || placed.some(s => hit(r, s, 4))) continue;
      let c = Math.abs(t - .5) * 20 + (flat && len < w + 24 ? (len < w + 10 ? 150 : 40) : 0) + (!flat && len < 40 ? 150 : 0) - Math.min(len, 200) * .05;
      for (const [o, l] of paths) if (o !== e) for (const [u, v] of segs(l)) if (hit(r, { x: Math.min(u[0], v[0]), y: Math.min(u[1], v[1]), w: Math.abs(u[0] - v[0]), h: Math.abs(u[1] - v[1]) }, 2)) c += 200;
      if (!best || c < best.c) best = { ...r, c };
    }
    if (best) placed.push(best); if (!best || best.c > 120) lost.push(e);   // a label that hides its own or another arrow is placed, and reported
  }
  return { placed, lost };
}
function crossings(paths) {
  let n = 0; const all = [...paths.values()];
  all.forEach((a, i) => all.slice(i + 1).forEach(b => { for (const [p, q] of segs(a)) for (const [r, s] of segs(b)) { const f = p[1] === q[1]; if (f === (r[1] === s[1])) continue; const [h, v] = f ? [[p, q], [r, s]] : [[r, s], [p, q]], x = v[0][0], y = h[0][1]; if (x > Math.min(h[0][0], h[1][0]) && x < Math.max(h[0][0], h[1][0]) && y > Math.min(v[0][1], v[1][1]) && y < Math.max(v[0][1], v[1][1])) n++; } }));
  return n;
}
// Lay the diagram out; without a fixed direction, take the one that reads larger in the room given.
export function layout(p, sizes, room = [1280, 760]) {
  const tries = (p.direction ? [p.direction] : ['right', 'down']).map(dir => {
    const lay = arrange(p, sizes, dir), r = route(p, lay), l = labels(p, lay, r.paths), cross = crossings(r.paths);
    let x0 = 0, y0 = 0, x1 = lay.w, y1 = lay.h; const grow = b => { x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h); };
    for (const line of r.paths.values()) for (const [x, y] of line) grow({ x, y, w: 0, h: 0 }); l.placed.forEach(grow);
    const scale = Math.min(1.1, room[0] / (x1 - x0), room[1] / (y1 - y0));
    return { ...lay, ...r, ...l, cross, area: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, score: scale - cross * .04 - (l.lost.length + r.failed.length) * .15 };
  });
  return tries.sort((a, b) => b.score - a.score)[0];
}
