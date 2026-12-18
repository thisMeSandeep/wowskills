# Ambient, meditation and soundscape

**Feel:** time is felt, not counted. Use 50–80 BPM as a grid, with notes of 8–32 beats that overlap. There is no backbeat. Movement comes from slowly changing inner voices, filter drift and sparse events. Space is part of the instrument: `room` 0.4–0.6 with decay 5–9 s and predelay 0.04–0.06, plus a feedback `echo` (0.15–0.25, feedback 0.5).

**Form:** gradual arcs instead of sections. Fade in over 8–16 beats (`automate` `gain`), add layers one by one every 16–32 beats, reach a gentle peak, then thin out. For loops, use 32–64 beats so the cycle doesn't jump out.

**Harmony:** static or very slow, one chord every 8–16 beats. Lydian and major-7 colors float, sus2 and add9 open space, and pedal tones ground the piece.
- `Dmaj9@3 E/D@3 Bm9@2 Gmaj7#11@2`
- `Cadd9@3 Fmaj7#11@2` (two-chord drift)
- `Am9@2 Fmaj7@2` (melancholy)
- Quartal stacks written as notes, e.g. `["D3","G3","C4","F4"]`

**Layers:**
- **Bed:** `pad` or `strings` with a slow `automate` `lowpass` drift (600 → 2500 → 900 Hz), or `choir` for human warmth.
- **Sparkle:** `bell`, `harp`, `marimba` or `keys` notes from the scale at irregular beats (e.g. 3.25, 9.75, 14.5). Give each part its own cycle length, such as a 7-beat and an 11-beat repeat over a 32-beat pad loop, so the layers drift in and out of alignment.
- **Air:** `wind` events of 8–16 beats at low gain.
- **Low anchor:** `sub` or `strings` on the root, very soft.

**Mix:**

| Track | gain | Other |
| --- | --- | --- |
| pad | 0.25 | `highpass` 120 |
| bells | 0.12–0.18 | `room` 1.4, `echo` 1, panned ±0.4 |
| wind | 0.1 | |
| sub | 0.15 | |

Use `master` −18 for listening, −22 to −24 for sleep or under speech.

**Pitfalls:** grid-locked events; bright pads; too many events per bar; no change for minutes (fatigue); thirds in the low register.

```json
{
  "title": "Ambient starter", "bpm": 60, "beats": 64, "loop": true, "seed": 17,
  "room": {"mix": 0.5, "decay": 7, "predelay": 0.05, "tone": 0.4}, "echo": {"mix": 0.2, "beats": 1.5, "feedback": 0.5, "tone": 0.35},
  "master": -18,
  "tracks": [
    {"instrument":"pad","gain":0.26,"highpass":120,"voicing":"smooth","notes":[[0,"Dmaj9@3",16],[16,"E/D@3",16],[32,"Bm9@2",16],[48,"Gmaj7#11@2",16]],
     "automate":{"lowpass":[[0,700],[24,2600],[48,900],[64,700]]}},
    {"instrument":"sub","gain":0.14,"notes":[[0,"D2",16],[16,"D2",16],[32,"B1",16],[48,"G1",16]]},
    {"instrument":"bell","gain":0.15,"pan":0.35,"room":1.4,"echo":1,"notes":[[1.25,"F#5",2],[3.75,"C#6",2],[5.5,"A5",3]],"repeat":9,"every":7},
    {"instrument":"harp","gain":0.16,"pan":-0.35,"room":1.3,"notes":[[2.5,"E4",3],[4,"B4",3],[7.25,"F#4",4]],"repeat":5,"every":11},
    {"instrument":"wind","gain":0.1,"notes":[[0,"x",16],[24,"x",20],[44,"x",16]]}
  ]
}
```
