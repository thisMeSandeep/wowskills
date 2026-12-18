// Signal-processing building blocks: filters, space effects, dynamics and
// loudness measurement. Node.js built-ins only. Every processor accepts a
// `loop` flag: looped audio is processed circularly with warm-up passes so
// effect tails and detector state carry across the seam.
export const rate = 44100;
export const tau = Math.PI * 2;
export const frames = seconds => Math.round(seconds * rate);
export const toDb = gain => 20 * Math.log10(Math.max(gain, 1e-12));
export const fromDb = db => 10 ** (db / 20);

export function rng(seed) {
  let state = seed >>> 0;
  return () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
}

// Linear-interpolated sine lookup for additive partials and LFOs.
const sineSize = 8192;
export const sine = new Float32Array(sineSize + 1);
for (let i = 0; i <= sineSize; i++) sine[i] = Math.sin(tau * i / sineSize);
export const sineScale = sineSize;

// Zero-delay-feedback state variable filter coefficients (Simper). Resonance
// 0..1 maps Q from 0.707 to about 28. Use with svfStep on a {s1,s2} state.
export function svfCoefficients(cutoff, resonance, out = {}) {
  const fc = Math.min(Math.max(cutoff, 16), rate * 0.47);
  const g = Math.tan(Math.PI * fc / rate);
  const k = 1.414 - 1.379 * Math.min(Math.max(resonance, 0), 1);
  out.k = k;
  out.a1 = 1 / (1 + g * (g + k));
  out.a2 = g * out.a1;
  out.a3 = g * out.a2;
  return out;
}

// One SVF tick. Mode 0 lowpass, 1 bandpass (unity peak), 2 highpass.
export function svfStep(c, s, x, mode) {
  const v3 = x - s.s2;
  const v1 = c.a1 * s.s1 + c.a2 * v3;
  const v2 = s.s2 + c.a2 * s.s1 + c.a3 * v3;
  s.s1 = 2 * v1 - s.s1;
  s.s2 = 2 * v2 - s.s2;
  return mode === 0 ? v2 : mode === 1 ? c.k * v1 : x - c.k * v1 - v2;
}

// RBJ biquad in transposed direct form II.
export class Biquad {
  constructor(type, freq, q = Math.SQRT1_2, db = 0) {
    const w = tau * Math.min(Math.max(freq, 5), rate * 0.49) / rate;
    const cos = Math.cos(w), alpha = Math.sin(w) / (2 * q), A = 10 ** (db / 40);
    let b0, b1, b2, a0, a1, a2;
    if (type === 'lowpass') {
      b0 = (1 - cos) / 2; b1 = 1 - cos; b2 = b0; a0 = 1 + alpha; a1 = -2 * cos; a2 = 1 - alpha;
    } else if (type === 'highpass') {
      b0 = (1 + cos) / 2; b1 = -(1 + cos); b2 = b0; a0 = 1 + alpha; a1 = -2 * cos; a2 = 1 - alpha;
    } else if (type === 'peak') {
      b0 = 1 + alpha * A; b1 = -2 * cos; b2 = 1 - alpha * A; a0 = 1 + alpha / A; a1 = -2 * cos; a2 = 1 - alpha / A;
    } else if (type === 'highshelf') {
      const s = 2 * Math.sqrt(A) * alpha;
      b0 = A * ((A + 1) + (A - 1) * cos + s); b1 = -2 * A * ((A - 1) + (A + 1) * cos); b2 = A * ((A + 1) + (A - 1) * cos - s);
      a0 = (A + 1) - (A - 1) * cos + s; a1 = 2 * ((A - 1) - (A + 1) * cos); a2 = (A + 1) - (A - 1) * cos - s;
    } else if (type === 'lowshelf') {
      const s = 2 * Math.sqrt(A) * alpha;
      b0 = A * ((A + 1) - (A - 1) * cos + s); b1 = 2 * A * ((A - 1) - (A + 1) * cos); b2 = A * ((A + 1) - (A - 1) * cos - s);
      a0 = (A + 1) + (A - 1) * cos + s; a1 = -2 * ((A - 1) + (A + 1) * cos); a2 = (A + 1) + (A - 1) * cos - s;
    } else throw new Error('Unknown filter ' + type);
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0;
    this.z1 = 0; this.z2 = 0;
  }
  process(x) {
    const y = this.b0 * x + this.z1;
    this.z1 = this.b1 * x - this.a1 * y + this.z2;
    this.z2 = this.b2 * x - this.a2 * y;
    return y;
  }
}

// Run a chain of stereo biquads over [start, end) in place.
export function filterRange(L, R, specs, start, end, loop) {
  if (!specs.length) return;
  const chains = [L, R].map(() => specs.map(s => new Biquad(...s)));
  for (const [ch, data] of [L, R].entries()) {
    const chain = chains[ch];
    if (loop) for (let i = start; i < end; i++) { let x = data[i]; for (const f of chain) x = f.process(x); }
    for (let i = start; i < end; i++) {
      let x = data[i];
      for (const f of chain) x = f.process(x);
      data[i] = x;
    }
  }
}

// Feed-forward stereo-linked compressor with soft knee. `amount` 0..1 sets
// threshold relative to the signal's own peak and the ratio, so it behaves
// the same at any input level. Returns the deepest gain reduction in dB.
export function compress(L, R, start, end, amount, { attack = .008, release = .14, makeup = true, loop = false } = {}) {
  let peak = 0, before = 0;
  for (let i = start; i < end; i++) {
    const m = Math.max(Math.abs(L[i]), Math.abs(R[i]));
    if (m > peak) peak = m;
    before += L[i] * L[i] + R[i] * R[i];
  }
  if (peak < 1e-9 || amount <= 0) return 0;
  const threshold = toDb(peak) - 4 - 16 * amount, ratio = 1.5 + 4.5 * amount, knee = 6;
  const att = Math.exp(-1 / (rate * attack)), rel = Math.exp(-1 / (rate * release));
  let env = 0, deepest = 0;
  const pass = write => {
    for (let i = start; i < end; i++) {
      const m = Math.max(Math.abs(L[i]), Math.abs(R[i]));
      env = m > env ? att * env + (1 - att) * m : rel * env + (1 - rel) * m;
      const over = toDb(env) - threshold;
      const reduction = over <= -knee / 2 ? 0 : over >= knee / 2
        ? over * (1 - 1 / ratio)
        : (1 - 1 / ratio) * (over + knee / 2) ** 2 / (2 * knee);
      if (!write) continue;
      if (reduction > deepest) deepest = reduction;
      const g = fromDb(-reduction);
      L[i] *= g; R[i] *= g;
    }
  };
  if (loop) pass(false);
  pass(true);
  if (makeup) {
    let after = 0;
    for (let i = start; i < end; i++) after += L[i] * L[i] + R[i] * R[i];
    const g = after > 0 ? Math.sqrt(before / after) : 1;
    for (let i = start; i < end; i++) { L[i] *= g; R[i] *= g; }
  }
  return deepest;
}

// Sidechain ducking keyed from note onsets (sample frames, sorted). The gain
// dips by `amount` within 4 ms of each onset and recovers over `release` s.
export function duck(L, R, start, end, onsets, amount, release, length, loop) {
  if (!onsets.length || amount <= 0) return;
  const attackFrames = frames(.004), releaseFrames = Math.max(1, frames(release));
  const times = loop ? [...onsets.map(t => t - length), ...onsets] : onsets;
  let k = 0;
  for (let i = start; i < end; i++) {
    while (k + 1 < times.length && times[k + 1] <= i) k++;
    let depth = 0;
    for (let j = Math.max(0, k - 1); j <= k; j++) {
      const d = i - times[j];
      if (d < 0) continue;
      const v = d < attackFrames ? d / attackFrames
        : d < attackFrames + releaseFrames ? (1 - (d - attackFrames) / releaseFrames) ** 2 : 0;
      if (v > depth) depth = v;
    }
    const g = 1 - amount * depth;
    L[i] *= g; R[i] *= g;
  }
}

function warmPasses(seconds, length, loop) {
  return loop ? Math.ceil(Math.min(seconds, 40) * rate / length) * length : 0;
}

// Eight-line feedback delay network with input diffusion, pre-delay, band
// limiting and frequency-dependent decay. Adds the wet signal to out*.
export function reverb(inL, inR, outL, outR, { mix, decay, predelay, tone, width }, loop) {
  const n = inL.length;
  if (mix <= 0) return;
  const lengths = [31.3, 37.1, 41.3, 43.7, 47.9, 53.1, 59.3, 67.1].map(ms => frames(ms / 1000));
  const lines = lengths.map(d => new Float32Array(d));
  const gains = lengths.map(d => 10 ** (-3 * d / rate / decay));
  const damp = 1 - Math.exp(-tau * (1800 + tone * 9000) / rate);
  const lows = new Float64Array(8), o = new Float64Array(8);
  const pre = Math.max(1, frames(predelay));
  const preL = new Float32Array(pre), preR = new Float32Array(pre);
  const shape = () => [new Biquad('highpass', 190, .6), new Biquad('lowpass', 3500 + tone * 12000, .6)];
  const [hpL, lpL] = shape(), [hpR, lpR] = shape();
  const diffuser = sizes => sizes.map(s => ({ buf: new Float32Array(s), i: 0 }));
  const diffL = diffuser([225, 556, 341]), diffR = diffuser([241, 441, 383]);
  const allpass = (chain, x) => {
    for (const a of chain) {
      const d = a.buf[a.i];
      const w = x + .55 * d;
      a.buf[a.i] = w;
      if (++a.i === a.buf.length) a.i = 0;
      x = d - .55 * w;
    }
    return x;
  };
  const level = mix * 0.36, sideGain = width, warm = warmPasses(decay * 1.3 + predelay, n, loop);
  const idx = new Int32Array(8);
  for (let i = 0; i < warm + n; i++) {
    const p = i % n, q = i % pre;
    const xl = allpass(diffL, lpL.process(hpL.process(preL[q])));
    const xr = allpass(diffR, lpR.process(hpR.process(preR[q])));
    preL[q] = inL[p]; preR[q] = inR[p];
    for (let j = 0; j < 8; j++) {
      const v = lines[j][idx[j]];
      lows[j] += damp * (v - lows[j]);
      o[j] = lows[j] * gains[j];
    }
    const wl = o[0] + o[2] + o[4] + o[6], wr = o[1] + o[3] + o[5] + o[7];
    // Fast Walsh-Hadamard mix (orthonormal).
    for (let h = 1; h < 8; h <<= 1) {
      for (let a = 0; a < 8; a += h << 1) {
        for (let b = a; b < a + h; b++) {
          const x = o[b], y = o[b + h];
          o[b] = x + y; o[b + h] = x - y;
        }
      }
    }
    for (let j = 0; j < 8; j++) {
      lines[j][idx[j]] = o[j] * 0.35355339 + (j % 2 ? xr : xl) * (j & 2 ? -1 : 1);
      if (++idx[j] === lines[j].length) idx[j] = 0;
    }
    if (i < warm) continue;
    const mid = (wl + wr) * .5, side = (wl - wr) * .5 * sideGain;
    outL[p] += level * (mid + side);
    outR[p] += level * (mid - side);
  }
}

// Filtered ping-pong echo with feedback. Adds the wet signal to out*.
export function echo(inL, inR, outL, outR, { mix, beats, feedback, tone }, bpm, loop) {
  const n = inL.length;
  if (mix <= 0) return;
  const d = Math.max(1, frames(beats * 60 / bpm));
  const wet = mix * 1.13;
  const lineL = new Float32Array(d), lineR = new Float32Array(d);
  const lp = 1 - Math.exp(-tau * (1200 + tone * 9000) / rate);
  const hp = 1 - Math.exp(-tau * 160 / rate);
  let lowL = 0, lowR = 0, baseL = 0, baseR = 0;
  const tail = feedback > 0 ? d / rate * (1 + Math.log(0.001) / Math.log(feedback)) : d / rate;
  const warm = warmPasses(tail, n, loop);
  for (let i = 0; i < warm + n; i++) {
    const p = i % n, j = i % d;
    lowL += lp * (lineL[j] - lowL); lowR += lp * (lineR[j] - lowR);
    baseL += hp * (lowL - baseL); baseR += hp * (lowR - baseR);
    const tl = lowL - baseL, tr = lowR - baseR;
    lineL[j] = inL[p] + feedback * tr;
    lineR[j] = inR[p] + feedback * tl;
    if (i < warm) continue;
    outL[p] += wet * tr;
    outR[p] += wet * tl;
  }
}

// ITU-R BS.1770 integrated loudness (LUFS) with absolute and relative gates.
export function loudness(L, R, loop) {
  const n = L.length, hop = 4410;
  const weigh = data => {
    const a = new Biquad('highshelf', 1500, Math.SQRT1_2, 4), b = new Biquad('highpass', 38, .5);
    if (loop) for (let i = 0; i < n; i++) b.process(a.process(data[i]));
    const out = new Float64Array(Math.max(1, Math.floor(n / hop)));
    let whole = 0;
    for (let i = 0; i < n; i++) {
      const y = b.process(a.process(data[i]));
      const e = y * y;
      whole += e;
      const s = Math.floor(i / hop);
      if (s < out.length) out[s] += e;
    }
    return { segments: out, whole };
  };
  const l = weigh(L), r = weigh(R);
  const toLufs = z => z > 0 ? -0.691 + 10 * Math.log10(z) : -Infinity;
  if (n < hop * 4) return toLufs((l.whole + r.whole) / n);
  const segs = l.segments.length, count = loop ? segs : segs - 3;
  const blocks = [];
  for (let k = 0; k < count; k++) {
    let z = 0;
    for (let s = 0; s < 4; s++) { const m = (k + s) % segs; z += l.segments[m] + r.segments[m]; }
    blocks.push(z / (4 * hop));
  }
  const gated = threshold => {
    const kept = blocks.filter(z => toLufs(z) > threshold);
    return kept.length ? kept.reduce((a, b) => a + b, 0) / kept.length : 0;
  };
  const relative = toLufs(gated(-70)) - 10;
  return toLufs(gated(Math.max(-70, relative)));
}

// Approximate true peak (4x oversampling with a Hann-windowed sinc), checked
// around samples within 6 dB of the sample peak.
const kernels = [1, 2, 3].map(p => {
  const f = p / 4, taps = [];
  for (let k = -7; k <= 8; k++) {
    const t = f - k, x = Math.PI * t;
    taps.push((t === 0 ? 1 : Math.sin(x) / x) * (0.5 + 0.5 * Math.cos(Math.PI * t / 8.5)));
  }
  return taps;
});
export function truePeak(L, R, loop) {
  const n = L.length;
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const near = peak * 0.5;
  for (const data of [L, R]) {
    for (let i = 0; i < n; i++) {
      if (Math.abs(data[i]) < near) continue;
      for (const taps of kernels) {
        let y = 0;
        for (let k = -7; k <= 8; k++) {
          let j = i + k;
          if (j < 0 || j >= n) { if (!loop) continue; j = (j + n) % n; }
          y += data[j] * taps[k + 7];
        }
        peak = Math.max(peak, Math.abs(y));
      }
    }
  }
  return peak;
}

// Look-ahead brickwall limiter. Applies `gain`, then keeps samples under
// `ceiling` (linear) with a 5 ms ramp and program-dependent release.
// Pass the same `scratch` object between calls to reuse its buffers.
// Returns the output arrays and the deepest gain reduction in dB.
export function limit(L, R, gain, ceiling, loop, scratch = {}) {
  const n = L.length, W = frames(.005);
  const buffer = name => (scratch[name] ??= new Float32Array(n));
  const need = buffer('need'), floor = buffer('floor'), outL = buffer('L'), outR = buffer('R');
  for (let i = 0; i < n; i++) {
    const p = gain * Math.max(Math.abs(L[i]), Math.abs(R[i]));
    need[i] = p > ceiling ? ceiling / p : 1;
  }
  const value = j => j < n ? need[j] : loop ? need[j - n] : 1;
  // Minimum of need over [i, i + W] via a monotonic ring deque, scanning backwards.
  const cap = W + 2, queue = new Int32Array(cap);
  let head = 0, tail = 0;
  for (let i = n + W - 1; i >= 0; i--) {
    const v = value(i);
    while (tail > head && value(queue[(tail - 1) % cap]) >= v) tail--;
    queue[tail++ % cap] = i;
    while (queue[head % cap] > i + W) head++;
    if (i < n) floor[i] = value(queue[head % cap]);
  }
  // Average floor over the previous W samples so gain ramps down ahead of
  // peaks. Every averaged value already covers sample i, so the mean never
  // exceeds the gain sample i needs. Before the start, floor[0] keeps that true.
  const before = j => j < 0 ? (loop ? floor[(j % n + n) % n] : floor[0]) : floor[j];
  const rel = 1 - Math.exp(-1 / (rate * .09));
  let g = 1, deepest = 1;
  for (let pass = loop ? 0 : 1; pass < 2; pass++) {
    let sum = 0;
    for (let j = -W; j < 0; j++) sum += before(j);
    for (let i = 0; i < n; i++) {
      sum += floor[i] - before(i - W - 1);
      const b = sum / (W + 1);
      g = b < g ? b : g + (b - g) * rel;
      if (pass === 0) continue;
      if (g < deepest) deepest = g;
      const l = L[i] * gain * g, r = R[i] * gain * g;
      outL[i] = Math.max(-ceiling, Math.min(ceiling, l));
      outR[i] = Math.max(-ceiling, Math.min(ceiling, r));
    }
  }
  return { L: outL, R: outR, reduction: -toDb(deepest) };
}
