// Offline stereo synthesizer and mix engine. Each track renders into its own
// bus, gets its EQ, compression and ducking, then feeds the master and the
// shared room and echo returns. The master is glued, loudness-normalized and
// peak-limited.
import {
  rate, tau, frames, toDb, fromDb, rng, sine, sineScale, svfCoefficients, svfStep, Biquad,
  filterRange, compress, duck, reverb, echo, loudness, truePeak, limit
} from './dsp.mjs';
import { instruments, drums } from './instruments.mjs';

export { rate, drums };
export const voices = Object.keys(instruments);
const size = 4096;
const control = 32;
const hz = midi => 440 * 2 ** ((midi - 69) / 12);
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

export function patchFor(name, patches) {
  return patches[name] ?? instruments[name];
}

// Band-limited single-cycle tables, cached per patch and harmonic count.
function table(ctx, name, patch, f0, top) {
  const formants = patch.formants;
  const source = patch.harmonics ?? Array.from({ length: 64 }, (_, i) => 1 / (i + 1));
  const count = Math.max(1, Math.min(source.length, Math.floor(rate * .48 / top)));
  const key = name + ':' + count + (formants ? ':' + Math.round(f0) : '');
  if (ctx.tables.has(key)) return ctx.tables.get(key);
  const weights = source.slice(0, count).map((w, i) => {
    if (!formants) return w;
    const f = (i + 1) * f0;
    let shape = 0.004;
    for (const [center, width, db] of formants) shape += fromDb(db) / (1 + ((f - center) / width) ** 2);
    return w * shape;
  });
  const values = new Float32Array(size + 1);
  for (let h = 1; h <= count; h++) {
    const w = weights[h - 1];
    if (!w) continue;
    for (let i = 0; i < size; i++) values[i] += w * Math.sin(tau * i * h / size);
  }
  values[size] = values[0];
  if (formants) {
    let peak = 0;
    for (const v of values) peak = Math.max(peak, Math.abs(v));
    for (let i = 0; i <= size; i++) values[i] /= peak || 1;
  }
  ctx.tables.set(key, values);
  return values;
}

// Plucked string (Karplus-Strong with fractional-delay tuning).
function string(freq, patch, velocity, random) {
  const damping = patch.damping ?? .4;
  const period = rate / freq;
  const blend = .05 + .45 * damping;
  const M = Math.max(2, Math.floor(period - blend - .1));
  const d = period - blend - M;
  const buf = new Float32Array(M);
  const bright = clamp(.12 + .5 * velocity * (1 - .6 * damping), .04, .95);
  let low = 0, mean = 0, peak = 0;
  for (let i = 0; i < M; i++) { low += bright * (random() * 2 - 1 - low); buf[i] = low; }
  const pick = Math.round(M * (patch.pick ?? .2));
  if (pick > 0) for (let i = M - 1; i >= pick; i--) buf[i] -= buf[i - pick];
  for (let i = 0; i < M; i++) mean += buf[i] / M;
  for (let i = 0; i < M; i++) { buf[i] -= mean; peak = Math.max(peak, Math.abs(buf[i])); }
  for (let i = 0; i < M; i++) buf[i] /= peak || 1;
  // With bridge buzz, the pluck itself passes the same saturation as the
  // loop, so the first cycle is not a spike above the ringing tone.
  const buzz = patch.buzz ? 1 + 8 * patch.buzz : 0;
  if (buzz) for (let i = 0; i < M; i++) buf[i] = Math.tanh(buzz * buf[i]) / buzz;
  return {
    buf, M, i: 0, blend, prev: 0, ax: 0, ay: 0, C: (1 - d) / (1 + d),
    g: Math.exp(-1 / ((patch.decay ?? 2) * freq)),
    // Bridge buzz (jawari): saturation inside the loop keeps loud vibration
    // bright and lets it mellow as the string decays. It only removes energy.
    buzz
  };
}

// Frames a pitched note or drum hit occupies, before truncation.
export function noteFrames(note, patches) {
  if (Object.hasOwn(drums, note.instrument)) return frames(note.duration);
  return frames(note.duration) + Math.max(1, frames(patchFor(note.instrument, patches).release ?? .2));
}

function pitched(note, patch, bus, ctx) {
  const { length, loop, random } = ctx;
  const start = frames(note.time), hold = frames(note.duration);
  const release = Math.max(1, frames(patch.release ?? .2));
  const count = Math.min(hold + release, loop ? Infinity : length - start);
  const attack = Math.max(1, Math.min(hold, frames(patch.attack ?? .01)));
  const velocity = note.velocity;
  const unison = patch.unison ?? (patch.spread ? 3 : 1);
  const spread = patch.spread ?? 0, width = (patch.width ?? .38) * (1 - Math.abs(note.pan));
  const f0 = hz(note.pitch);
  const model = patch.model ?? 'additive';
  const pitchEnv = patch.pitch, glide = note.from !== undefined && patch.glide ? patch.glide : 0;
  const up = Math.max(0, pitchEnv?.semitones ?? 0, glide ? note.from - note.pitch : 0);
  const top = f0 * 2 ** ((up + spread / 100 + .5) / 12);
  const wave = model !== 'string' && (patch.harmonics || patch.formants) ? table(ctx, note.instrument, patch, f0, top) : null;
  const partials = (patch.partials ?? []).filter(([ratio]) => ratio * top < rate * .46)
    .map(([ratio, amp, decay]) => ({ ratio, amp, damp: decay ? Math.exp(-1 / (rate * decay)) : 1 }));
  const fm = patch.fm;
  const gain = note.gain * (patch.level ?? 1) / Math.sqrt(unison);

  const v = [];
  for (let u = 0; u < unison; u++) {
    const offset = unison > 1 ? 2 * u / (unison - 1) - 1 : 0;
    const pan = clamp(note.pan + offset * width, -1, 1);
    const freq = f0 * 2 ** (offset * spread / 1200);
    v.push({
      l: Math.sqrt(1 - pan), r: Math.sqrt(1 + pan), freq,
      step: size * freq / rate, phase: random() * size,
      mod: random(), modStep: (fm?.ratio ?? 1) * freq / rate,
      vib: random() * tau, vibRate: tau * (4.6 + random()) * control / rate,
      parts: partials.map(p => ({ inc: p.ratio * freq / rate, phase: random(), amp: p.amp, damp: p.damp })),
      ks: model === 'string' ? string(freq, patch, velocity, random) : null,
      mult: 1
    });
  }

  const f = patch.filter;
  const filterMode = f ? ({ lowpass: 0, bandpass: 1, highpass: 2 })[f.type ?? 'lowpass'] : -1;
  const coef = {}, sL = { s1: 0, s2: 0 }, sR = { s1: 0, s2: 0 };
  const fBase = f ? (f.cutoff ?? 20000) * 2 ** ((f.keytrack ?? 0) * (note.pitch - 60) / 12 + (f.velocity ?? 0) * (velocity - 1)) : 0;
  const noise = patch.noise;
  const nCoef = noise ? svfCoefficients(clamp((noise.tone ?? 4) * f0, 40, rate * .45), noise.resonance ?? .3) : null;
  const nState = { s1: 0, s2: 0 }, nDamp = noise?.decay ? Math.exp(-1 / (rate * noise.decay)) : 1;
  const nLevel = (noise?.level ?? 0) * Math.sqrt(unison) * (.6 + .4 * velocity);
  const panL = Math.sqrt(1 - note.pan), panR = Math.sqrt(1 + note.pan);
  const drive = patch.drive ? 1 + 8 * patch.drive : 0, driveNorm = drive ? Math.tanh(drive) : 1;
  const sustain = patch.decay && model !== 'string' ? patch.sustain ?? 0 : 1;
  const damp = patch.decay && model !== 'string' ? Math.exp(-1 / (rate * patch.decay)) : 1;
  const swell = patch.swell ?? (patch.vibrato ? .24 : 0);
  const vibDepth = (patch.vibrato ?? 0) / 1200;
  const fmScale = fm ? Math.max(0, 1 + (fm.velocity ?? 0) * (velocity - 1)) * size / tau : 0;
  const fmSustain = fm?.decay ? fm.sustain ?? 0 : 1;

  let pos = start % length, decayed = 1, nEnv = 1, fmIndex = 0;
  for (let i = 0; i < count; i++) {
    if (i % control === 0) {
      const t = i / rate;
      let shift = 0;
      if (glide) shift += (note.from - note.pitch) * Math.exp(-3 * t / glide);
      if (pitchEnv) shift += pitchEnv.semitones * Math.exp(-t / pitchEnv.time);
      const ramp = Math.min(1, t / .18);
      for (const x of v) {
        x.vib += x.vibRate;
        x.mult = 2 ** (shift / 12 + vibDepth * ramp * Math.sin(x.vib));
      }
      if (f) {
        const fa = f.attack ?? .001, fd = f.decay ?? .3, fs = f.sustain ?? 0;
        const shape = t < fa ? t / fa : fs + (1 - fs) * Math.exp(-(t - fa) / fd);
        svfCoefficients(fBase * 2 ** ((f.env ?? 0) * shape), f.resonance ?? 0, coef);
      }
      if (fm) fmIndex = fm.index * (fmSustain + (1 - fmSustain) * (fm.decay ? Math.exp(-t / fm.decay) : 1)) * fmScale;
    }
    let l = 0, r = 0;
    for (const x of v) {
      let s = 0;
      if (x.ks) {
        const k = x.ks, out = k.buf[k.i];
        const lp = (1 - k.blend) * out + k.blend * k.prev;
        k.prev = out;
        const y = k.C * lp + k.ax - k.C * k.ay;
        k.ax = lp; k.ay = y;
        k.buf[k.i] = k.buzz ? Math.tanh(k.buzz * k.g * y) / k.buzz : k.g * y;
        if (++k.i === k.M) k.i = 0;
        s = out;
      } else {
        if (wave) {
          let p = x.phase;
          if (fm) {
            const mp = x.mod * sineScale, mj = mp | 0;
            p += fmIndex * (sine[mj] + (sine[mj + 1] - sine[mj]) * (mp - mj));
            p = ((p % size) + size) % size;
            x.mod += x.modStep * x.mult;
            if (x.mod >= 1) x.mod -= 1;
          }
          const j = p | 0;
          s = wave[j] + (wave[j + 1] - wave[j]) * (p - j);
          x.phase += x.step * x.mult;
          if (x.phase >= size) x.phase -= size;
        }
        for (const q of x.parts) {
          const pp = q.phase * sineScale, pj = pp | 0;
          s += q.amp * (sine[pj] + (sine[pj + 1] - sine[pj]) * (pp - pj));
          q.phase += q.inc * x.mult;
          if (q.phase >= 1) q.phase -= 1;
          q.amp *= q.damp;
        }
      }
      l += s * x.l; r += s * x.r;
    }
    if (noise) {
      const n = svfStep(nCoef, nState, random() * 2 - 1, 1) * nLevel * nEnv;
      nEnv *= nDamp;
      l += n * panL; r += n * panR;
    }
    if (f) { l = svfStep(coef, sL, l, filterMode); r = svfStep(coef, sR, r, filterMode); }
    if (drive) { l = Math.tanh(drive * l) / driveNorm; r = Math.tanh(drive * r) / driveNorm; }
    const env = Math.min(1, i / attack, (count - i) / release);
    const arc = i / count;
    const amp = gain * env * (2 - env) * (sustain + (1 - sustain) * decayed) * (1 - swell * (1 - 4 * arc * (1 - arc)));
    decayed *= damp;
    const at = pos - bus.offset;
    bus.L[at] += l * amp;
    bus.R[at] += r * amp;
    if (++pos === length) pos = 0;
  }
}

// Six detuned square oscillators at the classic analog cymbal ratios.
const metalRatios = [1, 1.483, 1.8, 2.546, 2.63, 3.897];
function percussion(note, bus, ctx) {
  const { length, loop, random } = ctx;
  const { instrument, pitch, gain, pan, velocity } = note;
  const kit = drums[instrument];
  const start = frames(note.time);
  const n = Math.min(frames(note.duration), loop ? Infinity : length - start);
  const seconds = n / rate;
  const tuned = kit.tone !== undefined;
  const freq = tuned ? (pitch === null ? kit.tone : hz(pitch)) : 0;
  const scale = !tuned && pitch !== null ? 2 ** ((pitch - 60) / 12) : 1;
  const bright = 2 ** (.6 * (velocity - 1)) * scale;
  const l = gain * kit.level * Math.sqrt(1 - pan), r = gain * kit.level * Math.sqrt(1 + pan);
  const band = (cutoff, res = 0) => svfCoefficients(cutoff, res);
  const states = [0, 1, 2].map(() => ({ s1: 0, s2: 0 }));
  const metal = metalRatios.map(k => ({ step: k * 205 * scale / rate, phase: random() }));
  const metallic = () => {
    let m = 0;
    for (const o of metal) { o.phase += o.step; if (o.phase >= 1) o.phase -= 1; m += o.phase < .5 ? 1 : -1; }
    return m / 6;
  };
  let c1, c2, c3;
  switch (instrument) {
    case 'kick': c1 = band(1800 * bright); break;
    case 'snare': c1 = band(1700 * bright); c2 = band(9500 * bright); break;
    case 'tom': c1 = band(2500); break;
    case 'rim': c1 = band(3200 * bright); break;
    case 'clap': c1 = band(1150 * bright, .45); c2 = band(2600 * bright, .2); break;
    case 'hat': case 'openhat': c1 = band(7200 * bright); c2 = band(10500 * bright, .25); break;
    case 'ride': c1 = band(4800 * bright); c2 = band(7400 * bright, .2); break;
    case 'crash': c1 = band(3200 * bright); c2 = band(9000 * bright, .1); break;
    case 'shaker': c1 = band(6200 * bright); c2 = band(11500 * bright); break;
    case 'rise': c3 = {}; break;
    case 'wind': c3 = {}; break;
    case 'tabla': c1 = band(3400 * bright, .3); break;
    case 'baya': c1 = band(420); break;
    case 'manjira': c1 = band(5200 * bright); break;
  }
  let pos = start % length, phase = 0, phase2 = 0, brown = 0;
  for (let i = 0; i < n; i++) {
    const t = i / rate, x = i / n, v = random() * 2 - 1;
    let s;
    switch (instrument) {
      case 'kick': {
        phase += tau * freq * (1 + 2.4 * Math.exp(-t / .026)) / rate;
        const click = svfStep(c1, states[0], v, 2) * Math.exp(-t / .0035) * .55 * bright;
        s = Math.tanh(1.5 * (Math.sin(phase) * (1 - x) ** 3 + click)) / Math.tanh(1.5);
        break;
      }
      case 'snare': {
        phase += tau * freq * (1 + .5 * Math.exp(-t / .012)) / rate;
        phase2 += tau * freq * 1.47 / rate;
        const body = (Math.sin(phase) + .45 * Math.sin(phase2)) * Math.exp(-t / .055);
        const wires = svfStep(c2, states[1], svfStep(c1, states[0], v, 2), 0);
        s = .62 * body + 1.25 * wires * (1 - x) ** 2.5;
        break;
      }
      case 'tom': {
        phase += tau * freq * (1 + .45 * Math.exp(-t / .04)) / rate;
        const skin = Math.sin(phase) + .29 * Math.sin(1.49 * phase);
        s = skin * (1 - x) ** 3.5 + svfStep(c1, states[0], v, 0) * Math.exp(-t / .006) * .35;
        break;
      }
      case 'rim': {
        phase += tau * freq / rate;
        s = (.65 * Math.sin(phase) + .4 * Math.sin(3.62 * phase)) * Math.exp(-t / .011)
          + svfStep(c1, states[0], v, 2) * Math.exp(-t / .0022) * .7;
        break;
      }
      case 'clap': {
        let e = 0;
        for (const at of [0, .011, .023, .034]) {
          const d = t - at;
          if (d >= 0) e = Math.max(e, at === .034 ? Math.exp(-d / (.09 * seconds / .4)) : Math.exp(-d / .0032));
        }
        s = (svfStep(c1, states[0], v, 1) * 1.4 + svfStep(c2, states[1], v, 1) * .5) * e * (1 - x);
        break;
      }
      case 'hat': case 'openhat': {
        const m = .75 * metallic() + .35 * v;
        s = svfStep(c2, states[1], svfStep(c1, states[0], m, 2), 1) * 1.6 * Math.exp(-t / (seconds * .3)) * (1 - x);
        break;
      }
      case 'ride': {
        phase += tau * 2350 * scale / rate;
        const m = .6 * metallic() + .25 * v;
        s = svfStep(c2, states[1], svfStep(c1, states[0], m, 2), 1) * 1.2 * Math.exp(-t / (seconds * .32))
          + .12 * Math.sin(phase) * Math.exp(-t / (seconds * .2));
        s *= (1 - x);
        break;
      }
      case 'crash': {
        const m = .45 * metallic() + .7 * v;
        s = svfStep(c2, states[1], svfStep(c1, states[0], m, 2), 0) * Math.exp(-t / (seconds * .3)) * (1 - x) * Math.min(1, t / .002);
        break;
      }
      case 'shaker': {
        const e = t < .012 ? .5 - .5 * Math.cos(Math.PI * t / .012) : Math.exp(-(t - .012) / (seconds * .3));
        s = svfStep(c2, states[1], svfStep(c1, states[0], v, 2), 0) * e * (1 - x) * 1.2;
        break;
      }
      case 'rise': {
        if (i % control === 0) svfCoefficients(380 * scale * 24 ** x, .35, c3);
        s = svfStep(c3, states[0], v, 1) * x * x * 1.5;
        break;
      }
      case 'tabla': {
        // Dayan: the loaded syahi gives near-harmonic modes. Length sets how
        // long it rings: long for open strokes (na, tin), short for closed (ta, te).
        phase += tau * freq * (1 + .04 * Math.exp(-t / .008)) / rate;
        const ring = seconds * .32;
        s = Math.sin(phase) * Math.exp(-t / ring) + .75 * Math.sin(2 * phase) * Math.exp(-t / (ring * .8))
          + .5 * Math.sin(3 * phase) * Math.exp(-t / (ring * .6)) + .3 * Math.sin(4 * phase) * Math.exp(-t / (ring * .45))
          + .18 * Math.sin(5 * phase) * Math.exp(-t / (ring * .35));
        s = .45 * s + svfStep(c1, states[0], v, 1) * Math.exp(-t / .0028) * .7;
        break;
      }
      case 'baya': {
        // Bass drum: the palm pushes the pitch up just after the stroke (ghe).
        phase += tau * freq * (1 + .22 * (1 - Math.exp(-t / .07))) / rate;
        s = Math.sin(phase) * Math.exp(-t / (seconds * .38)) + .25 * Math.sin(2 * phase) * Math.exp(-t / (seconds * .15))
          + svfStep(c1, states[0], v, 0) * Math.exp(-t / .012) * .6;
        break;
      }
      case 'manjira': {
        // Small hand cymbals: a few bright inharmonic modes with a long ring.
        phase += tau * 2150 * scale / rate;
        s = (Math.sin(phase) + .7 * Math.sin(1.47 * phase) + .5 * Math.sin(2.09 * phase) + .35 * Math.sin(2.56 * phase)
          + .2 * Math.sin(3.34 * phase)) * .35 * Math.exp(-t / (seconds * .3))
          + svfStep(c1, states[0], v, 2) * Math.exp(-t / .004) * .5;
        s *= 1 - x;
        break;
      }
      case 'wind': {
        if (i % control === 0) svfCoefficients((520 + 380 * Math.sin(tau * t / 2.7 + 1)) * scale, .25, c3);
        brown = .992 * brown + .029 * v;
        s = (brown * .8 + svfStep(c3, states[0], v, 1) * .35) * Math.sin(Math.PI * x);
        break;
      }
    }
    s *= Math.min(1, i / 46, (n - i) / 100);
    const at = pos - bus.offset;
    bus.L[at] += s * l;
    bus.R[at] += s * r;
    if (++pos === length) pos = 0;
  }
}

// Track automation: gain and pan curves plus swept high- and low-pass
// filters. Points are [beat, value]; values between points are interpolated
// (filters on a log scale) and held before the first and after the last.
function automate(bus, spec, bpm) {
  const n = bus.L.length, toBeat = 60 * rate / bpm;
  const lookup = (points, log) => {
    let k = 0;
    return beat => {
      if (beat <= points[0][0]) return points[0][1];
      while (k + 1 < points.length && points[k + 1][0] <= beat) k++;
      if (k + 1 >= points.length) return points[k][1];
      const [b0, v0] = points[k], [b1, v1] = points[k + 1];
      const x = b1 > b0 ? (beat - b0) / (b1 - b0) : 1;
      return log ? v0 * (v1 / v0) ** x : v0 + (v1 - v0) * x;
    };
  };
  const filters = ['highpass', 'lowpass'].filter(type => spec[type]).map(type => ({
    mode: type === 'lowpass' ? 0 : 2, at: lookup(spec[type], true), c: {}, l: { s1: 0, s2: 0 }, r: { s1: 0, s2: 0 }
  }));
  const gainAt = spec.gain && lookup(spec.gain, false), panAt = spec.pan && lookup(spec.pan, false);
  let g = 1, gl = 1, gr = 1;
  for (let i = 0; i < n; i++) {
    if (i % control === 0) {
      const beat = (bus.offset + i) / toBeat;
      for (const f of filters) svfCoefficients(f.at(beat), 0, f.c);
      if (gainAt) g = gainAt(beat);
      if (panAt) { const p = panAt(beat); gl = Math.sqrt(1 - p); gr = Math.sqrt(1 + p); }
    }
    let l = bus.L[i], r = bus.R[i];
    for (const f of filters) { l = svfStep(f.c, f.l, l, f.mode); r = svfStep(f.c, f.r, r, f.mode); }
    bus.L[i] = l * g * gl;
    bus.R[i] = r * g * gr;
  }
}

export function synthesize({ notes, patches, tracks, options }) {
  const { seconds, seed, loop, bpm, room, echo: delay, master } = options;
  const length = frames(seconds);
  const ctx = { length, loop, random: rng(seed), tables: new Map() };
  const mixL = new Float32Array(length), mixR = new Float32Array(length);
  const roomOn = room.mix > 0 && tracks.some(t => t.room > 0);
  const echoOn = delay.mix > 0 && tracks.some(t => t.echo > 0);
  let roomL = roomOn && new Float32Array(length), roomR = roomOn && new Float32Array(length);
  let echoL = echoOn && new Float32Array(length), echoR = echoOn && new Float32Array(length);
  const byTrack = tracks.map(() => []);
  for (const note of notes) byTrack[note.track].push(note);
  const onsets = name => [...new Set(notes.filter(x => x.instrument === name).map(x => frames(x.time)))].sort((a, b) => a - b);
  const report = [];
  let busL, busR;

  for (const [t, track] of tracks.entries()) {
    const list = byTrack[t];
    if (!list.length) continue;
    let offset = 0, end = length;
    if (!loop) {
      offset = length; end = 0;
      for (const x of list) {
        const at = frames(x.time);
        offset = Math.min(offset, at);
        end = Math.max(end, at + noteFrames(x, patches));
      }
      end = Math.min(length, end + frames(.3));
    }
    // One pair of bus buffers is reused for every track.
    busL ??= new Float32Array(length); busR ??= new Float32Array(length);
    const bus = { offset, L: busL.subarray(0, end - offset), R: busR.subarray(0, end - offset) };
    bus.L.fill(0); bus.R.fill(0);
    for (const note of list) {
      if (Object.hasOwn(drums, note.instrument)) percussion(note, bus, ctx);
      else pitched(note, patchFor(note.instrument, patches), bus, ctx);
    }
    const specs = [];
    if (track.highpass) specs.push(['highpass', track.highpass, Math.SQRT1_2]);
    if (track.lowpass) specs.push(['lowpass', track.lowpass, Math.SQRT1_2]);
    for (const [freq, db, q = 1] of track.eq) specs.push(['peak', freq, q, db]);
    filterRange(bus.L, bus.R, specs, 0, bus.L.length, loop);
    const squeeze = compress(bus.L, bus.R, 0, bus.L.length, track.compress, { loop });
    if (track.duck.amount > 0) {
      duck(bus.L, bus.R, 0, bus.L.length, onsets(track.duck.by).map(x => x - offset),
        track.duck.amount, track.duck.release, length, loop);
    }
    if (track.automate) automate(bus, track.automate, bpm);
    let peak = 0;
    const blocks = [];
    // Perceived level uses the BS.1770 K-weighting, so bright parts such as
    // hats are not undercounted against bass-heavy ones.
    const weigh = () => [new Biquad('highshelf', 1500, Math.SQRT1_2, 4), new Biquad('highpass', 38, .5)];
    const [kl1, kl2] = weigh(), [kr1, kr2] = weigh();
    for (let i = 0; i < bus.L.length; i++) {
      const p = offset + i, l = bus.L[i], r = bus.R[i];
      mixL[p] += l; mixR[p] += r;
      if (roomOn && track.room) { roomL[p] += l * track.room; roomR[p] += r * track.room; }
      if (echoOn && track.echo) { echoL[p] += l * track.echo; echoR[p] += r * track.echo; }
      peak = Math.max(peak, Math.abs(l), Math.abs(r));
      const wl = kl2.process(kl1.process(l)), wr = kr2.process(kr1.process(r));
      if (i % 2048 === 0) blocks.push(0);
      blocks[blocks.length - 1] += wl * wl + wr * wr;
    }
    // Level while the track is actually playing: blocks within 40 dB of its loudest block.
    const top = Math.max(...blocks);
    const active = blocks.filter(e => e > top * 1e-4);
    const activeRms = active.length ? Math.sqrt(active.reduce((a, b) => a + b, 0) / (active.length * 4096)) : 0;
    report.push({ track: t, peak, activeRms, compressDb: +squeeze.toFixed(1) });
  }
  if (roomOn) reverb(roomL, roomR, mixL, mixR, room, loop);
  if (echoOn) echo(echoL, echoR, mixL, mixR, delay, bpm, loop);
  // master: null returns the unprocessed mix (used for calibration tests).
  if (master === null) return { left: mixL, right: mixR, tracks: report };
  // Hand the full-length work buffers to the limiter so long renders do not
  // allocate a second set.
  const spare = [busL, busR, roomL, roomR, echoL, echoR].filter(b => b && b.length === length);
  const scratch = Object.fromEntries(['need', 'floor', 'L', 'R'].map((key, k) => [key, spare[k]]).filter(([, b]) => b));
  roomL = roomR = echoL = echoR = busL = busR = null;
  return { ...finish(mixL, mixR, loop, master, scratch), tracks: report };
}

// Master bus: glue compression, edge fades for finite cues, loudness
// normalization to the target LUFS, then true-peak-safe limiting.
function finish(L, R, loop, master, scratch = {}) {
  const n = L.length;
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  if (!Number.isFinite(peak) || peak < 1e-7) throw new Error('Silent or invalid mix. Check pitches, levels and durations.');
  const glue = compress(L, R, 0, n, master.glue, { attack: .03, release: .25, makeup: false, loop });
  if (!loop) {
    const tail = frames(.045);
    for (let i = 0; i < n; i++) {
      const fade = Math.min(1, i / 64, (n - 1 - i) / tail);
      L[i] *= fade; R[i] *= fade;
    }
  }
  const start = loudness(L, R, loop);
  let gain = Number.isFinite(start) ? fromDb(master.loudness - start) : fromDb(master.ceiling) / peak;
  let ceiling = fromDb(master.ceiling - .3);
  let out = limit(L, R, gain, ceiling, loop, scratch), lufs = loudness(out.L, out.R, loop);
  for (let k = 0; k < 6 && Number.isFinite(lufs) && Math.abs(master.loudness - lufs) > .1; k++) {
    gain *= fromDb(master.loudness - lufs);
    out = limit(L, R, gain, ceiling, loop, scratch);
    lufs = loudness(out.L, out.R, loop);
  }
  let tp = truePeak(out.L, out.R, loop);
  if (toDb(tp) > master.ceiling) {
    ceiling *= fromDb(master.ceiling) / tp * .995;
    out = limit(L, R, gain, ceiling, loop, scratch);
    lufs = loudness(out.L, out.R, loop);
    tp = truePeak(out.L, out.R, loop);
  }
  return {
    left: out.L, right: out.R,
    lufs: +lufs.toFixed(1), truePeakDbTP: +toDb(tp).toFixed(2),
    limiterDb: +out.reduction.toFixed(1), glueDb: +glue.toFixed(1)
  };
}
