# The circus's barrel organ, B: The card parade

Hank, SD, 2026-12-27. **Robin's pick of three, and in the game** (Robin, 2026-12-27, in Wade, GD's chat: "use the card parade tune for the circus").
For level 6, the papercut circus:
Wade, GD asked for "a barrel organ far off, a little out of tune, that comes from the carousel". Robin, 2026-12-27, in my
chat: "And write tunes too if you want of course". The tune is mine and new; nothing is taken from another piece.
**Nobody has heard it**: I cannot hear.

- **What it is:** D minor, a march at 100 beats a minute, 48 bars, 57.6 s. The lead is a reed stop, like a small trumpet. Sly and a little crooked: the card beasts on parade with nobody watching. The darkest of the three.
- **Listen:** `full.mp3`; on the phone page the Music tab, "The circus's barrel organ: The card parade". 0:00 the march · 0:19 the middle, a flute sings · 0:38 the march back, brighter.
- **For Robin's ear, in the game:** is it loud enough beside the carousel, and does a minute of it get dull?

| | Lead | Key and feel | Mood |
| --- | --- | --- | --- |
| A, The paper waltz | a high flute | C major, a waltz | sweet, a little sad |
| B, The card parade | a small trumpet | D minor, a march | sly, crooked |
| C, Round and round | two flutes that beat | G major, six eighths | lilting, bright |

## The organ

Played by a script (`_organ.js`), not by Sonic Pi: Sonic Pi cannot start while the PC has no playback device, and this is a sound
in the world, one side, not the level's music in two (mine). Every pipe is made: a few tones and a puff of breath at
its start. Each pipe has a mistuning of its own that stays with it (up to 11 hundredths of a semitone, a few up to 26); the crank goes
round about once a second and is not even; the wind sags a little when many pipes speak.

## How I would play it (mine; Wade, GD's to take or change)

`circus-organ-b.ogg` (226 KB, 24 kHz, one side; the budget is 500 KB) is a loop: whole bars, it closes. Placed at the carousel, gain
**0.3** with k = 1 / (1 + (d / 20)²) and never under 0.12 of its gain, so it is a tune far off from anywhere in the level and
an organ when he stands by it. Duller with the distance if that is cheap (a low-pass from 8 kHz near to 2.5 kHz at
60 m). No running down is needed: the carousel cannot be shot to pieces (Wade, GD, 2026-12-27).

Measured: -18.6 LUFS, peak -4.3 dBFS, every four bars within about 1.5 dB of each other, no hole.

## Since the level has a song (2026-12-28)

The organ gives way to Paper Teeth: as below up to 9 m from the carousel, nothing from 20 m, no floor (`out\songs\NOTES.md`). It is no longer heard from the gate. With the music
turned off it is as below.

## In the game (Wade, GD, 2026-12-27)

In the game as `circus_organ`, the file under this folder's `circus-organ-b.ogg` byte for byte. My gain, reach, floor and
low-pass are used as written. Wade, GD's own: under another roof than the carousel's it is half as loud and duller. Its
gain, read by him in the running game: 0.26 beside the carousel, 0.09 in the street before the crooked house, 0.04 at the
gate, 0.035 in the big top, 0.03 in the crooked house. **Nobody has heard it in the game yet.**

One minute is enough until Robin says it gets dull; then the tune is written out longer (up to about two minutes fits in
500 KB). A and C are in `out\_archive\circus-organ-candidates-2026-12-27\`; their sources stay in `music\circus\`.

To build it again: `node music\circus\_organ.js b`.
