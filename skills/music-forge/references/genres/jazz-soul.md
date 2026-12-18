# Jazz, neo-soul and bossa nova

**Feel:**

| Style | BPM | Feel |
| --- | --- | --- |
| Swing | 100–220 | Triplet feel: `swing` 0.15–0.17 on eighths |
| Ballad | 55–75 | Slow, spacious |
| Neo-soul | 70–95 | Lazy swung sixteenths (`{"amount":0.07,"grid":0.25}`), `humanize` 0.5–0.6 |
| Bossa nova | 120–145 | Straight eighths, gentle |

Dynamics and space matter more than density.

**Form:** a 32-bar AABA or 12-bar blues "head", solos over the form, then the head again. For background use, play the head (A A B A at 8 bars each) with a 4-bar intro and a tag ending (repeat the last 2 bars, then a held maj9 chord).

**Drums:**

| Style | Part | Hits per 4-beat bar |
| --- | --- | --- |
| Swing | ride | 0, 1, 1.5, 2, 3, 3.5 (swing moves the 1.5 and 3.5 hits later) |
| Swing | foot hat | `hat` at 1 and 3 |
| Swing | snare comping | Rare ghost hits at velocity 0.3 |
| Swing | kick | Very soft "feathering" on all 4 beats at velocity 0.2, plus occasional accents |
| Neo-soul | kick | 0, 1.75, 2.5 |
| Neo-soul | snare or rim | 1, 3, late (`humanize`) |
| Neo-soul | hat | 16ths with dynamics |
| Bossa | rim | Clave 0, 0.75, 1.5, 2.5, 3 (two-bar version: 0, 0.75, 1.5, 3, 4.5, 6) |
| Bossa | kick | 0, 1.5, 2, 3.5 (the "heartbeat") |
| Bossa | shaker | 8ths |

**Bass:**
- **Walking (swing):** quarter notes. Chord tones on beats 0 and 2, passing or chromatic notes on 1 and 3. The note on beat 3 approaches the next root by a half step from above or below.
- **Bossa:** root on 0, fifth on 1.5 (dotted quarter), root on 2.
- **Neo-soul:** long roots with slides and syncopated pickups.

**Harmony:** use `"voicing":"shell"` or `"smooth"` with `"root":false` on `keys` or `piano` and let the bass play roots.
- ii–V–I major: `Dm9@3 G13@2 Cmaj9@3`
- ii–V–i minor: `Bm7b5@2 E7b9@2 Am9@2`
- Turnaround: `Cmaj7@3 A7b9@2 Dm9@3 G13@2`
- Tritone substitute: `Dm9@3 Db9@3 Cmaj9@3`
- Neo-soul: `Ebmaj9@3 Dm11@3 Gm9@2 Cm9@3`, `Fmaj9@3 Em11@3 Am9@2`
- Bossa: `Cmaj7@3 D9@2 Dm7@3 G7b9@2` (the Brazilian II7)
- Blues in F: `F7 Bb7 F7 F7 / Bb7 Bb7 F7 D7 / Gm7 C7 F7 C7`

**Comping:** jazz keys hit chords on offbeats and anticipations (e.g. 1.5 and 3.5 held across the bar line), not on every beat. Neo-soul keys hold chords with grace-note slides. Bossa guitar uses a syncopated pattern: chord at 0, 1.5, 2.5, 3.5 over a steady bass.

**Melody:** use guide tones (3rds and 7ths) on chord changes, enclosures (approach a target from a step above and a half step below), and blue notes (b3, b5). `flute`, `piano`, `organ` and `keys` suit the style.

**Mix:**

| Track | gain | pan | Other |
| --- | --- | --- | --- |
| ride | 0.18 | 0.3 | |
| bass | 0.35 | | `compress` 0.3 |
| keys | 0.3 | −0.2 | |
| melody | 0.25 | | |

Use `room` 0.25–0.35 and `master` −15.

**Pitfalls:** full piano chords with the root on every beat (muddy against the bass); straight eighths when swing is meant; overplaying.

```json
{
  "title": "Jazz starter", "bpm": 132, "beats": 32, "loop": true, "seed": 9, "swing": 0.16, "humanize": 0.35, "room": 0.28, "master": -15,
  "tracks": [
    {"instrument":"keys","gain":0.3,"pan":-0.2,"voicing":"smooth","root":false,
     "notes":[[1.5,"Dm9@3",1.8],[3.5,"Dm9@3",0.9],[5.5,"G13@2",2],[8,"Cmaj9@3",1.4],[10.5,"Cmaj9@3",1],[13.5,"A7b9@2",2.2],
              [17.5,"Dm9@3",1.8],[19.5,"Dm9@3",0.9],[21.5,"G13@2",2],[24,"Cmaj9@3",1.4],[26.5,"Cmaj9@3",1],[29.5,"A7b9@2",2.2]]},
    {"instrument":"bass","gain":0.35,"compress":0.3,
     "notes":[[0,"D2",0.9],[1,"F2",0.9],[2,"A2",0.9],[3,"Ab2",0.9],[4,"G2",0.9],[5,"F2",0.9],[6,"D2",0.9],[7,"Db2",0.9],
              [8,"C2",0.9],[9,"E2",0.9],[10,"G2",0.9],[11,"Bb2",0.9],[12,"A2",0.9],[13,"G2",0.9],[14,"E2",0.9],[15,"Eb2",0.9]],"repeat":2,"every":16},
    {"instrument":"ride","gain":0.18,"pan":0.3,"notes":[0,1,[1.5,"x",null,0.6],2,3,[3.5,"x",null,0.6]],"repeat":8,"every":4},
    {"instrument":"hat","gain":0.12,"pan":0.2,"notes":[[1,"x",null,0.7],[3,"x",null,0.7]],"repeat":8,"every":4},
    {"instrument":"kick","gain":0.25,"notes":[[0,"x",null,0.3],[2,"x",null,0.25]],"repeat":8,"every":4},
    {"instrument":"flute","gain":0.24,"at":16,"notes":[[0.5,"A4",0.5],[1,"C5",0.5],[1.5,"E5",1],[3,"F5",0.5],[3.5,"E5",0.5],[4,"F5",1.5],[5.5,"B4",0.5],[6,"D5",1],[7.5,"F#5",0.5],[8,"G5",0.5],[8.5,"E5",2.5],[12,"E5",0.5],[12.5,"G5",0.5],[13,"Bb5",1],[14,"A5",0.5],[14.5,"G5",1.5]]}
  ]
}
```
