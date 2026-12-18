# Indian: Hindustani classical, filmi, devotional and fusion

**Core idea:** Indian music is melody over a drone, organized by **raga** (melodic rules) and **tala** (rhythmic cycle). Classical pieces have no chord changes: a `tanpura` drone on Sa and Pa holds the harmony while the melody explores the raga. Film, devotional and fusion music add chords, but keep them inside the raga's notes.

**Sa** is the tonic, freely chosen. C# and D suit sitar and male voice, and C is simplest to write. Below, Sa = C. Transpose a whole track with `transpose`. The solfège runs Sa Re Ga Ma Pa Dha Ni. Komal (flat) notes are written lowercase here (re, ga, dha, ni), and tivra Ma (sharp 4th) is M#.

## Ragas

A raga is more than a scale. It has an ascending and descending path, emphasized notes (vadi, samvadi), signature phrases (pakad), and a time of day and mood. Stay inside the notes, rest on the emphasized ones, and reuse the signature phrase.

| Raga | Notes from C | Ascent / descent and signature | Mood and time |
| --- | --- | --- | --- |
| Yaman | C D E F# G A B | Ascent often skips Sa and Pa: B D E F# A B C′. Signature: B D E, F# E D, D C | Evening; serene, romantic |
| Bhupali | C D E G A | Pentatonic. Signature: E D C A3, C D E G E D C | Evening; calm, devotional |
| Bhairav | C Db E F G Ab B | Slow oscillation (andolan) on Db and Ab. Signature: E F Ab G, F E Db C | Dawn; solemn, devotional |
| Bhairavi | C Db Eb F G Ab Bb | All komal notes are flexible; ends concerts and bhajans | Morning; compassion, longing |
| Kafi | C D Eb F G A Bb | Dorian; folk and Holi songs | Any time; playful, earthy |
| Khamaj | C D E F G A Bb (B ascending) | B natural going up, Bb coming down | Night; romantic, light classical |
| Desh | C D F G B ascending; C Bb A G F E D C descending | Signature: D F G B C′, Bb A G | Night, monsoon; yearning |
| Malkauns | C Eb F Ab Bb | Pentatonic, no Re and no Pa; slow and deep | Late night; meditative, grave |
| Todi | C Db Eb F# G Ab B | Pa used sparingly | Morning; intense, pleading |
| Bageshri | C D Eb F A Bb (G rarely) | Signature: Bb C D Eb, F D C | Late night; separation, longing |

**Shruti (microtones):** pitches can be fractional MIDI numbers. For example, Bhairav's komal Re is often slightly low (60.85 instead of 61 for Db4).

## Ornaments

| Ornament | How to write it |
| --- | --- |
| Meend (glide) | `sitar`, `bansuri` and `shehnai` glide into a single note when the previous single note on the track is still sounding. Overlap the durations by 0.1–0.3 beat, e.g. `[0,"E4",1.2],[1,"F#4",1]`. For a slower glide, use a custom patch with `"glide": 0.3–0.6` |
| Kan (grace note) | A neighbour note 0.06–0.12 beat before the target, at lower velocity |
| Andolan | Slow oscillation on a komal note. Use a custom patch with `vibrato` 25–40 cents, or alternate the note with a fractional pitch 0.15 lower |
| Gamak | Heavy oscillation between neighbour notes at 0.125 beat with glide, e.g. E F E F E |
| Murki | A quick turn of 3–4 notes inside 0.25 beat before a held note |
| Chikari | Short sitar strokes on high Sa (C5, C6) between melody notes, for rhythm in jor and jhala |

## Tala and tabla

Set `bpm` to matras (beats) per minute:

| Tempo | Name | BPM |
| --- | --- | --- |
| Slow | Vilambit | 30–60 |
| Medium | Madhya | 60–150 |
| Fast | Drut | 150–320 |

The first beat of a cycle is **sam**. That is where phrases and endings land. **Khali** is the "empty" section, played without the bass drum.

**Bols to instruments:**
- `tabla` is the treble drum (dayan). Tune it to Sa, e.g. `"C4"`.
- `baya` is the bass drum. It bends upward after each stroke.

Event lengths are in beats:

| Bol | Events |
| --- | --- |
| Na, Ta (open) | `tabla` with the default length, velocity 0.9–1 |
| Tin, Tun (ringing) | `tabla` with length 1.5, velocity 0.7–0.8 |
| Te, Ti, Ta (closed) | `tabla` with length 0.15–0.25, velocity 0.6–0.8 |
| Ge, Ghe | `baya` with the default length |
| Ke, Ka (closed bass) | `baya` with length 0.15 |
| Dha | Na + Ge together. Dhin = Tin + Ge, and Dhi = Dha with a shorter ring |

**Thekas** (one cycle each, zero-based beats; the empty section has no `baya`):

| Tala | Beats | Theka |
| --- | --- | --- |
| Teentaal | 16 (4+4+4+4) | 0 Dha, 1 Dhin, 2 Dhin, 3 Dha, 4 Dha, 5 Dhin, 6 Dhin, 7 Dha, 8 Dha, 9 Tin, 10 Tin, 11 Ta, 12 Ta, 13 Dhin, 14 Dhin, 15 Dha. Khali starts at beat 8: Tin Tin Ta Ta have no bass |
| Keherwa | 8 (4+4) | 0 Dha, 1 Ge, 2 Na, 3 Tin, 4 Na, 5 Ke, 6 Dhi, 7 Na. The groove of film songs, bhajans and folk |
| Dadra | 6 (3+3) | 0 Dha, 1 Dhin, 2 Na, 3 Dha, 4 Tin, 5 Na. Lilting, ghazal and folk |
| Rupak | 7 (3+2+2) | 0 Tin, 1 Tin, 2 Na, 3 Dhi, 4 Na, 5 Dhi, 6 Na. The cycle starts on khali (no bass) |
| Jhaptaal | 10 (2+3+2+3) | 0 Dhi, 1 Na, 2 Dhi, 3 Dhi, 4 Na, 5 Ti, 6 Na, 7 Dhi, 8 Dhi, 9 Na |

Add `humanize` 0.2–0.35 to tabla, and vary velocity so sam and the tali beats are strongest.

**Tihai** (the classic ending): a phrase played three times so the last note of the third repetition lands exactly on sam. If the phrase's last note sits `p` beats into it and repetitions start `s` beats apart, the first one starts at `sam − 2s − p`. Example: phrase `A4 B4 C5` with C5 at 1 beat (p = 1), spaced 2 beats apart, landing on sam at beat 48. Start at 48 − 4 − 1 = 43.

## Forms

| Style | Form |
| --- | --- |
| Classical instrumental (raga) | **Alap**: drone only, free and slow. Low register first, expanding upward with long meends, 30–90 s. **Jor**: steady pulse without tabla, with chikari strokes. **Gat**: a fixed composition (mukhda) repeated with tabla in teentaal. Its phrase lands on sam, and the player improvises between returns. **Jhala**: fast, chikari alternating with melody notes, then a tihai onto sam |
| Filmi or Bollywood | Song form: intro, **mukhda** (refrain), interlude (strings, flute, santoor), **antara** (verse, higher register), mukhda again. Keherwa or dadra on `tabla`/`baya`, `strings` in unison lines, chords inside the raga, `harmonium` or `santoor` fills |
| Devotional (bhajan, kirtan, aarti) | Call and response in short repeated lines, `harmonium` chords, `manjira` on every beat or on beats 0 and 2, keherwa or dadra. It builds by adding density and velocity across repeats, because one score keeps one tempo. For a true accelerando, render sections at rising BPM and join them |
| Fusion or electronica | A `tanpura` and `pad` bed, a tabla loop layered over a house or lo-fi kit, a `sitar` or `bansuri` hook, and bass on Sa and Pa. Use chords that fit the raga: Kafi `Cm7@3 F7@2`, Yaman `Cmaj7#11@3 D/C@3`, Bhairavi `Cm@3 Db@3`, Khamaj `C@3 Bb@2 F@2 C@3` |

## Palette and mix

| Voice | Role | gain | Other |
| --- | --- | --- | --- |
| tanpura | Drone. Pluck Pa Sa Sa Sa-low (G2 C3 C3 C2) every 1–1.5 beats with long overlapping durations | 0.2–0.3 | Two tanpuras at pan ±0.15 |
| sitar | Classical lead. Bright and buzzy, glides on overlaps | 0.3 | `room` 0.6, `compress` 0.3 to even out plucks |
| bansuri | Breathy bamboo flute. Glides | 0.25 | `echo` 0.5 |
| shehnai | Festive, nasal double reed (weddings, auspicious openings). Glides | 0.22 | |
| santoor | Hammered dulcimer. Fast tremolo runs, shimmer | 0.22 | Pan ±0.3 |
| harmonium | Bhajan and qawwali chords, melody doubling | 0.25 | |
| tabla, baya | Rhythm | 0.35, 0.4 | `tabla` pan 0.15 |
| manjira | Small cymbals for devotional pulse | 0.12 | |
| strings | Film orchestra in unison or octaves | 0.25 | |

Use `room` 0.3 with decay 2–2.5 s and `master` −14 (−16 for classical).

**Pitfalls:**
- Using a raga as a bare scale with no signature phrases.
- Chords changing under a classical drone.
- Notes outside the raga.
- Phrases that don't resolve on sam.
- Robotic tabla with no velocity contour.
- Forgetting the khali (bass-less) section.
- A drone louder than the melody.

## Starter: gat in Raga Yaman, teentaal

```json
{
  "title": "Yaman gat starter", "bpm": 100, "beats": 52, "seed": 31, "humanize": 0.25,
  "room": {"mix": 0.3, "decay": 2.3}, "master": -16,
  "patterns": {
    "drone": [[0,"G2",6],[1.5,"C3",6],[3,"C3",6],[4.5,"C2",6]],
    "dayan": [[0,"C4",null,1],[1,"C4",1.5,0.75],[2,"C4",1.5,0.75],[3,"C4",null,0.9],[4,"C4",null,0.95],[5,"C4",1.5,0.75],[6,"C4",1.5,0.75],[7,"C4",null,0.9],
              [8,"C4",null,0.95],[9,"C4",1.5,0.7],[10,"C4",1.5,0.7],[11,"C4",0.2,0.75],[12,"C4",0.2,0.8],[13,"C4",1.5,0.75],[14,"C4",1.5,0.75],[15,"C4",null,0.9]],
    "bayan": [[0,"x",null,1],[1,"x",null,0.7],[2,"x",null,0.7],[3,"x",null,0.8],[4,"x",null,0.9],[5,"x",null,0.7],[6,"x",null,0.7],[7,"x",null,0.8],
              [8,"x",null,0.9],[13,"x",null,0.7],[14,"x",null,0.75],[15,"x",null,0.85]]
  },
  "tracks": [
    {"instrument":"tanpura","gain":0.24,"notes":"drone","repeat":8,"every":6},
    {"instrument":"sitar","gain":0.3,"room":0.6,"compress":0.3,"notes":[
      [1,"B3",1.15],[2,"D4",1.1],[3,"E4",2.6],[5.5,"F#4",0.8],[6.2,"E4",0.4,0.7],[6.5,"D4",1.1],[7.5,"C4",2],
      [10,"E4",0.85],[10.8,"F#4",0.85],[11.6,"A4",1.5],[13,"B4",0.7],[13.6,"C5",2.4]]},
    {"instrument":"sitar","gain":0.3,"room":0.6,"compress":0.3,"at":16,"notes":[
      [0,"C5",1],[1,"B4",0.5],[1.5,"A4",0.5],[2,"B4",0.5],[2.5,"A4",0.5],[3,"F#4",1],[4,"E4",0.5],[4.5,"F#4",0.5],[5,"A4",1],[6,"B4",0.5],[6.5,"D5",0.5],[7,"C5",1],
      [8,"B4",0.5],[8.5,"A4",0.5],[9,"F#4",0.5],[9.5,"E4",0.5],[10,"D4",1],[11,"E4",0.5],[11.5,"F#4",0.5],[12,"E4",0.5],[12.5,"D4",0.5],[13,"C4",1],
      [14,"F#4",0.5],[14.5,"A4",0.5],[15,"B4",1],
      [16,"C5",1],[17,"D5",0.5],[17.5,"E5",0.5],[18,"F#5",1],[19,"E5",0.5],[19.5,"D5",0.5],[20,"C5",1],[21,"B4",0.5],[21.5,"A4",0.5],[22,"B4",1],
      [23,"A4",0.5],[23.5,"F#4",0.5],[24,"E4",1],[25,"F#4",0.5],[25.5,"D4",0.5],[26,"E4",1],
      [27,"A4",0.5,0.9],[27.5,"B4",0.5,0.95],[28,"C5",1,1.1],[29,"A4",0.5,0.9],[29.5,"B4",0.5,0.95],[30,"C5",1,1.15],
      [31,"A4",0.5,0.95],[31.5,"B4",0.5,1],[32,"C5",3.5,1.25]]},
    {"instrument":"tabla","gain":0.35,"pan":0.15,"notes":"dayan","repeat":2,"every":16,"at":16},
    {"instrument":"baya","gain":0.4,"pan":0.05,"notes":"bayan","repeat":2,"every":16,"at":16},
    {"instrument":"tabla","gain":0.4,"pan":0.15,"notes":[[48,"C4",3,1.2]]},
    {"instrument":"baya","gain":0.45,"notes":[[48,"x",null,1.2]]}
  ]
}
```

The alap phrases (beats 0–16) glide through B D E and F# E D C over the drone. The gat enters with the tabla on sam (beat 16), and its refrain climbs F# A B to land on high Sa at each sam. The tihai (A B C′ three times from beat 43) lands on sam at beat 48 with a final Dha.

## Starter: keherwa bhajan groove in Khamaj

```json
{
  "title": "Keherwa bhajan starter", "bpm": 150, "beats": 32, "loop": true, "seed": 44, "humanize": 0.3,
  "room": {"mix": 0.28, "decay": 2}, "master": -14,
  "patterns": {
    "dayan": [[0,"C4",null,1],[2,"C4",null,0.85],[3,"C4",1.5,0.75],[4,"C4",null,0.85],[6,"C4",null,0.95],[7,"C4",null,0.8]],
    "bayan": [[0,"x",null,1],[1,"x",null,0.75],[5,"x",0.15,0.7],[6,"x",null,0.85]]
  },
  "tracks": [
    {"instrument":"tanpura","gain":0.18,"notes":[[0,"G2",8],[2,"C3",8],[4,"C3",8],[6,"C2",8]],"repeat":4,"every":8},
    {"instrument":"harmonium","gain":0.25,"pan":-0.15,"voicing":"smooth","root":false,
     "notes":[[0,"C@3",3.8],[4,"C@3",3.8],[8,"F@3",3.8],[12,"F@3",3.8],[16,"Bb@2",3.8],[20,"Bb@2",3.8],[24,"C@3",3.8],[28,"C@3",3.8]]},
    {"instrument":"bansuri","gain":0.26,"echo":0.5,"notes":[
      [0,"E5",1.6],[1.5,"F5",0.6],[2,"G5",2],[4,"A5",1.1],[5,"G5",1],[6,"E5",2],
      [8,"F5",1.6],[9.5,"G5",0.6],[10,"A5",2],[12,"G5",1],[13,"F5",1],[14,"E5",1],[15,"D5",1],
      [16,"D5",1.6],[17.5,"E5",0.6],[18,"F5",2],[20,"D5",1],[21,"Bb4",1],[22,"C5",2],
      [24,"E5",1],[25,"D5",1],[26,"C5",2],[28,"B4",0.5],[28.5,"C5",0.5],[29,"D5",0.5],[29.5,"E5",0.5],[30,"C5",2]]},
    {"instrument":"tabla","gain":0.35,"pan":0.15,"notes":"dayan","repeat":4,"every":8},
    {"instrument":"baya","gain":0.4,"notes":"bayan","repeat":4,"every":8},
    {"instrument":"manjira","gain":0.12,"pan":-0.3,"notes":[[0,"x",null,0.9],[2,"x",null,0.6],[4,"x",null,0.8],[6,"x",null,0.6]],"repeat":4,"every":8}
  ]
}
```
