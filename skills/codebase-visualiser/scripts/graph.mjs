// The graph contract: vocabulary, structural checks, and verification of every claim against the source.
import fs from 'node:fs';
import path from 'node:path';
import { extractImports, createResolver } from './languages.mjs';
import { loadRepo } from './scan.mjs';

export const NODE_KINDS = ['system', 'app', 'service', 'module', 'file', 'class', 'function', 'type', 'component', 'route',
  'job', 'queue', 'store', 'config', 'external', 'actor', 'test'];
// Each type belongs to a layer. "structure" holds at rest; the others happen at runtime.
export const EDGE_TYPES = {
  imports: 'structure', extends: 'structure', implements: 'structure', configures: 'structure', depends: 'structure', tests: 'structure',
  calls: 'control', creates: 'control', renders: 'control', triggers: 'control', handles: 'control', spawns: 'control',
  reads: 'data', writes: 'data', passes: 'data', returns: 'data', transforms: 'data',
  requests: 'message', responds: 'message', publishes: 'message', subscribes: 'message', streams: 'message', communicates: 'message',
};
export const LAYERS = ['structure', 'control', 'data', 'message'];
const MODELS = ['graph', 'tree', 'sequence'];
const KEYS = {
  graph: ['version', 'meta', 'nodes', 'edges', 'flows', 'views'],
  meta: ['title', 'question', 'summary', 'root', 'commit', 'generated', 'sourceUrl', 'coverage', 'omitted'],
  node: ['id', 'label', 'kind', 'parent', 'summary', 'role', 'file', 'line', 'endLine', 'text', 'members', 'notes', 'entry', 'confidence', 'why'],
  member: ['name', 'summary', 'line', 'text'],
  edge: ['from', 'to', 'type', 'label', 'note', 'evidence', 'confidence', 'why', 'minor'],
  evidence: ['file', 'line', 'endLine', 'text'],
  flow: ['id', 'title', 'summary', 'steps'],
  step: ['from', 'to', 'label', 'type', 'detail', 'data', 'when', 'phase', 'async', 'evidence', 'confidence', 'why'],
  view: ['id', 'title', 'description', 'model', 'direction', 'expand', 'only', 'layers', 'types', 'flow'],
};
const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
const isStr = x => typeof x === 'string' && x.trim() !== '';

export function checkStructure(g) {
  const errors = [], warnings = [], err = (at, m) => errors.push(`${at}: ${m}`), warn = (at, m) => warnings.push(`${at}: ${m}`);
  const keys = (o, kind, at) => { for (const k of Object.keys(o)) if (!KEYS[kind].includes(k)) err(at, `unknown field "${k}" (allowed: ${KEYS[kind].join(', ')})`); };
  const list = (v, at) => { if (v === undefined) return []; if (!Array.isArray(v)) { err(at, 'must be an array'); return []; } return v.filter((x, i) => isObj(x) || (err(`${at}[${i}]`, 'must be an object'), false)); };
  const strings = (o, names, at) => { for (const n of names) if (o[n] !== undefined && typeof o[n] !== 'string') err(at, `"${n}" must be a string`); };
  const lineOk = (o, at) => { for (const n of ['line', 'endLine']) if (o[n] !== undefined && !(Number.isInteger(o[n]) && o[n] > 0)) err(at, `"${n}" must be a positive integer`); if (o.endLine < o.line) err(at, 'endLine is before line'); };
  if (!isObj(g)) return { errors: ['graph: must be a JSON object'], warnings };
  keys(g, 'graph', 'graph');
  if (g.version !== 1) err('version', 'must be 1');
  if (!isObj(g.meta)) err('meta', 'is required'); else {
    keys(g.meta, 'meta', 'meta'); strings(g.meta, ['title', 'question', 'summary', 'root', 'commit', 'generated', 'sourceUrl', 'coverage'], 'meta');
    if (!isStr(g.meta.title)) err('meta', '"title" is required');
    if (!isStr(g.meta.summary)) err('meta', '"summary" is required');
    if (!isStr(g.meta.coverage)) warn('meta', 'say what was and was not analysed in "coverage"');
    if (g.meta.omitted !== undefined && !(Array.isArray(g.meta.omitted) && g.meta.omitted.every(isStr))) err('meta', '"omitted" must be an array of strings');
    if (g.meta.sourceUrl !== undefined && !/^(https?|vscode|cursor|idea):\/\/.*\{file\}/.test(g.meta.sourceUrl)) err('meta', '"sourceUrl" must be an http(s) or editor URL containing {file}, and optionally {line}');
  }
  const nodes = list(g.nodes, 'nodes'), byId = new Map(), children = new Map();
  if (!nodes.length) err('nodes', 'at least one node is required');
  const evidence = (o, at) => list(o.evidence, at + '.evidence').forEach((e, i) => {
    const a = `${at}.evidence[${i}]`; keys(e, 'evidence', a); strings(e, ['file', 'text'], a); lineOk(e, a);
    if (!isStr(e.file)) err(a, '"file" is required');
    if (!isStr(e.text)) err(a, '"text" is required: copy the source fragment that proves the claim');
  });
  const confidence = (o, at) => {
    if (![undefined, 'verified', 'inferred'].includes(o.confidence)) err(at, '"confidence" is "verified" or "inferred"');
    if (o.confidence === 'inferred' && !isStr(o.why)) err(at, 'inferred claims need "why": what suggests it and what would confirm it');
    if (o.confidence !== 'inferred' && o.why) err(at, '"why" belongs to inferred claims');
  };
  nodes.forEach((n, i) => {
    const at = `nodes[${i}]${isStr(n.id) ? ` "${n.id}"` : ''}`;
    keys(n, 'node', at); strings(n, ['label', 'summary', 'role', 'file', 'text', 'notes', 'why', 'parent'], at); lineOk(n, at); confidence(n, at);
    if (!isStr(n.id)) return err(at, '"id" is required');
    if (byId.has(n.id)) err(at, 'duplicate id'); byId.set(n.id, n);
    if (!isStr(n.label)) err(at, '"label" is required');
    if (!NODE_KINDS.includes(n.kind)) err(at, `unknown kind "${n.kind}" (use ${NODE_KINDS.join(', ')})`);
    if (!isStr(n.summary)) err(at, '"summary" is required: one sentence on what it is responsible for');
    else if (n.summary.length > 220) warn(at, 'summary is over 220 characters; move detail to "notes"');
    if (['file', 'class', 'function'].includes(n.kind) && !n.file) err(at, `a ${n.kind} node needs "file"`);
    if (['class', 'function'].includes(n.kind) && !n.text) err(at, `a ${n.kind} node needs "text": its definition as written in the source`);
    if (n.text && !n.file) err(at, '"text" needs "file"');
    list(n.members, at + '.members').forEach((m, j) => { const a = `${at}.members[${j}]`; keys(m, 'member', a); strings(m, ['name', 'summary', 'text'], a); lineOk(m, a); if (!isStr(m.name)) err(a, '"name" is required'); if ((m.text || m.line) && !n.file) err(a, 'the node needs "file"'); });
  });
  for (const n of byId.values()) if (n.parent !== undefined) {
    if (!byId.has(n.parent)) { err(`node "${n.id}"`, `parent "${n.parent}" does not exist`); continue; }
    (children.get(n.parent) ?? children.set(n.parent, []).get(n.parent)).push(n.id);
    const seen = new Set([n.id]); let p = n.parent;
    while (p !== undefined && !seen.has(p)) { seen.add(p); p = byId.get(p)?.parent; }
    if (p !== undefined) err(`node "${n.id}"`, 'parent chain forms a loop');
  }
  if (errors.length) return { errors, warnings };
  const inside = (id, anc) => { for (let p = id; p !== undefined; p = byId.get(p).parent) if (p === anc) return true; return false; };
  const linked = new Set(), seenEdges = new Set();
  const ends = (o, at) => { let ok = true; for (const k of ['from', 'to']) if (!byId.has(o[k])) { err(at, `"${k}" refers to missing node "${o[k]}"`); ok = false; } return ok; };
  const edges = list(g.edges, 'edges');
  edges.forEach((e, i) => {
    const at = `edges[${i}] ${e.from} → ${e.to}`;
    keys(e, 'edge', at); strings(e, ['label', 'note', 'why'], at); confidence(e, at); evidence(e, at);
    if (e.minor !== undefined && typeof e.minor !== 'boolean') err(at, '"minor" must be true or false');
    if (!ends(e, at)) return;
    linked.add(e.from); linked.add(e.to);
    if (!Object.hasOwn(EDGE_TYPES, e.type)) err(at, `unknown type "${e.type}" (use ${Object.keys(EDGE_TYPES).join(', ')})`);
    if (e.confidence !== 'inferred' && !e.evidence?.length) err(at, 'verified edges need "evidence"; otherwise set confidence to "inferred" and say why');
    if (e.from !== e.to && (inside(e.from, e.to) || inside(e.to, e.from))) err(at, 'one end contains the other; connect the specific parts instead');
    const k = `${e.from}\0${e.to}\0${e.type}\0${e.label ?? ''}`; if (seenEdges.has(k)) err(at, 'duplicate edge; merge the evidence'); seenEdges.add(k);
  });
  const flowIds = new Set(), flows = list(g.flows, 'flows');
  flows.forEach((f, i) => {
    const at = `flows[${i}]${f.id ? ` "${f.id}"` : ''}`; keys(f, 'flow', at); strings(f, ['title', 'summary'], at);
    if (!isStr(f.id) || flowIds.has(f.id)) err(at, 'needs a unique "id"'); flowIds.add(f.id);
    if (!isStr(f.title)) err(at, '"title" is required');
    const steps = list(f.steps, at + '.steps'); if (!steps.length) err(at, 'needs at least one step');
    steps.forEach((s, j) => {
      const a = `${at} step ${j + 1}`; keys(s, 'step', a); strings(s, ['label', 'detail', 'data', 'when', 'phase', 'why'], a); confidence(s, a); evidence(s, a);
      if (s.async !== undefined && typeof s.async !== 'boolean') err(a, '"async" must be true or false');
      if (!isStr(s.label)) err(a, '"label" is required');
      if (s.type !== undefined && !Object.hasOwn(EDGE_TYPES, s.type)) err(a, `unknown type "${s.type}"`);
      if (EDGE_TYPES[s.type] === 'structure') err(a, `"${s.type}" is structural; a flow shows what happens at runtime`);
      if (!ends(s, a)) return;
      linked.add(s.from); linked.add(s.to);
      if (s.confidence !== 'inferred' && !s.evidence?.length) err(a, 'verified steps need "evidence"');
      if (s.from !== s.to && s.type !== 'returns' && !edges.some(e => [[e.from, e.to], [e.to, e.from]].some(([x, y]) => (inside(x, s.from) || inside(s.from, x)) && (inside(y, s.to) || inside(s.to, y)))))
        warn(a, `no edge connects "${s.from}" and "${s.to}"; the graph and the flow disagree`);
    });
  });
  const viewIds = new Set(), views = list(g.views, 'views');
  views.forEach((v, i) => {
    const at = `views[${i}]${v.id ? ` "${v.id}"` : ''}`; keys(v, 'view', at); strings(v, ['title', 'description'], at);
    if (!isStr(v.id) || viewIds.has(v.id)) err(at, 'needs a unique "id"'); viewIds.add(v.id);
    if (!isStr(v.title)) err(at, '"title" is required');
    if (!MODELS.includes(v.model)) err(at, `"model" is one of ${MODELS.join(', ')}`);
    if (![undefined, 'right', 'down'].includes(v.direction)) err(at, '"direction" is "right" or "down"');
    if (v.model === 'sequence' && !v.flow) err(at, 'a sequence view needs "flow"');
    if (v.flow !== undefined && !flowIds.has(v.flow)) err(at, `flow "${v.flow}" does not exist`);
    for (const k of ['expand', 'only', 'layers', 'types']) if (v[k] !== undefined && !Array.isArray(v[k])) err(at, `"${k}" must be an array`);
      else for (const x of v[k] ?? []) if (k === 'layers' ? !LAYERS.includes(x) : k === 'types' ? !Object.hasOwn(EDGE_TYPES, x) : !byId.has(x)) err(at, `"${k}" has unknown value "${x}"`);
  });
  if (!views.length) warn('views', 'none defined; the viewer will fall back to a plain overview');
  for (const [p, c] of children) {
    if (c.length > 14) warn(`node "${p}"`, `${c.length} children; group them by responsibility`);
    if (c.length === 1) warn(`node "${p}"`, 'a single child adds a click without adding meaning; merge them');
  }
  for (const n of byId.values()) if (!linked.has(n.id) && !children.has(n.id)) warn(`node "${n.id}"`, 'has no relationships; connect it, fold it into its parent, or drop it');
  if (![...byId.values()].some(n => n.entry)) warn('nodes', 'mark at least one node with "entry": true so readers know where to start');
  const inferred = edges.filter(e => e.confidence === 'inferred').length;
  if (edges.length > 5 && inferred / edges.length > 0.4) warn('edges', `${inferred} of ${edges.length} are inferred; read more of the source before publishing`);
  return { errors, warnings };
}

// Measure what a reader meets on screen: parts and lines per picture, hubs, flow width and text length.
// Expects a graph that passed checkStructure. The limits are explained in references/design.md.
export const LIMITS = { parts: 12, linesPerPart: 1.5, fewLines: 8, hub: 6, participants: 8, steps: 15, label: 28, edgeLabel: 28, summary: 120, entries: 4 };
export function checkClutter(g) {
  const out = [], say = (at, m) => out.push(`${at}: ${m}`), byId = new Map(g.nodes.map(n => [n.id, n])), children = new Map();
  for (const n of g.nodes) if (n.parent !== undefined) (children.get(n.parent) ?? children.set(n.parent, []).get(n.parent)).push(n.id);
  const chain = id => { const r = []; for (let p = id; p !== undefined; p = byId.get(p).parent) r.push(p); return r; };
  const picture = (at, tops, { open = new Set(), keep = () => true, advice }) => {
    const shown = new Set(), walk = id => open.has(id) && children.has(id) ? children.get(id).forEach(walk) : shown.add(id); tops.forEach(walk);
    const lines = new Map();
    for (const e of g.edges ?? []) {
      if (e.minor || !keep(e)) continue;
      const a = chain(e.from).find(x => shown.has(x)), b = chain(e.to).find(x => shown.has(x));
      if (a && b && a !== b) lines.set(a + '\0' + b, [a, b]);
    }
    const max = Math.max(LIMITS.fewLines, Math.floor(shown.size * LIMITS.linesPerPart)), degree = new Map();
    for (const l of lines.values()) for (const id of l) degree.set(id, (degree.get(id) ?? 0) + 1);
    if (shown.size > LIMITS.parts) say(at, `shows ${shown.size} parts; aim for ${LIMITS.parts} or fewer. ${advice}`);
    if (lines.size > max) {
      say(at, `draws ${lines.size} lines between ${shown.size} parts; aim for ${max} or fewer. Keep the lines that answer the question and mark the rest "minor"`);
      const hubs = [...degree].filter(([, n]) => n > LIMITS.hub).sort((a, b) => b[1] - a[1]);
      if (hubs.length) say(at, `lines crowd around ${hubs.map(([id, n]) => `"${id}" (${n})`).join(', ')}`);
    }
  };
  const views = g.views?.some(v => v.model === 'graph') ? g.views : [{ id: 'overview', model: 'graph' }, ...(g.views ?? [])], drawn = new Set();
  for (const v of views) if (v.model === 'graph' && !v.flow) {
    const only = v.only?.length && new Set(v.only), tops = only ? [...only].filter(id => !chain(id).slice(1).some(p => only.has(p))) : g.nodes.filter(n => n.parent === undefined).map(n => n.id);
    drawn.add([...tops].sort().join('\0'));
    picture(`view "${v.id}"`, tops, { open: new Set(v.expand ?? []), keep: e => (!v.layers || v.layers.includes(EDGE_TYPES[e.type])) && (!v.types || v.types.includes(e.type)), advice: 'Close groups, group related parts, or split the view' });
  }
  for (const [id, c] of children) if (!drawn.has([...c].sort().join('\0'))) picture(`inside "${id}"`, c, { advice: 'Add a level of grouping' });
  for (const f of g.flows ?? []) {
    const who = new Set(f.steps.flatMap(s => [s.from, s.to])).size;
    if (who > LIMITS.participants) say(`flow "${f.id}"`, `has ${who} participants; aim for ${LIMITS.participants} or fewer. Use the file or module instead of each function, or split by phase`);
    if (f.steps.length > LIMITS.steps) say(`flow "${f.id}"`, `has ${f.steps.length} steps; aim for ${LIMITS.steps} or fewer. Drop steps that decide nothing, or split by outcome`);
  }
  const names = new Map(), few = l => l.slice(0, 6).map(x => `"${x}"`).join(', ') + (l.length > 6 ? ` and ${l.length - 6} more` : '');
  for (const n of g.nodes) (names.get(n.label) ?? names.set(n.label, []).get(n.label)).push(n.id);
  for (const [label, ids] of names) if (ids.length > 1) say('labels', `${ids.length} nodes are called "${label}" (${few(ids)}); add what tells them apart`);
  const long = (list, m) => list.length && say('text', `${m}: ${few(list)}`);
  long(g.nodes.filter(n => n.label.length > LIMITS.label).map(n => n.id), `node labels over ${LIMITS.label} characters`);
  long(g.nodes.filter(n => n.summary.length > LIMITS.summary).map(n => n.id), `summaries over ${LIMITS.summary} characters are cut off on the card; move detail to "notes"`);
  long([...new Set((g.edges ?? []).filter(e => e.label?.length > LIMITS.edgeLabel).map(e => e.label))], `edge labels over ${LIMITS.edgeLabel} characters; move detail to "note"`);
  const entries = g.nodes.filter(n => n.entry).length;
  if (entries > LIMITS.entries) say('nodes', `${entries} are marked "entry"; keep it for the one to three places a newcomer should start`);
  return out;
}

const squash = s => s.replace(/\s+/g, ' ').trim();

// Confirm each file, line and quoted fragment. With fix, missing or drifted line numbers are filled in from the text.
export function checkSource(g, root, { fix = false } = {}) {
  const errors = [], warnings = [], fixed = [], cache = new Map(); let claims = 0;
  const base = fs.realpathSync(path.resolve(root));
  const load = file => {
    if (cache.has(file)) return cache.get(file);
    let r;
    try {
      const real = fs.realpathSync(path.join(base, file));
      if (path.isAbsolute(file) || path.relative(base, real).startsWith('..')) r = { error: 'is outside the repository root; use a path relative to it' };
      else if (fs.statSync(real).isDirectory()) r = { dir: true };
      else r = { lines: fs.readFileSync(real, 'utf8').split('\n') };
    } catch { r = { error: 'does not exist under the repository root' }; }
    cache.set(file, r); return r;
  };
  const verify = (o, file, at) => {
    const src = load(file);
    if (src.error) { errors.push(`${at}: ${file} ${src.error}`); return; }
    if (src.dir) { if (o.text || o.line) errors.push(`${at}: ${file} is a directory, so it cannot have "line" or "text"`); return; }
    if (o.text) {
      claims++;
      const want = squash(o.text), span = o.text.trim().split('\n').length, hits = [];
      for (let i = 0; i < src.lines.length; i++) if (squash(src.lines.slice(i, i + span).join(' ')).includes(want)) hits.push(i + 1);
      if (!hits.length) { errors.push(`${at}: "${want.slice(0, 80)}" is not in ${file}`); return; }
      if (hits.includes(o.line)) { /* exact */ }
      else {
        const near = o.line ? hits.reduce((a, b) => Math.abs(b - o.line) < Math.abs(a - o.line) ? b : a) : hits[0];
        if (hits.length > 1 && !o.line) errors.push(`${at}: "${want.slice(0, 60)}" appears on lines ${hits.slice(0, 6).join(', ')} of ${file}; add "line" or quote more`);
        else if (fix) { fixed.push(`${at}: ${file}:${o.line ?? '?'} → ${near}`); if (o.endLine) o.endLine += near - (o.line ?? near); o.line = near; }
        else errors.push(`${at}: ${o.line ? `line ${o.line} of ${file} does not contain the text; it is on line ${near}` : `"line" is missing; the text is on line ${near} of ${file}`}. Run with --fix to update`);
      }
    }
    const last = o.endLine ?? o.line;
    if (last > src.lines.length) errors.push(`${at}: line ${last} is past the end of ${file} (${src.lines.length} lines)`);
  };
  const byId = new Map(g.nodes.map(n => [n.id, n]));
  for (const n of g.nodes) if (n.file) { verify(n, n.file, `node "${n.id}"`); n.members?.forEach(m => verify(m, n.file, `node "${n.id}" member "${m.name}"`)); }
  const filesOf = id => g.nodes.filter(n => { for (let p = n; p; p = byId.get(p.parent)) if (p.id === id) return true; return false; }).map(n => n.file).filter(Boolean);
  const near = (o, at) => {
    for (const e of o.evidence ?? []) verify(e, e.file, at);
    if (!o.evidence?.length) return;
    // Evidence in a file that neither end owns is usually a pasted citation or the wrong node.
    const up = id => { const n = byId.get(id); return n.file ? [] : n.parent ? [byId.get(n.parent).file, ...up(n.parent)] : []; };
    const own = [o.from, o.to].flatMap(id => [...filesOf(id), ...up(id)]).filter(Boolean);
    if (own.length && !o.evidence.some(e => own.some(f => e.file === f || e.file.startsWith(f.replace(/\/$/, '') + '/')))) warnings.push(`${at}: evidence is in ${o.evidence[0].file}, which belongs to neither end`);
  };
  g.edges?.forEach((e, i) => near(e, `edges[${i}] ${e.from} → ${e.to}`));
  g.flows?.forEach(f => f.steps.forEach((s, j) => near(s, `flow "${f.id}" step ${j + 1}`)));
  return { errors, warnings, fixed, claims };
}

// Compare the map with the import graph: which imports between mapped files does the map leave out?
export function checkImports(g, root) {
  const files = new Map(), byId = new Map(g.nodes.map(n => [n.id, n]));
  const depth = n => { let d = 0; for (let p = byId.get(n.parent); p; p = byId.get(p.parent)) d++; return d; };
  for (const n of g.nodes) if (n.file && n.kind !== 'function' && n.kind !== 'class' && (!files.has(n.file) || depth(n) < depth(files.get(n.file)))) files.set(n.file, n);
  for (const n of g.nodes) if (n.file && !files.has(n.file)) files.set(n.file, n);
  const repo = loadRepo(root), resolve = createResolver(repo.files, repo.read), missing = [];
  const inside = (id, anc) => { for (let n = byId.get(id); n; n = byId.get(n.parent)) if (n.id === anc) return true; return false; };
  const inFile = (id, f) => { for (let n = byId.get(id); n; n = byId.get(n.parent)) if (n.file) return n.file === f; return false; };
  for (const [from, a] of files) {
    if (!repo.code.includes(from)) continue;
    for (const imp of extractImports(from, repo.read(from))) for (const to of resolve(from, imp)) {
      const b = files.get(to);
      if (!b || inside(a.id, b.id) || inside(b.id, a.id)) continue;
      const covered = g.edges?.some(e => (inFile(e.from, from) && inFile(e.to, to)) || (inFile(e.from, to) && inFile(e.to, from)) );
      if (!covered) missing.push(`${from}:${imp.line} imports ${to}, but nothing connects "${a.id}" and "${b.id}"`);
    }
  }
  return [...new Set(missing)];
}
