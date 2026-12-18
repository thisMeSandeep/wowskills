// Post-render review: turns problems an author cannot hear into warnings
// with a suggested fix. Each check reports at most a few examples.
import { ranges, drums } from './instruments.mjs';
import { Biquad, rate, toDb } from './dsp.mjs';
import { noteName } from './score.mjs';
import { patchFor } from './synth.mjs';

const examples = (items, show) => items.slice(0, 3).map(show).join('; ') + (items.length > 3 ? `; and ${items.length - 3} more` : '');

export function balance(left, right) {
  const share = (lo, hi) => {
    const chain = [lo && new Biquad('highpass', lo), lo && new Biquad('highpass', lo), hi && new Biquad('lowpass', hi), hi && new Biquad('lowpass', hi)].filter(Boolean);
    let e = 0;
    for (let i = 0; i < left.length; i++) {
      let x = (left[i] + right[i]) / 2;
      for (const f of chain) x = f.process(x);
      e += x * x;
    }
    return e;
  };
  const total = share(0, 0) || 1;
  return { low: share(0, 120) / total, high: share(4000, 0) / total };
}

export function review(compiled, result) {
  const { notes, tracks, options } = compiled;
  const { bpm, loop, master, seconds } = options;
  const beatOf = t => +(t * bpm / 60).toFixed(2);
  const warnings = [];

  if (result.limiterDb > 6) warnings.push(`Limiter cuts peaks by ${result.limiterDb} dB to reach ${master.loudness} LUFS, which flattens the hits. Lower master.loudness, lower the loudest track, or add compress to it.`);
  if (result.lufs < master.loudness - 1) warnings.push(`Mix reached ${result.lufs} LUFS, under the ${master.loudness} target, because the peak ceiling stops it. Use compress on the peakiest tracks or a lower target.`);

  // Notes outside a built-in voice's useful range.
  for (const [t, track] of tracks.entries()) {
    const range = ranges[track.instrument];
    if (!range) continue;
    const out = notes.filter(n => n.track === t && (n.pitch < range[0] || n.pitch > range[1]));
    if (out.length) warnings.push(`${track.label} ${track.instrument}: ${out.length} note(s) outside its range ${noteName(range[0])}–${noteName(range[1])} (${examples(out, n => noteName(n.pitch) + ' at beat ' + beatOf(n.time))}). Transpose them or pick another voice.`);
  }

  // Close intervals low in the register sound muddy.
  // Plucked strings voice open chords with low thirds idiomatically, so a
  // pair of two plucked notes is not flagged.
  const plucked = name => patchFor(name, compiled.patches)?.model === 'string';
  const pitched = notes.filter(n => n.pitch !== null && !Object.hasOwn(drums, n.instrument)).sort((a, b) => a.time - b.time);
  const clashes = [], seen = new Set();
  let active = [];
  for (const n of pitched) {
    active = active.filter(a => a.time + a.duration > n.time);
    for (const a of active) {
      const low = Math.min(a.pitch, n.pitch), gap = Math.abs(a.pitch - n.pitch);
      const overlap = Math.min(a.time + a.duration, n.time + n.duration) - n.time;
      if (low >= 48 || gap < 1 || gap > 4 || overlap < Math.max(.12, .25 * Math.min(a.duration, n.duration))) continue;
      if (plucked(a.instrument) && plucked(n.instrument)) continue;
      const key = beatOf(n.time) + ':' + Math.min(a.pitch, n.pitch) + ':' + Math.max(a.pitch, n.pitch);
      if (!seen.has(key)) { seen.add(key); clashes.push({ time: n.time, a: Math.min(a.pitch, n.pitch), b: Math.max(a.pitch, n.pitch) }); }
    }
    active.push(n);
  }
  if (clashes.length) warnings.push(`${clashes.length} muddy low interval(s) under C3 (${examples(clashes, c => noteName(c.a) + '+' + noteName(c.b) + ' at beat ' + beatOf(c.time))}). Keep only roots and fifths down there; move thirds and seconds up an octave.`);

  // Tracks too quiet to hear in the mix.
  const loudest = Math.max(...result.tracks.map(r => r.activeRms));
  const buried = result.tracks.filter(r => r.activeRms > 0 && r.activeRms < loudest * 10 ** (-32 / 20));
  if (buried.length) warnings.push(`Barely audible, more than 32 dB under the loudest part: ${examples(buried, r => tracks[r.track].label + ' ' + tracks[r.track].instrument + ` (${toDb(r.activeRms / loudest).toFixed(0)} dB)`)}. Raise gain or remove.`);

  // Long silences.
  const block = Math.round(rate * .05), quiet = 10 ** (-60 / 20), runs = [];
  let start = -1;
  const blocks = Math.floor(result.left.length / block);
  for (let b = 0; b <= blocks; b++) {
    let silent = false;
    if (b < blocks) {
      let e = 0;
      for (let i = b * block; i < (b + 1) * block; i++) e += result.left[i] ** 2 + result.right[i] ** 2;
      silent = Math.sqrt(e / (2 * block)) < quiet;
    }
    if (silent && start < 0) start = b;
    if (!silent && start >= 0) { runs.push([start * block / rate, b * block / rate]); start = -1; }
  }
  for (const [from, to] of runs) {
    const length = to - from;
    if (!loop && to >= seconds - .06 && length >= 2) warnings.push(`The last ${length.toFixed(1)} s are silent. Shorten beats to about ${Math.ceil(beatOf(from) + 1)}.`);
    else if (from === 0 && length >= 1) warnings.push(`The first ${length.toFixed(1)} s are silent. Start the first note earlier.`);
    else if (length >= 1.5 && to < seconds - .06) warnings.push(`Silence from beat ${beatOf(from)} to ${beatOf(to)} (${length.toFixed(1)} s). Fill it unless the gap is intended.`);
  }

  // Overall tonal balance.
  if (seconds >= 3) {
    const { low, high } = balance(result.left, result.right);
    if (low > .82) warnings.push(`Low end dominates: ${(low * 100).toFixed(0)}% of the energy is under 120 Hz. Lower bass, sub or kick gain, or add highpass to parts that are not bass.`);
    if (high < .0001) warnings.push(`Very dull: almost nothing above 4 kHz (${(high * 100).toFixed(2)}%). Add hats, shaker or a brighter voice, or play some parts higher or harder.`);
  }
  return warnings;
}
