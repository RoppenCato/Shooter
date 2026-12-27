# The circus's barrel organ, C: Round and round

**Not picked**: Robin took B, The card parade (Robin, 2026-12-27, in Wade, GD's chat: "use the card parade tune for the circus"). Archived the same day.

Hank, SD, 2026-12-27. One of three to pick from (A, B, C; Robin's rule of 2026-11-04). For level 6, the papercut circus:
Wade, GD asked for "a barrel organ far off, a little out of tune, that comes from the carousel". Robin, 2026-12-27, in my
chat: "And write tunes too if you want of course". The tune is mine and new; nothing is taken from another piece.
**Nobody has heard it**: I cannot hear.

- **What it is:** G major, six eighths, 32 bars, 58.2 s. The lead is two flutes tuned a little apart, so they beat. Lilting and bright, and the most out of tune: a carousel that has stood in the rain.
- **Listen:** `full.mp3`; on the phone page the Music tab, the three rows at its top. 0:00 the tune · 0:15 as a duet · 0:29 the middle, the full organ · 0:44 the duet back, higher.
- **For Robin's ear:** charming, or does the beating hurt?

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

`circus-organ-c.ogg` (220 KB, 24 kHz, one side; the budget is 500 KB) is a loop: whole bars, it closes. Placed at the carousel, gain
**0.3** with k = 1 / (1 + (d / 20)²) and never under 0.12 of its gain, so it is a tune far off from anywhere in the level and
an organ when he stands by it. Duller with the distance if that is cheap (a low-pass from 8 kHz near to 2.5 kHz at
60 m). It should stop, or run down, if he shoots the carousel's works: say so and I make the running down.

Measured: -19.0 LUFS, peak -5.7 dBFS, every four bars within about 1.5 dB of each other, no hole.

## After the pick

The pick is finished as one longer loop if the level needs it (it stays inside 500 KB up to about two minutes); the
other two go to `out\_archive\` and off the page. A mix is fine too.

To build it again: `node music\circus\_organ.js c`.
