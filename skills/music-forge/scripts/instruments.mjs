// Built-in voices, drum kit and per-instrument mix defaults. Built-in voices
// use the same patch fields a score can declare under `patches`.
const saw = (count, tilt = 1) => Array.from({ length: count }, (_, i) => 1 / (i + 1) ** tilt);

export const instruments = {
  piano: {
    harmonics: [1, .62, .38, .27, .2, .15, .11, .085, .065, .05, .04, .03, .022, .016],
    attack: .002, decay: 1.25, sustain: .08, release: .9, spread: 1.6, unison: 2, width: .3,
    filter: { cutoff: 700, keytrack: .85, velocity: 1.3, env: 2.3, decay: .45, sustain: .25 },
    noise: { level: .05, decay: .012, tone: 7, resonance: .2 },
    level: .63
  },
  keys: {
    harmonics: [1, 0, .04],
    fm: { ratio: 1, index: 1.5, decay: .55, sustain: .12, velocity: 1 },
    attack: .003, decay: 1.7, sustain: .22, release: .45, spread: 3, unison: 2, width: .3,
    drive: .12, level: .95
  },
  strings: {
    harmonics: saw(28), attack: .24, release: .42, vibrato: 5, swell: .24,
    spread: 8, unison: 5, width: .42,
    filter: { cutoff: 1500, keytrack: .55, velocity: .8, env: .7, attack: .3, decay: .9, sustain: .5 },
    noise: { level: .025, tone: 3, resonance: .1 },
    level: .8
  },
  brass: {
    harmonics: saw(24), attack: .07, release: .26, vibrato: 3, swell: .24, spread: 5, unison: 3,
    filter: { cutoff: 520, keytrack: .7, velocity: 1.4, env: 1.9, attack: .07, decay: .45, sustain: .5, resonance: .15 },
    drive: .25, level: 1.41
  },
  pad: {
    harmonics: saw(20, 1.15), attack: .55, release: 1.7, vibrato: 2, swell: .24, spread: 11, unison: 5, width: .55,
    filter: { cutoff: 900, keytrack: .35, env: 1, attack: 1.1, decay: 2.2, sustain: .55, resonance: .12 },
    level: .89
  },
  bass: {
    harmonics: saw(18), attack: .006, release: .09,
    filter: { cutoff: 260, keytrack: .6, velocity: 1, env: 2.1, decay: .16, sustain: .25, resonance: .25 },
    drive: .3, level: .88
  },
  sub: { harmonics: [1, .06], attack: .012, release: .12, drive: .1, level: .86 },
  pluck: {
    harmonics: saw(22), attack: .002, decay: .4, sustain: 0, release: .22, spread: 4, unison: 2, width: .3,
    filter: { cutoff: 520, keytrack: .8, velocity: 1.2, env: 3.2, decay: .13, sustain: 0, resonance: .2 },
    noise: { level: .04, decay: .006, tone: 9 },
    level: .63
  },
  bell: {
    partials: [[1, 1, 2.6], [2, .22, 1.6], [2.76, .5, 1.3], [4.07, .12, .8], [5.4, .25, .7], [6.8, .08, .45], [8.93, .12, .35]],
    attack: .002, release: 1.8, level: .73
  },
  lead: {
    harmonics: saw(26), attack: .015, release: .15, vibrato: 4, swell: .24, spread: 6, unison: 2, width: .2, glide: .06,
    filter: { cutoff: 1400, keytrack: .5, velocity: .9, env: 1.2, decay: .3, sustain: .6, resonance: .2 },
    drive: .2, level: 1.19
  },
  square: { harmonics: [1, 0, .33, 0, .2, 0, .143, 0, .11, 0, .09], attack: .002, release: .02 },
  guitar: {
    model: 'string', decay: 1.6, damping: .45, pick: .18, attack: .001, release: .12,
    filter: { cutoff: 4500, velocity: .6 }, level: 1.68
  },
  harp: { model: 'string', decay: 2.6, damping: .3, pick: .33, attack: .001, release: .6, level: 2.02 },
  marimba: {
    partials: [[1, 1, .55], [3.93, .32, .12], [9.2, .1, .04]],
    noise: { level: .06, decay: .008, tone: 2.5, resonance: .3 },
    attack: .002, release: .18, level: 1.2
  },
  organ: {
    harmonics: [1, 1, .55, .8, 0, .45, 0, .5, 0, 0, 0, .25],
    attack: .008, release: .07, vibrato: 7, spread: 3, unison: 2, width: .35, level: .28
  },
  flute: {
    harmonics: [1, .16, .07, .025], attack: .08, release: .16, vibrato: 5, swell: .2,
    noise: { level: .07, tone: 2, resonance: .25 },
    level: 1.08
  },
  choir: {
    formants: [[700, 110, 0], [1150, 120, -5], [2800, 170, -20], [3500, 200, -24], [4950, 250, -40]],
    attack: .38, release: .8, vibrato: 4, swell: .24, spread: 13, unison: 5, width: .55,
    filter: { cutoff: 5200 }, level: 1.64
  },
  sitar: {
    model: 'string', decay: 2.4, damping: .12, pick: .07, buzz: .55, glide: .14, attack: .001, release: .3,
    noise: { level: .03, decay: .004, tone: 6 }, level: 13.1
  },
  tanpura: { model: 'string', decay: 4.5, damping: .1, pick: .25, buzz: .8, attack: .002, release: 1.2, level: 8.9 },
  santoor: {
    model: 'string', decay: 1.7, damping: .22, pick: .14, unison: 2, spread: 3, width: .3, attack: .001, release: .5,
    noise: { level: .05, decay: .003, tone: 8 }, level: 2.1
  },
  harmonium: {
    harmonics: [1, .85, .75, .6, .52, .45, .38, .32, .26, .21, .17, .14, .11, .09], attack: .04, release: .1,
    spread: 4, unison: 2, width: .3, filter: { cutoff: 2600, keytrack: .4 }, level: .27
  },
  bansuri: {
    harmonics: [1, .12, .05, .02], attack: .07, release: .18, vibrato: 5, swell: .2, glide: .12,
    noise: { level: .1, tone: 1.6, resonance: .2 }, level: 1.1
  },
  shehnai: {
    formants: [[1100, 260, 0], [2400, 400, -7], [3600, 500, -15]], attack: .05, release: .12, vibrato: 6, glide: .1,
    noise: { level: .025, tone: 3 }, filter: { cutoff: 6000 }, level: 1.9
  },
  808: {
    harmonics: [1, .015], attack: .002, decay: 1.1, sustain: 0, release: .14, glide: .07,
    pitch: { semitones: 5, time: .025 },
    noise: { level: .08, decay: .003, tone: 30 },
    drive: .45, level: 1.29
  }
};

// Percussion. `tone` is the default pitch in Hz for tuned drums, and `length`
// the default hit length in seconds when an event leaves it out. `level`
// balances the kit against the pitched voices.
export const drums = {
  kick: { tone: 50, length: .53, level: .74 },
  tom: { tone: 78, length: .83, level: 1.1 },
  snare: { tone: 184, length: .37, level: .9 },
  rim: { tone: 470, length: .12, level: 1.76 },
  clap: { length: .4, level: 2.14 },
  hat: { length: .095, level: 1.51 },
  openhat: { length: .55, level: 1.43 },
  ride: { length: 2.4, level: 1 },
  crash: { length: 2, level: 2.04 },
  shaker: { length: .14, level: .63 },
  rise: { length: 2, level: .68 },
  wind: { length: 4, level: 1 },
  tabla: { tone: 262, length: .7, level: 1.48 },
  baya: { tone: 90, length: .8, level: .68 },
  manjira: { length: 1.2, level: .62 }
};

// Track send levels and sidechain defaults. A track field overrides these.
const send = (room, echo, duck = 0) => ({ room, echo, duck });
export const mixDefaults = {
  kick: send(.12, 0), tom: send(.7, 0), snare: send(.75, .15), rim: send(.6, .3), clap: send(.8, .2),
  hat: send(.35, .1), openhat: send(.45, .1), ride: send(.5, 0), crash: send(.7, 0), shaker: send(.4, .15),
  rise: send(.9, .3), wind: send(1, 0), tabla: send(.45, .05), baya: send(.3, 0), manjira: send(.6, .15),
  tanpura: send(.7, 0), harmonium: send(.7, .3),
  bass: send(.12, 0, .25), sub: send(0, 0, .25), 808: send(0, 0),
  pad: send(1, .6), strings: send(1, .4), choir: send(1, .4), brass: send(.85, .3), organ: send(.7, .4)
};
export const customMix = send(1, 1);

// Useful MIDI range of each built-in voice, used for range warnings.
export const ranges = {
  piano: [21, 108], keys: [28, 96], strings: [24, 96], brass: [28, 84], pad: [36, 84], bass: [16, 55], sub: [12, 48],
  808: [12, 48], pluck: [36, 96], guitar: [40, 88], harp: [24, 96], marimba: [36, 96], bell: [48, 108], organ: [24, 96],
  flute: [60, 96], choir: [36, 84], lead: [36, 96], square: [36, 108],
  sitar: [48, 89], tanpura: [36, 62], santoor: [48, 86], harmonium: [41, 86], bansuri: [55, 91], shehnai: [58, 86]
};
