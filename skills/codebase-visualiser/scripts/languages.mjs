// Per-language knowledge: import extraction, import resolution, symbol outlines and runtime seams.
// Everything here is pattern matching, not parsing. It finds leads; the agent confirms them by reading.
import path from 'node:path';

const P = path.posix;
export const LANGUAGES = {
  js: 'JavaScript', mjs: 'JavaScript', cjs: 'JavaScript', jsx: 'JavaScript', ts: 'TypeScript', tsx: 'TypeScript',
  mts: 'TypeScript', cts: 'TypeScript', vue: 'Vue', svelte: 'Svelte', astro: 'Astro', py: 'Python', go: 'Go',
  java: 'Java', kt: 'Kotlin', kts: 'Kotlin', scala: 'Scala', cs: 'C#', rs: 'Rust', rb: 'Ruby', php: 'PHP',
  c: 'C', h: 'C', cc: 'C++', cpp: 'C++', cxx: 'C++', hpp: 'C++', hh: 'C++', m: 'Objective-C', mm: 'Objective-C',
  swift: 'Swift', dart: 'Dart', ex: 'Elixir', exs: 'Elixir', lua: 'Lua', sh: 'Shell', bash: 'Shell', sql: 'SQL',
  proto: 'Protobuf', graphql: 'GraphQL', gql: 'GraphQL', tf: 'Terraform',
};
const JS_LIKE = new Set(['JavaScript', 'TypeScript', 'Vue', 'Svelte', 'Astro']);
const JVM = new Set(['Java', 'Kotlin', 'Scala']);
const C_LIKE = new Set(['C', 'C++', 'Objective-C']);
const JS_EXT = ['ts', 'tsx', 'mts', 'cts', 'js', 'jsx', 'mjs', 'cjs', 'vue', 'svelte', 'astro', 'd.ts', 'json'];

export const languageOf = file => LANGUAGES[file.split('.').pop().toLowerCase()];

// Blank out comment blocks that start a line, keeping newlines so line numbers survive.
// Only line-leading markers count: "src/**/*.ts" inside a string must not open a comment.
function blankComments(text, lang) {
  const blank = s => s.replace(/[^\n]/g, ' ');
  if (lang === 'Python') return text.replace(/^[ \t]*("""|''')[\s\S]*?\1/gm, blank);
  if (['Ruby', 'Shell', 'Elixir'].includes(lang)) return text;
  return text.replace(/^[ \t]*\/\*[\s\S]*?\*\//gm, blank).replace(/^[ \t]*\/\/.*$/gm, blank);
}

export function lineIndex(text) {
  const starts = [0];
  for (let i = text.indexOf('\n'); i !== -1; i = text.indexOf('\n', i + 1)) starts.push(i + 1);
  return offset => {
    let lo = 0, hi = starts.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= offset) lo = mid; else hi = mid - 1; }
    return lo + 1;
  };
}

export function extractImports(file, source) {
  const lang = languageOf(file), out = [];
  if (!lang) return out;
  const text = blankComments(source, lang), lineAt = lineIndex(text);
  const each = (re, fn) => { for (const m of text.matchAll(re)) fn(m, (g = 1) => lineAt(m.index + Math.max(0, m[0].lastIndexOf(m[g])))); };
  const add = (spec, line, extra) => out.push({ spec, line, ...extra });

  if (JS_LIKE.has(lang)) {
    each(/^[ \t]*(?:import|export)\s+(type\s+)?(?:[\w$*\s{},]+?\s*from\s*)?['"]([^'"\n]+)['"]/gm, (m, at) => add(m[2], at(2), m[1] ? { typeOnly: true } : {}));
    each(/\bimport\(\s*(?:\/\*.*?\*\/\s*)?['"]([^'"\n]+)['"]/g, (m, at) => add(m[1], at(), { dynamic: true }));
    each(/\brequire\(\s*['"]([^'"\n]+)['"]\s*\)/g, (m, at) => add(m[1], at()));
  } else if (lang === 'Python') {
    each(/^[ \t]*from[ \t]+(\.*[\w.]*)[ \t]+import[ \t]+(\([^)]*\)|[^\n#;]+)/gm, m => {
      const names = m[2].replace(/#.*$/gm, '').replace(/[()\\]/g, '').split(',').map(n => n.trim().split(/\s+/)[0]).filter(Boolean);
      add(m[1], lineAt(m.index + m[0].search(/\S/)), { names });
    });
    each(/^[ \t]*import[ \t]+([\w., \t]+)/gm, m => m[1].split(',').forEach(s => add(s.trim().split(/\s+/)[0], lineAt(m.index + m[0].search(/\S/)))));
  } else if (lang === 'Go') {
    each(/^import\s+(?:[\w.]+\s+)?"([^"]+)"/gm, (m, at) => add(m[1], at()));
    each(/^import\s*\(([\s\S]*?)^\)/gm, m => {
      const base = m.index + m[0].indexOf(m[1]);
      for (const q of m[1].matchAll(/^[ \t]*(?:[\w.]+[ \t]+)?"([^"]+)"/gm)) add(q[1], lineAt(base + q.index));
    });
  } else if (JVM.has(lang)) {
    each(/^[ \t]*import\s+(?:static\s+)?([\w.]+(?:\.\*|\._)?)/gm, (m, at) => add(m[1].replace(/\._$/, '.*'), at()));
  } else if (lang === 'C#') {
    each(/^[ \t]*(?:global\s+)?using\s+(?:static\s+)?([A-Z][\w.]+)\s*;/gm, (m, at) => add(m[1], at()));
  } else if (lang === 'Rust') {
    each(/^[ \t]*(?:pub(?:\([^)]*\))?\s+)?mod\s+(\w+)\s*;/gm, (m, at) => add('mod ' + m[1], at()));
    each(/^[ \t]*(?:pub(?:\([^)]*\))?\s+)?use\s+((?:crate|super|self|\w+)(?:::\w+)*)/gm, (m, at) => add(m[1], at()));
  } else if (lang === 'Ruby') {
    each(/^[ \t]*require_relative[ \t(]+['"]([^'"]+)['"]/gm, (m, at) => add('./' + m[1], lineAt(m.index + m[0].search(/\S/))));
    each(/^[ \t]*require[ \t(]+['"]([^'"]+)['"]/gm, (m, at) => add(m[1], at()));
  } else if (lang === 'PHP') {
    each(/^[ \t]*use\s+(?:function\s+|const\s+)?([A-Z][\w\\]+)/gm, (m, at) => add(m[1], at()));
    each(/\b(?:require|include)(?:_once)?\b[^;'"\n]*['"]([^'"]+)['"]/g, (m, at) => add('./' + m[1].replace(/^\//, ''), lineAt(m.index)));
  } else if (C_LIKE.has(lang)) {
    each(/^[ \t]*#[ \t]*(?:include|import)[ \t]*"([^"]+)"/gm, (m, at) => add(m[1], at()));
  } else if (lang === 'Dart') {
    each(/^[ \t]*(?:import|export|part)\s+['"]([^'"]+)['"]/gm, (m, at) => add(m[1], at()));
  } else if (lang === 'Shell') {
    each(/^[ \t]*(?:source|\.)[ \t]+['"]?([^\s'";]+)/gm, (m, at) => add(m[1], at()));
  } else if (lang === 'Protobuf') {
    each(/^[ \t]*import\s+(?:public\s+)?"([^"]+)"/gm, (m, at) => add(m[1], at()));
  }
  return out;
}

export function parseJsonc(text) {
  const stripped = text.replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (_, s) => s ?? '')
    .replace(/("(?:\\.|[^"\\])*")|,(?=\s*[}\]])/g, (_, s) => s ?? '');
  try { return JSON.parse(stripped); } catch { return null; }
}

// Build one resolver for a repository. read(file) returns text; files is the list of repo-relative paths.
// Resolved targets are files, or "dir/" when the language imports whole packages.
export function createResolver(files, read) {
  const set = new Set(files), dirs = new Set();
  for (const f of files) for (let d = P.dirname(f); ; d = P.dirname(d)) { dirs.add(d); if (d === '.') break; }
  const named = name => files.filter(f => P.basename(f) === name);
  const norm = p => P.normalize(p).replace(/\/$/, '');
  const within = (file, dir) => dir === '.' || file.startsWith(dir + '/');
  const nearest = (list, file) => list.filter(x => within(file, x.dir)).sort((a, b) => b.dir.length - a.dir.length);

  const packages = named('package.json').map(f => ({ dir: P.dirname(f), json: parseJsonc(read(f)) })).filter(p => p.json?.name);
  const tsconfigs = files.filter(f => /^(tsconfig|jsconfig)[\w.-]*\.json$/.test(P.basename(f))).map(f => {
    const o = parseJsonc(read(f))?.compilerOptions;
    return o && (o.paths || o.baseUrl) && { dir: P.dirname(f), base: norm(P.join(P.dirname(f), o.baseUrl ?? '.')), paths: o.paths ?? {}, hasBase: !!o.baseUrl };
  }).filter(Boolean);
  const gomods = named('go.mod').map(f => ({ dir: P.dirname(f), name: read(f).match(/^module\s+(\S+)/m)?.[1] })).filter(m => m.name);
  const psr4 = named('composer.json').flatMap(f => {
    const j = parseJsonc(read(f)) ?? {};
    return Object.entries({ ...j.autoload?.['psr-4'], ...j['autoload-dev']?.['psr-4'] })
      .flatMap(([ns, d]) => [d].flat().map(x => ({ ns, dir: norm(P.join(P.dirname(f), x)) })));
  }).sort((a, b) => b.ns.length - a.ns.length);
  const pubspecs = named('pubspec.yaml').map(f => ({ dir: P.dirname(f), name: read(f).match(/^name:\s*(\S+)/m)?.[1] }));
  const classes = new Map(), namespaces = new Map();
  for (const f of files) {
    const lang = languageOf(f);
    if (JVM.has(lang) || lang === 'C#') {
      const ns = read(f).match(/^[ \t]*(?:package|namespace)\s+([\w.]+)/m)?.[1] ?? '';
      classes.set((ns ? ns + '.' : '') + P.basename(f).replace(/\.\w+$/, ''), f);
      if (ns) (namespaces.get(ns) ?? namespaces.set(ns, new Set()).get(ns)).add(P.dirname(f));
    }
  }

  const tryJs = base => {
    base = norm(base);
    if (set.has(base)) return base;
    for (const e of JS_EXT) if (set.has(`${base}.${e}`)) return `${base}.${e}`;
    const swapped = base.replace(/\.(m|c)?jsx?$/, '');
    if (swapped !== base) for (const e of ['ts', 'tsx', 'mts', 'cts']) if (set.has(`${swapped}.${e}`)) return `${swapped}.${e}`;
    for (const e of JS_EXT) if (set.has(`${base}/index.${e}`)) return `${base}/index.${e}`;
    return null;
  };
  const js = (file, spec) => {
    spec = spec.replace(/[?#].*$/, '') || spec;
    if (/^\.\.?(\/|$)/.test(spec)) return tryJs(P.join(P.dirname(file), spec));
    for (const c of nearest(tsconfigs, file)) {
      for (const [pattern, targets] of Object.entries(c.paths)) {
        const [pre, post = ''] = pattern.split('*');
        const hit = pattern.includes('*') ? spec.startsWith(pre) && spec.endsWith(post) : spec === pattern;
        if (hit) for (const t of targets) { const r = tryJs(P.join(c.base, t.replace('*', spec.slice(pre.length, spec.length - post.length)))); if (r) return r; }
      }
      if (c.hasBase) { const r = tryJs(P.join(c.base, spec)); if (r) return r; }
    }
    for (const p of packages) if (spec === p.json.name || spec.startsWith(p.json.name + '/')) {
      const sub = spec.slice(p.json.name.length + 1);
      const guesses = sub ? [sub, 'src/' + sub, 'lib/' + sub] : [p.json.source, p.json.main, p.json.module, 'src/index', 'index', 'src/main'].filter(x => typeof x === 'string');
      for (const g of guesses) { const r = tryJs(P.join(p.dir, g)); if (r) return r; }
      return p.dir + '/';
    }
    if (/^[@~]\//.test(spec)) for (const p of [...nearest(packages, file), { dir: '.' }]) for (const s of ['src', 'app', '.']) {
      const r = tryJs(P.join(p.dir, s, spec.slice(2))); if (r) return r;
    }
    return null;
  };
  const pyModule = base => set.has(base + '.py') ? base + '.py' : set.has(base + '/__init__.py') ? base + '/__init__.py' : dirs.has(base) ? base + '/' : null;
  const python = (file, { spec, names }) => {
    const dots = spec.match(/^\.*/)[0].length, parts = spec.slice(dots).split('.').filter(Boolean).join('/');
    const roots = [];
    if (dots) { let d = P.dirname(file); for (let i = 1; i < dots; i++) d = P.dirname(d); roots.push(d); }
    else { for (let d = P.dirname(file); ; d = P.dirname(d)) { roots.push(d); if (d === '.') break; } roots.push('src', 'lib'); }
    for (const r of roots) {
      const base = norm(P.join(r, parts)), found = [];
      for (const n of names ?? []) { const m = pyModule(norm(P.join(base, n))); if (m && !m.endsWith('/')) found.push(m); }
      const self = parts || dots ? pyModule(base) : null;
      if (self && !self.endsWith('/') && found.length < (names?.length ?? 1)) found.push(self);
      if (found.length) return [...new Set(found)].filter(f => f !== file);
      if (self && self !== './') return self;
    }
    return null;
  };
  const rust = (file, spec) => {
    const base = P.basename(file), dir = P.dirname(file);
    const own = ['mod.rs', 'lib.rs', 'main.rs'].includes(base) ? dir : P.join(dir, base.replace(/\.rs$/, ''));
    const at = b => [b + '.rs', b + '/mod.rs'].map(norm).find(x => set.has(x) && x !== file) ?? null;
    if (spec.startsWith('mod ')) return at(P.join(own, spec.slice(4)));
    let parts = spec.split('::'), root;
    if (parts[0] === 'crate') { root = dir; while (root !== '.' && !set.has(P.join(root, 'lib.rs')) && !set.has(P.join(root, 'main.rs'))) root = P.dirname(root); parts.shift(); }
    else if (parts[0] === 'self') { root = own; parts.shift(); }
    else if (parts[0] === 'super') { root = own; while (parts[0] === 'super') { root = P.dirname(root); parts.shift(); } }
    else return null;
    for (; parts.length; parts.pop()) { const r = at(P.join(root, ...parts)); if (r) return r; }
    return null;
  };

  return (file, imp) => {
    const lang = languageOf(file), { spec } = imp, rel = s => norm(P.join(P.dirname(file), s));
    let r = null;
    if (JS_LIKE.has(lang)) r = js(file, spec);
    else if (lang === 'Python') r = python(file, imp);
    else if (lang === 'Go') { const m = gomods.find(g => spec === g.name || spec.startsWith(g.name + '/')); if (m) { const d = norm(P.join(m.dir, spec.slice(m.name.length))); if (dirs.has(d)) r = d + '/'; } }
    else if (JVM.has(lang)) {
      const parts = spec.replace(/\.\*$/, '').split('.');
      if (spec.endsWith('.*')) { const ns = namespaces.get(parts.join('.')); if (ns) r = [...ns].map(d => d + '/'); }
      for (; !r && parts.length > 1; parts.pop()) r = classes.get(parts.join('.')) ?? null;
      if (!r) { const ns = namespaces.get(spec.split('.').slice(0, -1).join('.')); if (ns) r = [...ns].map(d => d + '/'); }
    } else if (lang === 'C#') { const ns = namespaces.get(spec); if (ns) r = [...ns].map(d => d + '/'); }
    else if (lang === 'Rust') r = rust(file, spec);
    else if (lang === 'Ruby') r = [rel(spec + '.rb'), rel(spec), `lib/${spec}.rb`, `app/${spec}.rb`].find(x => set.has(x)) ?? null;
    else if (lang === 'PHP') {
      if (spec.startsWith('./')) r = set.has(rel(spec)) ? rel(spec) : set.has(spec.slice(2)) ? spec.slice(2) : null;
      else for (const { ns, dir } of psr4) if (spec.startsWith(ns)) { const f = norm(P.join(dir, spec.slice(ns.length).replace(/\\/g, '/') + '.php')); if (set.has(f)) { r = f; break; } }
    } else if (C_LIKE.has(lang) || lang === 'Protobuf') {
      if (set.has(rel(spec))) r = rel(spec);
      else { const hits = files.filter(f => f === spec || f.endsWith('/' + spec)); if (hits.length === 1) r = hits[0]; }
    } else if (lang === 'Dart') {
      const p = pubspecs.find(x => spec.startsWith(`package:${x.name}/`));
      const f = p ? norm(P.join(p.dir, 'lib', spec.slice(`package:${p.name}/`.length))) : /^(dart|package):/.test(spec) ? null : rel(spec);
      if (f && set.has(f)) r = f;
    } else if (lang === 'Shell') r = set.has(rel(spec)) ? rel(spec) : null;
    return r ? [r].flat().filter(t => t !== file) : [];
  };
}

// Does an unresolved import look like it should have pointed inside the repository?
export const looksLocal = spec => /^(\.|[@~]\/|mod |crate::|super::|self::)/.test(spec);

const OUTLINES = [
  [JS_LIKE, [
    [/^(\s*)(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s*\*?\s*([\w$]+)/, 'function'],
    [/^(\s*)(?:export\s+)?(?:default\s+)?(?:abstract\s+)?class\s+([\w$]+)/, 'class'],
    [/^(\s*)(?:export\s+)?(?:declare\s+)?(?:interface|type|enum)\s+([\w$]+)/, 'type'],
    [/^(\s*)(?:export\s+)?(?:const|let|var)\s+([\w$]+)\s*(?::[^=]+)?=\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*(?::[^=]+)?=>|[\w$]+\s*=>)/, 'function'],
    [/^(export\s+)(?:const|let|var)\s+([\w$]+)/, 'const'],
    [/^(\s+)(?:(?:public|private|protected|static|async|get|set|override|readonly)\s+)*(?!(?:if|for|while|switch|catch|return|function|with)\b)([\w$#]+)\s*\([^;]*\)\s*(?::[^{;]+)?\{\s*$/, 'method'],
  ]],
  [new Set(['Python']), [[/^(\s*)(?:async\s+)?def\s+(\w+)/, 'function'], [/^(\s*)class\s+(\w+)/, 'class']]],
  [new Set(['Go']), [[/^()func\s+(?:\([^)]*\)\s*)?(\w+)/, 'function'], [/^()type\s+(\w+)/, 'type']]],
  [new Set(['Rust']), [[/^(\s*)(?:pub(?:\([^)]*\))?\s+)?(?:async\s+|const\s+|unsafe\s+)*fn\s+(\w+)/, 'function'], [/^(\s*)(?:pub(?:\([^)]*\))?\s+)?(?:struct|enum|trait|type)\s+(\w+)/, 'type'], [/^(\s*)impl(?:<[^>]*>)?\s+(.+?)\s*\{/, 'impl']]],
  [new Set(['Ruby', 'Elixir']), [[/^(\s*)defp?\s+([\w.?!]+)/, 'function'], [/^(\s*)(?:class|module|defmodule)\s+([\w:.]+)/, 'class']]],
  [new Set(['PHP']), [[/^(\s*)(?:(?:public|private|protected|static|final|abstract)\s+)*function\s+&?(\w+)/, 'function'], [/^(\s*)(?:(?:final|abstract|readonly)\s+)*(?:class|interface|trait|enum)\s+(\w+)/, 'class']]],
  [new Set(['Kotlin', 'Swift', 'Scala', 'Dart']), [[/^(\s*)(?:@\w+\s+)*(?:(?:public|private|internal|open|override|suspend|static|final|mutating)\s+)*(?:fun|func|def)\s+(?:<[^>]*>\s*)?([\w.]+)/, 'function'], [/^(\s*)(?:(?:public|private|internal|open|abstract|sealed|data|final|case|indirect)\s+)*(?:class|interface|object|struct|protocol|enum|trait|actor|extension)\s+(\w+)/, 'class']]],
  [new Set(['Java', 'C#']), [[/^(\s*)(?:(?:public|private|protected|internal|static|final|abstract|sealed|partial)\s+)*(?:class|interface|enum|record|struct)\s+(\w+)/, 'class'], [/^(\s*)(?:(?:public|private|protected|internal|static|final|abstract|async|override|virtual|synchronized)\s+)+[\w<>\[\],.? ]+\s+(\w+)\s*\(/, 'method']]],
  [new Set(['C', 'C++', 'Objective-C']), [[/^()(?!(?:return|else|typedef)\b)[\w:*&<>~ ]+?[ *&]([\w:~]+)\s*\([^;]*$/, 'function'], [/^(\s*)(?:typedef\s+)?(?:class|struct|enum)\s+(\w+)/, 'type']]],
  [new Set(['Protobuf']), [[/^(\s*)(?:message|service|enum)\s+(\w+)/, 'type'], [/^(\s*)rpc\s+(\w+)/, 'method']]],
  [new Set(['SQL']), [[/^(\s*)create\s+(?:or\s+replace\s+)?(?:table|view|function|procedure|trigger|index)\s+(?:if\s+not\s+exists\s+)?([\w."]+)/i, 'object']]],
];

export function outline(file, source) {
  const lang = languageOf(file), rules = OUTLINES.find(([langs]) => langs.has(lang))?.[1];
  if (!rules) return [];
  return blankComments(source, lang).split('\n').flatMap((text, i) => {
    for (const [re, kind] of rules) { const m = text.match(re); if (m) return [{ name: m[2], kind, line: i + 1, depth: Math.min(4, Math.floor((/^\s*$/.test(m[1]) ? m[1].replace(/\t/g, '  ').length : 0) / 2)) }]; }
    return [];
  });
}

// Runtime seams: places where control or data crosses a boundary that imports never show.
export const SEAMS = {
  'http-route': /\b(?:app|router|server|fastify|api|route|r|mux|e|g)\.(?:get|post|put|patch|delete|all|route|handle|handlefunc|any)\(\s*['"`/]|@(?:\w+\.)?(?:get|post|put|patch|delete|route|api_route|websocket)\(|@(?:Get|Post|Put|Patch|Delete|Request)(?:Mapping)?\b|\[Http(?:Get|Post|Put|Patch|Delete)|^\s*(?:re_)?path\(\s*r?['"]|^export\s+(?:async\s+)?(?:function|const)\s+(?:GET|POST|PUT|PATCH|DELETE)\b|^\s*(?:get|post|put|patch|delete|resources?)\s+['":]\S+.*(?:to:|=>|$)|Route::(?:get|post|put|patch|delete)/i,
  'http-client': /\bfetch\(|\baxios\b[.(]|\b(?:requests|httpx|aiohttp)\.\w+|\bhttp\.(?:Get|Post|NewRequest|request)\b|\bHttpClient\b|RestTemplate|reqwest::|Net::HTTP|\$http\b|\bky\./,
  'event': /\.(?:emit|dispatchEvent|dispatch|addEventListener|on|once|addListener)\(\s*(?:['"`]|new )|@(?:EventListener|OnEvent|Subscribe|receiver)\b/,
  'websocket': /\bnew WebSocket(?:Server)?\(|\bsocket\.io\b|\bio\(|websockets?\.(?:serve|connect|accept)|Upgrader\{|@WebSocketGateway|EventSource\(|text\/event-stream/i,
  'queue': /\b(?:publish|subscribe|sendToQueue|basic_publish|basic_consume|enqueue|send_task|apply_async|perform_later|perform_async)\(|\.delay\(|@(?:KafkaListener|RabbitListener|shared_task|celery)|new (?:Queue|Worker)\(/,
  'storage': /\b(?:prisma|knex|db|session|conn|cursor|pool|client|collection|redis|cache)\.(?:\w+\.)?(?:query|execute|exec|find\w*|insert\w*|update\w*|delete\w*|create\w*|select|get|set|save|commit|add|QueryRow|Query)\(|\b(?:readFile|writeFile|createReadStream|createWriteStream)(?:Sync)?\(|localStorage\.|sessionStorage\./,
  'process': /\b(?:spawn|execFile|fork|spawnSync|execSync)\(|subprocess\.(?:run|Popen|call|check_\w+)|exec\.Command\(|new Worker\(|child_process/,
  'schedule': /\b(?:cron|schedule|setInterval)\w*\(|@Scheduled|@Cron\b/,
  'registration': /\b(?:app|server|router)\.(?:use|register|include_router|register_blueprint|mount)\(|\bbind\(.*\)\.to\(|@(?:Injectable|Module|Component|Service|Repository|Controller|Bean)\b|importlib\.import_module|getattr\(\w+,/,
};
