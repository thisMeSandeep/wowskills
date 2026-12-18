# House, techno and dance

**Feel:**

| Style | BPM | Feel |
| --- | --- | --- |
| Deep house | 118–124 | Warm |
| House | 120–128 | |
| Tech house | 124–128 | Drier, bass-led |
| Techno | 125–140 | Darker, hypnotic, fewer chords |

The kick is relentless and straight, and the groove lives in the offbeats and shuffle (`{"amount":0.04,"grid":0.25}` on hats and percussion only).

**Form:** phrases of 8, 16 or 32 bars, with a change at every phrase. A typical track runs intro (drums, 16–32 bars), groove (+bass, chords), breakdown (no kick, pads, `rise`, 8–16 bars), drop (everything, 32 bars), outro (strip back to drums). For a short piece, use 8-bar blocks: intro 8, groove 8, break 8, drop 16, outro 8.

**Drums (one 4-beat bar):**

| Part | Hits |
| --- | --- |
| kick | 0, 1, 2, 3. Tight: `"humanize": 0` |
| clap | 1, 3 |
| hat | 0.5, 1.5, 2.5, 3.5. Add `openhat` on the same offbeats in the drop |
| shaker | Every 0.25, velocities 0.9/0.5/0.7/0.5 |
| ride | Every beat in the drop, quiet |

**Bass:** offbeat roots (0.5, 1.5, 2.5, 3.5) at 0.35-beat length, or a syncopated riff that leaves the kick alone. Set `duck` 0.5–0.7 on bass, pads and chords for the pump.

**Chords:** short stabs on syncopated offbeats, such as 0.5, 1.75 and 3 at 0.3–0.4 beat, on `keys`, `organ`, `pluck` or a custom patch. Minor sevenths and ninths for deep house.
- `Am9@3 Fmaj9@2 Dm9@3 Em7@3`
- `Fm9@3 Ebmaj7@3 Dbmaj9@3 C7sus4@3`
- `Cm9@3 Fm9@3` (vamp)
- `Gm7@2 C9@2 Fmaj7@2 Dm9@3`

**Builds:** `automate` a `lowpass` on chords or the whole music bus from about 400 to 12000 Hz over 8–16 bars. Add a `rise` over the last 8 bars, a snare roll (0.5 → 0.25 → 0.125 spacing with rising velocity), drop the kick for the last bar, then put a `crash` on the downbeat of the drop.

**Mix:**

| Track | gain | Other |
| --- | --- | --- |
| kick | 0.65 | |
| clap | 0.3 | `room` 0.6 |
| hats | 0.15–0.2 | Panned ±0.2 |
| bass | 0.35 | `duck` 0.6 |
| chords | 0.25 | `duck` 0.5, `highpass` 200, `echo` 0.6 |
| pad | 0.15 | `duck` 0.7 |

Use `master` −9 to −10 and `glue` 0.3.

**Pitfalls:** a bass note sitting on the kick; no change for 16+ bars; chords too long and washy; a missing sidechain.

```json
{
  "title": "House starter", "bpm": 124, "beats": 32, "loop": true, "seed": 3,
  "room": {"mix": 0.22, "decay": 1.6}, "echo": {"mix": 0.12, "beats": 0.75, "feedback": 0.35},
  "master": {"loudness": -10, "glue": 0.3},
  "patterns": {
    "stab": [[0.5,"Am9@3",0.35],[1.75,"Am9@3",0.3],[3,"Am9@3",0.35],[4.5,"Fmaj9@2",0.35],[5.75,"Fmaj9@2",0.3],[7,"Fmaj9@2",0.35],
             [8.5,"Dm9@3",0.35],[9.75,"Dm9@3",0.3],[11,"Dm9@3",0.35],[12.5,"Em7@3",0.35],[13.75,"Em7@3",0.3],[15,"Em7@3",0.35]],
    "bass": [[0.5,"A1",0.35],[1.5,"A1",0.35],[2.5,"A2",0.3],[3.5,"A1",0.35],[4.5,"F1",0.35],[5.5,"F1",0.35],[6.5,"F2",0.3],[7.5,"F1",0.35],
             [8.5,"D2",0.35],[9.5,"D2",0.35],[10.5,"D2",0.3],[11.5,"A1",0.35],[12.5,"E2",0.35],[13.5,"E2",0.35],[14.5,"E1",0.3],[15.5,"G#1",0.35]]
  },
  "tracks": [
    {"instrument":"kick","gain":0.65,"humanize":0,"notes":[0,1,2,3],"repeat":8,"every":4},
    {"instrument":"clap","gain":0.3,"notes":[1,3],"repeat":8,"every":4},
    {"instrument":"hat","gain":0.18,"pan":0.2,"notes":[0.5,1.5,2.5,3.5],"repeat":8,"every":4},
    {"instrument":"shaker","gain":0.1,"pan":-0.25,"swing":{"amount":0.04,"grid":0.25},"notes":[0,[0.25,"x",null,0.5],[0.5,"x",null,0.7],[0.75,"x",null,0.5]],"repeat":32,"every":1},
    {"instrument":"bass","gain":0.35,"duck":0.6,"notes":"bass","repeat":2,"every":16},
    {"instrument":"keys","gain":0.26,"voicing":"smooth","root":false,"duck":0.5,"highpass":200,"echo":0.6,"notes":"stab","repeat":2,"every":16,
     "automate":{"lowpass":[[0,500],[16,9000],[32,9000]]}},
    {"instrument":"pad","gain":0.13,"duck":0.7,"highpass":250,"voicing":"smooth","root":false,"notes":[[16,"Am9@3",4],[20,"Fmaj9@2",4],[24,"Dm9@3",4],[28,"Em7@3",4]]},
    {"instrument":"crash","gain":0.18,"notes":[0]}
  ]
}
```
