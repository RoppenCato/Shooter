# The band's recorded rhythm (Hank, SD, 2026-12-22)

Sonic Pi plays these from `music\_lib.rb` (`stomp`, `clap`, `tamb`). All CC0 or the studio's own.

| File | What | From |
| --- | --- | --- |
| `stomp1.wav`, `stomp2.wav` | a boot on boards | the studio's own `step_planks_2` and `_4` (`sfx\wave-1-world\build.js`: rubberduck's wood hits and Kenney's footsteps, CC0) |
| `clap1.wav` to `clap3.wav` | a hand clap | single slaps cut from "Spanking" (BigSoundBank 1152, Joseph Sardin, CC0), the first 0.16 s (`sfx\ref\flesh\slap_01`, `03`, `05`) |
| `tamb.wav` | a tambourine's shake | real keys jingling (rubberduck `keys_04`, CC0), 0.22 s, everything under 2.5 kHz taken out |

The snare, the big drum and the bell are Sonic Pi's own recorded samples (`:drum_snare_soft`, `:drum_tom_lo_hard`,
`:drum_bass_hard`, `:perc_bell`; CC0).

## `band\`: real instruments, one note a file (2026-12-27)

104 notes of "VSCO 2 Community Edition" (Versilian Studios; recorded by Sam Gossner and Simon Dalzell; **CC0 1.0**;
https://github.com/sgossner/VSCO-2-CE), each cut at its start, brought to one level and stored mono, 3.7 MB. `band.json`: the file, the note it was,
its pitch as measured. Made by `_vsco.js` from `_vsco-notes.json`; played by `music\_band.js`.

**81 more on 2026-12-28**, for the three quick songs: trumpet (held 7, short 14), a solo violin's short strokes (30), a double bass plucked (6), a tenor trombone's short notes (7), and
a rattle (2), a slapstick (3), a tambourine (8), claves (3), a cymbal swelling (1). `band\` is now 185 files, 4.9 MB. The guitar and the whistle are not recordings:
`music\_hands.js` makes them. The gang's "huh" there is six yells from `sfx\ref\yell\` (HaelDB, CC0).

**51 more the same day**, for the nine songs: a xylophone (8), a clarinet's short notes (22), a tenor trombone held (11), a slit drum (4, `knock`), a log drum (4, `barrel`),
a wood click (2). `band\` is now 236 files, 5.6 MB.

**73 more the same evening**, for the six songs of All Souls and Low Water: a church organ (`organ_full` 12, `organ_pedal` 6), violins plucked (`pizz` 11), cellos plucked (`pizz_low` 10) and shivering (`shiver_low` 8), a bassoon held (10) and short (11),
kettle drums (`timp` 5). `band\` is now 309 files, 8.5 MB. A kettle drum's strongest tone is not its note: `_vsco.js` has the five by hand, read from their spectrum (89.7, 122.3, 142.8, 169.6 and 191.9 Hz).
