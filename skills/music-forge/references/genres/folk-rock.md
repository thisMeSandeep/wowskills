# Folk, acoustic, indie and rock

**Feel:** 70–130 BPM in 4/4, or 6/8 (a bar is 3 beats with accents at 0 and 1.5). Played, not programmed: `humanize` 0.4–0.6, strummed chords and dynamic swells.

**Form (bars):** intro 4 (guitar alone), verse 8–16, chorus 8, verse, chorus, bridge 8 (new chord, half the drums), chorus ×2, outro 4 ending on a ringing tonic chord.

**Guitar chords:** write real open-position shapes as note arrays rather than chord symbols, because guitars voice chords this way:

| Chord | Notes |
| --- | --- |
| G | `["G2","B2","D3","G3","B3","G4"]` |
| C | `["C3","E3","G3","C4","E4"]` |
| D | `["D3","A3","D4","F#4"]` |
| Em | `["E2","B2","E3","G3","B3","E4"]` |
| Am | `["A2","E3","A3","C4","E4"]` |
| E | `["E2","B2","E3","G#3","B3","E4"]` |
| F | `["F2","C3","F3","A3","C4","F4"]` |
| Cadd9 | `["C3","E3","G3","D4","G4"]` |
| Dsus4 | `["D3","A3","D4","G4"]` |
| E5 (power chord) | `["E2","B2","E3"]` |
| A5 (power chord) | `["A2","E3","A3"]` |

Open shapes put a third low (G2+B2). That is the authentic guitar sound, and the renderer does not warn about low intervals between plucked strings.

**Strumming:** use two `guitar` tracks. Down-strokes get `"strum":0.02` on the main beats. Up-strokes get `"strum":-0.015` at velocity 0.5–0.7 on the offbeats. A classic pattern per bar is D at 0, D at 1, U at 1.5, U at 2.5, D at 3, U at 3.5. Let some strums ring (1–2 beats) and choke others (0.4 beat).

**Fingerpicking:** a Travis pattern, with the bass alternating root and fifth on beats 0, 1, 2 and 3 while melody notes fall on the offbeats. Arpeggiate with `harp` or `guitar` using explicit notes.

**Rock:** power chords at 8th-note lengths of 0.4 (palm-muted) on a driven custom string: `{"model":"string","decay":0.6,"damping":0.5,"pick":0.12,"drive":0.6}`, with track `eq` `[[2500,3]]`. Drums: kick at 0 and 2.5, snare at 1 and 3, `ride` or `hat` in 8ths, `crash` at section starts, and tom fills.

**Harmony:**
- `G C Em D`
- `C G Am F`
- `D A Bm G`
- Mixolydian rock `G F C G`
- Minor folk `Am G F E` (Andalusian), `Em C G D`

**Melody:** `flute`, `harp`, `piano`, `organ` or `lead`. Use simple stepwise tunes from the major pentatonic, and a chorus melody with long held notes.

**Mix:**

| Track | gain | pan | Other |
| --- | --- | --- | --- |
| guitars | 0.3 | ±0.3 | `highpass` 90 |
| bass | 0.3 | | |
| kick | 0.45 | | |
| snare | 0.3 | | `room` 0.8 |
| shaker | 0.12 | | |
| melody | 0.25 | | |

Use `room` 0.25–0.3 and `master` −13.

**Pitfalls:** robotic strums with no velocity variation; chord symbols voiced like piano clusters; too much reverb on the guitar; bass doubling every guitar root in the same octave.

```json
{
  "title": "Folk starter", "bpm": 96, "beats": 36, "seed": 6, "humanize": 0.45, "room": 0.26, "master": -13,
  "tracks": [
    {"instrument":"guitar","gain":0.3,"pan":-0.25,"strum":0.02,"highpass":90,"notes":[
      [0,["G2","B2","D3","G3","B3","G4"],1],[1,["G2","B2","D3","G3","B3","G4"],0.5],[3,["G2","B2","D3","G3","B3","G4"],0.5],
      [4,["C3","E3","G3","C4","E4"],1],[5,["C3","E3","G3","C4","E4"],0.5],[7,["C3","E3","G3","C4","E4"],0.5],
      [8,["E2","B2","E3","G3","B3","E4"],1],[9,["E2","B2","E3","G3","B3","E4"],0.5],[11,["E2","B2","E3","G3","B3","E4"],0.5],
      [12,["D3","A3","D4","F#4"],1],[13,["D3","A3","D4","F#4"],0.5],[15,["D3","A3","D4","F#4"],0.5]],"repeat":2,"every":16},
    {"instrument":"guitar","gain":0.22,"pan":0.25,"strum":-0.015,"highpass":90,"notes":[
      [1.5,["G3","B3","G4"],0.5,0.6],[2.5,["G3","B3","G4"],0.5,0.55],[3.5,["G3","B3","G4"],0.5,0.6],
      [5.5,["G3","C4","E4"],0.5,0.6],[6.5,["G3","C4","E4"],0.5,0.55],[7.5,["G3","C4","E4"],0.5,0.6],
      [9.5,["G3","B3","E4"],0.5,0.6],[10.5,["G3","B3","E4"],0.5,0.55],[11.5,["G3","B3","E4"],0.5,0.6],
      [13.5,["A3","D4","F#4"],0.5,0.6],[14.5,["A3","D4","F#4"],0.5,0.55],[15.5,["A3","D4","F#4"],0.5,0.6]],"repeat":2,"every":16},
    {"instrument":"bass","gain":0.28,"notes":[[0,"G1",1.5],[2,"D2",1.5],[4,"C2",1.5],[6,"G1",1.5],[8,"E1",1.5],[10,"B1",1.5],[12,"D2",1.5],[14,"A1",1],[15,"F#1",1]],"repeat":2,"every":16},
    {"instrument":"shaker","gain":0.12,"pan":0.35,"notes":[0,[0.5,"x",null,0.6],1,[1.5,"x",null,0.6],2,[2.5,"x",null,0.6],3,[3.5,"x",null,0.6]],"repeat":8,"every":4},
    {"instrument":"kick","gain":0.4,"notes":[0,2.5],"repeat":8,"every":4,"at":0},
    {"instrument":"rim","gain":0.22,"notes":[1,3],"repeat":8,"every":4},
    {"instrument":"flute","gain":0.24,"at":16,"notes":[[0,"D5",1.5],[1.5,"B4",0.5],[2,"D5",1],[3,"E5",1],[4,"G5",2],[6,"E5",1],[7,"D5",1],[8,"B4",1.5],[9.5,"A4",0.5],[10,"G4",2],[12,"A4",1],[13,"B4",1],[14,"A4",2]]},
    {"instrument":"guitar","gain":0.32,"strum":0.03,"notes":[[32,["G2","B2","D3","G3","B3","G4"],4]]}
  ]
}
```
