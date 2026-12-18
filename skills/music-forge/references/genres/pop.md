# Pop, EDM-pop and upbeat commercial

**Feel:** 95–128 BPM (100–110 for mid-tempo, 120–128 for dance-pop). Clear, bright, hook-driven, with a strong backbeat. For instrumental and commercial use, a lead synth, piano or pluck carries the "vocal" topline.

**Form (bars):** intro 4–8, verse 8, pre-chorus 4, chorus 8, verse 8, pre 4, chorus 8, bridge 8, final chorus 8–16 (often `"transpose": 1` or 2 in the form), outro 4. For a 30–60 s ad or background cue: intro 2, A 8, B 8, A' 8, button ending (a single hit on the tonic plus a crash).

**Energy:**

| Section | What plays |
| --- | --- |
| Verse | Kick, bass and one harmonic part, sparse |
| Pre-chorus | Add a snare build, a `lowpass` sweep and a `rise`. Change chords faster |
| Chorus | Full drums with `clap` on 1 and 3, open hats, a wide pad, the hook an octave up, a `crash` on beat 0 |
| Bridge | New chords (start on IV or vi), drums half out |

**Drums (one 4-beat bar):**

| Part | Hits |
| --- | --- |
| kick | 0, 2 (pop), or 0, 1, 2, 3 (dance-pop) |
| snare or clap | 1, 3 |
| hat | 8ths. In choruses add `openhat` on the offbeat (0.5, 2.5) |

**Bass:** roots in steady eighths or quarters. Move by step into chord changes and follow the kick.

**Harmony:** diatonic four-chord loops; let the chorus use the same progression with more weight, or a contrasting one.
- `C@3 G@2 Am@2 F@2` (I–V–vi–IV)
- `Am@2 F@2 C@3 G@2` (vi–IV–I–V)
- `F@2 G@2 Em@2 Am@2` (IV–V–iii–vi, pre-chorus lift)
- `C@3 Em@2 F@2 Fm@2` (borrowed iv, bittersweet)
- `Dm7@3 G7sus4@2 C@3` (pre-chorus into chorus)

**Hook:** the chorus melody repeats one rhythmic cell 2–3 times and lands on a long note. It sits higher than the verse. The verse melody is more syllabic and lower. Pentatonic keeps it singable.

**Mix:**

| Track | gain | pan | Other |
| --- | --- | --- | --- |
| kick | 0.6 | | |
| clap or snare | 0.35 | | |
| bass | 0.35 | | |
| piano or keys | 0.3 | | `highpass` 120 |
| pad | 0.18 | | |
| pluck | 0.2 | ±0.3 | |
| lead | 0.3 | | `echo` 0.8 |

Use `master` −10 to −12 (dance-pop −9).

**Pitfalls:** the chorus not bigger than the verse; a hook with too many notes; every part playing all the time; no ending (use a button or a ring-out).

```json
{
  "title": "Pop starter", "bpm": 112, "seed": 12, "room": 0.22, "echo": {"mix": 0.12, "beats": 0.75}, "master": -11,
  "sections": {
    "verse": {"beats": 16, "tracks": [
      {"instrument":"piano","gain":0.3,"highpass":120,"voicing":"smooth","root":false,"notes":[[0,"C@3",1.5],[1.5,"C@3",2.5],[4,"G@2",1.5],[5.5,"G@2",2.5],[8,"Am@2",1.5],[9.5,"Am@2",2.5],[12,"F@2",1.5],[13.5,"F@2",2.5]]},
      {"instrument":"bass","gain":0.33,"notes":[[0,"C2",1.5],[1.5,"C2",2],[4,"G1",1.5],[5.5,"G1",2],[8,"A1",1.5],[9.5,"A1",2],[12,"F1",1.5],[13.5,"F1",2]]},
      {"instrument":"kick","gain":0.55,"notes":[0,2],"repeat":4,"every":4},
      {"instrument":"hat","gain":0.13,"pan":0.2,"notes":[0,0.5,1,1.5,2,2.5,3,3.5],"repeat":4,"every":4},
      {"instrument":"pluck","gain":0.24,"pan":-0.2,"notes":[[0.5,"E4",0.5],[1,"G4",0.5],[1.5,"A4",1],[4.5,"D4",0.5],[5,"G4",0.5],[5.5,"B4",1],[8.5,"C5",0.5],[9,"B4",0.5],[9.5,"A4",1],[12.5,"A4",0.5],[13,"G4",0.5],[13.5,"F4",1.5]]}
    ]},
    "chorus": {"beats": 16, "tracks": [
      {"instrument":"pad","gain":0.18,"voicing":"open","notes":[[0,"C@3",4],[4,"G@2",4],[8,"Am@2",4],[12,"F@2",4]]},
      {"instrument":"piano","gain":0.28,"highpass":120,"voicing":"smooth","root":false,"notes":[[0,"C@3",0.9],[1,"C@3",0.9],[2,"C@3",0.9],[3,"C@3",0.9],[4,"G@2",0.9],[5,"G@2",0.9],[6,"G@2",0.9],[7,"G@2",0.9],[8,"Am@2",0.9],[9,"Am@2",0.9],[10,"Am@2",0.9],[11,"Am@2",0.9],[12,"F@2",0.9],[13,"F@2",0.9],[14,"F@2",0.9],[15,"F@2",0.9]]},
      {"instrument":"bass","gain":0.35,"notes":[[0,"C2",0.45],[0.5,"C2",0.45],[1,"C2",0.45],[1.5,"C3",0.45],[2,"C2",0.45],[2.5,"C2",0.45],[3,"C2",0.45],[3.5,"D2",0.45],[4,"G1",0.45],[4.5,"G1",0.45],[5,"G1",0.45],[5.5,"G2",0.45],[6,"G1",0.45],[6.5,"G1",0.45],[7,"G1",0.45],[7.5,"G#1",0.45],[8,"A1",0.45],[8.5,"A1",0.45],[9,"A1",0.45],[9.5,"A2",0.45],[10,"A1",0.45],[10.5,"A1",0.45],[11,"A1",0.45],[11.5,"G1",0.45],[12,"F1",0.45],[12.5,"F1",0.45],[13,"F1",0.45],[13.5,"F2",0.45],[14,"F1",0.45],[14.5,"F1",0.45],[15,"G1",0.45],[15.5,"B1",0.45]]},
      {"instrument":"kick","gain":0.6,"humanize":0,"notes":[0,1,2,3],"repeat":4,"every":4},
      {"instrument":"clap","gain":0.32,"notes":[1,3],"repeat":4,"every":4},
      {"instrument":"openhat","gain":0.11,"pan":0.2,"notes":[0.5,1.5,2.5,3.5],"repeat":4,"every":4},
      {"instrument":"lead","gain":0.3,"echo":0.8,"notes":[[0,"G5",0.5],[0.5,"E5",0.5],[1,"G5",0.5],[1.5,"C6",2],[4,"B5",0.5],[4.5,"G5",0.5],[5,"B5",0.5],[5.5,"D6",2],[8,"C6",0.5],[8.5,"A5",0.5],[9,"C6",0.5],[9.5,"E6",1.5],[11,"D6",1],[12,"C6",1],[13,"A5",1],[14,"G5",2]]},
      {"instrument":"crash","gain":0.18,"notes":[0]}
    ]}
  },
  "form": ["verse", "chorus", "verse", "chorus"],
  "tracks": [{"instrument":"clap","gain":0.25,"notes":[[60,"x",null,0.6],[60.5,"x",null,0.8],[61,"x",null,1]],"room":0.9}]
}
```

The top-level clap places a fill at the end of the form. A `crash` and a held tonic chord after the last chorus would make a cleaner button ending.
