# Hip-hop and trap

**Feel:**
- **Trap:** 130–160 BPM felt in half time. Straight sixteenths with fast hat rolls. Dark, sparse and heavy.
- **Boom bap:** 85–95 BPM with swung sixteenths (`{"amount":0.07,"grid":0.25}`), dusty, sample-like chords.

**Form (in bars of 4 beats):** intro 4–8 (melody alone, filtered), hook 8, verse 16, hook 8, verse 16, hook 8, outro 4. Instrumentals often go intro 4, A 8, B 8, A 8, outro 4. Change the hat pattern or drop the 808 for a bar to mark each section.

**Trap drums (one 4-beat bar at 140 BPM):**

| Part | Hits |
| --- | --- |
| kick | 0, 0.75 or 1.5, 2.5; vary per bar |
| clap or snare | 2 (the half-time backbeat), often both layered |
| hat | Every 0.5 as the base. Rolls of 0.25, 0.125, or triplets at 1/6 beat (0.1667) in the last beat of a bar, with velocity rising 0.5→1 |
| openhat | One per bar or two, e.g. at 3.5 |

**Boom bap drums:** kick at 0, 1.75 and 2.5; snare at 1 and 3; hats every 0.5 with ghost notes; humanize 0.25.

**808:** use `808`, which glides when notes overlap. It follows the kick rhythm, playing the root on beat 0. Slide up an octave or down a fifth at bar ends by overlapping the next note by 0.25 beat. Keep notes between C1 and C3 and in the song's key. Leave rests: the 808 and kick together carry the low end. Set the kick's pitch to the key's root (e.g. `"C2"`) for a tuned low end.

**Harmony:** minor keys, two to four chords, often just a two-chord vamp. Harmonic minor gives a dark major V.
- `Cm@3 Ab@2 Fm@2 G@2`
- `Am@2 F@2` (vamp)
- `Fm@2 Db@2 Bbm@2 C@2`
- `Ebm@2 B@2 Gb@2 Db@2`

**Melody:** a 1–2 bar motif on `bell`, `pluck`, `flute`, `choir` or `marimba`, repeated with small changes. Use minor pentatonic or harmonic minor (raised 7th over V). Leave the middle register open for a rapper or vocal.

**Mix:**

| Track | gain | pan | Other |
| --- | --- | --- | --- |
| kick | 0.55 | 0 | `humanize` 0 |
| 808 | 0.4 | 0 | |
| clap | 0.35 | 0 | |
| hat | 0.18 | 0.2 | `humanize` 0 |
| melody | 0.25 | ±0.2 | `room` 1, `echo` 0.5 |
| pad or choir | 0.15 | 0 | `highpass` 250 |

Use `master` −9 to −10 for trap and −12 for boom bap.

**Pitfalls:** an 808 out of key with the melody; a busy 808 and busy melody at once; rolls on every bar; too much reverb on drums.

```json
{
  "title": "Trap starter", "bpm": 140, "beats": 16, "loop": true, "seed": 21, "room": 0.2,
  "master": {"loudness": -10},
  "tracks": [
    {"instrument":"bell","gain":0.22,"pan":-0.15,"echo":0.6,
     "notes":[[0,"G5",0.5],[0.5,"Eb5",0.5],[1,"C5",1],[2.5,"D5",0.5],[3,"Eb5",1],[4,"G5",0.5],[4.5,"Ab5",0.5],[5,"G5",1],[6.5,"F5",0.5],[7,"Eb5",1],
              [8,"G5",0.5],[8.5,"Eb5",0.5],[9,"C5",1],[10.5,"D5",0.5],[11,"Eb5",1],[12,"B4",0.5],[12.5,"D5",0.5],[13,"F5",1],[14.5,"D5",0.5],[15,"B4",1]]},
    {"instrument":"choir","gain":0.14,"highpass":250,"notes":[[0,"Cm@4",4],[4,"Ab@3",4],[8,"Fm@3",4],[12,"G@3",4]]},
    {"instrument":"808","gain":0.4,"notes":[[0,"C2",1.6],[1.5,"C2",1.2],[2.5,"G1",1.6],[4,"Ab1",2.6],[6.5,"Ab2",0.75],[7,"Eb2",1],[8,"F1",2.6],[10.5,"F1",1],[12,"G1",2.6],[14.5,"G2",0.75],[15,"B1",1]]},
    {"instrument":"kick","gain":0.55,"humanize":0,"notes":[0,1.5,2.5],"repeat":4,"every":4},
    {"instrument":"clap","gain":0.35,"notes":[2],"repeat":4,"every":4},
    {"instrument":"hat","gain":0.18,"pan":0.2,"humanize":0,"notes":[0,0.5,1,1.5,2,2.5,3,3.5],"repeat":3,"every":4},
    {"instrument":"hat","gain":0.18,"pan":0.2,"humanize":0,"at":12,
     "notes":[0,0.5,1,1.5,2,2.5,[3,"x",null,0.5],[3.1667,"x",null,0.6],[3.3333,"x",null,0.7],[3.5,"x",null,0.8],[3.625,"x",null,0.85],[3.75,"x",null,0.9],[3.875,"x",null,1]]},
    {"instrument":"openhat","gain":0.12,"pan":-0.2,"notes":[[3.5,"x",0.5]],"repeat":2,"every":8,"at":4}
  ]
}
```
