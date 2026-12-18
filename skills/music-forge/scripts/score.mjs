// Score compiler: validates the JSON score and expands sections, chord
// symbols, arpeggios, strums, swing and humanize into timed note events.
import { rate, drums, voices, patchFor } from './synth.mjs';
import { mixDefaults, customMix } from './instruments.mjs';
import { rng } from './dsp.mjs';

export function check(ok, error) {
  if (!ok) throw new Error(error);
}
function number(x, name, min, max) {
  check(Number.isFinite(x) && x >= min && x <= max, `${name} must be between ${min} and ${max}`);
  return x;
}
function fields(obj, names, location) {
  check(obj && typeof obj === 'object' && !Array.isArray(obj), location + ' must be an object');
  for (const key of Object.keys(obj)) check(names.includes(key), location + ' unknown field ' + key + ' (allowed: ' + names.join(', ') + ')');
}
// Validate an object of numeric fields against [min, max] ranges.
function ranges(obj, spec, location) {
  fields(obj, Object.keys(spec), location);
  for (const [key, range] of Object.entries(spec)) {
    if (!(key in obj) || !Array.isArray(range)) continue;
    number(obj[key], location + '.' + key, ...range);
  }
}
function list(value, name, max, each) {
  check(Array.isArray(value) && value.length >= 1 && value.length <= max, `${name} needs 1–${max} entries`);
  value.forEach((x, i) => each(x, `${name}[${i}]`));
}
// A number is shorthand for the first field; an object sets several.
function options(value, defaults, spec, location) {
  if (value === undefined) return { ...defaults };
  if (typeof value === 'number') value = { [Object.keys(spec)[0]]: value };
  ranges(value, spec, location);
  return { ...defaults, ...value };
}

const pitchClass = (letter, accidental) => 'C D EF G A B'.indexOf(letter) + (accidental === '#' ? 1 : accidental === 'b' ? -1 : 0);
const noteNames = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
export const noteName = m => noteNames[((Math.round(m) % 12) + 12) % 12] + (Math.floor(Math.round(m) / 12) - 1);

export function midi(value) {
  if (typeof value === 'number') return value;
  const match = typeof value === 'string' && /^([A-G])(#|b)?(-?\d)$/.exec(value);
  check(match, 'Invalid pitch ' + value + ' (use C4, F#3, Bb2, a MIDI number, or a chord symbol such as Dm7@3)');
  return 12 * (Number(match[3]) + 1) + pitchClass(match[1], match[2]);
}

// Chord qualities as semitones above the root.
const qualities = {
  '': [0, 4, 7], maj: [0, 4, 7], M: [0, 4, 7], m: [0, 3, 7], min: [0, 3, 7], '-': [0, 3, 7],
  dim: [0, 3, 6], o: [0, 3, 6], aug: [0, 4, 8], '+': [0, 4, 8], 5: [0, 7],
  sus2: [0, 2, 7], sus4: [0, 5, 7], sus: [0, 5, 7],
  6: [0, 4, 7, 9], m6: [0, 3, 7, 9], 69: [0, 4, 7, 9, 14], m69: [0, 3, 7, 9, 14],
  7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], M7: [0, 4, 7, 11], m7: [0, 3, 7, 10], '-7': [0, 3, 7, 10],
  mmaj7: [0, 3, 7, 11], dim7: [0, 3, 6, 9], o7: [0, 3, 6, 9], m7b5: [0, 3, 6, 10], 'ø': [0, 3, 6, 10], 'ø7': [0, 3, 6, 10],
  '7sus4': [0, 5, 7, 10], '7sus2': [0, 2, 7, 10], aug7: [0, 4, 8, 10], '7#5': [0, 4, 8, 10], '7b5': [0, 4, 6, 10],
  add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14], add11: [0, 4, 7, 17],
  9: [0, 4, 7, 10, 14], maj9: [0, 4, 7, 11, 14], m9: [0, 3, 7, 10, 14], '9sus4': [0, 5, 7, 10, 14],
  '7b9': [0, 4, 7, 10, 13], '7#9': [0, 4, 7, 10, 15], '7#11': [0, 4, 7, 10, 18], 'maj7#11': [0, 4, 7, 11, 18],
  11: [0, 7, 10, 14, 17], m11: [0, 3, 7, 10, 14, 17], 13: [0, 4, 7, 10, 14, 21], maj13: [0, 4, 7, 11, 14, 21], m13: [0, 3, 7, 10, 14, 21]
};
const chordPattern = /^([A-G])(#|b)?([^/@]*)(?:\/([A-G])(#|b)?)?@(-?\d)$/;
const isChord = value => typeof value === 'string' && value.includes('@');

function parseChord(text, label) {
  const match = chordPattern.exec(text);
  check(match, `${label} chord ${text} should look like Dm7@3, G7/B@3 or Cmaj9@4`);
  const [, letter, accidental, quality, bassLetter, bassAccidental, octave] = match;
  check(Object.hasOwn(qualities, quality), `${label} unknown chord quality "${quality}" in ${text}. Known: ${Object.keys(qualities).filter(Boolean).join(' ')}`);
  const root = 12 * (Number(octave) + 1) + pitchClass(letter, accidental);
  let bass = null;
  if (bassLetter) {
    const pc = ((pitchClass(bassLetter, bassAccidental) % 12) + 12) % 12;
    bass = root - (((root - pc) % 12 + 12) % 12 || 12);
  }
  return { root, intervals: qualities[quality], bass };
}

// Turn a chord into pitches with the track's voicing. `state` carries the
// previous upper voicing for smooth voice leading.
function voice(chord, style, withRoot, state) {
  const { root, intervals, bass } = chord;
  let upper;
  if (style === 'smooth') {
    const classes = [...new Set(intervals.filter(i => i % 12).map(i => i % 12))].sort((a, b) => a - b);
    const target = state.previous ?? classes.map(c => root + 12 + c);
    const anchor = state.anchor ?? target.reduce((a, b) => a + b, 0) / target.length;
    state.anchor = anchor;
    let best = null, bestCost = Infinity;
    for (let base = root - 12; base <= root + 24; base++) {
      if (!classes.includes(((base - root) % 12 + 12) % 12)) continue;
      const start = classes.indexOf(((base - root) % 12 + 12) % 12);
      const notes = [base];
      for (let k = 1; k < classes.length; k++) {
        const c = classes[(start + k) % classes.length];
        let next = root + c;
        while (next <= notes[notes.length - 1]) next += 12;
        while (next - 12 > notes[notes.length - 1]) next -= 12;
        notes.push(next);
      }
      const centre = notes.reduce((a, b) => a + b, 0) / notes.length;
      if (notes[0] < root + 3 || Math.abs(centre - anchor) > 7) continue;
      const cost = notes.length === target.length
        ? notes.reduce((sum, n, k) => sum + Math.abs(n - target[k]), 0)
        : Math.abs(centre - target.reduce((a, b) => a + b, 0) / target.length) * notes.length;
      if (cost < bestCost) { bestCost = cost; best = notes; }
    }
    upper = best ?? classes.map(c => root + 12 + c);
    state.previous = upper;
    return [...(bass !== null ? [bass] : []), ...(withRoot ? [root] : []), ...upper];
  }
  let steps = intervals;
  if (style === 'open') {
    steps = intervals.map((i, k) => k % 2 ? i + 12 : i).sort((a, b) => a - b);
  } else if (style === 'shell') {
    const third = intervals.find(i => [3, 4, 2, 5].includes(i));
    const seventh = intervals.find(i => [10, 11, 9].includes(i)) ?? 7;
    steps = [0, ...(third !== undefined ? [third] : []), seventh];
  }
  if (!withRoot) steps = steps.filter(i => i !== 0);
  return [...(bass !== null ? [bass] : []), ...steps.map(i => root + i)];
}

const seconds20 = [.001, 20];
function validatePatch(name, patch) {
  ranges(patch, {
    harmonics: 0, partials: 0, formants: 0, model: 0, filter: 0, noise: 0, fm: 0, pitch: 0,
    attack: seconds20, decay: seconds20, release: seconds20, sustain: [0, 1], spread: [0, 60],
    unison: [1, 7], width: [0, 1], vibrato: [0, 60], swell: [0, 1], glide: [0, 2], drive: [0, 1],
    level: [0, 8], damping: [0, 1], pick: [0, .5], buzz: [0, 1]
  }, name);
  check(!('unison' in patch) || Number.isInteger(patch.unison), name + '.unison must be a whole number');
  check(patch.model === undefined || patch.model === 'string', name + '.model must be "string" when set');
  check(patch.harmonics || patch.partials || patch.formants || patch.model === 'string',
    name + ' needs a sound source: harmonics, partials, formants or "model": "string"');
  if (patch.harmonics) {
    list(patch.harmonics, name + '.harmonics', 64, (x, at) => number(x, at, -2, 2));
    check(patch.harmonics.some(x => x !== 0), name + '.harmonics needs a nonzero weight');
  }
  if (patch.partials) list(patch.partials, name + '.partials', 32, (p, at) => {
    check(Array.isArray(p) && p.length >= 2 && p.length <= 3, at + ' expects [ratio, amplitude, decaySeconds?]');
    number(p[0], at + ' ratio', .01, 64); number(p[1], at + ' amplitude', -2, 2);
    if (p.length === 3) number(p[2], at + ' decay', ...seconds20);
  });
  if (patch.formants) list(patch.formants, name + '.formants', 8, (p, at) => {
    check(Array.isArray(p) && p.length === 3, at + ' expects [centerHz, widthHz, gainDb]');
    number(p[0], at + ' center', 50, 12000); number(p[1], at + ' width', 10, 4000); number(p[2], at + ' gain', -60, 12);
  });
  if (patch.filter) {
    ranges(patch.filter, { type: 0, cutoff: [20, 20000], resonance: [0, 1], keytrack: [-1, 2], velocity: [-4, 4],
      env: [-8, 8], attack: seconds20, decay: seconds20, sustain: [0, 1] }, name + '.filter');
    check(['lowpass', 'highpass', 'bandpass', undefined].includes(patch.filter.type), name + '.filter.type must be lowpass, highpass or bandpass');
  }
  if (patch.noise) ranges(patch.noise, { level: [0, 2], decay: seconds20, tone: [.1, 64], resonance: [0, 1] }, name + '.noise');
  if (patch.fm) {
    ranges(patch.fm, { ratio: [.01, 32], index: [0, 20], decay: seconds20, sustain: [0, 1], velocity: [0, 4] }, name + '.fm');
    check('index' in patch.fm, name + '.fm needs an index');
  }
  if (patch.pitch) {
    ranges(patch.pitch, { semitones: [-48, 48], time: [.001, 5] }, name + '.pitch');
    check('semitones' in patch.pitch && 'time' in patch.pitch, name + '.pitch needs semitones and time');
  }
}

function swingSpec(value, location) {
  const spec = options(value, { amount: 0, grid: .5 }, { amount: [0, .3], grid: 0 }, location);
  check(spec.grid === .5 || spec.grid === .25, location + '.grid must be 0.5 (eighths) or 0.25 (sixteenths)');
  check(spec.amount < spec.grid, location + '.amount must be smaller than its grid');
  return spec;
}

const automatable = { gain: [0, 4], pan: [-1, 1], lowpass: [20, 20000], highpass: [20, 20000] };
function automation(value, location) {
  if (value === undefined) return null;
  fields(value, Object.keys(automatable), location);
  for (const [key, points] of Object.entries(value)) {
    list(points, location + '.' + key, 512, (p, at) => {
      check(Array.isArray(p) && p.length === 2, at + ' expects [beat, value]');
      number(p[0], at + ' beat', 0, 4000);
      number(p[1], at + ' value', ...automatable[key]);
    });
    for (let k = 1; k < points.length; k++) check(points[k][0] >= points[k - 1][0], `${location}.${key} beats must be in ascending order`);
  }
  return value;
}

// Automation beats count from the track's `at`, so they follow sections.
function shiftAutomation(spec, at) {
  if (!spec || !at) return spec;
  return Object.fromEntries(Object.entries(spec).map(([key, points]) => [key, points.map(([b, v]) => [b + at, v])]));
}

// Sections and form: each form entry places a section's tracks after the
// previous one. Global tracks still span the whole piece.
function expand(score) {
  const tracks = (score.tracks ?? []).map((track, i) => ({ track, label: `tracks[${i}]` }));
  if (score.sections === undefined && score.form === undefined) return { tracks, beats: null };
  check(score.sections && typeof score.sections === 'object' && Array.isArray(score.form) && score.form.length,
    'Use sections together with a form array, e.g. "form": ["A","A","B","A"]');
  let at = 0;
  for (const [f, item] of score.form.entries()) {
    const entry = typeof item === 'string' ? { section: item } : item;
    fields(entry, ['section', 'transpose'], `form[${f}]`);
    const section = score.sections[entry.section];
    check(section, `form[${f}] names unknown section ${entry.section}`);
    fields(section, ['beats', 'tracks'], `sections.${entry.section}`);
    const beats = number(section.beats, `sections.${entry.section}.beats`, .01, 4000);
    check(Array.isArray(section.tracks), `sections.${entry.section} needs tracks`);
    const shift = number(entry.transpose ?? 0, `form[${f}].transpose`, -48, 48);
    for (const [i, track] of section.tracks.entries()) {
      const copy = { ...track, at: (track.at ?? 0) + at };
      if (shift && !Object.hasOwn(drums, track.instrument)) copy.transpose = (track.transpose ?? 0) + shift;
      tracks.push({ track: copy, label: `sections.${entry.section}.tracks[${i}] (form[${f}])` });
    }
    at += beats;
  }
  return { tracks, beats: at };
}

const trackFields = ['instrument', 'notes', 'at', 'every', 'repeat', 'transpose', 'gain', 'pan', 'room', 'echo', 'highpass', 'lowpass',
  'eq', 'duck', 'compress', 'automate', 'voicing', 'root', 'arpeggio', 'strum', 'swing', 'humanize'];

export function compile(score) {
  fields(score, ['title', 'bpm', 'seconds', 'beats', 'loop', 'seed', 'room', 'echo', 'swing', 'humanize', 'tracks', 'patches',
    'patterns', 'master', 'sections', 'form'], 'score');
  const bpm = number(score.bpm, 'bpm', 20, 400);
  const beat = 60 / bpm;
  const loop = score.loop ?? false;
  check(typeof loop === 'boolean', 'loop must be boolean');
  const layout = expand(score);
  check(!('seconds' in score && 'beats' in score), 'Provide seconds or beats, not both');
  check('seconds' in score || 'beats' in score || layout.beats !== null, 'Provide either seconds or beats');
  const seconds = number('seconds' in score ? score.seconds
    : number(score.beats ?? layout.beats + (loop ? 0 : 4), 'beats', .01, 4000) * beat, 'duration (seconds)', .1, 600);
  const seed = number(score.seed ?? 42, 'seed', 0, 4294967295);
  check(Number.isInteger(seed), 'seed must be an integer');
  const room = options(score.room, { mix: .25, decay: 1.8, predelay: .02, tone: .5, width: 1 },
    { mix: [0, 1], decay: [.1, 30], predelay: [0, .5], tone: [0, 1], width: [0, 1] }, 'room');
  const echo = options(score.echo, { mix: 0, beats: .75, feedback: .3, tone: .5 },
    { mix: [0, 1], beats: [.01, 16], feedback: [0, .95], tone: [0, 1] }, 'echo');
  const master = options(score.master, { loudness: -14, ceiling: -1, glue: .2 },
    { loudness: [-40, -6], ceiling: [-12, 0], glue: [0, 1] }, 'master');
  const swing = swingSpec(score.swing, 'swing');
  const humanize = number(score.humanize ?? 0, 'humanize', 0, 1);
  const patches = Object.assign(Object.create(null), score.patches);
  for (const [name, patch] of Object.entries(patches)) {
    check(!Object.hasOwn(drums, name) && !voices.includes(name), 'Choose a unique patch name for ' + name);
    validatePatch(name, patch);
  }
  const notes = [], tracks = [];
  check(layout.tracks.length, 'Add at least one track');
  const end = Math.round(seconds * rate);
  for (const [i, { track, label: tag }] of layout.tracks.entries()) {
    fields(track, trackFields, tag);
    const { instrument } = track;
    const drum = Object.hasOwn(drums, instrument);
    check(typeof instrument === 'string' && (drum || voices.includes(instrument) || Object.hasOwn(patches, instrument)), tag + ' unknown instrument ' + instrument);
    const events = typeof track.notes === 'string' ? score.patterns?.[track.notes] : track.notes;
    check(Array.isArray(events) && events.length, tag + ' needs notes or a valid pattern name');
    const gain = number(track.gain ?? .5, tag + ' gain', 0, 4);
    const pan = number(track.pan ?? 0, tag + ' pan', -1, 1);
    const transpose = number(track.transpose ?? 0, tag + ' transpose', -127, 127);
    const at = number(track.at ?? 0, tag + ' at', 0, 4000);
    const repeat = number(track.repeat ?? 1, tag + ' repeat', 1, 4000);
    check(Number.isInteger(repeat), tag + ' repeat must be a whole number');
    const every = repeat > 1 ? number(track.every, tag + ' every', .001, 4000) : 0;
    const mix = mixDefaults[instrument] ?? customMix;
    const eq = track.eq ?? [];
    check(Array.isArray(eq) && eq.length <= 8, tag + ' eq takes up to 8 bands');
    eq.forEach((band, b) => {
      check(Array.isArray(band) && band.length >= 2 && band.length <= 3, tag + ` eq[${b}] expects [hz, db, q?]`);
      number(band[0], tag + ' eq hz', 20, 20000); number(band[1], tag + ' eq db', -24, 24);
      if (band.length === 3) number(band[2], tag + ' eq q', .1, 18);
    });
    const duckSpec = options(track.duck, { amount: mix.duck, by: 'kick', release: .16 },
      { amount: [0, 1], by: 0, release: [.01, 2] }, tag + ' duck');
    check(typeof duckSpec.by === 'string', tag + ' duck.by must be an instrument name');
    const voicing = track.voicing ?? 'close';
    check(['close', 'open', 'shell', 'smooth'].includes(voicing), tag + ' voicing must be close, open, shell or smooth');
    const withRoot = track.root ?? true;
    check(typeof withRoot === 'boolean', tag + ' root must be true or false');
    const arp = track.arpeggio === undefined ? null : options(track.arpeggio, { rate: .25, pattern: 'up', octaves: 1, gate: .9 },
      { rate: [.01, 4], pattern: 0, octaves: [1, 4], gate: [.05, 1] }, tag + ' arpeggio');
    check(!arp || ['up', 'down', 'updown', 'downup', 'random'].includes(arp.pattern), tag + ' arpeggio.pattern must be up, down, updown, downup or random');
    check(!arp || Number.isInteger(arp.octaves), tag + ' arpeggio.octaves must be a whole number');
    const strum = number(track.strum ?? 0, tag + ' strum', -.5, .5);
    const trackSwing = track.swing === undefined ? swing : swingSpec(track.swing, tag + ' swing');
    const feel = number(track.humanize ?? humanize, tag + ' humanize', 0, 1);
    const jitter = rng((seed ^ Math.imul(i + 1, 0x9e3779b1)) >>> 0);
    const wobble = () => jitter() + jitter() - 1;
    tracks.push({
      instrument, eq, label: tag,
      room: number(track.room ?? mix.room, tag + ' room', 0, 2),
      echo: number(track.echo ?? mix.echo, tag + ' echo', 0, 2),
      highpass: track.highpass === undefined ? 0 : number(track.highpass, tag + ' highpass', 20, 20000),
      lowpass: track.lowpass === undefined ? 0 : number(track.lowpass, tag + ' lowpass', 20, 20000),
      compress: number(track.compress ?? 0, tag + ' compress', 0, 1),
      automate: shiftAutomation(automation(track.automate, tag + ' automate'), at),
      duck: duckSpec
    });
    const voiceState = {};
    const place = position => {
      const { amount, grid } = trackSwing;
      const steps = position / grid;
      const offbeat = amount && Math.abs(steps - Math.round(steps)) < 1e-7 && Math.round(steps) % 2 === 1;
      return (position + (offbeat ? amount : 0)) * beat;
    };
    for (let k = 0; k < repeat; k++) {
      for (let e = 0; e < events.length; e++) {
        const label = tag + '.notes[' + e + ']';
        const event = drum && typeof events[e] === 'number' ? [events[e], 'x'] : events[e];
        check(Array.isArray(event) && event.length >= 2 && event.length <= 4, label + ' expects [beat,pitch,length,velocity]');
        const [offset, key, span, rawVelocity = 1] = event;
        const position = at + k * every + number(offset, label + ' start', 0, 4000);
        number(rawVelocity, label + ' velocity', 0, 2);
        const time0 = place(position);
        check(Math.round(time0 * rate) < end, label + ' starts outside score at beat ' + position);
        // null or a missing length means the default: the drum's own decay, or 1 beat.
        const length = span == null && drum ? null : number(span ?? 1, label + ' duration', .001, 4000);
        check(length === null || length * beat <= seconds + 1e-8, label + ' exceeds total score length');
        // Pitches: notes, MIDI numbers, chord symbols, or an array mixing them.
        let pitches = [];
        for (const item of Array.isArray(key) ? key : [key]) {
          if (drum) {
            check(!isChord(item), label + ' drums take a pitch or "x", not a chord symbol');
            pitches.push(item === 'x' ? null : number(midi(item) + transpose, label + ' MIDI pitch', 0, 127));
          } else if (isChord(item)) {
            const chord = parseChord(item, label);
            pitches.push(...voice(chord, voicing, withRoot, voiceState).map(p => p + transpose));
          } else pitches.push(midi(item) + transpose);
        }
        check(pitches.length > 0, label + ' empty chord');
        pitches.forEach(p => p === null || number(p, label + ' MIDI pitch', 0, 127));
        pitches = drum ? pitches : [...pitches].sort((a, b) => a - b);
        const shift = feel ? feel * .015 * wobble() : 0;
        const velocity = Math.min(2, Math.max(0, rawVelocity * (1 + (feel ? feel * .15 * wobble() : 0))));
        const emit = (pitch, startBeat, beats, level, single) => {
          let time = (startBeat === position ? time0 : place(startBeat)) + shift;
          time = Math.min(Math.max(time, 0), (end - 1) / rate);
          const duration = beats === null ? drums[instrument].length : beats * beat;
          notes.push({ time, beat: startBeat, instrument, pitch, duration, gain: level, pan, velocity, track: i, single, label });
        };
        if (arp && !drum) {
          const ladder = [];
          for (let o = 0; o < arp.octaves; o++) ladder.push(...pitches.map(p => p + 12 * o));
          let order = ladder;
          if (arp.pattern === 'down') order = [...ladder].reverse();
          else if (arp.pattern === 'updown') order = [...ladder, ...ladder.slice(1, -1).reverse()];
          else if (arp.pattern === 'downup') order = [...ladder].reverse().concat(ladder.slice(1, -1));
          const steps = Math.max(1, Math.round((length ?? 1) / arp.rate));
          for (let s = 0; s < steps; s++) {
            const startBeat = position + s * arp.rate;
            if (Math.round(place(startBeat) * rate) >= end) break;
            const pitch = arp.pattern === 'random' ? ladder[Math.floor(jitter() * ladder.length)] : order[s % order.length];
            check(pitch <= 127, label + ' arpeggio climbs above MIDI 127');
            emit(pitch, startBeat, arp.rate * arp.gate, gain * velocity, true);
          }
        } else {
          const level = gain * velocity / Math.sqrt(pitches.length);
          pitches.forEach((pitch, n) => {
            const delay = strum && pitches.length > 1 ? (strum > 0 ? n : pitches.length - 1 - n) * Math.abs(strum) : 0;
            const startBeat = position + delay;
            if (delay && Math.round(place(startBeat) * rate) >= end) return;
            emit(pitch, startBeat, length === null ? null : Math.max(.001, length - delay), level, pitches.length === 1);
          });
        }
      }
    }
  }
  linkGlides(notes, tracks, patches);
  return { notes, patches, tracks, options: { bpm, seconds, seed, room, echo, loop, master } };
}

// A glide patch slides into a single note from the single note that is still
// sounding (or just ended) on the same track.
function linkGlides(notes, tracks, patches) {
  for (const [t, track] of tracks.entries()) {
    if (Object.hasOwn(drums, track.instrument) || !patchFor(track.instrument, patches).glide) continue;
    const line = notes.filter(n => n.track === t).sort((a, b) => a.time - b.time);
    for (let k = 1; k < line.length; k++) {
      const prev = line[k - 1], note = line[k];
      if (note.single && prev.single && prev.time < note.time && prev.time + prev.duration >= note.time - .02) note.from = prev.pitch;
    }
  }
}
