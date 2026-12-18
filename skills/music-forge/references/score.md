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

An event is `[start, pitch, duration, velocity]`. Start and duration are in beats. Starts are zero-based and must fall before the end, including repeats and swing. Duration defaults to 1 for pitched instruments. Velocity defaults to 1 and ranges from 0 to 2. Velocity sets loudness, and on most voices brightness too: soft notes are darker, hard notes brighter. Pitch can be a note such as `"C4"` (60), `"F#3"`, `"Bb2"`, a MIDI number (0–127, fractional permitted), a chord symbol such as `"Dm7@3"` (see below), or an array mixing these. Chords are scaled by one over the square root of their note count.

A track needs an `instrument` and `notes`. Use an array of events or a name from the top-level `patterns` object. Tracks can represent individual phrases. Multiple tracks can share an instrument.

| Field | Meaning |
| --- | --- |
| at | Offset in beats, default 0 |
| repeat | Total passes including the first, default 1 |
| every | Beats between starts, required when repeating |
| transpose | Semitones applied to pitched events, default 0 |
| pan | −1 left to 1 right, default 0 |
| gain | Relative level, 0–4, default 0.5 |
| room | Reverb send, 0–2. Defaults suit the instrument: 0 for `sub` and `808`, low for `kick` and `bass`, 1 for melodic voices |
| echo | Echo send, 0–2. Defaults to 0 for bass and most drums, 1 for melodic voices |
| highpass | Cut below this frequency in Hz, 12 dB per octave |
| lowpass | Cut above this frequency in Hz, 12 dB per octave |
| eq | Up to 8 bell bands `[hz, db, q]`, q optional (default 1). Example `[[250,-4],[3000,2.5,1.4]]` |
| compress | 0–1. Evens out the track's dynamics while keeping its average level |
| duck | Sidechain pumping, 0–1, or `{"amount":0.5,"by":"kick","release":0.16}`. Lowers the track on each hit of the `by` instrument and recovers over `release` seconds. `bass` and `sub` default to 0.25 so the kick stays clear; others default to 0 |
| automate | Curves over time: `{"gain":[[0,0],[8,1]],"pan":[[0,-0.5],[16,0.5]],"lowpass":[[0,300],[16,12000]],"highpass":[[24,20],[32,600]]}`. Each point is `[beat, value]`, counted from the track's `at` (so inside a section, from the section's start). Values are interpolated between points and held outside them. Use it for fades, filter builds into a drop, and moving parts |
| voicing | How chord symbols are spread: `close` (default), `open`, `shell` or `smooth`. See below |
| root | false leaves the root out of chord symbols, for keys over a bass line. Default true |
| arpeggio | Turns each event's pitches into a running figure: `{"rate":0.25,"pattern":"up","octaves":1,"gate":0.9}`. `pattern` is up, down, updown, downup or random. `rate` is the beats between steps, `gate` the fraction of each step that sounds. A number sets `rate` |
| strum | Beats between chord tones, −0.5 to 0.5. Positive strums upward from the lowest note, negative strums downward. Try 0.01–0.05 |
| swing | Overrides the global swing for this track, e.g. 0 to keep it straight |
| humanize | Overrides the global humanize for this track |

Final onset is `at + passIndex × every + start` before swing and humanize. To transpose a repeated pattern on its third pass, create a second track for that pass. All notes mix concurrently. Events that extend past the end are truncated in a finite cue. For loops, releases and effect tails roll into the head of the loop.

## Chord symbols

Write a chord as `root + quality + optional /bass + @octave`. The `@octave` is the root's octave, and it is what tells a chord apart from a note: `"C7"` is the note C7, `"C7@3"` is a C dominant seventh rooted on C3. A slash bass sits below the root: `"G7/B@3"` gives B2 under G3 B3 D4 F4.

Qualities: none or `maj` (major), `m`, `dim`, `aug`, `5`, `sus2`, `sus4`, `6`, `m6`, `69`, `m69`, `7`, `maj7`, `m7`, `mmaj7`, `dim7`, `m7b5`, `7sus4`, `7sus2`, `aug7`, `7#5`, `7b5`, `add9`, `madd9`, `add11`, `9`, `maj9`, `m9`, `9sus4`, `7b9`, `7#9`, `7#11`, `maj7#11`, `11`, `m11`, `13`, `maj13`, `m13`. The aliases `M`, `-`, `M7`, `-7`, `o`, `o7`, `ø` and `ø7` work too.

| voicing | Result for `Cmaj7@3` |
| --- | --- |
| close | Stacked from the root: C3 E3 G3 B3 |
| open | Every other tone up an octave, for a wide sound: C3 G3 E4 B4 |
| shell | Root, third and seventh only, for a light jazz texture: C3 E3 B3 |
| smooth | Root at `@octave`, with the other tones voiced about an octave above it. Each chord picks the inversion closest to the previous chord on the track, so lines move by small steps |

With `"root": false`, the root is left out of every voicing. A chord symbol can share an event with notes, e.g. `["C2","Am7@3"]`, and works with `arpeggio` and `strum`.

## Sections and form

For songs with repeated parts, define `sections` and a `form` instead of copying tracks:

```json
{
  "bpm": 92,
  "sections": {
    "verse":  {"beats": 16, "tracks": [{"instrument":"keys","voicing":"smooth","notes":[[0,"Am9@3",4],[4,"Fmaj7@3",4],[8,"C6@3",4],[12,"G7sus4@2",4]]}]},
    "chorus": {"beats": 16, "tracks": [{"instrument":"strings","notes":[[0,"F@3",8],[8,"G@3",8]]}]}
  },
  "form": ["verse", "chorus", "verse", {"section":"chorus","transpose":2}],
  "tracks": [{"instrument":"kick","notes":[0,2.5],"repeat":16,"every":4}]
}
```

Each form entry places that section's tracks right after the previous one. `transpose` shifts its pitched tracks for a key change, and drums are left alone. Top-level `tracks` still run from beat 0 and suit parts that span the whole piece. Without `beats` or `seconds`, the length is the form's total, plus 4 beats for the last notes to ring when the piece is not a loop.

## Instruments

Every built-in voice, drum and the custom patch fields are described in [the sound guide](sound.md).

- Pitched: `piano`, `keys`, `strings`, `brass`, `pad`, `bass`, `sub`, `808`, `pluck`, `guitar`, `harp`, `marimba`, `bell`, `organ`, `flute`, `choir`, `lead`, `square`, `sitar`, `tanpura`, `santoor`, `harmonium`, `bansuri`, `shehnai`.
- Percussion and noise: `kick`, `snare`, `clap`, `rim`, `tom`, `hat`, `openhat`, `ride`, `crash`, `shaker`, `rise`, `wind`, `tabla`, `baya`, `manjira`. Bare numbers in these tracks are **hit times**. Use `[2.5,"x",0.2,0.45]` for a softer hit with a set length, or `[2.5,"x",null,0.45]` for a softer hit with the drum's natural decay. Omitted or null lengths use each drum's natural decay.
- Custom voices go under the top-level `patches` object, named uniquely and used as a track's instrument.

## Space, mix and master

Optional global fields:

- `title`, `seed` (integer 0–4294967295, default 42; changes oscillator phase, noise and humanize), and `loop` (default false).
- `swing`: a number delays exact eighth-note offbeats by that many beats (0–0.3, default 0). `{"amount":0.08,"grid":0.25}` swings sixteenths instead, as in hip-hop, lo-fi and house shuffles.
- `humanize`: 0–1, default 0. Nudges each event's timing by up to about 15 ms × the amount and its velocity by up to 15% × the amount, the same way on every render. A value of 0.3–0.6 removes the robotic grid without sounding sloppy. Set a track's `humanize` to 0 to keep it tight, for example a four-on-the-floor kick.
- `room`: shared reverb. A number sets its level (0–1, default 0.25). An object sets more: `{"mix":0.3,"decay":2.4,"predelay":0.025,"tone":0.5,"width":1}`. `decay` is the reverb time in seconds (0.1–30, default 1.8), `predelay` the gap before it starts (0–0.5 s, default 0.02), `tone` its brightness (0–1, default 0.5) and `width` its stereo spread (0–1, default 1). Bass below 190 Hz never enters the reverb.
- `echo`: shared ping-pong delay. A number sets its level (0–1, default 0). An object sets `{"mix":0.15,"beats":0.75,"feedback":0.3,"tone":0.5}`: `beats` is the delay time (0.75 is a dotted eighth), `feedback` (0–0.95) sets how many repeats you hear, `tone` how dark they get.
- `master`: `{"loudness":-14,"ceiling":-1,"glue":0.2}`. The mix is glued with a gentle bus compressor (`glue`, 0–1), normalized to `loudness` in LUFS (−40 to −6), and peak-limited so true peaks stay under `ceiling` dBTP (−12 to 0). A plain number sets the loudness.

| Use | master.loudness |
| --- | --- |
| Streaming, general listening, game soundtrack | −14 |
| Club, EDM, trap with a hard master | −9 to −10 |
| Cinematic cue with wide dynamics | −16 to −18 |
| Game loop under effects and dialogue | −18 to −20 |
| Bed under speech, podcast or video voice-over | −22 to −26 |

Output is 44,100 Hz, two-channel, 16-bit PCM WAV with dither. The renderer holds audio in memory: about 0.5 GB for a dense five-minute piece. For longer works, render sections and join them with a local audio editor.

## Render report

The renderer prints one JSON line.

| Field | Meaning |
| --- | --- |
| lufs | Integrated loudness of the result. It should match `master.loudness` |
| truePeakDbTP | Highest inter-sample peak. Stays at or below `master.ceiling` |
| peakDbFS, rmsDbFS | Sample peak and average level |
| limiterDb | Deepest limiter gain reduction. Up to about 3 dB is transparent. Above 6 dB the loudest hits get squashed, and the report adds a warning |
| glueDb | Deepest bus-compressor reduction |
| seamStep | For loops, the larger channel's last-to-first sample jump on a 0–1 scale. A nonzero value is normal |
| warnings | Problems found during rendering, each with a suggested fix: notes outside an instrument's range, muddy close intervals under C3, parts too quiet to hear, long silences, a boomy or dull overall balance, and heavy limiting. Fix them, or confirm each one is intended |

For MP3 when FFmpeg already exists locally, run `ffmpeg -n -i cue.wav -c:a libmp3lame -b:a 192k cue.mp3`. Keep the WAV for loops and further editing.
