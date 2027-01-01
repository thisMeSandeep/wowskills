// The picture format: allowed fields, structural errors, and warnings about pictures that will be hard to read.
export const KINDS = ['step', 'service', 'person', 'store', 'queue', 'external', 'decision', 'start', 'end'];
export const TONES = ['accent', 'good', 'bad', 'quiet'];
const KEYS = {
  common: ['type', 'title', 'takeaway', 'note'],
  diagram: ['direction', 'groups', 'nodes', 'edges', 'steps'],
  sequence: ['actors', 'messages'],
  frames: ['frames', 'columns'],
  board: ['pictures', 'columns'],
  group: ['id', 'label', 'direction'],
  node: ['id', 'label', 'detail', 'kind', 'group', 'tone'],
  edge: ['from', 'to', 'label', 'tone', 'dashed'],
  step: ['title', 'text', 'focus'],
  actor: ['id', 'label', 'detail', 'kind'],
  message: ['from', 'to', 'label', 'detail', 'when', 'phase', 'reply', 'tone'],
  frame: ['title', 'text', 'rows'],
  row: ['label', 'cells', 'index'],
  cell: ['text', 'tone'],
};
const isObj = x => x !== null && typeof x === 'object' && !Array.isArray(x), isStr = x => typeof x === 'string' && x.trim() !== '';

// `canvas` is for the page, which pans and zooms: limits on how much is drawn do not apply there.
export function check(p, { canvas = false } = {}) {
  const errors = [], warnings = [], err = (at, m) => errors.push(`${at}: ${m}`), warn = (at, m) => warnings.push(`${at}: ${m}`), much = canvas ? () => {} : warn;
  if (!isObj(p)) return { errors: ['picture: must be a JSON object'], warnings };
  if (!['diagram', 'sequence', 'frames', 'board'].includes(p.type)) return { errors: ['type: must be "diagram", "sequence", "frames" or "board"'], warnings };
  const keys = (o, allowed, at) => { for (const k of Object.keys(o)) if (!allowed.includes(k)) err(at, `unknown field "${k}" (allowed: ${allowed.join(', ')})`); };
  const list = (o, k, at, need) => {
    if (o[k] === undefined && !need) return [];
    if (!Array.isArray(o[k]) || (need && !o[k].length)) { err(at, `"${k}" must be a ${need ? 'non-empty ' : ''}list`); return []; }
    return o[k].filter((x, i) => isObj(x) || (err(`${k}[${i}]`, 'must be an object'), false));
  };
  const strs = (o, ks, at) => { for (const k of ks) if (o[k] !== undefined && !isStr(o[k])) err(at, `"${k}" must be text`); };
  const need = (o, k, at) => isStr(o[k]) || err(at, `"${k}" is required`);
  const one = (o, k, vals, at) => { if (o[k] !== undefined && !vals.includes(o[k])) err(at, `"${k}" must be one of ${vals.join(', ')}`); };
  const flag = (o, k, at) => { if (o[k] !== undefined && typeof o[k] !== 'boolean') err(at, `"${k}" must be true or false`); };
  const long = (s, n, at, what, fix) => { if (isStr(s) && s.length > n) warn(at, `${what} is ${s.length} characters; aim for ${n} or fewer. ${fix}`); };
  const ids = (items, at) => { const seen = new Set(); items.forEach((x, i) => { if (!isStr(x.id)) err(`${at}[${i}]`, '"id" is required'); else if (seen.has(x.id)) err(`${at} "${x.id}"`, 'duplicate id'); seen.add(x.id); }); return seen; };
  keys(p, [...KEYS.common, ...KEYS[p.type]], 'picture'); need(p, 'title', 'picture'); need(p, 'takeaway', 'picture'); strs(p, ['note'], 'picture');
  long(p.title, 50, 'title', 'title', 'Name the idea.'); long(p.takeaway, 130, 'takeaway', 'takeaway', 'Say one thing.');

  if (p.columns !== undefined && !(Number.isInteger(p.columns) && p.columns > 0)) err('picture', '"columns" must be a positive whole number');
  if (p.type === 'board') {
    const pictures = list(p, 'pictures', 'picture', true);
    if (pictures.length === 1) warn('picture', 'a board with one picture; draw that picture by itself');
    pictures.forEach((q, i) => { const at = `pictures[${i}]`; if (q.type === 'board') return err(at, 'a board cannot hold another board'); const r = check(q, { canvas }); r.errors.forEach(m => err(at, m)); r.warnings.forEach(m => warn(at, m)); });
  } else if (p.type === 'diagram') {
    const dirs = ['right', 'down']; one(p, 'direction', dirs, 'picture');
    const groups = list(p, 'groups', 'picture'), nodes = list(p, 'nodes', 'picture', true), edges = list(p, 'edges', 'picture'), steps = list(p, 'steps', 'picture');
    const gid = ids(groups, 'groups'), nid = ids(nodes, 'nodes'), linked = new Set(), degree = new Map();
    groups.forEach((g, i) => { const at = `groups[${i}]`; keys(g, KEYS.group, at); need(g, 'label', at); one(g, 'direction', dirs, at); if (!nodes.some(n => n.group === g.id)) err(at, 'has no nodes'); });
    nodes.forEach((n, i) => {
      const at = `node "${n.id ?? i}"`; keys(n, KEYS.node, at); need(n, 'label', at); strs(n, ['detail'], at); one(n, 'kind', KINDS, at); one(n, 'tone', TONES, at);
      if (gid.has(n.id)) err(at, 'a group has the same id'); if (n.group !== undefined && !gid.has(n.group)) err(at, `group "${n.group}" does not exist`);
      long(n.label, 26, at, 'label', 'Move the rest to "detail".'); long(n.detail, 70, at, 'detail', 'Cut it or move it to a step.');
    });
    edges.forEach((e, i) => {
      const at = `edges[${i}] ${e.from} -> ${e.to}`; keys(e, KEYS.edge, at); strs(e, ['label'], at); one(e, 'tone', TONES, at); flag(e, 'dashed', at);
      for (const k of ['from', 'to']) if (!nid.has(e[k])) err(at, `"${k}" is not a node`); else { linked.add(e[k]); degree.set(e[k], (degree.get(e[k]) ?? 0) + 1); }
      if (e.from === e.to) err(at, 'joins a node to itself; say it in "detail"'); long(e.label, 24, at, 'label', 'Use two to four words.');
      if (nodes.find(n => n.id === e.from)?.kind === 'decision' && !e.label) warn(at, 'leaves a decision without a label; say which answer it is');
    });
    for (const n of nodes) if (n.kind === 'decision' && edges.filter(e => e.from === n.id).length < 2) warn(`node "${n.id}"`, 'is a decision with fewer than two ways out; show the other answer or make it a step');
    steps.forEach((s, i) => { const at = `steps[${i}]`; keys(s, KEYS.step, at); need(s, 'title', at); strs(s, ['text'], at); if (!Array.isArray(s.focus) || !s.focus.length) err(at, '"focus" must list node ids'); else for (const f of s.focus) if (!nid.has(f)) err(at, `"${f}" is not a node`); });
    if (nodes.length > 12) much('picture', `${nodes.length} nodes; aim for 5 to 9 and at most 12. Merge parts or make a second picture`);
    if (edges.length > Math.max(6, nodes.length * 1.4)) much('picture', `${edges.length} arrows between ${nodes.length} nodes; keep those the takeaway needs`);
    for (const [id, n] of degree) if (n > 5) much(`node "${id}"`, `has ${n} arrows; split it or drop the obvious ones`);
    if (edges.length) for (const id of nid) if (!linked.has(id)) warn(`node "${id}"`, 'has no arrows; connect it or drop it');
    if (steps.length > 9) much('steps', `${steps.length} steps; aim for 3 to 7`);
  } else if (p.type === 'sequence') {
    const actors = list(p, 'actors', 'picture', true), msgs = list(p, 'messages', 'picture', true), aid = ids(actors, 'actors'), used = new Set();
    actors.forEach((a, i) => { const at = `actors[${i}]`; keys(a, KEYS.actor, at); need(a, 'label', at); strs(a, ['detail'], at); one(a, 'kind', KINDS, at); long(a.label, 22, at, 'label', 'Shorten it.'); });
    msgs.forEach((m, i) => { const at = `messages[${i}]`; keys(m, KEYS.message, at); need(m, 'label', at); strs(m, ['detail', 'when', 'phase'], at); one(m, 'tone', TONES, at); flag(m, 'reply', at); for (const k of ['from', 'to']) if (!aid.has(m[k])) err(at, `"${k}" is not an actor`); else used.add(m[k]); long(m.label, 38, at, 'label', 'Move the rest to "detail".'); });
    for (const id of aid) if (!used.has(id)) warn(`actor "${id}"`, 'takes part in nothing; drop it');
    if (actors.length > 6) much('picture', `${actors.length} actors; aim for 3 to 5 and at most 6`);
    if (msgs.length > 14) much('picture', `${msgs.length} messages; aim for 5 to 10 and at most 14`);
  } else {
    const frames = list(p, 'frames', 'picture', true);
    frames.forEach((f, i) => {
      const at = `frames[${i}]`; keys(f, KEYS.frame, at); need(f, 'title', at); strs(f, ['text'], at); long(f.title, 40, at, 'title', 'Move the rest to "text".'); long(f.text, 150, at, 'text', 'One idea per frame.');
      list(f, 'rows', at, true).forEach((r, j) => {
        const a = `${at}.rows[${j}]`; keys(r, KEYS.row, a); strs(r, ['label'], a); flag(r, 'index', a);
        if (!Array.isArray(r.cells) || !r.cells.length) return err(a, '"cells" must be a non-empty list');
        if (r.cells.length > 16) much(a, `${r.cells.length} cells; a smaller example explains the same idea`);
        for (const c of r.cells.flat()) if (isObj(c)) { keys(c, KEYS.cell, a); one(c, 'tone', TONES, a); if (!isStr(c.text)) err(a, 'a cell needs "text"'); } else if (c !== null && typeof c !== 'string' && typeof c !== 'number') err(a, 'a cell is text, a number, null, { text, tone } or a list of these');
      });
    });
    if (frames.length < 2) warn('picture', 'one frame shows no change; use at least two');
    if (frames.length > 8) much('picture', `${frames.length} frames; aim for 3 to 6`);
  }
  return { errors, warnings };
}
