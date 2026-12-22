# Wave 1, the guns: the six-shooter (Hank, SD, 2026-12-22)

Chapter 1's first sound: every sound of the single-action six-shooter, and the same gun in an outlaw's hand, close
and across the town. Nine sounds, twenty files. Everything here is **mine** until Robin has heard it; nothing is his
decision yet. The bullets (passing, into wood, dirt, stone, a man) come into this same folder next.

**Listen:** `preview.mp3` (33 s). First the gun as the game would play it: drawn and cocked, three careful shots, six
fanned, two empty clicks, the reload (gate open, six rounds, gate shut), one more shot. From 0:11 every sound alone:
the three shots, the three fanned shots, the hammer, the gate open, the three rounds, the gate shut, the two clicks.
From 0:24 an outlaw's six-shooter: three close, then from 0:27 three from across the town, as quiet as they sit.

## What it is

A black-powder gun of about 1880: **a boom with a crack on its front**, then the street's echo rolling off for about
a second. Not the thin snap of a modern gun.

Robin's other games have no gun recordings, so the shot is built, not recorded:

| Part | Made from | Job |
| --- | --- | --- |
| the crack | a real whip's crack (BigSoundBank 2949) over 10 ms of bright noise | the first millisecond; the loudest moment |
| the blast | dense noise, bright at first and dark within 60 ms, pushed up near 520 Hz, soft-clipped | the gun's own bark |
| the thump | a real low tom slowed down, and a low tone gliding from 125 to 50 Hz | the weight, under 150 Hz |
| the powder | a short breath of hiss | the black powder burning |
| the street | four single echoes (about 54, 92, 163 and 248 ms) and a roll that gets darker as it dies, with a slice of real thunder under it | the place: the fronts across the street |

The iron is cut from recordings of real metal: Kenney's metal impacts, a rat trap's snap, rubberduck's hammer taps,
and a leather handle for the holster. All CC0; the list is in `ref\README.md`.

**The fanned shot is the same gun with a third of the roll** (0.37 s instead of 0.9 s), so seven a second do not
pile up into a roar. The last one's short roll is the burst's tail.

## The files, the gains, the events

The game's files are in `game\`: OGG Vorbis quality 4, 48 kHz, mono, each file's peak at -1 dBFS, with
`game\wave-1-guns.json` (every sound, its files, its gain, its lengths, its event). **Play one of a sound's files at
random, multiplied by its gain.** The six-shooter's shot at gain 1.0 is the measure for every later set.

| Sound | Files | Length | Gain | Against the shot | The game's event |
| --- | --- | --- | --- | --- | --- |
| `revolver_shot` | 3 | 0.87 to 0.92 s | 1.0 | 0 dB | `shot`, weapon `revolver`, not `alt` |
| `revolver_fan` | 3 | 0.37 s | 0.861 | -1.5 dB | `shot`, weapon `revolver`, `alt` |
| `revolver_near` | 3 | 0.48 to 0.50 s | 0.692 | -3 dB | `enemyShot`, weapon `revolver`, up to about 20 m (added 2026-12-22) |
| `revolver_far` | 3 | 1.17 to 1.36 s | 0.254 | -14 dB | `enemyShot`, weapon `revolver`, from about 60 m (added 2026-12-22) |
| `revolver_hammer` | 1 | 0.28 s | 0.302 | -17 dB | `weapon`, to `revolver` (drawn and cocked; the full cock lands at 0.23 s, the draw is 0.3 s) |
| `revolver_open` | 1 | 0.21 s | 0.168 | -17 dB | `reloadStart`, weapon `revolver` (half cock, then the gate at 0.17 s) |
| `revolver_round` | 3 | 0.15 s | 0.219 | -18 dB | `reloadRound`, weapon `revolver` (the seat, the loudest moment, is 0.11 s in) |
| `revolver_gate` | 1 | 0.08 s | 0.285 | -16 dB | `reloadEnd`, weapon `revolver` (also when a shot breaks the reload off) |
| `revolver_dry` | 2 | 0.07 s | 0.32 | -15 dB | `dry`, weapon `revolver` |

Every OGG is between 4 and 14 KB (the budget is 60 KB); the twenty are 144 KB together.

**Near and far (an outlaw's shot).** They are two files, not one turned down. `revolver_near` is the same gun with a
little less crack and thump and a short echo. `revolver_far` has no crack at all: a dull thump (nothing above
4 kHz), then the echoes off the buildings, which are most of it, and a long dark roll. For the game: under 20 m play
near, placed, with the distance taking its share; from 20 to 60 m fade near out and far in; beyond 60 m far alone,
placed, at its gain (it is already 14 dB under the player's shot, so the distance should take little more).

For Wade, GD:

- **The player's gun is at the ear**: play it flat, not placed in the world. Its echo is in the file.
- **`revolver_round` plays at the event**, when the round is in: the click, the slide and the seat take 0.15 s after
  it. If it should land on the event instead, start it 0.11 s early; say which and I cut it to fit.
- **`revolver_open` is an extra** (the list had no sound for `reloadStart`). Leave it out if it is one click too many.
- **The master squash** in `src\audio\sound.js` (threshold -14 dB, ratio 6) will work hard on these: a shot peaks at
  -1 dBFS where the stand-in peaked lower. If the shot pumps or the echo swells after it, raise the threshold or play
  the shots at 0.7; the ladder between the sounds holds either way.
- The WAV masters beside this file are for the studio; the game needs only `game\`.

## The measurements

Attack is the time from the first sound to within 3 dB of the peak. "Loud" is the loudest 50 ms as the ear hears it.

| File | Length | Attack | Centre | under 250 Hz | 250 Hz to 1 kHz | 1 to 4 kHz | over 4 kHz | Loud |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| revolver_shot_1 | 896 ms | 1.0 ms | 1259 Hz | 26 % | 37 % | 31 % | 6 % | -10.7 dB |
| revolver_shot_2 | 922 ms | 0.8 ms | 1357 Hz | 20 % | 43 % | 28 % | 9 % | -10.4 dB |
| revolver_shot_3 | 869 ms | 0.5 ms | 1463 Hz | 28 % | 31 % | 32 % | 9 % | -11.9 dB |
| revolver_fan_1 | 364 ms | 0.8 ms | 1193 Hz | 19 % | 50 % | 25 % | 6 % | -11.8 dB |
| revolver_fan_2 | 367 ms | 0.7 ms | 1348 Hz | 30 % | 37 % | 23 % | 10 % | -10.7 dB |
| revolver_fan_3 | 364 ms | 0.7 ms | 1434 Hz | 22 % | 40 % | 27 % | 10 % | -11.2 dB |
| revolver_near_1 to 3 | 476 to 495 ms | 0.9 to 1.0 ms | 1204 to 1455 Hz | 12 to 30 % | 32 to 63 % | 18 to 32 % | 7 to 10 % | -10.1 to -11.5 dB |
| revolver_far_1 to 3 | 1172 to 1361 ms | 4.7 to 5.8 ms | 411 to 494 Hz | 28 to 44 % | 54 to 61 % | 3 to 11 % | 0 % | -11.9 to -14.0 dB |
| revolver_hammer_1 | 275 ms | the cock at 230 ms | 2005 Hz | 9 % | 18 % | 64 % | 9 % | -17.6 dB |
| revolver_open_1 | 208 ms | the gate at 168 ms | 3098 Hz | 0 % | 2 % | 65 % | 33 % | -12.5 dB |
| revolver_round_1 to 3 | 149 to 154 ms | the seat at 108 to 112 ms | 1520 to 1640 Hz | 0 to 1 % | 11 to 22 % | 72 to 85 % | 4 to 6 % | -14.2 to -16.7 dB |
| revolver_gate_1 | 74 ms | 0.7 ms | 2839 Hz | 0 % | 4 % | 87 % | 8 % | -16.1 dB |
| revolver_dry_1, 2 | 70 ms | 0.4, 0.5 ms | 1153, 1231 Hz | 0 % | 83, 76 % | 16, 23 % | 0 % | -15.6, -16.7 dB |

The shot falls 30 dB in 0.29 s; the fanned shot in 0.14 s. The preview measures -16.6 LUFS with its peak at -1 dBFS.

## What is for Robin's ear

Nobody in the studio can hear. These are measured, not listened to. Robin judges:

1. **Is it a gun, and is it the right gun?** If it reads as a thunderclap or a firework: the blast is too long or
   too soft at the front. If it is thin or sharp: it needs more thump and bark. Say which and it moves.
2. **Is the echo right for a street?** It can be shorter, longer, or nearly gone.
3. **Do the fanned shots still sound like the same gun** when six go off inside a second?
4. **The clicks**: do the hammer, the gate and the rounds sound like iron and brass, or like something else?
5. **The far shot** (0:27 in the preview): does it sound like a gun a long way off in a town, or like a door
   shutting? It is meant to be quiet.

Real recordings of black-powder guns would beat this. There are none on this PC. A list of free ones (CC0) can
be put together for his yes; nothing is downloaded before that.

## Not tested

Not heard by anyone. Not played in the game yet (the game still has its stand-ins made in code). Not checked on a
laptop's small speakers; by the numbers the shot keeps a third of its energy between 1 and 4 kHz, so the crack
should survive them.

## How it is made again

`node sfx\wave-1-guns\build.js` writes the masters to `work\sfx\wave-1-guns\`; copy them here; then
`node tools\sfx-level.js out\wave-1-guns sfx\wave-1-guns\_levels.json --weighted`, `node tools\sfx-ogg.js
out\wave-1-guns`, and the preview from `sfx\wave-1-guns\_tour.json` (`tools\sfx-preview.js`, `tools\mp3.js`).
Every number of every layer is in `build.js` (a copy is beside this file).
