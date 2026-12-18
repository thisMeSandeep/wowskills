# Lo-fi hip-hop and chillhop

**Feel:** 70–90 BPM, behind the beat, warm and slightly dusty. Use swung sixteenths (`{"amount":0.06,"grid":0.25}`) or swung eighths (0.1), `humanize` 0.4–0.6 on keys and 0.2 on drums.

**Form:** a 4- or 8-bar loop that evolves. For a track: intro of 4–8 bars with the chords under a closed `lowpass` that opens; A section of 16 bars with drums and chords; B section of 16 bars that adds the melody and a countermelody; a break of 4–8 bars without drums; then A again and an outro that filters down.

**Drums (one 4-beat bar):**

| Part | Hits |
| --- | --- |
| kick | 0, 1.75 (velocity 0.7), 2.5 |
| snare | 1, 3. Ghosts at 2.75 and 3.75 (velocity 0.25–0.35) |
| hat | Every 0.5, velocities alternating 0.8 and 0.45. Leave a gap before the snare now and then |

**Bass:** `bass` with roots on beat 0, a fifth or octave on 2.5, and a chromatic approach note on 3.5 into the next root. Short notes (0.5–0.8 beat) keep it bouncy.

**Harmony:** seventh and ninth chords with a slow harmonic rhythm of one chord per bar, using `keys` or `piano` with `"voicing":"smooth","root":false` while the bass takes the root.
- `Dm9@3 G13@2 Cmaj9@3 A7b9@2`
- `Fmaj9@3 Em9@3 Dm9@3 Cmaj9@3`
- `Ebmaj9@3 Dm7@3 Cm9@3 Bb13@2`
- `Am9@2 D9@2 Gmaj9@2 Cmaj9@3`

**Melody:** sparse `piano`, `flute` or `keys` in octave 4–5. Use short pentatonic phrases with long gaps, and slide into some notes with a grace note 0.125 beat early.

**Mix:**

| Track | gain | pan | Other |
| --- | --- | --- | --- |
| kick | 0.55 | 0 | `lowpass` 6000 |
| snare | 0.25 | 0.05 | `lowpass` 7000 |
| hat | 0.2 | 0.3 | `lowpass` 8000 |
| bass | 0.3 | 0 | |
| keys | 0.35 | −0.15 | `highpass` 150, `humanize` 0.5 |
| melody | 0.22 | 0.2 | `echo` 1 |

Global settings: `room` 0.2–0.3, `echo` 0.08–0.15, and `master` −14.

**Pitfalls:** quantized, flat-velocity drums; bright, loud hats; too many notes in the melody; chords voiced low and close.

```json
{
  "title": "Lo-fi starter", "bpm": 80, "beats": 16, "loop": true, "seed": 5,
  "swing": {"amount": 0.06, "grid": 0.25}, "humanize": 0.4, "room": 0.24, "echo": 0.1,
  "tracks": [
    {"instrument":"keys","gain":0.35,"pan":-0.15,"voicing":"smooth","root":false,"highpass":150,
     "notes":[[0,"Dm9@3",3.6],[4,"G13@2",3.6],[8,"Cmaj9@3",3.6],[12,"A7b9@2",3.6]]},
    {"instrument":"bass","gain":0.3,"humanize":0.2,
     "notes":[[0,"D2",0.7],[2.5,"A2",0.5],[3.5,"F#2",0.4],[4,"G2",0.7],[6.5,"D2",0.5],[7.5,"B1",0.4],[8,"C2",0.7],[10.5,"G2",0.5],[11.5,"Bb1",0.4],[12,"A1",0.7],[14.5,"E2",0.5],[15.5,"C#2",0.4]]},
    {"instrument":"kick","gain":0.55,"lowpass":6000,"notes":[0,[1.75,"x",null,0.7],2.5],"repeat":4,"every":4},
    {"instrument":"snare","gain":0.25,"pan":0.05,"lowpass":7000,"notes":[1,[2.75,"x",null,0.3],3,[3.75,"x",null,0.25]],"repeat":4,"every":4},
    {"instrument":"hat","gain":0.2,"pan":0.3,"lowpass":8000,"notes":[0,[0.5,"x",null,0.45],1,[1.5,"x",null,0.45],2,[2.5,"x",null,0.45],3,[3.5,"x",null,0.45]],"repeat":4,"every":4},
    {"instrument":"piano","gain":0.22,"pan":0.2,"echo":1,
     "notes":[[0.5,"A4",0.5],[1,"C5",0.5],[1.5,"D5",1.5],[5,"B4",0.5],[5.5,"D5",0.5],[6,"F5",1],[8.5,"E5",0.5],[9,"D5",0.5],[9.5,"B4",1.5],[13,"C#5",0.5],[13.5,"E5",0.5],[14,"G5",1]]}
  ]
}
```
