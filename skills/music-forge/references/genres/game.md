# Game music and chiptune

**Loops first.** Most game music loops: 8, 16 or 32 bars with `"loop": true`. The last bar must lead into the first: a pickup, V→I, or a drum fill landing on beat 0. Check `seamStep` and keep long reverb low (`room` ≤ 0.15) for chiptune. Master −16 to −20 so effects and dialogue sit on top.

**Moods by scene:**

| Scene | Tempo | Key and mode | Texture |
| --- | --- | --- | --- |
| Title or menu | 90–110 | Major or Lydian | Memorable hook, gentle pulse |
| Overworld | 110–140 | Major, Mixolydian | Bouncy bass, adventurous melody |
| Town | 90–110 | Major, Dorian | `marimba`, `guitar`, `flute`, light percussion |
| Dungeon or cave | 70–100 | Dorian, Phrygian | Sparse, echoing, low pulses |
| Battle | 140–170 | Harmonic minor | Driving 8ths in the bass, syncopated stabs |
| Boss | 150–180 | Diminished, chromatic | Tritone bass moves, relentless 16ths |
| Victory fanfare | 120–140 | Major, finite 3–6 s | Brass I–IV–V–I, ending on a held chord |
| Game over | 60–80 | Minor, finite | Descending line, soft fade |

**Chiptune palette:** `square` for lead and harmony (two squares a third apart, panned ±0.3). For bass, use a triangle-like custom patch, `"tri": {"harmonics":[1,0,0.111,0,0.04,0,0.02],"attack":0.002,"release":0.03}`. Drums are short noise: `hat` (length 0.05), `snare`, and `kick` tuned up (`"C3"`). For the classic fast chord arpeggio, use `"arpeggio":{"rate":0.0625,"pattern":"up"}` on a held chord symbol. Echo is the only effect.

**Orchestral or modern game palette:** see the cinematic and synthwave cards, and keep the mix lighter.

**Harmony:**
- Heroic overworld: `C@3 F@3 G@2 C@3`, `C@3 Bb@2 F@2 C@3`
- Battle: `Am@2 F@2 E@2 Am@2`, `Am@2 Dm@2 E7@2 Am@2`
- Mystery: `Dm@3 E/D@3` (Dorian, with the raised 6th), `Cm@3 Db/C@3` (Phrygian)
- Boss: `Cm@3 F#dim@3`, or a bass ostinato C–Gb

**Melody:** short, singable 2-bar motifs that repeat with variation, using clear rhythms on 8ths and 16ths. Leave gaps so it survives hundreds of repeats.

**Adaptive layers:** write intensity layers as separate tracks (base, add percussion, add melody, add full). Render the stacks separately (copy the score and drop tracks) so the game can crossfade between them.

```json
{
  "title": "Chiptune starter", "bpm": 150, "beats": 32, "loop": true, "seed": 2, "room": 0.08, "echo": {"mix": 0.12, "beats": 0.75, "feedback": 0.25},
  "master": -16,
  "patches": {"tri": {"harmonics":[1,0,0.111,0,0.04,0,0.02],"attack":0.002,"release":0.03}},
  "tracks": [
    {"instrument":"square","gain":0.2,"pan":0.15,"echo":0.6,
     "notes":[[0,"E5",0.75],[0.75,"G5",0.75],[1.5,"C6",1],[2.5,"B5",0.5],[3,"G5",1],[4,"A5",0.75],[4.75,"F5",0.75],[5.5,"A5",0.5],[6,"C6",1.5],[7.5,"B5",0.5],
              [8,"G5",0.75],[8.75,"E5",0.75],[9.5,"G5",0.5],[10,"D5",1],[11,"F5",0.5],[11.5,"E5",0.5],[12,"D5",1],[13,"B4",1],[14,"G4",1],[15,"B4",0.5],[15.5,"D5",0.5]],
     "repeat":2,"every":16},
    {"instrument":"square","gain":0.1,"pan":-0.3,"arpeggio":{"rate":0.0625,"pattern":"up"},
     "notes":[[0,"C@4",4],[4,"F@4",4],[8,"C@4",4],[12,"G@3",4]],"repeat":2,"every":16},
    {"instrument":"tri","gain":0.32,"notes":[[0,"C3",0.4],[0.5,"C3",0.4],[1,"G2",0.4],[1.5,"C3",0.4],[2,"E3",0.4],[2.5,"C3",0.4],[3,"G2",0.4],[3.5,"B2",0.4]],"repeat":2,"every":16},
    {"instrument":"tri","gain":0.32,"at":4,"notes":[[0,"F2",0.4],[0.5,"F2",0.4],[1,"C3",0.4],[1.5,"F2",0.4],[2,"A2",0.4],[2.5,"F2",0.4],[3,"C3",0.4],[3.5,"A2",0.4]],"repeat":2,"every":16},
    {"instrument":"tri","gain":0.32,"at":8,"notes":[[0,"C3",0.4],[0.5,"C3",0.4],[1,"G2",0.4],[1.5,"C3",0.4],[2,"E3",0.4],[2.5,"C3",0.4],[3,"G2",0.4],[3.5,"C3",0.4]],"repeat":2,"every":16},
    {"instrument":"tri","gain":0.32,"at":12,"notes":[[0,"G2",0.4],[0.5,"G2",0.4],[1,"D3",0.4],[1.5,"G2",0.4],[2,"B2",0.4],[2.5,"G2",0.4],[3,"F2",0.4],[3.5,"B2",0.4]],"repeat":2,"every":16},
    {"instrument":"kick","gain":0.45,"humanize":0,"notes":[[0,"C3"],[2,"C3"],[2.5,"C3",null,0.7]],"repeat":8,"every":4},
    {"instrument":"snare","gain":0.22,"notes":[1,3],"repeat":8,"every":4},
    {"instrument":"hat","gain":0.16,"notes":[[0,"x",0.05],[0.5,"x",0.05,0.6],[1,"x",0.05],[1.5,"x",0.05,0.6],[2,"x",0.05],[2.5,"x",0.05,0.6],[3,"x",0.05],[3.5,"x",0.05,0.6]],"repeat":8,"every":4}
  ]
}
```
