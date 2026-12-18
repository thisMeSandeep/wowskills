# Music Forge score format

Use plain JSON. This complete four-second loop plays a chord over a two-beat drum pattern.

```json
{
  "title": "Two steps",
  "bpm": 120,
  "beats": 8,
  "loop": true,
  "room": 0.2,
  "patterns": { "steps": [0, [1.5,"x",0.5,0.55]] },
  "tracks": [
    {"instrument":"keys","gain":0.32,"notes":[[0,["D3","A3","C4","F4"],3.2],[4,["Bb2","A3","D4","F4"],3.1]]},
    {"instrument":"kick","gain":0.5,"notes":"steps","repeat":4,"every":2}
  ]
}
```

## Time and form

Use `bpm` (20–400) and exactly one of `seconds` or `beats`. A beat is one quarter note. Duration is rounded to the nearest sample, with a range of 0.1–600 seconds per render. There is no fixed meter. A bar of 6/8 occupies three beats, with dotted-quarter accents every 1.5 beats. For 8 bars of 4/4 in 20 seconds use 32 beats at 96 BPM.

An event is `[start, pitch, duration, velocity]`. Start and duration are in beats. Starts are zero-based and must fall before the end, including repeats and swing. Duration defaults to 1 for pitched instruments. Velocity defaults to 1 and ranges from 0 to 2. Pitch can be a note such as `"C4"` (60), `"F#3"`, `"Bb2"`, a MIDI number (0–127, fractional permitted), or an array for a chord. Chords are scaled by one over the square root of their note count.

A track needs an `instrument` and `notes`. Use an array of events or a name from the top-level `patterns` object. Tracks can represent individual phrases. Multiple tracks can share an instrument. Optional fields follow.

| Field | Meaning |
| --- | --- |
| at | Offset in beats, default 0 |
| repeat | Total passes including the first, default 1 |
| every | Beats between starts, required when repeating |
| transpose | Semitones applied to pitched events, default 0 |
| pan | −1 left to 1 right, default 0 |
| gain | Relative level, 0–4, default 0.5 |

Final onset is `at + passIndex × every + start` before swing. To transpose a repeated pattern on its third pass, create a second track for that pass. All notes mix concurrently. Events that extend past the end are truncated in a finite cue. For loops, releases roll into the head and the reverb is warmed with preceding cycles.

## Instruments

- Pitched voices include `piano`, `keys`, `strings`, `brass`, `pad`, `bass`, `sub`, `pluck`, `bell`, `lead`, and `square`.
- Percussion and noise include `kick`, `snare`, `tom`, `hat`, `crash`, `rise` and `wind`. Bare numbers in these tracks are **hit times**. Use `[2.5,"x",0.2,0.45]` for a softer hit. Omitted lengths use instrument-specific decays. A numeric or named pitch tunes the kick, tom or snare. Use `"x"` for the default or unpitched noise.
- Define new pitched voices under the top-level `patches` object. Use a unique name as the track instrument. This example defines a breathy, mellow reed.

```json
{
  "patches": {
    "reed": {"harmonics":[1,0.08,0.46,0.04,0.21,0.02,0.07],"attack":0.045,"release":0.18,"spread":3,"vibrato":5}
  }
}
```

Harmonics are weights for the fundamental, twice its frequency, three times and so on. Use 1–64 values between −2 and 2. High partials near Nyquist are dropped. Attack, release and optional exponential decay are **seconds** (0.001–20). Attack defaults to 0.01 and release to 0.2. Omit decay to sustain. Spread and vibrato are in cents (0–60), default 0. Spread adds detuned stereo voices.

## Mix and delivery

Optional global fields include `title`, integer `seed` (0–4294967295, default 42), `loop` (default false), `room` (stereo reverb, default 0.25), `echo` (cross-channel dotted eighth, default 0), and `swing` (delay in beats on exact eighth-note offbeats, 0–0.3, default 0). Room and echo range from 0 to 1. A seed affects oscillator phase and noise. Composing variation requires changing the score.

Output is 44,100 Hz, two-channel, 16-bit PCM WAV. The mix is peak-scaled with soft saturation. Adjust gain ratios for balance. Peak is approximately −1.11 dBFS. RMS is a sample level, not perceived loudness. `seamStep` is the larger channel's absolute last-to-first sample difference on a 0–1 full-scale basis. A nonzero value is normal. The renderer holds audio in memory. For longer works use several musical sections and join with an available local audio editor.

For MP3 when FFmpeg already exists locally, run `ffmpeg -n -i cue.wav -c:a libmp3lame -b:a 192k cue.mp3`. Retain WAV for loops and further editing.
