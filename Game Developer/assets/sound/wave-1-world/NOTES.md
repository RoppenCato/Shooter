# Wave 1, the world: the feet (Hank, SD, 2026-12-22)

The second drop of chapter 1's sound: a boot on the dirt of the street, a boot on boards, a jump, a landing. Four
sounds, thirteen files. Everything here is **mine** until Robin has heard it. The doors, the pickups, the voices and
the street's wind come into this same folder next.

**Listen:** `preview.mp3` (24 s), **played about 10 dB louder than the game plays them**, so they can be judged on
any speaker. Eight steps down the street, eight on the boards, a jump and its landing twice, one more landing. From
0:14 every sound alone: the four dirt steps, the four board steps, the two jumps, the three landings.

## What it is

Plain recordings lead (Robin picks the plain recording nearly every time): Kenney's footsteps and wood impacts and
rubberduck's wood hits, all CC0 and already on this PC (`ref\README.md`).

| Sound | Made from | What was added |
| --- | --- | --- |
| a step on dirt | one of Kenney's recorded footsteps each (`footstep00`, `01`, `07`, `05`) | a little grit (shaped noise, 15 dB under), because the recordings have nearly nothing above 1 kHz and a dusty street should scuff |
| a step on boards | a wood hit slowed a little (the heel's knock), Kenney's wooden footstep (the board's low thump), a wood impact, a recorded sole 14 ms after | nothing synthetic |
| a jump | a recorded footstep (the push), a cloth rustle | a little grit |
| a landing | two recorded footsteps about 20 ms apart (two boots), a soft heavy impact for the body's weight | a little grit |

## The files, the gains, the events

The game's files are in `game\`: OGG Vorbis quality 4, 48 kHz, mono, each file's peak at -1 dBFS, with
`game\wave-1-world.json`. **Play one of a sound's files at random, multiplied by its gain.** The gains are set against
the six-shooter's shot at 1.0 (`out\wave-1-guns\revolver_shot_1.wav`).

| Sound | Files | Length | Gain | Against the shot | The game's event |
| --- | --- | --- | --- | --- | --- |
| `step_dirt` | 4 | 0.14 to 0.17 s | 0.17 | -20 dB | `footstep`, any `mat` that is not wood |
| `step_planks` | 4 | 0.13 s | 0.16 | -18 dB | `footstep`, `mat` floor, planks, roof or post |
| `jump` | 2 | 0.20 s | 0.168 | -21 dB | `jump` |
| `land` | 3 | 0.19 to 0.20 s | 0.232 | -14 dB | `land`, scaled by the fall's speed as the stand-in is |

Every OGG is between 4.6 and 5.6 KB; the thirteen are 67 KB together.

For Wade, GD:

- **The player's feet are at the ear**: flat, not placed. A sneaking step (`quiet`) is the same file turned down, as
  the stand-in does it (a quarter).
- **Never the same file twice running**: with four files, pick any but the last one played.
- The steps were first set 24 and 21 dB under the shot and came out too small against the stand-ins' own balance;
  they now sit 20 and 18 dB under. If they vanish under the wind, raise the two gains together.
- An outlaw's steps are not on the list. If they are wanted, these files serve, placed, at half gain.

## The measurements

| File | Length | Attack | Centre | under 250 Hz | 250 Hz to 1 kHz | 1 to 4 kHz | over 4 kHz | Loud |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| step_dirt_1 to 4 | 136 to 170 ms | 0.6 to 4.5 ms | 523 to 806 Hz | 27 to 49 % | 40 to 60 % | 8 to 12 % | 2 to 4 % | -14.1 to -15.9 dB |
| step_planks_1 to 4 | 128 to 131 ms | 1.2 to 1.5 ms | 488 to 653 Hz | 14 to 18 % | 67 to 83 % | 2 to 17 % | 0 to 1 % | -12.2 to -13.1 dB |
| jump_1, 2 | 195 ms | 4.0, 4.1 ms | 915, 810 Hz | 17, 22 % | 61 % | 18, 13 % | 4 % | -16.0, -16.3 dB |
| land_1 to 3 | 189 to 195 ms | 0.7 to 1.6 ms | 441 to 519 Hz | 57 to 65 % | 27 to 30 % | 6 to 11 % | 2 % | -11.7 to -12.6 dB |

## What is for Robin's ear

Nobody in the studio can hear. Robin judges:

1. **Dirt against boards**: can he tell the street from the walk with his eyes shut?
2. **Do the boards knock like a hollow board walk**, or like a table being tapped?
3. **Do the steps wear** after a minute of walking? A sound heard this often should be a little dull.
4. An idea, not made: **spurs**. A small jingle on each step would say "cowboy" at once, and would be silent when
   sneaking. His call.

## Not tested

Not heard by anyone. Not played in the game yet. Not checked against the wind bed, which does not exist yet.

## How it is made again

`node sfx\wave-1-world\build.js`; copy the masters here; `node tools\sfx-level.js out\wave-1-world
sfx\wave-1-world\_levels.json --weighted --anchor out\wave-1-guns\revolver_shot_1.wav:1.0`; `node tools\sfx-ogg.js
out\wave-1-world`; the preview from `sfx\wave-1-world\_tour.json` (every entry at three times its gain).
