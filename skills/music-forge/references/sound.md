# Music Forge sound guide

All voices are synthesized. They do not use samples. Choose a built-in voice first, then shape it with track `gain`, `pan`, `eq`, `highpass` and `room` before you design a custom patch.

## Built-in pitched voices

| Voice | Character | Comfortable range |
| --- | --- | --- |
| piano | Hammered tone that darkens as it decays. Velocity changes brightness strongly | A0–C8 |
| keys | Electric piano with a bell-like bark on hard notes | E1–C7 |
| strings | Bowed ensemble with slow attack, vibrato and rosin noise | C1–C7 (basses to cellos to violins) |
| brass | Section that opens up through the attack. Velocity drives the bite | E1–C6 |
| pad | Wide, slow analog-style pad | C2–C6 |
| bass | Filtered, plucky analog bass | E0–G3 |
| sub | Near-sine sub bass. Felt more than heard | C0–C3 |
| 808 | Long-tailed boom bass with a punchy pitch drop. Glides between overlapping notes | C0–C3 |
| pluck | Bright synth pluck that closes quickly | C2–C7 |
| guitar | Plucked steel string (physical string model) | E2–E6 |
| harp | Softer, longer-ringing plucked string | C1–C7 |
| marimba | Wooden bar with a mallet knock | C2–C7 |
| bell | Glockenspiel and tubular-bell partials. Rings long | C3–C8 |
| organ | Drawbar organ with chorus | C1–C7 |
| flute | Breathy sine-like wind | C4–C7 |
| choir | Vowel "ah" ensemble | C2–C6 |
| lead | Saw lead with vibrato. Glides between overlapping notes | C2–C7 |
| square | Raw chiptune square | C2–C8 |
| sitar | Plucked string with jawari bridge buzz, bright and singing. Glides on overlapping notes (meend) | C3–F6 |
| tanpura | Buzzing drone string with a slow bloom of overtones. Pluck Pa Sa Sa Sa-low in a cycle | C2–D4 |
| santoor | Hammered dulcimer with double courses, shimmering | C3–D6 |
| harmonium | Reed organ, bright and nasal, with a slight bellows chorus | F2–D6 |
| bansuri | Bamboo flute: breathy, with vibrato. Glides between overlapping notes | G3–G6 |
| shehnai | Nasal double reed with vibrato. Glides between overlapping notes | Bb3–D6 |

Short notes on `strings`, `brass`, `pad`, `choir` and `harmonium` never reach full brightness or level, because their attack is slow. For quick figures use `pluck`, `keys` or a custom patch with a short attack, or give those notes at least a beat. The `piano`, `keys`, `pluck`, `guitar`, `harp`, `marimba`, `bell`, `sitar`, `tanpura`, `santoor` and `808` voices decay on their own. Long durations simply let them ring.

## Percussion

| Drum | Sound | Tuning with a pitch |
| --- | --- | --- |
| kick | Sine body with pitch drop and click | Sets the body pitch, e.g. `"A0"`–`"E2"` |
| snare | Tuned shell and wires | Sets shell pitch |
| clap | Layered hand clap | Relative: `"C4"` is default, higher is brighter |
| rim | Rimshot or side-stick click | Sets the click pitch |
| tom | Pitched drum | Sets the drum pitch, e.g. `"G1"`–`"D3"` |
| hat | Closed metallic hi-hat | Relative brightness from `"C4"` |
| openhat | Open hi-hat | Relative brightness |
| ride | Ride cymbal with a bell ping | Relative brightness |
| crash | Crash cymbal | Relative brightness |
| shaker | Soft shaker | Relative brightness |
| rise | Noise sweep that climbs over its length | Relative range |
| wind | Slow, breathy noise swell | Relative range |
| tabla | Treble hand drum (dayan) with ringing harmonic overtones. Long lengths ring (Na, Tin), and lengths of 0.15–0.25 beat are closed strokes (Te, Ta) | Sets the drum pitch: tune it to Sa, e.g. `"C4"`–`"D4"` |
| baya | Bass hand drum whose pitch bends upward after the stroke (Ge). A length of 0.15 beat gives the closed Ke | Sets the drum pitch, e.g. `"F#2"`–`"A2"` |
| manjira | Small hand cymbals with a bright, long ring | Relative brightness |

Length sets the decay: `[3.5,"x",0.4]` gives a 0.4-beat open hat. Velocity changes brightness as well as level, so ghost notes at velocity 0.3–0.5 sound softer, not just quieter.

## Custom patches

```json
{
  "patches": {
    "reed": {"harmonics":[1,0.08,0.46,0.04,0.21,0.02,0.07],"attack":0.045,"release":0.18,"spread":3,"vibrato":5}
  }
}
```

A patch needs one sound source. It can combine `harmonics`, `partials` and `formants`. `"model":"string"` replaces them.

| Source | Meaning |
| --- | --- |
| harmonics | 1–64 weights (−2 to 2) for the fundamental, 2×, 3× and so on. More upper weight is brighter. Odd-only weights sound hollow. Partials near the top of the audio range are dropped automatically |
| partials | Up to 32 entries `[ratio, amplitude, decaySeconds?]` at any frequency ratio. Use non-integer ratios for bells, bars, gongs and metal. Give high partials shorter decays for natural ringing |
| formants | Up to 8 vocal resonances `[centerHz, widthHz, gainDb]` applied to `harmonics` (or a sawtooth when `harmonics` is absent). "ah" ≈ 700/1150/2800 Hz, "oo" ≈ 300/870/2250, "ee" ≈ 270/2300/3000 |
| model | `"string"` plays a plucked-string physical model. Shape it with `decay` (ring time in seconds), `damping` (0–1, higher is darker and duller), `pick` (0–0.5, pluck position: low is twangy, near 0.5 is round) and `buzz` (0–1, sitar-like bridge buzz that is bright when loud and mellows as the string decays) |

Envelope and voice fields. Times are in **seconds**:

| Field | Meaning |
| --- | --- |
| attack | Rise time, 0.001–20, default 0.01 |
| decay | Time constant of the fall after the attack, 0.001–20. Omit for a held tone |
| sustain | Level the decay settles at, 0–1, default 0 when `decay` is set |
| release | Fade after the note ends, 0.001–20, default 0.2 |
| unison | Stacked voices, 1–7. Defaults to 3 when `spread` is set |
| spread | Detune across the unison voices in cents, 0–60 |
| width | Stereo spread of the unison voices, 0–1, default 0.38 |
| vibrato | Depth in cents, 0–60. It fades in over the first 0.18 s |
| swell | 0–1. Gentle bow-like rise and fall over each note. Defaults to 0.24 with vibrato, else 0 |
| glide | 0–2 s. Slides into a single note from the previous single note on the same track when they overlap or touch |
| pitch | `{"semitones":12,"time":0.03}` starts the note sharp (or flat with negatives) and settles exponentially. Use it for zaps, toms and 808 punch |
| drive | 0–1 saturation. Adds harmonics and thickness at the same peak level |
| level | 0–8 output trim, default 1 |

Tone shaping:

| Field | Meaning |
| --- | --- |
| filter | `{"type":"lowpass","cutoff":800,"resonance":0.2,"env":2,"attack":0.001,"decay":0.3,"sustain":0,"keytrack":0.5,"velocity":1}`. `type` is lowpass, highpass or bandpass. `cutoff` is in Hz, `resonance` 0–1. `env` is how many octaves the cutoff jumps at the attack, then falls back over `decay` to `sustain`. `keytrack` makes higher notes brighter (1 means the cutoff follows pitch exactly). `velocity` is the octaves added per unit velocity above 1 |
| noise | `{"level":0.05,"decay":0.01,"tone":4,"resonance":0.3}`. A band of noise centered `tone` × the note frequency. With `decay` it is a click (hammer, pick, mallet, chiff). Without it the noise lasts the whole note (breath, bow, air) |
| fm | `{"ratio":1,"index":2,"decay":0.4,"sustain":0.1,"velocity":1}`. A sine modulator at `ratio` × the note frequency bends the waveform's phase. A higher `index` is brighter and more metallic. Integer ratios stay harmonic; ratios like 3.5 or 1.41 sound bell-like. Keep `harmonics` near `[1]` for clean FM |

## Recipes

```json
{
  "acid": {"harmonics":[1,0.5,0.33,0.25,0.2,0.16,0.14,0.12],"attack":0.003,"release":0.08,"glide":0.05,"drive":0.5,
    "filter":{"cutoff":300,"resonance":0.7,"env":3,"decay":0.15,"velocity":1.5,"keytrack":0.3}},
  "dx_bell": {"harmonics":[1],"fm":{"ratio":3.5,"index":3,"decay":0.3,"velocity":1},"attack":0.002,"decay":0.8,"release":0.3},
  "gong": {"partials":[[1,1,3],[1.48,0.6,2],[2.2,0.5,1.5],[3.1,0.3,0.8]],"noise":{"level":0.1,"decay":0.02,"tone":3},"release":1},
  "ooh_choir": {"formants":[[400,90,0],[800,100,-8],[2600,160,-24]],"attack":0.3,"release":0.6,"unison":3,"spread":10,"vibrato":4},
  "nylon": {"model":"string","decay":1.2,"damping":0.6,"pick":0.3},
  "zap": {"harmonics":[1,0.3],"pitch":{"semitones":24,"time":0.04},"attack":0.001,"decay":0.15,"release":0.05},
  "spiccato": {"harmonics":[1,0.47,0.35,0.27,0.21,0.16,0.13,0.1],"attack":0.025,"release":0.18,"decay":0.19},
  "warm_pad": {"harmonics":[1,0.5,0.33,0.25,0.2,0.17,0.14],"attack":1.2,"release":2.5,"unison":5,"spread":14,"width":0.7,
    "filter":{"cutoff":600,"env":1.2,"attack":2,"decay":3,"sustain":0.4}}
}
```

To design a new sound, start from how the real instrument behaves:

1. What excites it: a hammer, pick or mallet is a short `noise` click with `decay`, while breath or bow is sustained `noise`.
2. Its spectrum: harmonic tones use `harmonics`, struck metal and wood use `partials`, voices use `formants`.
3. How the tone changes over time: a `filter` envelope that closes makes it darken as it rings.
4. How it responds to force: `filter.velocity` or `fm.velocity`.

Layer two tracks with different patches for hybrids, for example a `pluck` attack over a `pad` body.
