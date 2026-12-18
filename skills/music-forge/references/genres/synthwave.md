# Synthwave, retrowave and 80s pop

**Feel:** 80–118 BPM. Driving straight eighths, big gated snares, wide chorused synths, nostalgic minor keys.

**Form:** intro 8 bars (arpeggio + pad), verse 8–16 (bass pulse + drums), chorus 8–16 (lead hook, full pads), break 8 (arpeggio alone), chorus, outro. Mark chorus downbeats with a tom fill and a `crash`.

**Drums (one 4-beat bar):**

| Part | Hits |
| --- | --- |
| kick | 0, 2 (add 2.5 for drive) |
| snare | 1, 3. `room` 1.4 with a longer room `decay` (2–3 s) for the 80s gated-room size |
| hat | Every 0.5, or 0.25 in choruses |
| tom fills | Before sections: high to low, e.g. `"D3","A2","E2"` at 3, 3.25, 3.5, 3.75 |

**Bass:** the signature is pulsing eighths on the root, alternating octaves (A1 A2 A1 A2…). Use `bass` or a custom saw patch with a short decay. Move with the chords.

**Arpeggios:** a `pluck` or `square` track with `"arpeggio":{"rate":0.25,"pattern":"up","octaves":2}` over the chord symbols. Pan it off-center with `echo` 1.

**Harmony:** Aeolian progressions with big major chords from the relative major.
- `Am@3 F@2 C@3 G@2`
- `Em@3 C@3 G@2 D@3`
- `Dm@3 Bb@2 F@2 C@3`
- `Am@3 F@2 G@2 Esus4@2`

**Lead:** `lead` (it glides between overlapping notes) or `brass`, in octave 4–5. Write long notes with expressive slides, and a hook that repeats with a variation on the 4th bar.

**Mix:**

| Track | gain | pan | Other |
| --- | --- | --- | --- |
| kick | 0.6 | | |
| snare | 0.35 | | `room` 1.4 |
| bass | 0.35 | | `duck` 0.3 |
| arpeggio | 0.15 | ±0.4 | |
| pad | 0.2 | | `highpass` 200, wide |
| lead | 0.28 | | `echo` 1 |

Global settings: `echo` 0.15 at 0.75 beat, `room` 0.3 with decay 2.4, and `master` −12.

**Pitfalls:** too fast; no stereo width; the lead buried under the pad; constant arpeggio with no breaks.

```json
{
  "title": "Synthwave starter", "bpm": 100, "beats": 32, "loop": true, "seed": 8,
  "room": {"mix": 0.3, "decay": 2.4}, "echo": {"mix": 0.15, "beats": 0.75, "feedback": 0.35},
  "master": {"loudness": -12},
  "patterns": {"pulse": [[0,"A1",0.4],[0.5,"A2",0.4],[1,"A1",0.4],[1.5,"A2",0.4],[2,"A1",0.4],[2.5,"A2",0.4],[3,"A1",0.4],[3.5,"A2",0.4]]},
  "tracks": [
    {"instrument":"kick","gain":0.6,"humanize":0,"notes":[0,2,2.5],"repeat":8,"every":4},
    {"instrument":"snare","gain":0.35,"room":1.4,"notes":[1,3],"repeat":8,"every":4},
    {"instrument":"hat","gain":0.13,"pan":0.25,"notes":[0,0.5,1,1.5,2,2.5,3,3.5],"repeat":8,"every":4},
    {"instrument":"bass","gain":0.35,"duck":0.3,"notes":"pulse","repeat":2,"every":16},
    {"instrument":"bass","gain":0.35,"duck":0.3,"notes":"pulse","transpose":-4,"at":4,"repeat":2,"every":16},
    {"instrument":"bass","gain":0.35,"duck":0.3,"notes":"pulse","transpose":3,"at":8,"repeat":2,"every":16},
    {"instrument":"bass","gain":0.35,"duck":0.3,"notes":"pulse","transpose":-2,"at":12,"repeat":2,"every":16},
    {"instrument":"pluck","gain":0.15,"pan":-0.4,"echo":1,"arpeggio":{"rate":0.25,"pattern":"up","octaves":2},
     "notes":[[0,"Am@3",4],[4,"F@3",4],[8,"C@3",4],[12,"G@3",4]],"repeat":2,"every":16},
    {"instrument":"pad","gain":0.2,"highpass":200,"voicing":"open","notes":[[0,"Am@3",4],[4,"F@2",4],[8,"C@3",4],[12,"G@2",4]],"repeat":2,"every":16},
    {"instrument":"lead","gain":0.28,"echo":1,"at":16,
     "notes":[[0,"E5",1.6],[1.5,"A5",1],[2.5,"G5",0.6],[3,"E5",1.2],[4,"F5",2.1],[6,"E5",0.6],[6.5,"C5",1.6],
              [8,"G5",1.6],[9.5,"E5",0.6],[10,"D5",0.6],[10.5,"C5",1.2],[12,"D5",1.6],[13.5,"B4",0.6],[14,"G4",1.8]]},
    {"instrument":"tom","gain":0.3,"room":1,"notes":[[31,"D3"],[31.25,"A2"],[31.5,"F2"],[31.75,"D2"]]}
  ]
}
```
