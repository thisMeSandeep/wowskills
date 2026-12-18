---
name: music-forge
description: Compose and render original instrumental music offline from a brief. Use for cinematic scores, beats, electronic or lo-fi tracks, game loops, ambient beds, jingles, custom synth sounds, or revisions to a Music Forge score. Delivers an editable JSON arrangement and a mixed, loudness-mastered stereo WAV using only Node.js.
---

# Music Forge

Compose the music yourself. The bundled renderer turns your score into audio locally using Node.js 18+ and built-in modules. It needs no network, credentials, samples, browser, npm install or DAW. It synthesizes 24 pitched voices and 15 drums (including sitar, tanpura, bansuri and tabla), understands chord symbols, sections and grooves, mixes each track with sends, EQ, compression, automation and sidechain ducking, and masters to a loudness target. The voices are synthesized: explain that limitation when someone requests recorded instruments or sung lyrics.

## Turn the brief into a score

1. Identify the use, duration, mood, requested style, and any loop or cue points. Choose missing musical details and proceed. For a revision, keep the source and change just the requested parts.
2. Plan with [the composition guide](references/composition.md). It routes to a style card in `references/genres/` with tempo, form, grooves, progressions, a mix table and a starter score, and to [the craft guide](references/craft.md) for melody, harmony and arrangement. Read [the score format](references/score.md) for exact syntax, and [the sound guide](references/sound.md) for voices, drums and custom patches. Write an original arrangement: a motif, a progression, a groove and an energy curve chosen for this brief. Pick `master.loudness` for the use.
3. Write a JSON score in the user's output directory. Work outside the installed skill folder. Use `sections` and `form` for repeated parts, and chord symbols such as `"Dm9@3"` with a `voicing`. For very large structures, a small local script can generate the JSON. Keep note starts in beats. A hit at time T seconds goes at beat T × bpm / 60. For a seamless loop, fit the phrase exactly to its beat count and set `loop` to true. Leave room for the final decay on a finite cue.
4. Locate `scripts/render.mjs` relative to **this SKILL.md**. In the following command replace SKILL_DIR with that absolute directory. Use the user's output path for both files.

```sh
node "SKILL_DIR/scripts/render.mjs" "cue.json" "cue.wav"
```

5. Read the JSON report. Verify duration, `lufs` against the target, and `limiterDb` (above about 6 dB means the loudest hits are squashed). Treat every entry in `warnings` as a problem a listener would hear: out-of-range notes, muddy low intervals, buried parts, unintended silence, boomy or dull balance. Fix it, or confirm it is intended. Correct score errors, render again and verify. Use fresh filenames or `--force` for your own disposable drafts. The supplied renderer preserves existing outputs by default.
6. Return links or paths to the WAV and editable score, with duration and a useful listening cue. Describe any unverified listening claims honestly. If another format is requested, use an already-installed local encoder if available. WAV is the lossless, dependency-free default and best for sample-accurate looping.

## Working arrangements

Open only the examples relevant to the request. Each renders directly with the same command. Every style card also ends with a short starter score.

- [Night Shift](assets/night-shift.json) is a 64-second deep-house track built from `sections` and `form`. It runs intro, groove, breakdown, drop and outro, with filter-sweep automation, sidechain ducking, a snare-roll build and smooth-voiced chord stabs.
- [Window Seat](assets/lofi.json) uses swung drums, syncopated electric piano and a changing melody in a 24-second loop.
- [Arcade Orbit](assets/electronic.json) uses transposed patterns, offbeat bass and a square-wave hook in a 7.5-second game loop.
- [First Light](assets/first-light.json) is a 96-second cinematic arrangement with strings, brass, piano, toms, a custom short bow patch and a quiet ending. Its large event list is useful for detailed orchestration.
