#!/usr/bin/env node
// Survey a repository without reading it into the agent's context. Read-only: nothing in the repo is run or changed.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { createResolver, extractImports, languageOf, looksLocal, outline, parseJsonc, SEAMS } from './languages.mjs';

const P = path.posix;
const SKIP_DIRS = new Set(['node_modules', 'bower_components', 'vendor', 'third_party', 'dist', 'build', 'out', 'target', 'coverage',
  '__pycache__', 'venv', 'env', 'site-packages', 'Pods', 'DerivedData', 'obj', '.git', '.next', '.nuxt', '.svelte-kit', '.turbo',
  '.cache', '.venv', '.tox', '.gradle', '.idea', '.vscode', '.terraform', '.dart_tool', '.expo', '.claude', '.agents', '.codex', '.cursor']);
const SKIP_FILES = /(\.min\.(js|css)|\.map|\.snap|\.lock|\.pb\.go|_pb2(_grpc)?\.py|\.g\.dart|\.freezed\.dart|\.designer\.cs)$|^(package-lock\.json|pnpm-lock\.yaml|go\.sum)$/i;
const GENERATED = /@generated\b|Code generated .* DO NOT EDIT|THIS FILE IS (?:AUTO-?)?GENERATED|auto-generated file/i;
const TEST = /(^|\/)(tests?|__tests__|spec|specs|e2e|fixtures|testdata)\/|(\.|_|-)(test|spec)\.\w+$|(^|\/)test_[^/]+\.py$/i;
const MANIFEST = /^(package\.json|pyproject\.toml|setup\.py|requirements[\w-]*\.txt|go\.mod|Cargo\.toml|pom\.xml|build\.gradle(\.kts)?|Gemfile|composer\.json|pubspec\.yaml|mix\.exs|.*\.(csproj|sln)|Package\.swift|CMakeLists\.txt|Makefile|Dockerfile[\w.-]*|(docker-)?compose[\w.-]*\.ya?ml|Procfile|serverless\.ya?ml|turbo\.json|nx\.json|pnpm-workspace\.yaml|next\.config\.\w+|vite\.config\.\w+|openapi\.(ya?ml|json)|schema\.prisma)$/;
const MAX_BYTES = 1_000_000;

export function loadRepo(root, include = []) {
  root = path.resolve(root);
  if (!fs.statSync(root, { throwIfNoEntry: false })?.isDirectory()) throw new Error(`Not a directory: ${root}`);
  const skipped = {}, skip = why => { skipped[why] = (skipped[why] ?? 0) + 1; };
  const wanted = f => include.some(i => f === i || f.startsWith(i.replace(/\/$/, '') + '/'));
  let listed;
  try {
    listed = execFileSync('git', ['-C', root, 'ls-files', '-z', '-co', '--exclude-standard', '--deduplicate', '.'], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }).split('\0').filter(Boolean);
  } catch { listed = null; }
  if (!listed?.length) {
    listed = [];
    const walk = dir => {
      for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
        const f = dir ? `${dir}/${e.name}` : e.name;
        if (e.isDirectory()) { if (SKIP_DIRS.has(e.name) && !include.some(i => i === f || i.startsWith(f + '/') || f.startsWith(i.replace(/\/$/, '') + '/'))) skip(`${e.name}/ (not entered)`); else walk(f); }
        else if (e.isFile()) listed.push(f);
      }
    };
    walk('');
  }
  const cache = new Map(), files = [];
  const read = f => {
    if (!cache.has(f)) { let t = ''; try { t = fs.readFileSync(path.join(root, f), 'utf8'); } catch { /* unreadable: treat as empty */ } cache.set(f, t); }
    return cache.get(f);
  };
  for (const f of listed.sort()) {
    if (!wanted(f)) {
      const bad = f.split('/').slice(0, -1).find(d => SKIP_DIRS.has(d));
      if (bad) { skip(bad + '/'); continue; }
      if (SKIP_FILES.test(P.basename(f))) { skip('lock, minified or generated name'); continue; }
    }
    const st = fs.lstatSync(path.join(root, f), { throwIfNoEntry: false });
    if (!st?.isFile()) continue;
    if (languageOf(f)) {
      if (st.size > MAX_BYTES) { skip('over 1 MB'); continue; }
      const t = read(f);
      if (!wanted(f) && GENERATED.test(t.slice(0, 600))) { skip('generated header'); continue; }
      if (!wanted(f) && t.length > 5000 && t.length / t.split('\n').length > 500) { skip('minified'); continue; }
    }
    files.push(f);
  }
  return { root, files, code: files.filter(languageOf), read, skipped };
}

export function importGraph(repo) {
  const resolve = createResolver(repo.files, repo.read), edges = [], external = new Map(), unresolved = [];
  for (const from of repo.code) for (const imp of extractImports(from, repo.read(from))) {
    const targets = resolve(from, imp);
    for (const to of targets) edges.push({ from, to, line: imp.line, ...(imp.typeOnly && { typeOnly: true }), ...(imp.dynamic && { dynamic: true }) });
    if (!targets.length) {
      if (looksLocal(imp.spec)) unresolved.push({ from, spec: imp.spec, line: imp.line });
      else external.set(imp.spec, (external.get(imp.spec) ?? 0) + 1);
    }
  }
  return { edges, external, unresolved };
}

// Tarjan's strongly connected components, iterative so deep graphs cannot overflow the stack.
export function cycles(edges) {
  const adj = new Map();
  for (const e of edges) { if (!adj.has(e.from)) adj.set(e.from, []); if (!adj.has(e.to)) adj.set(e.to, []); adj.get(e.from).push(e.to); }
  const index = new Map(), low = new Map(), on = new Set(), stack = [], found = [];
  for (const start of adj.keys()) {
    if (index.has(start)) continue;
    const work = [[start, 0]];
    while (work.length) {
      const top = work[work.length - 1], [v] = top;
      if (top[1] === 0) { index.set(v, index.size); low.set(v, index.get(v)); stack.push(v); on.add(v); }
      const w = adj.get(v)[top[1]++];
      if (w !== undefined) {
        if (!index.has(w)) work.push([w, 0]);
        else if (on.has(w)) low.set(v, Math.min(low.get(v), index.get(w)));
        continue;
      }
      work.pop();
      if (work.length) { const u = work[work.length - 1][0]; low.set(u, Math.min(low.get(u), low.get(v))); }
      if (low.get(v) === index.get(v)) {
        const group = [];
        let x; do { x = stack.pop(); on.delete(x); group.push(x); } while (x !== v);
        if (group.length > 1 || adj.get(v).includes(v)) found.push(group.reverse());
      }
    }
  }
  return found;
}

function entryPoints(repo) {
  const hits = new Map(), add = (f, why, score) => { const h = hits.get(f) ?? hits.set(f, { file: f, score: 0, why: [] }).get(f); if (!h.why.includes(why)) { h.why.push(why); h.score += score; } };
  const known = new Set(repo.files);
  for (const f of repo.files) {
    const base = P.basename(f), dir = P.dirname(f);
    if (base === 'package.json') {
      const j = parseJsonc(repo.read(f)) ?? {};
      for (const [k, v] of Object.entries({ main: j.main, module: j.module, ...(typeof j.bin === 'string' ? { bin: j.bin } : Object.fromEntries(Object.entries(j.bin ?? {}).map(([n, p]) => ['bin ' + n, p]))) }))
        if (typeof v === 'string') { const t = P.join(dir, v); add(known.has(t) ? t : f, `${f} "${k}": ${v}`, 4); }
      for (const n of ['start', 'dev', 'serve']) if (j.scripts?.[n]) add(f, `script ${n}: ${j.scripts[n]}`, 2);
    }
    if (/^(Dockerfile|Procfile)/.test(base)) for (const l of repo.read(f).split('\n')) if (/^(CMD|ENTRYPOINT|web:|worker:|release:)/.test(l)) add(f, l.trim().slice(0, 120), 3);
    if (base === 'pyproject.toml') { const s = repo.read(f).match(/^\[(?:project|tool\.poetry)\.scripts\]\n((?:(?!\[).*\n?)*)/m); if (s) add(f, 'console scripts: ' + s[1].trim().split('\n').join('; '), 4); }
    if (!languageOf(f) || TEST.test(f)) continue;
    const t = repo.read(f);
    if (t.startsWith('#!')) add(f, 'shebang', 3);
    if (/^if __name__ == ['"]__main__['"]/m.test(t)) add(f, '__main__ guard', 3);
    if (/^package main\b/m.test(t) && /^func main\(/m.test(t)) add(f, 'Go main', 4);
    if (/public static void main\(|@SpringBootApplication|static (?:async )?(?:void|Task|int) Main\(/.test(t)) add(f, 'main method', 4);
    if (f.endsWith('.rs') && /^(?:pub )?(?:async )?fn main\(/m.test(t)) add(f, 'Rust main', 4);
    if (/\.listen\(\s*(?:\d|port|process|\{|config)|uvicorn\.run\(|createServer\(|ListenAndServe/i.test(t)) add(f, 'starts a server', 3);
    if (/createRoot\(|ReactDOM\.render\(|createApp\(|runApp\(/.test(t)) add(f, 'mounts an app', 3);
    if (/^(main|index|app|server|cli|manage|wsgi|asgi|__main__|program)\.\w+$/i.test(base) && f.split('/').length <= 4) add(f, 'conventional name', 1);
  }
  return [...hits.values()].sort((a, b) => b.score - a.score || a.file.length - b.file.length);
}

const top = (list, n, fmt, indent = '  ') => list.slice(0, n).map(x => indent + fmt(x)).join('\n') + (list.length > n ? `\n${indent}… ${list.length - n} more (use --limit or --json)` : '') || `${indent}none found`;
const count = (map, k, n = 1) => map.set(k, (map.get(k) ?? 0) + n);

function overview(repo, opt) {
  const g = importGraph(repo), lines = f => repo.read(f).split('\n').length;
  const langs = new Map(), dirs = new Map(), fanIn = new Map(), fanOut = new Map(), dirDeps = new Map();
  const depthOf = opt.depth ?? 2, dirOf = f => P.dirname(f.endsWith('/') ? f + 'x' : f).split('/').slice(0, depthOf).join('/');
  for (const f of repo.code) { count(langs, languageOf(f), lines(f)); const d = dirs.get(dirOf(f)) ?? dirs.set(dirOf(f), { files: 0, lines: 0 }).get(dirOf(f)); d.files++; d.lines += lines(f); }
  for (const k of new Set(g.edges.map(e => `${e.from}\0${e.to}`))) {
    const [a, b] = k.split('\0'); count(fanOut, a); if (!TEST.test(a)) count(fanIn, b);
    if (dirOf(a) !== dirOf(b) && !TEST.test(a)) count(dirDeps, `${dirOf(a)} → ${dirOf(b)}`);
  }
  const sorted = m => [...m].sort((a, b) => b[1] - a[1]);
  const result = {
    root: repo.root, files: repo.files.length, codeFiles: repo.code.length, testFiles: repo.code.filter(f => TEST.test(f)).length,
    languages: Object.fromEntries(sorted(langs)), skipped: repo.skipped,
    manifests: repo.files.filter(f => MANIFEST.test(P.basename(f))), entryPoints: entryPoints(repo),
    directories: [...dirs].map(([dir, d]) => ({ dir, ...d })).sort((a, b) => b.lines - a.lines),
    directoryDependencies: sorted(dirDeps).map(([pair, imports]) => ({ pair, imports })),
    hubs: sorted(fanIn).map(([file, importedBy]) => ({ file, importedBy })), orchestrators: sorted(fanOut).map(([file, imports]) => ({ file, imports })),
    cycles: cycles(g.edges), external: sorted(g.external).map(([name, uses]) => ({ name, uses })), unresolved: g.unresolved, imports: g.edges,
  };
  if (opt.json) return result;
  const n = opt.limit ?? 12;
  return `${repo.root}
${result.files} files, ${result.codeFiles} source (${result.testFiles} tests). Lines: ${Object.entries(result.languages).map(([l, c]) => `${l} ${c}`).join(', ') || 'no recognised source'}
Skipped: ${Object.entries(repo.skipped).map(([k, v]) => `${k} ${v}`).join(', ') || 'nothing'}

Manifests and config
${top(result.manifests, n, x => x)}

Entry point candidates
${top(result.entryPoints, n, e => `${e.file}  (${e.why.join('; ')})`)}

Directories by size
${top(result.directories, n, d => `${d.dir}/  ${d.files} files, ${d.lines} lines`)}

Directory dependencies (distinct file imports, tests excluded)
${top(result.directoryDependencies, n, d => `${d.pair}  ${d.imports}`)}

Most imported (shared components)
${top(result.hubs, n, h => `${h.file}  ${h.importedBy}`)}

Most importing (orchestrators)
${top(result.orchestrators, n, h => `${h.file}  ${h.imports}`)}

Import cycles
${top(result.cycles, n, c => c.length > 8 ? `${c.slice(0, 8).join(' ⇄ ')} … (${c.length} files)` : c.join(' ⇄ '))}

External packages
${top(result.external, n, x => `${x.name}  ${x.uses}`)}

Local-looking imports that did not resolve (investigate before claiming an edge)
${top(result.unresolved, n, u => `${u.from}:${u.line}  ${u.spec}`)}
`;
}

const toRel = (repo, f) => { const r = path.relative(repo.root, path.resolve(repo.root, f)).split(path.sep).join('/'); if (r.startsWith('..')) throw new Error(`Outside the repository: ${f}`); return r; };

function deps(repo, targets, opt) {
  if (!targets.length) throw new Error('deps needs at least one file or directory');
  const g = importGraph(repo), dir = opt.direction ?? 'both', max = opt.depth ?? 1;
  const match = (t, f) => t === f || t === '' || f.startsWith(t.replace(/\/$/, '') + '/');
  const starts = targets.map(t => toRel(repo, t));
  const visited = new Set(repo.code.filter(f => starts.some(t => match(t, f)))), out = [], seen = new Set();
  if (!visited.size) throw new Error(`No source files match: ${starts.join(', ')}`);
  const hit = (end, f) => end === f || (end.endsWith('/') && P.dirname(f) + '/' === end);
  let frontier = [...visited];
  for (let d = 1; d <= max && frontier.length; d++) {
    const next = new Set();
    for (const e of g.edges) {
      const down = dir !== 'in' && frontier.includes(e.from), up = dir !== 'out' && frontier.some(f => hit(e.to, f));
      if (!down && !up) continue;
      const k = `${e.from}\0${e.to}\0${e.line}`;
      if (!seen.has(k)) { seen.add(k); out.push({ hop: d, ...e }); }
      if (up) next.add(e.from);
      if (down) for (const f of e.to.endsWith('/') ? repo.code.filter(f => hit(e.to, f)) : [e.to]) next.add(f);
    }
    frontier = [...next].filter(f => !visited.has(f)); frontier.forEach(f => visited.add(f));
  }
  if (opt.json) return { files: [...visited], imports: out };
  return top(out, opt.limit ?? 80, e => `${e.hop}  ${e.from}:${e.line} → ${e.to}${e.typeOnly ? '  [type only]' : ''}${e.dynamic ? '  [dynamic]' : ''}`, '') + '\n';
}

function outlines(repo, targets, opt) {
  if (!targets.length) throw new Error('outline needs at least one file');
  const all = targets.map(t => { const file = toRel(repo, t); if (!fs.statSync(path.join(repo.root, file), { throwIfNoEntry: false })?.isFile()) throw new Error(`Not a file: ${file}`); return { file, symbols: outline(file, repo.read(file)) }; });
  if (opt.json) return all;
  return all.map(o => `${o.file}\n${o.symbols.map(s => `${String(s.line).padStart(5)}  ${'  '.repeat(s.depth)}${s.name}  ${s.kind}`).join('\n') || '  no symbols recognised; read the file'}`).join('\n\n') + '\n';
}

function seams(repo, targets, opt) {
  const within = targets.map(t => toRel(repo, t)), found = Object.fromEntries(Object.keys(SEAMS).map(k => [k, []]));
  for (const f of repo.code) {
    if (TEST.test(f) && !opt.tests || (within.length && !within.some(t => t === '' || f === t || f.startsWith(t.replace(/\/$/, '') + '/')))) continue;
    repo.read(f).split('\n').forEach((text, i) => {
      if (text.length > 400 || /^\s*(\/\/|#(?!\[)|\*)/.test(text)) return;
      for (const [k, re] of Object.entries(SEAMS)) if (re.test(text)) found[k].push({ file: f, line: i + 1, text: text.trim() });
    });
  }
  if (opt.json) return found;
  return Object.entries(found).filter(([, l]) => l.length).map(([k, l]) => `${k} (${l.length})\n${top(l, opt.limit ?? 12, x => `${x.file}:${x.line}  ${x.text.slice(0, 110)}`)}`).join('\n\n') + '\n';
}

const HELP = `Usage: node scan.mjs <command> ROOT [targets] [options]

  overview ROOT                 size, entry points, directories, shared files, cycles, unresolved imports
  deps ROOT PATH...             resolved imports around files or directories, with line numbers
  outline ROOT FILE...          classes, functions and methods with line numbers
  seams ROOT [PATH...]          routes, HTTP calls, events, sockets, queues, storage, processes, DI

Options
  --depth N       overview: directory grouping depth (2). deps: hops to follow (1)
  --direction D   deps: in, out or both (both)
  --include PATH  analyse a path that is skipped by default (repeatable)
  --limit N       lines per section     --json  full machine-readable output     --tests  seams: include tests

Results come from pattern matching. Treat them as leads and confirm each one in the source.`;

export function run(argv) {
  const opt = { include: [] }, args = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i], value = () => { if (argv[i + 1] === undefined) throw new Error(`${a} needs a value`); return argv[++i]; };
    if (a === '--json') opt.json = true; else if (a === '--tests') opt.tests = true; else if (a === '--help' || a === '-h') return HELP;
    else if (a === '--depth' || a === '--limit') { const n = Number(value()); if (!Number.isInteger(n) || n < 1) throw new Error(`${a} needs a positive integer`); opt[a.slice(2)] = n; }
    else if (a === '--direction') { opt.direction = value(); if (!['in', 'out', 'both'].includes(opt.direction)) throw new Error('--direction is in, out or both'); }
    else if (a === '--include') opt.include.push(value());
    else if (a.startsWith('--')) throw new Error(`Unknown option ${a}`);
    else args.push(a);
  }
  const [command, root, ...targets] = args, commands = { overview, deps, outline: outlines, seams };
  if (!command) return HELP;
  if (!commands[command] || !root) throw new Error(`Unknown command or missing ROOT.\n\n${HELP}`);
  const repo = loadRepo(root, opt.include);
  return command === 'overview' ? overview(repo, opt) : commands[command](repo, targets, opt);
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  try { const r = run(process.argv.slice(2)); fs.writeSync(1, typeof r === 'string' ? r.trimEnd() + '\n' : JSON.stringify(r, null, 1) + '\n'); }
  catch (e) { if (e.code !== 'EPIPE') { console.error(`Error: ${e.message}`); process.exitCode = 1; } }
}
