# Craft: melody, harmony, groove and arrangement

These are general techniques that apply in any style. For style-specific choices, open the matching card in [genres](genres/).

## Melody

- **Motif first.** Build the tune from a 2–5 note cell with a recognizable rhythm. Repeat it, then vary it. Change one interval, shift it onto another chord tone, extend its ending, or answer it with an inverted contour. A listener remembers rhythm before pitch.
- **Call and answer.** Phrase in pairs. The first phrase ends open, on scale degree 2, 5 or 7 or over the V chord. The answer ends closed, on 1 or 3 over the I chord. Four-bar phrases grouped as 2+2 or 4+4 feel natural, and 3- or 5-bar phrases create unease on purpose.
- **Shape.** Give each phrase one high point, reached once and placed late, around two-thirds of the way through. Step mostly. After a leap of a fourth or more, turn back by step. The chorus or climax melody sits about a third to a fifth above the verse melody.
- **Chord tones on strong beats.** Land on chord tones (1, 3, 5, 7) on beats 0 and 2 of a 4-beat bar. Passing and neighbour tones belong on weak beats and offbeats. A non-chord tone on a strong beat that resolves down by step (an appoggiatura) creates longing. Use it deliberately, about once per phrase.
- **Rhythm.** Mix long and short notes. Start some phrases on an offbeat or pickup, such as beat 3.5 of the previous bar. Leave rests, because a melody needs room to breathe. Under speech or in background music, place phrases in the gaps.
- **Range.** Keep a single phrase within about an octave and a whole piece within about a 12th, unless the voice is ornamental. Check each line against the voice's range in [the sound guide](sound.md).
- **Scales.** Major pentatonic (1 2 3 5 6) or minor pentatonic (1 b3 4 5 b7) is safe over almost any chord in its key. Use modes for color:

| Mode | Steps from the root | Feel |
| --- | --- | --- |
| Ionian (major) | 0 2 4 5 7 9 11 | Bright, settled |
| Lydian | 0 2 4 6 7 9 11 | Wonder, floating, film magic |
| Mixolydian | 0 2 4 5 7 9 10 | Bluesy, rock, folk |
| Dorian | 0 2 3 5 7 9 10 | Hopeful minor, jazz, lo-fi |
| Aeolian (natural minor) | 0 2 3 5 7 8 10 | Sad, epic, pop minor |
| Harmonic minor | 0 2 3 5 7 8 11 | Dark, dramatic, neoclassical, trap |
| Phrygian | 0 1 3 5 7 8 10 | Menacing, Spanish, metal |

## Harmony

Progressions by mood, as chord symbols in C major or A minor. Transpose the whole track with `transpose`.

| Mood | Progression |
| --- | --- |
| Uplifting pop | `C@3 G@2 Am@2 F@2` (I–V–vi–IV), or `Am@2 F@2 C@3 G@2` (vi–IV–I–V) |
| Nostalgic, warm | `Fmaj7@3 Em7@3 Dm7@3 Cmaj7@3`, or `C@3 Am@2 F@2 G@2` |
| Jazz, lo-fi | `Dm9@3 G13@2 Cmaj9@3 A7b9@2` (ii–V–I–VI) |
| Hopeful minor | `Am@2 G@2 F@2 G@2`, or Dorian `Am7@2 D9@2` |
| Epic, cinematic | `Am@2 F@2 C@3 G@2`, or `Dm@2 Bb@2 F@2 C@3` |
| Dark, tense | `Am@2 F@2 E@2 E7@2` (harmonic minor), or `Cm@3 Ab@2 Fm@2 G@2` |
| Wonder, magic | Lydian `C@3 D/C@3`, or chromatic mediants `C@3 Ab@2 E@2 C@3` |
| Floating, ambient | `Dmaj9@3 E/D@3 Bm9@2 Gmaj7#11@2`, using long notes |
| Bluesy, folk-rock | `G@2 F@2 C@3 G@2` (I–bVII–IV–I) |

- **Cadences.** V–I closes a phrase. IV–I gives a soft "amen" close. V–vi is a deceptive turn that keeps a song going. Ending on IV or on a sus chord leaves the phrase open.
- **Harmonic rhythm.** Choose how often the chords change. One chord per bar is the default. Change chords faster approaching a cadence for drive, and every 2–4 bars for calm or ambient music. Keep it steady within a section.
- **Voice leading.** Let inner voices move by step or hold common tones. The `smooth` voicing does this for you. Put the bass on roots and fifths. An inversion such as `C/E@3` gives a bass line that walks stepwise.
- **Color.** Add 9ths and 7ths for warmth (maj7, m9). Suspended chords give an open, unresolved feel. Borrowing from the parallel minor (iv, bVI or bVII in a major key) adds bittersweet depth. A pedal is the bass holding one note under moving chords, and it builds tension.
- **Avoid in the low register:** close thirds and seconds under C3. The renderer warns about them.

## Groove

- Choose the **grid** first: straight eighths, straight sixteenths, swung eighths (`swing` 0.12–0.17) or swung sixteenths (`{"amount":0.05–0.09,"grid":0.25}`). Triplets sit at multiples of 1/3 beat.
- **Accent pattern.** Downbeats are strong. Backbeats (beats 1 and 3, zero-based) define rock, pop and funk. Offbeats (x.5) give lift in house and reggae. Syncopation means anticipating a strong beat by a 16th or an 8th, e.g. a chord at 3.5 that holds over the barline.
- **Velocity is groove.** Hats alternate strong and weak (1.0 and 0.6). Ghost snares at 0.25–0.45 fill the gaps between backbeats. Accent the first note of each group. Add `humanize` 0.3–0.6 to played parts, and keep programmed electronic kicks tight with `"humanize": 0`.
- **Bass and kick lock together.** In most styles the bass plays with the kick or answers it in the gaps. When they hit together, lean on the kick-to-bass `duck`.
- **Fills** mark section changes. On the last beat or two before a new section: a tom run, a snare roll at 0.25 or 0.125 spacing with rising velocity, a dropout (silence on the last half beat), or a reverse-swell `rise`.

## Arrangement and energy

- **Plan an energy curve before writing notes.** Rate each section from 1 to 5 and change something at every section boundary. Arrangements build by adding layers, raising register, increasing rhythmic density, opening filters and widening the stereo image, and they release by removing them.
- **Each part owns a register and a role.** Common roles are bass, rhythm or chords, melody, countermelody, texture and percussion. At any moment, one part should lead. A countermelody moves when the melody holds, and rests when it moves.
- **The intro** states the motif or groove with one or two elements. **Verses** leave room. **Pre-choruses** rise: an `automate` lowpass sweep, faster harmonic rhythm, a `rise`, a snare build. The **chorus or drop** brings full width, the hook an octave up, a `crash` on beat 0. **Breakdowns** drop the kick and bass. The **outro** mirrors the intro, or ends on a held tonic chord with a long release.
- **Contrast** comes from changing at least two of these between sections: density, register, instrumentation, harmony, rhythm, dynamics.
- **Tension before release.** Remove the kick or bass for the last half-bar or bar before a drop, or hold the V chord.
- **Endings.** For a finite cue, finish on the tonic with a held chord, cymbal or low hit. Budget 2–4 beats of tail and let the decay finish. A ritardando can be written by stretching the final note spacing.
- **Loops.** The last bar should lead back into the first: a pickup, a fill, or V going to I. Keep effect tails short, or accept that they wrap into the start, which the renderer handles. Loop lengths of 8, 16 or 32 bars avoid fatigue. For long ambient loops, layer patterns with different cycle lengths, such as 5 and 7 beats against 16, so the combination keeps changing.
