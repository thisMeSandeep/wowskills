---
name: music-forge
description: Compose and render original instrumental music offline from a brief. Use for cinematic scores, beats, electronic or lo-fi tracks, game loops, ambient beds, jingles, custom synth sounds, or revisions to a Music Forge score. Delivers an editable JSON arrangement and a stereo WAV using only Node.js.
---

# Music Forge

Compose the music yourself. The bundled renderer turns your notes into audio locally using Node.js 18+ and built-in modules. It needs no network, credentials, samples, browser, npm install or DAW. The voices are synthesized. Explain that limitation when someone requests recorded instruments or sung lyrics.

## Turn the brief into a score

1. Identify the use, duration, mood, requested style, and any loop or cue points. Choose missing musical details and proceed. For a revision, keep the source and change just the requested parts.
2. Read [the score format](references/score.md) for exact syntax. For help with arrangement, consult [the composition guide](references/composition.md). Choose a motif, voicing, bass movement and rhythmic feel for this brief. Write an original arrangement. Use a custom harmonic patch for colors beyond the built-in instruments.
3. Write a JSON score in the user's output directory. Work outside the installed skill folder. For nontrivial structures, a small local script can generate the JSON. Keep note starts in beats. A hit at time T seconds goes at beat T × bpm / 60. For a seamless loop, fit the phrase exactly to its beat count and set `loop` to true. Leave room for the final decay on a finite cue.
4. Locate `scripts/render.mjs` relative to **this SKILL.md**. In the following command replace SKILL_DIR with that absolute directory. Use the user's output path for both files.

```sh
node "SKILL_DIR/scripts/render.mjs" "cue.json" "cue.wav"
```

5. Read the JSON report. Verify duration, stereo, mix level, and intended transitions. For loops, inspect the seam relative to adjacent samples and audition repeated playback when available. Correct score errors or accidental silence, render again and verify. Use fresh filenames or `--force` for your own disposable drafts. The supplied renderer preserves existing outputs by default.
6. Return links or paths to the WAV and editable score, with duration and a useful listening cue. Describe any unverified listening claims honestly. If another format is requested, use an already-installed local encoder if available. WAV is the lossless, dependency-free default and best for sample-accurate looping.

## Working arrangements

Open only the examples relevant to the request. Each renders directly with the same command.

- [Window Seat](assets/lofi.json) uses swung drums, syncopated electric piano and a changing melody in a 24-second loop.
- [Arcade Orbit](assets/electronic.json) uses transposed patterns, offbeat bass and a square-wave hook in a 7.5-second game loop.
- [First Light](assets/first-light.json) is a 96-second cinematic arrangement with strings, brass, piano, toms, a custom short bow patch and a quiet ending. Its large event list is useful for detailed orchestration.
