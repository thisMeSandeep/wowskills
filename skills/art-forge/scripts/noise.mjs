// Deterministic randomness. Streams drive structure (where a tree goes);
// hashes drive per-pixel texture, so texture never depends on drawing order.

// The original linear congruential stream, kept so existing scenes keep their silhouettes.
export function stream(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

export const layerSeed = (sceneSeed, index) => (sceneSeed + Math.imul(index + 1, 2654435761)) >>> 0;

// Approximately normal with mean 0 and deviation 1.
export const gauss = rand => (rand() + rand() + rand() + rand() - 2) * 1.7320508;

export function hash(x, y, s) {
  let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ Math.imul(s | 0, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Smooth value noise in 0..1.
export function noise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

// Fractal noise: octaves of value noise, normalised to 0..1 with mean near 0.5.
export function fbm(x, y, s, octaves = 5) {
  let sum = 0, amp = 0.5, norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise(x, y, s + i * 1013);
    norm += amp;
    x = x * 2.03 + 17.1; y = y * 2.03 + 3.7; amp *= 0.5;
  }
  return sum / norm;
}

export const smoothstep = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
