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
    w: full, h: H,
    svg: `${open(full, H, name)}<title>${esc(p.title)}</title><desc>${esc(p.takeaway)}</desc>${defs(T)}<rect width="${full}" height="${H}" fill="${T.bg}"/>${lines(t, M, M + 24, 36, 30, T.ink, { bold: true, track: -.8 })}${lines(k, M, M + 16 + t.length * 36, 24, 16, T.dim)}${stage ? `<rect x="${M}" y="${top}" width="${W}" height="${tall}" rx="20" fill="${T.stage}" stroke="${T.hair}"/>` : ''}<g transform="translate(${M + (W - w) / 2} ${top + P})">${body}</g>${lines(n, M, top + tall + 32, 19, 13, T.dim)}</svg>`,
    bare: `${open(Math.ceil(w), Math.ceil(h), name)}${defs(T)}${body}</svg>`,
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
  if (L.cross > 1) notes.push(`${L.cross} arrows cross; reorder nodes, regroup, drop an arrow or change "direction"`);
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
  const drawn = p.frames.map(rows);
  // Each frame is a tray: the picture on an inset stage, its caption underneath.
  const caps = p.frames.map(f => ({ t: wrap(f.title, PW - 64, 15, true), b: wrap(f.text, PW - 36, 13.5) })); let y = 0, body = '';
  for (let r = 0; r < drawn.length; r += even4) {
    const at = drawn.slice(r, r + even4), sh = Math.max(...at.map(d => d.h)) + 40, ch = Math.max(...at.map((_, j) => { const c = caps[r + j]; return c.t.length * 21 + c.b.length * 19 + 34; })), h = sh + ch + 6;
    at.forEach((d, j) => { const c = caps[r + j], ty = sh + 32; body += `<g transform="translate(${j * (PW + 16)} ${y})"><rect width="${PW}" height="${h}" rx="20" fill="${T.card}" stroke="${T.hair}"/><rect x="6" y="6" width="${PW - 12}" height="${sh}" rx="14" fill="${T.stage}" stroke="${T.hair}"/><g transform="translate(26 ${26 + (sh - 40 - d.h) / 2})">${d.o}</g><circle cx="28" cy="${ty - 5}" r="10" fill="${T.chip}"/>${text(r + j + 1, 28, ty - .8, 11.5, T.mid, { bold: true, anchor: 'middle' })}${lines(c.t, 46, ty, 21, 15, T.ink, { bold: true, track: -.1 })}${lines(c.b, 18, ty + c.t.length * 21 + 2, 19, 13.5, T.dim)}</g>`; });
    y += h + 16;
  }
  // The page plays one frame at a time on a canvas of constant size, so parts do not jump.
  const tall = Math.max(...drawn.map(d => d.h)) + 2, w = PW - 50;
  return { ...sheet(p, T, body, Math.min(even4, drawn.length) * (PW + 16) - 16, y - 16, { stage: false }), notes: [], steps: p.frames.map(f => ({ title: f.title, text: f.text })), pages: drawn.map((d, i) => `${open(w, tall, p.frames[i].title)}<g transform="translate(1 ${1 + (tall - 2 - d.h) / 2})">${d.o}</g></svg>`) };
}

export function draw(p, theme = 'light') {
  const r = { diagram, sequence, frames }[p.type](p, THEMES[theme], theme === 'page' ? [1160, 500] : undefined);   // a page is wider than it is tall
  // Smallest type is 12.5px; estimate its size when the picture is shown 1200px wide.
  if (r.w > 1200 && 12.5 * 1200 / r.w < 9) r.notes.push(`the picture is ${r.w}px wide, so its text is small on a page; use fewer parts, group them, or change "direction"`);
  if (r.h > r.w * 1.6) r.notes.push(`the picture is tall (${r.w} x ${r.h}); change "direction" or split it`);
  return r;
}

// A standalone page. It follows the reader's light or dark setting unless `dark` is set, and has a switch.
export function page(p, { dark = false } = {}) {
  const r = draw(p, 'page'), js = v => JSON.stringify(v).replace(/</g, '\\u003c'), first = r.pages ? 0 : -1, width = Math.round(Number((r.pages?.[0] ?? r.bare).match(/ width="(\d+)"/)[1]) * (r.pages ? 1.7 : 1.25));
  return `<!doctype html>
<html lang="en"${dark ? ' data-theme="dark"' : ''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(p.title)}</title>
<style>
:root{${vars(THEMES.light)};color-scheme:light}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]){${vars(THEMES.dark)};color-scheme:dark}}
:root[data-theme=dark]{${vars(THEMES.dark)};color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;height:100dvh;min-height:560px;display:flex;flex-direction:column;gap:20px;padding:28px 32px 20px;background:var(--bg);color:var(--ink);font:15px/1.5 ${FONT};-webkit-font-smoothing:antialiased}
header{display:flex;gap:24px;align-items:flex-start;justify-content:space-between}
h1{font-size:30px;font-weight:500;line-height:1.15;letter-spacing:-.03em;margin:0 0 6px;text-wrap:balance}
p{margin:0;color:var(--dim);text-wrap:pretty}
main{flex:1;min-height:0;display:flex;padding:28px;background:var(--stage);border:1px solid var(--hair);border-radius:20px;overflow:auto}
main svg{display:block;width:100%;height:100%;max-width:${width}px;margin:auto;min-height:${r.pages ? 0 : Math.round(Number(r.bare.match(/ height="(\d+)"/)[1]) * .85)}px;flex-shrink:0}
.n,.e,.m{transition:opacity .24s cubic-bezier(.2,0,0,1)}.off{opacity:.25}
footer{display:flex;gap:20px;align-items:center;min-height:64px}
#s{flex:1;min-width:0}#t{font-weight:500;letter-spacing:-.01em}#c{color:var(--dim);font-size:13px;font-variant-numeric:tabular-nums;white-space:nowrap}
#d{display:flex;gap:4px}#d i{width:20px;height:4px;border-radius:9px;background:var(--chip);transition:background .16s}#d i.on{background:var(--ink)}
button{font:500 14px/1 ${FONT};height:36px;padding:0 16px;border:0;border-radius:999px;cursor:pointer;color:var(--ink);background:var(--group);transition:background .16s,transform .16s,opacity .16s}
button:hover:not(:disabled){background:var(--chip)}button:active:not(:disabled){transform:scale(.98)}button:disabled{opacity:.45;cursor:default}
#f{color:var(--bg);background:var(--ink)}#f:hover:not(:disabled){background:var(--mid)}
#h{flex:none;width:36px;padding:0;display:grid;place-items:center}#h svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.note{font-size:13px}
@media(pointer:coarse){button{height:44px}#h{width:44px}}
@media(max-width:760px){body{height:auto;min-height:100dvh;padding:20px 16px}h1{font-size:24px}main{padding:16px;flex:none}main svg{height:auto;min-height:0;flex:none;min-width:${r.pages ? 0 : 680}px}footer{flex-wrap:wrap;position:sticky;bottom:0;background:var(--bg);padding:12px 0;gap:10px}#s{flex-basis:100%;order:-1;min-height:68px}#d{flex:1}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
@media print{footer,#h{display:none}}
</style></head>
<body><header><div><h1>${esc(p.title)}</h1><p>${esc(p.takeaway)}</p></div><button id="h" aria-label="Switch between light and dark"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13.500 9.500A5.800 5.800 0 016.500 2.500a5.800 5.800 0 107 7z"/></svg></button></header>
<main id="v" tabindex="0" aria-label="Picture">${r.pages ? r.pages[0] : r.bare}</main>
${p.note ? `<p class="note">${esc(p.note)}</p>` : ''}
${r.steps.length ? `<footer><div id="s" aria-live="polite"><div id="t"></div><p id="x"></p></div><div id="d" aria-hidden="true">${r.steps.map(() => '<i></i>').join('')}</div><span id="c"></span><button id="b">Back</button><button id="f">Next</button></footer>` : ''}
<script>const $=i=>document.getElementById(i),R=document.documentElement;$('h').onclick=()=>{const d=R.dataset.theme?R.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;R.dataset.theme=d?'light':'dark'};
${r.steps.length ? `const S=${js(r.steps)},P=${js(r.pages ?? null)},low=${first};let i=low;
function go(n){i=Math.max(low,Math.min(S.length-1,n));const s=S[i];$('t').textContent=s?s.title:'The whole picture';$('x').textContent=s?s.text||'':'Press Next to walk through it step by step.';$('c').textContent=s?(i+1)+' of '+S.length:S.length+' steps';$('b').disabled=i===low;$('f').disabled=i===S.length-1;
[...$('d').children].forEach((e,j)=>e.classList.toggle('on',j<=i));
if(P)$('v').innerHTML=P[i];else{const F=s&&s.focus;document.querySelectorAll('.n,.e,.m').forEach(e=>{const d=e.dataset;e.classList.toggle('off',!!s&&(d.m!==undefined?+d.m!==s.message:F?(d.n!==undefined?!F.includes(d.n):!(F.includes(d.a)&&F.includes(d.b))):false))});const l=s&&[...document.querySelectorAll('.n:not(.off),.m:not(.off)')];if(l&&l.length)l[l.length-1].scrollIntoView({block:'center',inline:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}}
$('b').onclick=()=>go(i-1);$('f').onclick=()=>go(i+1);addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(i+1);if(e.key==='ArrowLeft')go(i-1)});go(low);` : ''}</script></body></html>
`;
}
