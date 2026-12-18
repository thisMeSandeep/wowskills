// Offline stereo synthesizer. Pitch tables are band limited per note.
export const rate = 44100;
const tau = Math.PI * 2;
const size = 4096;
const frames = seconds => Math.round(seconds * rate);
const hz = midi => 440 * 2 ** ((midi - 69) / 12);

const instruments = {
  piano:   { harmonics: [1,.43,.16,.06,.09,.03,.016], attack: .005, release: 1.5, decay: .91, spread: 3 },
  keys:    { harmonics: [1,.12,.31,.08,.02], attack: .009, release: .55, decay: 1.35, spread: 4 },
  strings: { harmonics: [.79,.45,.32,.21,.13,.16,.12,.09,.065,.042,.048,.029,.02], attack: .24, release: .42, vibrato: 5, spread: 8 },
  brass:   { harmonics: [.92,.56,.48,.24,.20,.08,.055,.027,.012], attack: .1, release: .26, vibrato: 3, spread: 5 },
  pad:     { harmonics: [1,.38,.18,.06,.04], attack: .55, release: 1.7, spread: 10, vibrato: 2 },
  bass:    { harmonics: [1,.35,.19,.1,.08,.036], attack: .012, release: .1 },
  sub:     { harmonics: [1,.1], attack: .015, release: .12 },
  pluck:   { harmonics: [1,.52,.28,.24,.13,.07], attack: .003, release: .23, decay: .19 },
  bell:    { harmonics: [1,.03,.11,.21,.02,.01,.09], attack: .003, release: 1.8, decay: 1.2 },
  lead:    { harmonics: [1,.24,.32,.17,.09,.08], attack: .018, release: .15, vibrato: 4 },
  square:  { harmonics: [1,0,.33,0,.2,0,.143,0,.11,0,.09], attack: .002, release: .02 }
};
export const drums = { kick: 50, tom: 78, snare: 184, hat: 0, crash: 0, rise: 0, wind: 0 };

export function synthesize(notes, patches, options) {
  const { seconds, seed, loop, room, echo } = options;
  const length = frames(seconds);
  const left = new Float32Array(length), right = new Float32Array(length);
  const tables = new Map();
  let state = seed;
  const random = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  const noise = () => random() * 2 - 1;

  function table(name, weights, frequency) {
    const count = Math.min(weights.length, Math.floor(rate * .48 / frequency));
    const key = name + ':' + count;
    if (!tables.has(key)) {
      const values = new Float32Array(size + 1);
      for (let h = 1; h <= count; h++) {
        for (let i = 0; i < size; i++) values[i] += weights[h-1] * Math.sin(tau * i * h / size);
      }
      tables.set(key, values);
    }
    return tables.get(key);
  }

  // For loops the write head wraps, so the release of the final chord
  // is already present under the first downbeat. No loop-edge fades.
  function voice(note, patch, cents, pan, gain, delay = 0) {
    const freq = hz(note.pitch + cents / 100);
    const wave = table(note.instrument, patch.harmonics, freq);
    const start = frames(note.time + delay);
    let pos = start % length;
    const hold = frames(note.duration);
    const release = frames(patch.release ?? .2);
    const attack = Math.min(hold, frames(patch.attack ?? .01));
    const count = Math.min(hold + release, loop ? Infinity : length - start);
    const damp = patch.decay ? Math.exp(-1 / (rate * patch.decay)) : 1;
    const speed = size * (4.6 + random()) / rate;
    const amount = (patch.vibrato || 0) * .000578;
    const step = size * freq / rate;
    const l = gain * Math.sqrt(1 - pan), r = gain * Math.sqrt(1 + pan);
    let phase = random() * size, mod = random() * tau, amplitude = 1;
    for (let i = 0; i < count; i++) {
      const j = phase | 0;
      const value = wave[j] + (wave[j + 1] - wave[j]) * (phase - j);
      const env = Math.min(1, i / attack, (count - i) / release);
      const arc = i / count;
      const expression = amount ? .76 + arc * (1 - arc) : 1;
      const sample = value * amplitude * env * (2 - env) * expression;
      left[pos] += sample * l;
      right[pos] += sample * r;
      if (++pos === length) pos = 0;
      phase += step * (1 + (amount ? amount * Math.sin(mod) : 0));
      if (phase >= size) phase -= size;
      mod += speed * tau / size;
      amplitude *= damp;
    }
  }

  function percussion(note) {
    const { instrument, pitch, gain, pan } = note;
    const start = frames(note.time);
    const n = Math.min(frames(note.duration), loop ? Infinity : length - start);
    const freq = pitch === null ? drums[instrument] : hz(pitch);
    const l = gain * Math.sqrt(1 - pan), r = gain * Math.sqrt(1 + pan);
    let pos = start % length, phase = 0, low = 0, mid = 0, brown = 0, snap = 1;
    const drop = Math.exp(-1 / (rate * (instrument === 'tom' ? .042 : .016)));
    for (let i = 0; i < n; i++) {
      const x = i / n, v = noise();
      low += .07 * (v - low);
      mid += .59 * (v - mid);
      brown = .992 * brown + .029 * v;
      phase += tau * freq / rate * (1 + 1.7 * snap);
      const skin = Math.sin(phase) + .29 * Math.sin(1.49 * phase);
      let sample;
      switch (instrument) {
        case 'kick': sample = Math.sin(phase) + .38 * mid * snap; break;
        case 'tom': sample = skin + .25 * mid * snap; break;
        case 'snare': sample = .63 * skin * (1 - x) + 1.5 * (mid - low); break;
        case 'hat': sample = v - mid; break;
        case 'crash': sample = .8 * (v - low); break;
        case 'rise': sample = (mid - low) * x * x; break;
        case 'wind': sample = brown * Math.sin(Math.PI * x); break;
      }
      const tail = instrument === 'rise' || instrument === 'wind' ? 1 : (1 - x) ** 4;
      sample *= tail * Math.min(1, i / 46, (n - i) / 100);
      left[pos] += sample * l;
      right[pos] += sample * r;
      if (++pos === length) pos = 0;
      snap *= drop;
    }
  }

  for (const note of notes) {
    const { instrument, gain, pan } = note;
    if (Object.hasOwn(drums, instrument)) {
      percussion(note);
      continue;
    }
    const patch = patches[instrument] ?? instruments[instrument];
    if (!patch.spread) voice(note, patch, 0, pan, gain);
    else {
      const width = .38 * (1 - Math.abs(pan));
      for (let k = -1; k <= 1; k++) {
        voice(note, patch, k * patch.spread, pan + k * width, gain * .56, (k + 1) * .004);
      }
    }
  }

  // Feed a damped, four-line stereo reverb from the dry signal. For loops,
  // warm the delay lines with the preceding cycles before mixing wet audio.
  const delays = [.0437,.0571,.0673,.0797].map(t => new Float32Array(frames(t)));
  const taps = [0,0,0,0];
  const delay = frames(45 / options.bpm);
  const warm = loop ? Math.ceil(Math.max(frames(3), delay) / length) * length : 0;
  const dryL = left.slice(), dryR = right.slice();
  for (let i = 0; i < warm + length; i++) {
    const p = i % length;
    let sum = 0;
    for (let j = 0; j < 4; j++) {
      const line = delays[j];
      taps[j] += .5 * (line[i % line.length] - taps[j]);
      sum += taps[j];
    }
    for (let j = 0; j < 4; j++) {
      const line = delays[j];
      const input = (j % 2 ? dryR[p] : dryL[p]) * (j < 2 ? 1 : -1);
      line[i % line.length] = input + .773 * (sum / 2 - taps[j]);
    }
    if (i < warm) continue;
    const past = (i - delay) % length;
    const fade = loop ? 1 : Math.min(1, p / 64, (length - 1 - p) / frames(.045));
    left[p] = fade * (dryL[p] + room * .46 * (taps[1] - taps[2]) + (i >= delay ? echo * dryR[past] : 0));
    right[p] = fade * (dryR[p] + room * .46 * (taps[0] - taps[3]) + (i >= delay ? echo * dryL[past] : 0));
  }
  return [left, right];
}

export const voices = Object.keys(instruments);
