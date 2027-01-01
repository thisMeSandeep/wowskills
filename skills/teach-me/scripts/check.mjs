// Checks a lesson: errors break the page, warnings are places a reader may struggle.
const VOID = new Set(['br', 'hr', 'img', 'wbr', 'col']);
const PHRASES = [
  "that's it", "that's the (?:whole|entire|real)", 'the whole (?:game|trick|point|story|idea)', 'the entire (?:trick|story)', "here's (?:the thing|the catch|the kicker|where|why|the part)", 'the (?:magic|beauty|secret) (?:is|of|happens)', 'like magic',
  'under the hood', 'behind the scenes', 'out of the box', 'rule of thumb', 'best of both worlds', 'home turf', 'heavy lifting', 'silver bullet', 'game[- ]chang\\w+', 'deep dive', 'dive (?:in|into|deeper)', "let's (?:unpack|dive|break it down)", 'in a nutshell', 'at the end of the day', 'at its core', 'at heart', 'boils? down to', 'rabbit hole', 'low-hanging fruit', 'moving parts', 'sweet spot', 'double-edged sword', 'tip of the iceberg', 'the big picture', 'piece of cake', 'hit the ground running', 'peace of mind', 'wrap your head around', 'keep in mind that', 'for free', 'comes? (?:at a cost|for the ride|alive)', 'trips? (?:people|you|everyone) up', '(?:really|truly|where \\w+) shines?', 'the punchline', 'the takeaway\\?', 'plot twist', 'spoiler', 'enter:',
  'delve\\w*', 'seamless\\w*', 'leverag(?:e|es|ing) (?:the|this|your|its)', 'robust', 'landscape of', 'tapestry', 'testament to', 'unlock(?:s|ing)? (?:the|your|new) (?:power|potential|possibilities)', 'supercharg\\w+', 'crucial(?:ly)?', "it(?:'s| is) (?:important|worth) (?:to note|noting)", 'simply put', 'in other words', 'needless to say',
].map(p => new RegExp(`(?<![\\w-])(?:${p})(?![\\w-])`, 'gi'));
const ANALOGY = /\b(?:think of (?:it|this|them|an?|the)\b[^.]{0,40}\b(?:as|like)|imagine (?:an?|that|you)|picture (?:an?|this)|it(?:'s| is) (?:like|as if)|(?:much|just) like an?)\b/gi;
const CONTRAST = /\b(?:is|are|was|does|do)(?:n't| not) (?:just|only|merely|simply|about)\b|\b(?:isn't|aren't|is not|are not) [^.!?]{2,50}[.;,] ?(?:it|they)(?:'s|'re| is| are)\b/gi;
const KNOWN = new Set('AI HTTP AM PM OK USA UK EU UN TV PC ID PDF URL HTML CSS JSON GET POST PUT II III IV VI VII'.split(' '));

const decode = s => s.replace(/&(lt|gt|quot|amp|nbsp|#39|rsquo|lsquo|mdash|ndash|hellip);/g, (_, e) => ({ lt: '<', gt: '>', quot: '"', amp: '&', nbsp: ' ', '#39': "'", rsquo: "'", lsquo: "'", mdash: '—', ndash: '–', hellip: '…' }[e]));
export const plain = h => decode(h.replace(/<[^>]+>/g, ' ')).replace(/[‘’]/g, "'").replace(/\s+/g, ' ').replace(/ ([.,;:!?)])/g, '$1').trim();
const sentences = t => t.replace(/\b(e\.g|i\.e|etc|vs|Dr|Mr|Mrs|St|No)\./g, '$1').split(/(?<=[.!?]["”')]?)\s+(?=["“'(]?[A-Z0-9`])/).filter(s => /\w/.test(s));
const count = t => (t.match(/[\p{L}\p{N}][\p{L}\p{N}'.-]*/gu) ?? []).length;
const quote = s => `"${s.length > 110 ? s.slice(0, 107) + '...' : s}"`;
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

function structure(html) {
  const errors = [], stack = [], bare = html.replace(/<!--[\s\S]*?-->/g, '');
  const h1 = bare.match(/<h1\b/g)?.length ?? 0;
  if (h1 !== 1) errors.push(`the lesson needs exactly one <h1>; it has ${h1}`);
  for (const t of ['script', 'style', 'link', 'iframe', 'object', 'embed', 'form', 'header', 'footer', 'nav']) if (new RegExp(`<${t}\\b`, 'i').test(bare)) errors.push(`<${t}> is not allowed; the page supplies its own styling and nothing else`);
  if (/<[^>]+\s(?:on\w+|style)\s*=/i.test(bare)) errors.push('remove style and on... attributes; use the classes in references/page.md');
  if (/<(?:img|image|use)\b[^>]*(?:src|href)="(?:https?:)?\/\//i.test(bare)) errors.push('pictures must be local files or inline SVG, so the page works offline');
  for (const m of bare.matchAll(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi)) {
    const t = m[1].match(/<(?!\/?(?:code|mark)\b)[^\s]*/i); if (t) errors.push(`code block contains ${quote(t[0])}; write < as &lt; inside <pre>`);
  }
  for (const m of bare.replace(/<pre\b[\s\S]*?<\/pre>/gi, '').matchAll(/<(\/?)([a-z][\w-]*)\b((?:"[^"]*"|'[^']*'|[^>"'])*)>/gi)) {
    const tag = m[2].toLowerCase(); if (VOID.has(tag) || m[3].endsWith('/')) continue;
    if (!m[1]) stack.push(tag);
    else if (stack.at(-1) === tag) stack.pop();
    else { errors.push(`</${tag}> does not close ${stack.length ? `<${stack.at(-1)}>` : 'anything'}, near ${quote(plain(bare.slice(Math.max(0, m.index - 80), m.index)).slice(-50))}`); return errors; }
  }
  if (stack.length) errors.push(`<${stack.at(-1)}> is never closed`);
  return errors;
}

// Rough text width, enough to catch a label that leaves its box or the picture.
const width = (t, size) => [...t].reduce((w, c) => w + (/[iljtfrI.,:;'|!() ]/.test(c) ? .32 : /[mwMW@]/.test(c) ? .86 : /[A-Z]/.test(c) ? .67 : .54), 0) * size;
function pictures(html) {
  const out = [];
  [...html.matchAll(/<svg\b([^>]*)>([\s\S]*?)<\/svg>/gi)].forEach(([, head, body], i) => {
    const at = `picture ${i + 1}`, vb = attr(` ${head}`, 'viewBox')?.split(/[\s,]+/).map(Number);
    if (!vb || vb.length !== 4 || vb.some(Number.isNaN)) return out.push(`${at}: add a viewBox, such as viewBox="0 0 680 240"`);
    if (!attr(` ${head}`, 'aria-label') && !/<title\b/.test(body)) out.push(`${at}: add aria-label saying what it shows`);
    if (vb[2] > 760) out.push(`${at}: viewBox is ${vb[2]} wide, so its text will look small; keep it to about 680`);
    if (/\btransform=/.test(body)) return;
    const rects = [...body.matchAll(/<rect\b[^>]*>/g)].map(([t]) => ['x', 'y', 'width', 'height'].map(k => Number(attr(t, k) ?? 0))), seen = [];
    for (const [, a, inner] of body.matchAll(/<text\b([^>]*)>([\s\S]*?)<\/text>/g)) {
      if (/<tspan\b/.test(inner)) continue;
      const t = plain(inner), cls = attr(a, 'class') ?? '', size = /\bsmall\b/.test(cls) ? 12.5 : 14, w = width(t, size), x0 = Number(attr(a, 'x') ?? 0), y = Number(attr(a, 'y') ?? 0), anchor = attr(a, 'text-anchor');
      const x = /\bmid\b/.test(cls) || anchor === 'middle' ? x0 - w / 2 : /\bend\b/.test(cls) || anchor === 'end' ? x0 - w : x0;
      if (x < vb[0] - 2 || x + w > vb[0] + vb[2] + 2 || y - size * .7 < vb[1] || y > vb[1] + vb[3]) out.push(`${at}: ${quote(t)} runs outside the picture`);
      const box = rects.filter(r => x0 >= r[0] && x0 <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]).sort((p, q) => p[2] * p[3] - q[2] * q[3])[0];
      if (box && (x < box[0] + 2 || x + w > box[0] + box[2] - 2)) out.push(`${at}: ${quote(t)} is wider than its box; widen the box or shorten the label`);
      const hit = seen.find(s => x < s.x + s.w && s.x < x + w && Math.abs(y - s.y) < size * .85); if (hit) out.push(`${at}: ${quote(t)} overlaps ${quote(hit.t)}`);
      seen.push({ t, x, y, w });
    }
  });
  return out;
}

export function check(html) {
  const errors = structure(html), warnings = [], stats = {};
  if (errors.length) return { errors, warnings, stats };
  const prose = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(pre|svg|table)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<code\b[^>]*>[\s\S]*?<\/code>/gi, '`code`');
  const blocks = [...prose.matchAll(/<(p|li|h[1-3]|dd|figcaption)\b[^>]*>([\s\S]*?)(?=<\/\1>|<(?:ul|ol|p)\b)/gi)].map(m => ({ tag: m[1].toLowerCase(), text: plain(m[2]) })).filter(b => b.text);
  const text = blocks.map(b => b.text).join('\n'), words = blocks.reduce((n, b) => n + count(b.text), 0);
  const where = (re, say) => { for (const b of blocks) for (const s of sentences(b.text)) for (const m of s.matchAll(re)) warnings.push(say(m[0], quote(s))); };
  for (const re of PHRASES) where(re, (m, s) => `stock phrase "${m}": say the plain fact instead, in ${s}`);
  where(CONTRAST, (_, s) => `"not this, but that" contrast: say what is true directly, in ${s}`);
  where(ANALOGY, (_, s) => `analogy: keep it only if the direct explanation is not enough, in ${s}`);
  const dashes = (text.match(/—|\s–\s|\s-\s/g) ?? []).length, allowed = Math.floor(words / 500);
  if (dashes > allowed) warnings.push(`${dashes} dashes join parts of sentences; use "because", "so", "which" or a full stop`);
  for (const b of blocks.filter(b => b.tag === 'p')) {
    let run = [];
    const flush = () => { if (run.length >= 3) warnings.push(`${run.length} short sentences in a row; connect them: ${quote(run.join(' '))}`); run = []; };
    for (const s of sentences(b.text)) { if (count(s) <= 7) run.push(s); else flush(); if (count(s) > 34) warnings.push(`long sentence (${count(s)} words); split it: ${quote(s)}`); }
    flush();
    if (count(b.text) > 130) warnings.push(`long paragraph (${count(b.text)} words), starting ${quote(b.text.slice(0, 70))}`);
  }
  const li = blocks.filter(b => b.tag === 'li').reduce((n, b) => n + count(b.text), 0), p = blocks.filter(b => b.tag === 'p').reduce((n, b) => n + count(b.text), 0);
  if (li > p) warnings.push('more words are in lists than in paragraphs; lists drop the "because" and "so" that explain, so turn some into paragraphs');
  const terms = [...new Set(text.match(/\b[A-Z][A-Z0-9]{1,5}\b/g) ?? [])].filter(a => !KNOWN.has(a) && !text.includes(`(${a})`) && !new RegExp(`\\b${a}s? \\(`).test(text));
  if (terms.length) warnings.push(`short forms never spelled out: ${terms.join(', ')}. Write the full name once, as in "Server-Sent Events (SSE)", or ignore if the reader surely knows it`);
  for (const m of html.matchAll(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi)) { const long = decode(m[1].replace(/<[^>]+>/g, '')).split('\n').find(l => l.length > 84); if (long) warnings.push(`code line of ${long.length} characters needs sideways scrolling: ${quote(long.trim())}`); }
  warnings.push(...pictures(html));
  Object.assign(stats, { words, minutes: Math.max(1, Math.round(words / 200)), pictures: (html.match(/<svg\b|<img\b/gi) ?? []).length });
  return { errors, warnings, stats };
}
