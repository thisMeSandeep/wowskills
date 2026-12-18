// Field validation with messages that name the exact path and the fix.
import { isHex } from './color.mjs';

export class SceneError extends Error {}
export const fail = (path, message) => { throw new SceneError(path + ' ' + message); };

const shown = v => { const s = JSON.stringify(v); return s === undefined ? String(v) : s.length > 40 ? s.slice(0, 37) + '...' : s; };

export const num = (min, max, def) => ({ kind: 'num', min, max, def });
export const int = (min, max, def) => ({ kind: 'int', min, max, def });
export const oneOf = (values, def) => ({ kind: 'enum', values, def });
export const bool = def => ({ kind: 'bool', def });
export const list = (item, min = 0, max = 100000) => ({ kind: 'list', item, min, max });
export const str = { kind: 'str' };
export const hex = { kind: 'hex' };
export const paint = { kind: 'paint' };
export const point = { kind: 'list', item: num(-1, 2), min: 2, max: 2 };
export const box = { kind: 'list', item: num(-1, 2), min: 4, max: 4 };
export const coord = num(-1, 2);
export const gradient = { kind: 'gradient' };
export const required = s => ({ ...s, required: true });
export const custom = (check, def) => ({ kind: 'custom', check, def });

export function value(v, s, path) {
  switch (s.kind) {
    case 'custom': return s.check(v, path);
    case 'num':
      if (typeof v !== 'number' || !Number.isFinite(v) || v < s.min || v > s.max)
        fail(path, `must be a number from ${s.min} to ${s.max}, got ${shown(v)}`);
      return v;
    case 'int':
      if (!Number.isInteger(v) || v < s.min || v > s.max)
        fail(path, `must be a whole number from ${s.min} to ${s.max}, got ${shown(v)}`);
      return v;
    case 'enum':
      if (!s.values.includes(v)) fail(path, `must be one of ${s.values.map(x => JSON.stringify(x)).join(', ')}, got ${shown(v)}`);
      return v;
    case 'bool':
      if (typeof v !== 'boolean') fail(path, `must be true or false, got ${shown(v)}`);
      return v;
    case 'str':
      if (typeof v !== 'string' || v.length > 500) fail(path, `must be a string up to 500 characters`);
      return v;
    case 'hex':
      if (!isHex(v)) fail(path, `must be a quoted "#RRGGBB" colour, got ${shown(v)}${/^#[0-9a-f]{3}$/i.test(v) ? ` (write it in six digits: "#${v.slice(1).split('').map(c => c + c).join('')}")` : ''}`);
      return v;
    case 'paint':
      if (typeof v === 'string') return [value(v, hex, path)];
      if (!Array.isArray(v) || !v.length || v.length > 64)
        fail(path, `must be a "#RRGGBB" colour or an array of 1–64 of them (gradient stops), got ${shown(v)}`);
      v.forEach((c, i) => value(c, hex, `${path}[${i}]`));
      return v;
    case 'gradient':
      if (typeof v === 'number') return value(v, num(-360, 360), path);
      return value(v, oneOf(['down', 'up', 'right', 'left', 'radial']), path);
    case 'list':
      if (!Array.isArray(v) || v.length < s.min || v.length > s.max)
        fail(path, s.min === s.max ? `must be an array of exactly ${s.min} items, got ${shown(v)}`
          : `must be an array of ${s.min} to ${s.max} items, got ${shown(v)}`);
      return v.map((x, i) => value(x, s.item, `${path}[${i}]`));
  }
  throw Error('unknown spec ' + s.kind);
}

function distance(a, b) {
  const d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0]; d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cur = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
  }
  return d[b.length];
}

// Validate an object against { field: spec }. Returns a copy with defaults applied.
export function object(obj, fields, path) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) fail(path, `must be an object, got ${shown(obj)}`);
  const names = Object.keys(fields);
  for (const key of Object.keys(obj)) {
    if (Object.hasOwn(fields, key)) continue;
    const near = names.filter(n => distance(key.toLowerCase(), n.toLowerCase()) <= 2);
    fail(path, `has unknown field "${key}"${near.length ? ` (did you mean "${near[0]}"?)` : ''}. Allowed: ${names.join(', ')}`);
  }
  const out = {};
  for (const [key, s] of Object.entries(fields)) {
    if (obj[key] === undefined) {
      if (s.required) fail(path, `is missing required field "${key}"`);
      if (s.def !== undefined) out[key] = s.def;
      continue;
    }
    out[key] = value(obj[key], s, `${path}.${key}`);
  }
  return out;
}
