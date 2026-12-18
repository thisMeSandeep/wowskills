# Cinematic, orchestral and trailer

**Feel:** emotion over groove. Use 60–100 BPM for most cues, 120–140 for action ostinatos. Long arcs, wide dynamics, deep space: `room` 0.35–0.5 with decay 2.8–4 s and predelay 0.03.

**Forms:**
- **Emotional cue:** solo statement (piano or flute) → strings take the theme → full orchestra → quiet coda.
- **Trailer:** three acts. Act 1 is sparse and mysterious, with low pulses and single piano notes. Act 2 builds an ostinato, adds percussion and rising pitch every 4 bars. Act 3 is the full theme with brass, choir and big drums, a final hit, and a ring-out.
- **Action:** a constant 8th or 16th ostinato with accents shifting every bar, brass stabs, and toms on syncopations.

**Orchestration by register:**

| Section | Voice | Range | Role |
| --- | --- | --- | --- |
| Basses | `bass` (softened) or `strings` | C1–C3 | Roots, pedals |
| Cellos | `strings` | C2–C4 | Bass line, warm countermelody |
| Violas | `strings` | C3–C5 | Inner harmony |
| Violins | `strings`, custom spiccato for ostinatos | G3–C7 | Melody, shimmer |
| Horns | `brass` | F2–F5 | Noble theme, swells. Velocity 1.2–1.6 for full |
| Trumpets | `brass` | F3–C6 | Heroic fanfares |
| Woodwinds | `flute` | C4–C7 | Solo lines, ornaments |
| Choir | `choir` | C3–C5 | Epic pads, chant |
| Percussion | `tom` low (`"A1"`–`"D2"`) for taiko, `crash`, `rise` | | |
| Color | `harp`, `bell`, `marimba`, `piano` | | |

Double melodies in octaves for power. Put sustained chords in strings or brass, never both at full level in the same register.

**Harmony:**

| Mood | Chords |
| --- | --- |
| Heroic | `C@3 G@2 Am@2 F@2`; Mixolydian `C@3 Bb@2 F@2 C@3` |
| Epic minor | `Dm@2 Bb@2 F@2 C@3`, `Am@2 F@2 C@3 G@2` |
| Wonder | Lydian `C@3 D/C@3`; chromatic mediants `C@3 E@2 Ab@2 C@3` |
| Sad | `Am@2 Fmaj7@2 C@3 G/B@2`, `Dm@2 Gm/D@3 A/C#@2 Dm@2` |
| Suspense | Pedal on one bass note, with clusters, tritones and sus chords above it |
| Resolution | IV–I (plagal), or bVI–bVII–I (`Ab@2 Bb@2 C@3`) |

**Writing techniques:**
- **Ostinato:** 8th or 16th repeated notes or a short arpeggio in strings, using a custom short patch:

  ```json
  "spiccato": {"harmonics":[1,0.47,0.35,0.27,0.21,0.16,0.13,0.1],"attack":0.025,"release":0.18,"decay":0.19}
  ```

  Accent the first of each group (velocity 1.1 vs 0.7).
- **Swells:** brass or strings notes with velocity rising across repeated notes, or `automate` `gain` from 0.2 to 1 over 4–8 beats.
- **Hits:** low tom + crash + a short brass chord together at velocity 1.6, preceded by half a beat of silence.
- **Tension risers:** `rise` over 4–8 beats, and string tremolo (repeated notes at 0.125 beat) climbing in pitch.
- **Space:** let the last note ring for 4–8 beats. Silence is a tool.

**Mix:**

| Track | gain | Other |
| --- | --- | --- |
| strings | 0.25–0.35 | |
| brass | 0.25 | |
| choir | 0.18 | |
| low toms | 0.5 | `room` 0.8 |
| piano | 0.3 | |

Use `master` −16 for score cues (dynamics matter), or −12 for trailers.

**Pitfalls:** everything loud all the time; muddy low chords (keep the lowest two notes an octave or fifth apart); no melody; rhythmic grid too obvious (use `humanize` 0.3 on strings and brass).

```json
{
  "title": "Cinematic starter", "bpm": 76, "beats": 36, "seed": 4,
  "room": {"mix": 0.42, "decay": 3.4, "predelay": 0.03}, "humanize": 0.3, "master": -16,
  "patches": {"spiccato": {"harmonics":[1,0.47,0.35,0.27,0.21,0.16,0.13,0.1],"attack":0.025,"release":0.18,"decay":0.19}},
  "tracks": [
    {"instrument":"strings","gain":0.3,"notes":[[0,"D2",8],[8,"Bb1",8],[16,"F2",8],[24,"C2",4],[28,"D2",8]]},
    {"instrument":"strings","gain":0.24,"pan":-0.2,"voicing":"open","root":false,"notes":[[0,"Dm@3",8],[8,"Bb@2",8],[16,"F@3",8],[24,"C@3",4],[28,"Dm@3",8]]},
    {"instrument":"spiccato","gain":0.22,"pan":0.25,"at":8,
     "notes":[[0,"D4",0.5,1.1],[0.5,"F4",0.5,0.7],[1,"D4",0.5,0.8],[1.5,"F4",0.5,0.7],[2,"D4",0.5,1.1],[2.5,"F4",0.5,0.7],[3,"D4",0.5,0.8],[3.5,"Bb4",0.5,0.7]],"repeat":5,"every":4},
    {"instrument":"piano","gain":0.3,"notes":[[0,"A4",1.5],[1.5,"D5",0.5],[2,"E5",2],[4,"F5",1.5],[5.5,"E5",0.5],[6,"D5",2]]},
    {"instrument":"brass","gain":0.26,"at":16,"notes":[[0,"A3",3,0.8],[3,"C4",1,1],[4,"F4",4,1.2],[8,"E4",3,1.3],[11,"E4",1,1.2],[12,"F4",4,1.5]]},
    {"instrument":"choir","gain":0.16,"notes":[[16,"F@3",8],[24,"C@3",4]]},
    {"instrument":"rise","gain":0.25,"notes":[[20,"x",8]]},
    {"instrument":"tom","gain":0.5,"room":0.8,"notes":[[24,"A1",null,1.4],[25.5,"A1",null,0.8],[26,"A1",null,1],[27,"D2",null,1.2],[27.5,"D2",null,1.3]]},
    {"instrument":"crash","gain":0.25,"notes":[28]},
    {"instrument":"tom","gain":0.6,"room":0.9,"notes":[[28,"D1",null,1.6]]}
  ]
}
```
