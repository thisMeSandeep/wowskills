# From a brief to an arrangement

## Plan before writing notes

1. **Pin down the use.** Decide whether it is a loop or a finite cue, its length in seconds, what it sits under (speech, gameplay, nothing), the mood in two or three words, and any sync points.
2. **Choose the style card** below and read it. It gives tempo, form, drum grid, bass, progressions, a mix table and a starter score that renders as-is.
3. **Fix the key, tempo and length in beats.** Seconds × BPM / 60 = beats. Round to whole bars and adjust the BPM slightly to land on the target length.
4. **Sketch an energy map,** one line per section with bar counts and an energy level from 1 to 5. For example: intro 4 bars (1), A 8 (2), B 8 (4), A' 8 (3), outro 4 (1).
5. **Write the identity first:** the motif or hook, the chord progression and the groove. Then write the bass, then supporting parts. Use `sections` and `form` for repeated parts.
6. **Render, read the warnings, fix them, and re-render.** Check that each section change is audible in the score (a part enters or leaves, the register shifts, a filter opens). Compare loudness per section if the energy map matters.

[The craft guide](craft.md) covers melody, harmony, groove and arrangement in depth, including scales, progressions by mood, and energy and transition techniques.

## Style cards

| Card | Use for |
| --- | --- |
| [Lo-fi and chillhop](genres/lofi.md) | Study beats, cozy background, café |
| [Hip-hop and trap](genres/hiphop-trap.md) | Beats, dark urban, boom bap, 808s |
| [House, techno and dance](genres/house.md) | Club, workout, energetic product videos |
| [Synthwave and 80s](genres/synthwave.md) | Retro, neon, driving, tech nostalgia |
| [Pop and commercial](genres/pop.md) | Upbeat ads, explainer videos, hooks, songs without vocals |
| [Cinematic and orchestral](genres/cinematic.md) | Film cues, trailers, emotional or epic scenes |
| [Ambient and meditation](genres/ambient.md) | Relaxation, sleep, backgrounds, soundscapes |
| [Game and chiptune](genres/game.md) | Menu, overworld, battle and boss loops, fanfares |
| [Folk, acoustic and rock](genres/folk-rock.md) | Warm acoustic, indie, singer-songwriter, guitar rock |
| [Jazz, neo-soul and bossa](genres/jazz-soul.md) | Lounge, restaurant, sophisticated or smooth |
| [Indian: classical, filmi, devotional and fusion](genres/indian.md) | Raga and tala pieces, Bollywood-style songs, bhajans, Indian fusion and festive or spiritual backgrounds |

For a style not listed, identify its meter, tempo range, characteristic accents, phrase length, typical bass motion, harmonic vocabulary, register and timbres, and express them directly in the score. When no built-in voice fits, design one from [the sound guide](sound.md). For hybrids, take the groove from one card and the harmony or palette from another.

## Mix

- **Low end:** let only one voice own the region below about 120 Hz at a time. Put `highpass` at 120–200 Hz on pads, keys, guitars and strings that play above the bass. Leave `duck` on the bass so the kick cuts through.
- **Space:** put the lead and drums upfront with lower `room` sends. Push pads and background parts back with higher sends and lower `gain`. A longer `predelay` keeps a lead clear while still sounding wet.
- **Stereo:** keep kick, bass, snare and lead near center. Spread hats, percussion and countermelodies with `pan` from ±0.2 to ±0.5, and balance left against right.
- **Masking:** when two parts fight in the same register, cut one with an `eq` dip around 300–500 Hz, move it an octave, or have them take turns.
- **Dynamics:** use `compress` 0.3–0.6 for a steadier bass or a pad that jumps out. The master glue and limiter handle the rest. Keep `limiterDb` in the report under about 5 dB for natural punch.

## Revision checks

- **Rigid:** vary the answer phrase and the space around the downbeat. Add `humanize` 0.3–0.6 to played parts. Spread velocities from 0.6 to 1.3, which changes tone as well as level.
- **Muddy:** remove doubled low thirds, move one voice up an octave, add `highpass` to non-bass parts, lower their `room` sends or shorten low releases. Check parts in isolation by rendering a copy of the score with just those tracks.
- **Harsh:** lower velocity on bright voices, add a `lowpass` to hats and cymbals, or dip `eq` at 2.5–4 kHz.
- **Flat or boring:** check the energy map. Make sure each section adds or removes at least two things, and that the climax has the widest range, highest register and densest rhythm.
- **Abrupt ending:** shorten the last hold and budget time for release and reverb. For a loop, keep the final harmony compatible with the first and account for tails on the downbeat.
- **Squashed** (`limiterDb` above 6): lower `master.loudness`, lower the loudest hits, or use `compress` on the peakiest track.
- **Precise sync:** plan against absolute seconds before converting to beats. If a local phrase needs another tempo, scale its onset offsets and lengths by global BPM divided by local BPM.
