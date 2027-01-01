// Turns a checked picture into SVG drawings and a standalone page.
import { layout, textWidth, wrap } from './layout.mjs';

// A neutral frame: greys and hairlines carry the structure, and colour appears only where a tone was set.
const THEMES = {
  light: { bg: '#ffffff', stage: '#f7f7f8', group: '#efeff1', card: '#ffffff', chip: '#e9e9ec', hair: '#e4e4e7', hair2: '#d0d0d6', ink: '#18181b', mid: '#3f3f46', dim: '#66666f', line: '#85858f', accent: '#2563eb', good: '#16a34a', bad: '#dc2626', quiet: '#a0a0a8', 'accent-tint': '#e9f0fd', 'good-tint': '#e6f5ec', 'bad-tint': '#fceaea', 'quiet-tint': '#f2f2f4', 'accent-hair': '#b9cff9', 'good-hair': '#aedcbf', 'bad-hair': '#f3bcbc', 'quiet-hair': '#e4e4e7', 'accent-ink': '#1d4ed8', 'good-ink': '#166534', 'bad-ink': '#b91c1c', 'quiet-ink': '#66666f' },
  dark: { bg: '#0a0a0b', stage: '#121214', group: '#19191c', card: '#222226', chip: '#2f2f34', hair: '#2e2e33', hair2: '#46464d', ink: '#f4f4f5', mid: '#c9c9cf', dim: '#a1a1aa', line: '#85858f', accent: '#60a5fa', good: '#4ade80', bad: '#f87171', quiet: '#66666f', 'accent-tint': '#1b2a44', 'good-tint': '#16301f', 'bad-tint': '#3b1d1f', 'quiet-tint': '#1c1c1f', 'accent-hair': '#2f4d80', 'good-hair': '#26593a', 'bad-hair': '#703234', 'quiet-hair': '#2e2e33', 'accent-ink': '#93c5fd', 'good-ink': '#86efac', 'bad-ink': '#fca5a5', 'quiet-ink': '#a1a1aa' },
};
// On the page the same drawing uses variables, so light and dark need no second copy.
THEMES.page = Object.fromEntries(Object.keys(THEMES.light).map(k => [k, `var(--${k})`]));
const vars = T => Object.entries(T).map(([k, v]) => `--${k}:${v}`).join(';');
const ICON = {
  service: 'M2 3h14v5H2zM2 10h14v5H2zM5 5.500h.01M5 12.500h.01', person: 'M9 9a3.500 3.500 0 100-7 3.500 3.500 0 000 7zM2.500 16.500c.5-4 3-5.500 6.500-5.500s6 1.500 6.500 5.500', queue: 'M1.500 5.500h4v7h-4zM7 5.500h4v7H7zM12.500 5.500h4v7h-4z',
  external: 'M10 3h5v5M15 3L8 10M13 11v4H3V5h4', store: 'M3 4.500c0-3.300 12-3.300 12 0v9c0 3.300-12 3.300-12 0zM3 4.500c0 3.300 12 3.300 12 0',
};
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const FONT = "Inter, 'Helvetica Neue', Helvetica, 'Segoe UI', Arial, sans-serif";
const text = (s, x, y, size, fill, { bold, anchor = 'start', track } = {}) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}"${bold ? ' font-weight="500"' : ''}${track ? ` letter-spacing="${track}"` : ''}>${esc(s)}</text>`;
const lines = (list, x, y, step, size, fill, o) => list.map((l, i) => text(l, x, y + i * step, size, fill, o)).join('');
const arrow = (id, c) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 .5L10 5 0 9.500z" fill="${c}"/></marker>`;
const defs = T => `<defs>${['line', 'accent', 'good', 'bad', 'quiet'].map(k => arrow('a-' + k, T[k])).join('')}</defs>`;

const open = (w, h, label) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="${esc(FONT)}" style="font-variant-numeric:tabular-nums" role="img" aria-label="${esc(label)}">`;
// The image: title and takeaway, the drawing on a grey stage, small print. `stage: false` leaves the drawing on the page colour.
function sheet(p, T, body, w, h, { stage = true } = {}) {
  const M = 40, P = stage ? 32 : 0, W = Math.max(w + P * 2, 760), t = wrap(p.title, W, 30, true), k = wrap(p.takeaway, W, 16), n = wrap(p.note, W, 13);
  const top = M + t.length * 36 + k.length * 24 + 24, tall = h + P * 2, H = Math.ceil(top + tall + (n.length ? n.length * 19 + 20 : 0) + M), full = Math.ceil(W + M * 2), name = `${p.title}. ${p.takeaway}`;
  return {
    w: full, h: H, body, bw: w, bh: h,
    svg: `${open(full, H, name)}<title>${esc(p.title)}</title><desc>${esc(p.takeaway)}</desc>${defs(T)}<rect width="${full}" height="${H}" fill="${T.bg}"/>${lines(t, M, M + 24, 36, 30, T.ink, { bold: true, track: -.8 })}${lines(k, M, M + 16 + t.length * 36, 24, 16, T.dim)}${stage ? `<rect x="${M}" y="${top}" width="${W}" height="${tall}" rx="20" fill="${T.stage}" stroke="${T.hair}"/>` : ''}<g transform="translate(${M + (W - w) / 2} ${top + P})">${body}</g>${lines(n, M, top + tall + 32, 19, 13, T.dim)}</svg>`,
  };
}

const even = v => Math.ceil(v / 20) * 20;
const CENTRED = ['decision', 'start', 'end'], TILE = 32;
function sizeOf(n, width) {
  const k = n.kind ?? 'step', icon = ICON[k], w = width ?? (icon ? 240 : k === 'decision' ? 220 : k === 'start' || k === 'end' ? 160 : 200), room = w - 32 - (icon ? TILE + 12 : 0) - (k === 'decision' ? 24 : 0);
  const title = wrap(n.label, room, 15, true), detail = wrap(n.detail, room, 13);
  return { w, h: Math.max(60, even(28 + title.length * 20 + (detail.length ? detail.length * 18 + 2 : 0))), title, detail };
}
const paint = (T, tone) => tone ? { fill: T[tone + '-tint'], hair: T[tone + '-hair'], icon: T[tone + '-ink'] } : { fill: T.card, hair: T.hair, icon: T.dim };
function drawNode(n, b, s, T) {
  const k = n.kind ?? 'step', c = paint(T, n.tone), { x, y, w, h } = b, a = `fill="${c.fill}" stroke="${k === 'decision' && !n.tone ? T.hair2 : c.hair}"`, icon = ICON[k];
  const shape = k === 'decision' ? `<path d="${soft([[x, y + h / 2], [x + 20, y], [x + w - 20, y], [x + w, y + h / 2], [x + w - 20, y + h], [x + 20, y + h]], 7)}" ${a}/>` : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${k === 'start' || k === 'end' ? h / 2 : 12}" ${k === 'external' ? a.replace(/stroke=".*"/, `stroke="${n.tone ? c.hair : T.hair2}" stroke-dasharray="4 4"`) : a}/>`;
  const block = s.title.length * 20 + (s.detail.length ? s.detail.length * 18 + 2 : 0), ty = y + (h - block) / 2 + 15, mid = CENTRED.includes(k), tx = mid ? x + w / 2 : x + 16 + (icon ? TILE + 12 : 0), o = { anchor: mid ? 'middle' : 'start' }, iy = y + (h - TILE) / 2;
  const tile = icon ? `<rect x="${x + 14}" y="${iy}" width="${TILE}" height="${TILE}" rx="8" fill="${n.tone ? T.card : T.stage}" stroke="${c.hair}"/><path transform="translate(${x + 21} ${iy + 7})" d="${icon}" fill="none" stroke="${c.icon}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>` : '';
  return `<g class="n" data-n="${esc(n.id)}">${shape}${tile}${lines(s.title, tx, ty, 20, 15, T.ink, { ...o, bold: true, track: -.1 })}${lines(s.detail, tx, ty + s.title.length * 20 + 1, 18, 13, T.dim, o)}</g>`;
}
const near = (p, b, r) => { const l = Math.hypot(p[0] - b[0], p[1] - b[1]), q = Math.min(r, l / 2) / l; return [b[0] + (p[0] - b[0]) * q, b[1] + (p[1] - b[1]) * q]; };
const soft = (pts, r) => pts.map((b, i) => `${i ? 'L' : 'M'}${near(pts.at(i - 1), b, r)}Q${b} ${near(pts[(i + 1) % pts.length], b, r)}`).join('') + 'z';
function rounded(pts, r = 12) {
  let d = `M${pts[0]}`; for (let i = 1; i < pts.length - 1; i++) d += `L${near(pts[i - 1], pts[i], r)}Q${pts[i]} ${near(pts[i + 1], pts[i], r)}`;
  return d + `L${pts.at(-1)}`;
}
function diagram(p, T, room) {
  const sizes = new Map(p.nodes.map(n => [n.id, sizeOf(n)])), L = layout(p, sizes, room), notes = [];
  if (L.failed.length) notes.push(...L.failed.map(e => `no room to draw ${e.from} -> ${e.to}; simplify or change "direction"`));
  if (L.lost.length) notes.push(...L.lost.map(e => `the label "${e.label}" has no clear space; shorten it or change "direction"`));
  if (L.cross > Math.max(1, (p.edges ?? []).length / 10)) notes.push(`${L.cross} arrows cross; reorder nodes, regroup, drop an arrow or change "direction"`);
  const tag = e => `data-e="${esc(e.from + '->' + e.to)}" data-a="${esc(e.from)}" data-b="${esc(e.to)}"`;
  const body = `<g transform="translate(${-L.area.x} ${-L.area.y})">` + L.frames.map(f => `<g class="g"><rect x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" rx="16" fill="${T.group}" stroke="${T.hair}"/>${text(f.label, f.x + 18, f.y + 25, 13, T.dim, { bold: true })}</g>`).join('')
    + [...L.paths].map(([e, l]) => `<path class="e" ${tag(e)} d="${rounded(l)}" fill="none" stroke="${T[e.tone ?? 'line']}" stroke-width="${e.tone && e.tone !== 'quiet' ? 2 : 1.5}"${e.dashed ? ' stroke-dasharray="5 5"' : ''} marker-end="url(#a-${e.tone ?? 'line'})"/>`).join('')
    + p.nodes.map(n => drawNode(n, L.box.get(n.id), sizes.get(n.id), T)).join('')
    + L.placed.map(r => { const c = paint(T, r.e.tone); return `<g class="e" ${tag(r.e)}><rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="${r.h / 2}" fill="${c.fill}" stroke="${c.hair}"/>${text(r.e.label, r.x + r.w / 2, r.y + 16.3, 12.5, r.e.tone ? c.icon : T.mid, { anchor: 'middle', bold: true })}</g>`; }).join('') + '</g>';
  return { ...sheet(p, T, body, L.area.w, L.area.h), notes, steps: p.steps ?? [] };
}

function sequence(p, T) {
  const col = new Map(p.actors.map((a, i) => [a.id, i])), sizes = p.actors.map(a => sizeOf({ ...a, kind: a.kind ?? 'service' }, 180)), headH = Math.max(...sizes.map(s => s.h));
  const gap = p.actors.slice(1).map(() => 210), size = m => Math.max(textWidth(m.label, 14, true) + 30, m.when ? textWidth('If ' + m.when, 13) : 0, m.detail ? Math.min(230, textWidth(m.detail, 13)) : 0) + 36;
  for (const m of p.messages) { const a = Math.min(col.get(m.from), col.get(m.to)), b = Math.max(col.get(m.from), col.get(m.to)); if (a === b) { if (a < gap.length) gap[a] = Math.max(gap[a], Math.min(300, size(m) + 40)); } else { const has = gap.slice(a, b).reduce((x, y) => x + y, 0); if (size(m) > has) for (let i = a; i < b; i++) gap[i] += (size(m) - has) / (b - a); } }
  const x = [90]; gap.forEach((g, i) => x.push(x[i] + g)); const last = p.messages.some(m => m.from === m.to && col.get(m.from) === x.length - 1), W = x.at(-1) + (last ? 260 : 90);
  let y = headH + 22, phase, out = '';
  p.messages.forEach((m, i) => {
    if (m.phase && m.phase !== phase) { const w = textWidth(m.phase, 12.5, true) + 22; out += `<path d="M0 ${y + 16}H${W}" stroke="${T.hair}"/><rect x="${(W - w) / 2}" y="${y + 4}" width="${w}" height="24" rx="12" fill="${T.card}" stroke="${T.hair}"/>${text(m.phase, W / 2, y + 20.3, 12.5, T.dim, { bold: true, anchor: 'middle' })}`; y += 40; } phase = m.phase ?? phase;
    const a = x[col.get(m.from)], b = x[col.get(m.to)], self = a === b, c = T[m.tone ?? 'line'], mid = self ? a + 46 : (a + b) / 2, o = { anchor: self ? 'start' : 'middle' }, det = wrap(m.detail, self ? 200 : Math.max(210, Math.abs(b - a) - 40), 13), tw = textWidth(m.label, 14, true), nx = self ? mid + 9 : mid - tw / 2 - 5, y0 = y;
    const wide = Math.max(tw + 34, ...det.map(d => textWidth(d, 13)), m.when ? textWidth('If ' + m.when, 13) : 0); let g = `<rect x="${self ? mid - 4 : mid - wide / 2 - 4}" y="${y0 + 2}" width="${wide + 8}" height="${(m.when ? 18 : 0) + 22 + det.length * 17}" fill="${T.stage}"/>`;
    if (m.when) { g += text('If ' + m.when.replace(/^if /i, ''), mid, y + 14, 13, T.dim, o); y += 18; }
    g += `<circle cx="${nx}" cy="${y + 11}" r="10" fill="${m.tone ? T[m.tone + '-tint'] : T.chip}"/>${text(i + 1, nx, y + 15.2, 11.5, m.tone ? T[m.tone + '-ink'] : T.mid, { bold: true, anchor: 'middle' })}${text(m.label, nx + 17, y + 16, 14, T.ink, { bold: true })}`; y += 24;
    if (det.length) { g += lines(det, mid, y + 11, 17, 13, T.dim, o); y += det.length * 17; }
    if (self) { y = Math.max(y, y0 + 34); g += `<path d="M${a} ${y0 + 10}h28q8 0 8 8V${y - 8}q0 8 -8 8h-25" fill="none" stroke="${c}" stroke-width="${m.tone ? 2 : 1.5}" marker-end="url(#a-${m.tone ?? 'line'})"/>`; y += 20; }
    else { y += 8; g += `<path d="M${a} ${y}H${b - Math.sign(b - a) * 2}" stroke="${c}" stroke-width="${m.tone ? 2 : 1.5}" fill="none"${m.reply ? ' stroke-dasharray="6 5"' : ''} marker-end="url(#a-${m.tone ?? 'line'})"/>`; y += 18; }
    out += `<g class="m" data-m="${i}">${g}</g>`;
  });
  const life = x.map(v => `<path d="M${v} ${headH}V${y}" stroke="${T.hair2}" stroke-dasharray="2 5"/>`).join(''), heads = p.actors.map((a, i) => drawNode({ ...a, kind: a.kind ?? 'service' }, { x: x[i] - 90, y: 0, w: 180, h: headH }, sizes[i], T)).join('');
  return { ...sheet(p, T, life + heads + out, W, y), notes: [], steps: p.messages.map((m, i) => ({ title: m.label, text: [m.when && `Only if ${m.when.replace(/^if /i, '')}.`, m.detail].filter(Boolean).join(' '), message: i })) };
}

const cellsOf = c => c === null ? [] : (Array.isArray(c) ? c : [c]).filter(v => v !== null && v !== '').map(v => typeof v === 'object' ? v : { text: String(v) });
function frames(p, T) {
  const all = p.frames.flatMap(f => f.rows.flatMap(r => r.cells.flatMap(cellsOf))), cw = Math.max(48, Math.ceil(Math.max(0, ...all.map(c => textWidth(c.text, 15, true))) + 20)), CH = 36;
  const wide = Math.max(...p.frames.flatMap(f => f.rows.map(r => r.cells.length))) * (cw + 6), PW = Math.max(300, wide - 6) + 52;
  // One frame's rows, drawn from 0,0.
  const rows = f => {
    let y = 0, o = '';
    f.rows.forEach((r, n) => {
      if (n) y += 20; if (r.label) { o += text(r.label, 0, y + 11, 13, T.dim, { bold: true }); y += 22; }
      const h = Math.max(1, ...r.cells.map(c => cellsOf(c).length)) * (CH + 4) + 4;
      r.cells.forEach((c, j) => { const x = j * (cw + 6); o += `<rect x="${x}" y="${y}" width="${cw}" height="${h}" rx="12" fill="${T.group}" stroke="${T.hair}"/>`; cellsOf(c).forEach((v, k) => { const q = paint(T, v.tone), top = y + 4 + k * (CH + 4); o += `<rect x="${x + 4}" y="${top}" width="${cw - 8}" height="${CH}" rx="8" fill="${q.fill}" stroke="${q.hair}"/>${text(v.text, x + cw / 2, top + 23, 15, v.tone ? q.icon : T.ink, { bold: true, anchor: 'middle' })}`; }); if (r.index) o += text(j, x + cw / 2, y + h + 17, 12.5, T.dim, { anchor: 'middle' }); });
      y += h + (r.index ? 22 : 0);
    });
    return { o, h: y };
  };
  const cols = p.columns ?? Math.min(p.frames.length, Math.max(1, Math.min(3, Math.floor(1400 / PW)), p.frames.length === 4 && PW < 700 ? 2 : 0)) , even4 = !p.columns && p.frames.length === 4 ? Math.min(cols, 2) : cols;
  const drawn = p.frames.map(rows), same = T === THEMES.page;   // on the page every tray is the same size, so stepping does not make parts jump
  // Each frame is a tray: the picture on an inset stage, its caption underneath.
  const caps = p.frames.map(f => ({ t: wrap(f.title, PW - 64, 15, true), b: wrap(f.text, PW - 36, 13.5) })); let y = 0, body = '';
  const high = at => Math.max(...at.map(d => d.h)) + 40, deep = cs => Math.max(...cs.map(c => c.t.length * 21 + c.b.length * 19 + 34));
  for (let r = 0; r < drawn.length; r += even4) {
    const at = drawn.slice(r, r + even4), sh = high(same ? drawn : at), ch = deep(same ? caps : caps.slice(r, r + even4)), h = sh + ch + 6;
    at.forEach((d, j) => { const c = caps[r + j], ty = sh + 32; body += `<g class="f" data-f="${r + j}" transform="translate(${j * (PW + 16)} ${y})"><rect width="${PW}" height="${h}" rx="20" fill="${T.card}" stroke="${T.hair}"/><rect x="6" y="6" width="${PW - 12}" height="${sh}" rx="14" fill="${T.stage}" stroke="${T.hair}"/><g transform="translate(26 ${26 + (sh - 40 - d.h) / 2})">${d.o}</g><circle cx="28" cy="${ty - 5}" r="10" fill="${T.chip}"/>${text(r + j + 1, 28, ty - .8, 11.5, T.mid, { bold: true, anchor: 'middle' })}${lines(c.t, 46, ty, 21, 15, T.ink, { bold: true, track: -.1 })}${lines(c.b, 18, ty + c.t.length * 21 + 2, 19, 13.5, T.dim)}</g>`; });
    y += h + 16;
  }
  return { ...sheet(p, T, body, Math.min(even4, drawn.length) * (PW + 16) - 16, y - 16, { stage: false }), notes: [], steps: p.frames.map((f, i) => ({ title: f.title, text: f.text, frame: i })) };
}

// Several pictures on one canvas, in reading order, in as many rows as suit a wide screen.
function board(p, T, room) {
  const parts = p.pictures.map(q => {
    const r = PICTURES[q.type](q, T, room), W = Math.max(r.bw + 64, 520), t = wrap(q.title, W, 24, true), k = wrap(q.takeaway, W, 15), n = wrap(q.note, W, 13), top = t.length * 30 + k.length * 22 + 20, tall = r.bh + 64;
    return { r, q, w: W, h: top + tall + (n.length ? n.length * 19 + 20 : 0), o: `${lines(t, 0, 22, 30, 24, T.ink, { bold: true, track: -.5 })}${lines(k, 0, t.length * 30 + 14, 22, 15, T.dim)}<rect y="${top}" width="${W}" height="${tall}" rx="20" fill="${T.stage}" stroke="${T.hair}"/><g transform="translate(${(W - r.bw) / 2} ${top + 32})">${r.body}</g>${lines(n, 0, top + tall + 28, 19, 13, T.dim)}` };
  });
  const GAP = 120, place = cols => {
    let y = 0, w = 0; const at = [];
    for (let i = 0; i < parts.length; i += cols) { const row = parts.slice(i, i + cols); let x = 0; for (const s of row) { at.push([x, y]); x += s.w + GAP; } w = Math.max(w, x - GAP); y += Math.max(...row.map(s => s.h)) + GAP; }
    return { at, w, h: y - GAP };
  };
  const best = (p.columns ? [p.columns] : parts.map((_, i) => i + 1)).map(place).sort((a, b) => Math.max(a.w / 16, a.h / 9) - Math.max(b.w / 16, b.h / 9))[0];
  const body = parts.map((s, i) => `<g class="pic" data-k="${i}" transform="translate(${best.at[i]})">${s.o}</g>`).join('');
  return { ...sheet(p, T, body, best.w, best.h, { stage: false }), notes: parts.flatMap(s => s.r.notes.map(n => `"${s.q.title}": ${n}`)), steps: parts.flatMap((s, i) => [{ title: s.q.title, text: s.q.takeaway, pic: i, section: true }, ...s.r.steps.map(x => ({ ...x, pic: i }))]) };
}

const PICTURES = { diagram, sequence, frames, board };
export function draw(p, theme = 'light') {
  const r = PICTURES[p.type](p, THEMES[theme], theme === 'page' ? [1300, 640] : undefined);   // a page is wider than it is tall
  if (theme === 'page') return r;   // the canvas pans and zooms, so size does not matter there
  // Smallest type is 12.5px; estimate its size when the picture is shown 1200px wide.
  const small = r.w > 1200 && 12.5 * 1200 / r.w < 9, fix = p.type === 'board' ? 'deliver the .html page, or one picture at a time with --picture=N' : 'use fewer parts, group them, change "direction", or deliver the .html page';
  if (small) r.notes.push(`the image is ${r.w}px wide, so its text is small in a document; ${fix}`);
  if (r.h > r.w * 1.6) r.notes.push(`the image is tall (${r.w} x ${r.h}); ${fix}`);
  return r;
}

// Runs in the page. The camera (x, y, s) maps the drawing to the window; nothing limits where it can go.
const CAMERA = String.raw`
const $=i=>document.getElementById(i),R=document.documentElement,V=$('v'),W=$('w'),pics=[...document.querySelectorAll('.pic')],still=matchMedia('(prefers-reduced-motion:reduce)'),low=-1;
let x=0,y=0,s=1,i=low,raf=0,moved=false;
const hold=V.getAttribute('viewBox');V.removeAttribute('viewBox');
function put(){W.setAttribute('transform','translate('+x+' '+y+') scale('+s+')');let g=24*s;while(g<16)g*=2;while(g>40)g/=2;V.style.backgroundSize=g+'px '+g+'px';V.style.backgroundPosition=x+'px '+y+'px';$('z').textContent=Math.round(s*100)+'%'}
function fly(to,cut){cancelAnimationFrame(raf);if(cut||still.matches){({x,y,s}=to);return put()}
const a={x,y,s},t0=performance.now(),step=now=>{const t=Math.min(1,Math.max(0,now-t0)/420),e=1-Math.pow(1-t,3);s=a.s*Math.pow(to.s/a.s,e);const k=Math.abs(to.s-a.s)<1e-4?e:(s-a.s)/(to.s-a.s);x=a.x+(to.x-a.x)*k;y=a.y+(to.y-a.y)*k;put();if(t<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
function zoomed(px,py,k){const n=Math.min(8,Math.max(.02,s*k));return{s:n,x:px-(px-x)*n/s,y:py-(py-y)*n/s}}
function free(){cancelAnimationFrame(raf);moved=true}
function box(els){let a=1/0,b=1/0,c=-1/0,d=-1/0;for(const e of els){const r=e.getBoundingClientRect();a=Math.min(a,r.left);b=Math.min(b,r.top);c=Math.max(c,r.right);d=Math.max(d,r.bottom)}return{x:(a-x)/s,y:(b-y)/s,w:(c-a)/s,h:(d-b)/s}}
// Fit a box in the space the panels leave: under the title, or beside it, whichever is larger.
function aim(b,max){const P=28,h=$('head').getBoundingClientRect(),end=$('dock').getBoundingClientRect().top-P,right=innerWidth-P,top=$('tools').getBoundingClientRect(),clear=top.top<innerHeight/2?top.bottom+P:P;
return[[P,Math.max(h.bottom+P,clear)],[h.right+P,clear]].map(([l,t])=>{const w=Math.max(80,right-l),H=Math.max(80,end-t),k=Math.min(max,w/b.w,H/b.h);return{s:k,x:l+(w-b.w*k)/2-b.x*k,y:t+(H-b.h*k)/2-b.y*k}}).sort((p,q)=>q.s-p.s)[0]}
function target(){const q=S[i];if(!q)return aim(ALL,1.25);const p=pics[q.pic],lit=c=>box(p.querySelectorAll(c));
if(q.frame!==undefined)return aim(lit('.f:not(.off)'),1.7);const whole=aim(pics.length>1?box([p]):ALL,1.25);if(q.section||whole.s>=.8)return whole;
const near=aim(lit('.n:not(.off),.e:not(.off),.m:not(.off)'),1);return near.s>=.8||q.message===undefined?near:aim(lit('.m:not(.off)'),1)}
function say(q){$('t').textContent=q?q.title:'The whole picture';$('x').textContent=q?q.text||'':'Press Next to walk through it step by step.'}
function go(n){const was=S[i];i=Math.max(low,Math.min(S.length-1,n));const q=S[i];
if(S.length){say(q);$('c').textContent=q?(i+1)+' of '+S.length:S.length+' steps';$('b').disabled=i===low;$('f').disabled=i===S.length-1;[...$('d').children].forEach((e,j)=>e.classList.toggle('on',j<=i))}
pics.forEach((p,k)=>{const mine=q&&q.pic===k;p.classList.toggle('off',!!q&&!mine);p.querySelectorAll('.n,.e,.m,.f').forEach(e=>{const d=e.dataset,F=mine&&q.focus;e.classList.toggle('off',!!mine&&!q.section&&(d.f!==undefined?+d.f!==q.frame:d.m!==undefined?+d.m!==q.message:F?(d.n!==undefined?!F.includes(d.n):!(F.includes(d.a)&&F.includes(d.b))):false))})});
document.querySelectorAll('[data-go]').forEach(e=>{if(q&&+e.dataset.go===q.pic)e.setAttribute('aria-current','true');else e.removeAttribute('aria-current')});
// Frames are equal in size, so cutting from one to the next changes the cells in place.
moved=false;fly(target(),!!(was&&q&&was!==q&&was.frame!==undefined&&q.frame!==undefined&&was.pic===q.pic))}
// Keep the step panel as tall as its longest text, so the picture does not shift between steps.
function size(){if(!S.length)return;const e=$('s');e.style.minHeight='';let h=0;for(const q of[null,...S]){say(q);h=Math.max(h,e.offsetHeight)}e.style.minHeight=h+'px';say(S[i])}
function nudge(k){const to=zoomed(innerWidth/2,innerHeight/2,k);moved=true;fly(to)}
V.addEventListener('wheel',e=>{e.preventDefault();free();const u=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1;
if(e.ctrlKey||e.metaKey)({x,y,s}=zoomed(e.clientX,e.clientY,Math.exp(-Math.max(-25,Math.min(25,e.deltaY*u))*.01)));else{const side=e.shiftKey&&!e.deltaX;x-=(side?e.deltaY:e.deltaX)*u;y-=side?0:e.deltaY*u}put()},{passive:false});
const pts=new Map,grip=()=>{const a=[...pts.values()],n=a.length;return{x:a.reduce((t,p)=>t+p[0],0)/n,y:a.reduce((t,p)=>t+p[1],0)/n,d:n>1?Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])||1:1}};
V.addEventListener('pointerdown',e=>{if(e.button>1)return;if(e.button===1)e.preventDefault();V.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);cancelAnimationFrame(raf);V.classList.add('drag')});
V.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const a=grip();pts.set(e.pointerId,[e.clientX,e.clientY]);const b=grip();free();({x,y,s}=zoomed(a.x,a.y,b.d/a.d));x+=b.x-a.x;y+=b.y-a.y;put()});
for(const n of['pointerup','pointercancel'])V.addEventListener(n,e=>{pts.delete(e.pointerId);if(!pts.size)V.classList.remove('drag')});
V.addEventListener('dblclick',e=>{const to=zoomed(e.clientX,e.clientY,e.shiftKey?1/1.8:1.8);moved=true;fly(to)});
let pinch=1;V.addEventListener('gesturestart',e=>{e.preventDefault();pinch=1});V.addEventListener('gesturechange',e=>{e.preventDefault();if(pts.size)return;free();({x,y,s}=zoomed(e.clientX,e.clientY,e.scale/pinch));pinch=e.scale;put()});
$('out').onclick=()=>nudge(1/1.3);$('in').onclick=()=>nudge(1.3);$('z').onclick=()=>nudge(1/s);$('fit').onclick=()=>{moved=true;fly(aim(ALL,1.25))};
$('h').onclick=()=>{const d=R.dataset.theme?R.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;R.dataset.theme=d?'light':'dark'};
document.querySelectorAll('[data-go]').forEach(e=>e.onclick=()=>go(S.findIndex(q=>q.section&&q.pic===+e.dataset.go)));
if(S.length){$('b').onclick=()=>go(i-1);$('f').onclick=()=>go(i+1)}
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key,pan={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[k];
if(pan&&pan[0]&&S.length&&!e.shiftKey)go(i-pan[0]);else if(pan){free();x+=pan[0]*80;y+=pan[1]*80;put()}else if(k==='+'||k==='=')nudge(1.3);else if(k==='-'||k==='_')nudge(1/1.3);else if(k==='0')$('fit').click();else if(k==='1')nudge(1/s);else return;e.preventDefault()});
addEventListener('resize',()=>{size();if(!moved)fly(target(),true)});
addEventListener('beforeprint',()=>{V.setAttribute('viewBox',hold);W.removeAttribute('transform')});addEventListener('afterprint',()=>{V.removeAttribute('viewBox');put()});
size();fly(aim(ALL,1.25),true);go((parseInt(location.hash.slice(1),10)||0)-1);`;

// A standalone page: an endless canvas to pan and zoom. It follows the reader's light or dark setting unless `dark` is set.
export function page(p, { dark = false, drawn = draw(p, 'page') } = {}) {
  const r = drawn, js = v => JSON.stringify(v).replace(/</g, '\\u003c'), isBoard = p.type === 'board', steps = r.steps.map(s => ({ pic: 0, ...s }));
  const nw = Math.max(r.bw, 560), note = wrap(p.note, nw, 13), w = Math.ceil(note.length ? nw : r.bw), h = Math.ceil(r.bh + (note.length ? note.length * 19 + 32 : 0));
  const world = (isBoard ? r.body : `<g class="pic" data-k="0"><g transform="translate(${(w - r.bw) / 2} 0)">${r.body}</g></g>`) + lines(note, 0, r.bh + 40, 19, 13, 'var(--dim)');
  return `<!doctype html>
<html lang="en"${dark ? ' data-theme="dark"' : ''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(p.title)}</title>
<style>
:root{${vars(THEMES.light)};color-scheme:light}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]){${vars(THEMES.dark)};color-scheme:dark}}
:root[data-theme=dark]{${vars(THEMES.dark)};color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;height:100dvh;overflow:hidden;background:var(--stage);color:var(--ink);font:14px/1.5 ${FONT};-webkit-font-smoothing:antialiased}
#v{position:fixed;inset:0;width:100%;height:100%;display:block;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;background:var(--stage) radial-gradient(circle at 1px 1px,var(--hair2) 1px,transparent 1.2px) 0 0/24px 24px}
#v.drag{cursor:grabbing}#v:focus-visible{outline-offset:-3px}
.n,.e,.m,.pic{transition:opacity .24s cubic-bezier(.2,0,0,1)}.off{opacity:.25}
#head,#tools,footer{background:var(--bg);border:1px solid var(--hair);border-radius:16px}
#head{position:fixed;top:16px;left:16px;width:max-content;max-width:min(400px,calc(100vw - 280px));padding:14px 18px}
h1{font-size:20px;font-weight:500;line-height:1.25;letter-spacing:-.02em;margin:0 0 4px;text-wrap:balance}
p{margin:0;color:var(--dim);text-wrap:pretty}
nav{display:flex;flex-direction:column;gap:2px;margin:10px -10px -6px;max-height:40vh;overflow:auto}
nav button{flex:none;height:auto;min-height:32px;padding:6px 10px;border-radius:8px;background:none;text-align:left;line-height:1.35;font-weight:400;color:var(--mid)}nav button[aria-current]{background:var(--group);color:var(--ink);font-weight:500}
#tools{position:fixed;top:16px;right:16px;display:flex;gap:2px;padding:4px}
#tools button{min-width:36px;padding:0 8px;border-radius:12px;background:none;display:grid;place-items:center}#z{width:56px;font-variant-numeric:tabular-nums}
#tools svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
#dock{position:fixed;left:16px;right:16px;bottom:16px;display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none}#dock>*{pointer-events:auto}
footer{display:flex;gap:16px;align-items:center;width:min(900px,100%);padding:12px 12px 12px 18px}
#s{flex:1;min-width:0}#t{font-weight:500;letter-spacing:-.01em}#c{color:var(--dim);font-size:13px;font-variant-numeric:tabular-nums;white-space:nowrap}
#d{display:flex;gap:4px}#d i{width:14px;height:4px;border-radius:9px;background:var(--chip);transition:background .16s}#d i.on{background:var(--ink)}
button{font:500 14px/1 ${FONT};height:36px;padding:0 16px;border:0;border-radius:999px;cursor:pointer;color:var(--ink);background:var(--group);transition:background .16s,opacity .16s}
button:hover:not(:disabled),#tools button:hover,nav button:hover{background:var(--chip)}button:disabled{opacity:.45;cursor:default}
#f{color:var(--bg);background:var(--ink)}#f:hover:not(:disabled){background:var(--mid)}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
@media(pointer:coarse){button{height:44px}#tools button{min-width:44px}}
@media(max-width:760px){#head{left:12px;top:12px;max-width:calc(100vw - 24px);padding:12px 14px}h1{font-size:17px}#head p{font-size:13px}nav{flex-direction:row}#dock{left:12px;right:12px;bottom:12px;align-items:flex-end}#tools{position:static}footer{flex-wrap:wrap;padding:12px 14px;gap:10px}#s{flex-basis:100%}#c{margin-right:auto}#d{display:none}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
@media print{#dock,#tools,nav{display:none!important}body{height:auto;overflow:visible;background:none;display:flex;flex-direction:column}#head{order:-1}#head{position:static;border:0;max-width:none}#v{position:static;height:auto;max-height:80vh;background:none}}
</style></head>
<body><svg id="v" xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 ${w + 40} ${h + 40}" tabindex="0" font-family="${esc(FONT)}" style="font-variant-numeric:tabular-nums" role="img" aria-label="${esc(`${p.title}. ${p.takeaway}`)}">${defs(THEMES.page)}<g id="w">${world}</g></svg>
<header id="head"><h1>${esc(p.title)}</h1><p>${esc(p.takeaway)}</p>${isBoard ? `<nav aria-label="Pictures">${p.pictures.map((q, k) => `<button data-go="${k}">${esc(q.title)}</button>`).join('')}</nav>` : ''}</header>
<div id="dock"><div id="tools" role="group" aria-label="View"><button id="out" aria-label="Zoom out" title="Zoom out (-)"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10"/></svg></button><button id="z" title="Actual size (1)">100%</button><button id="in" aria-label="Zoom in" title="Zoom in (+)"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M8 3v10"/></svg></button><button id="fit" title="Show everything (0)">Fit</button><button id="h" aria-label="Switch between light and dark" title="Light or dark"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13.500 9.500A5.800 5.800 0 016.500 2.500a5.800 5.800 0 107 7z"/></svg></button></div>
${steps.length ? `<footer><div id="s" aria-live="polite"><div id="t"></div><p id="x"></p></div><div id="d" aria-hidden="true">${steps.length > 12 ? '' : steps.map(() => '<i></i>').join('')}</div><span id="c"></span><button id="b">Back</button><button id="f">Next</button></footer>` : ''}</div>
<script>const S=${js(steps)},ALL={x:0,y:0,w:${w},h:${h}};${CAMERA}</script></body></html>
`;
}
