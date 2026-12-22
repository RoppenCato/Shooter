# Wave 1, the world: the feet, the doors, the key, what is picked up (Hank, SD, 2026-12-22)

The second drop of chapter 1's sound: a boot on the dirt of the street, a boot on boards, a jump, a landing. Four
sounds, thirteen files, and later the same day seven more (fourteen files): a door opening and shutting, a locked
door tried, a key turning, a key, rounds and a gun picked up. Everything here is **mine** until Robin has heard it.
The voices went to `out\wave-1-hits`; the street's wind and a drink of tonic are not made yet.

**Listen:** `preview.mp3` (28 s), **played about 10 dB louder than the game plays them**, so they can be judged on
any speaker. Eight steps down the street, eight on the boards, a jump and its landing twice, one more landing. From
0:14 the doors: open and shut, twice; a locked door tried, twice (0:18); a key picked up, turned in the lock, and the
door opening (0:20); a key and a lock again (0:23); rounds picked up twice (0:25); a gun picked up twice (0:27).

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
| `door_open` | 2 | 0.35, 0.47 s | 0.221 | -16 dB | `door` with `open` true; placed at the door |
| `door_close` | 2 | 0.33, 0.31 s | 0.272 | -14 dB | `door` with `open` false; placed at the door |
| `door_locked` | 2 | 0.26, 0.27 s | 0.207 | -15 dB | `locked` |
| `door_unlocked` | 2 | 0.66, 0.71 s | 0.211 | -14 dB | `unlocked`: the key going round, the bolt drawn at 0.46 to 0.50 s (`peak_ms`); the door's own sound follows from `door` |
| `pickup_key` | 2 | 0.33, 0.36 s | 0.119 | -17 dB | `pickup`, kind `key-iron` or `key-brass` |
| `pickup_rounds` | 2 | 0.21, 0.23 s | 0.193 | -16 dB | `pickup`, kind `ammo-revolver`, `ammo-rifle` or `ammo-shotgun` |
| `pickup_gun` | 2 | 0.21 s | 0.168 | -15 dB | `pickup`, kind `weapon-rifle` or `weapon-shotgun`; the gun's own draw follows from the game |

Every OGG is between 4.6 and 9 KB; the twenty-seven are 164 KB together. The thirteen files of the feet are byte for
byte the ones the game already has; their list now also says where each file's loudest moment is (`peak_ms`).

**What the doors and the pickups are made from** (all CC0, `ref\README.md`): rubberduck's door, wooden doors closing,
lock and keys, plain; Kenney's creaks, wood and metal impacts, a book set down (the box of rounds), a belt (the
gun's sling); rubberduck's small metal hits for the brass.

**Not made: a drink** (`pickup`, kind `tonic` or `canteen`). The studio has no cork, bottle or swallow, and a made
one would be a guess. It is on the list of recordings to ask Robin for. Until then the stand-in plays. **A hidden
place found** (`secret`) and **the level cleared** are small pieces of music and come with the music, in its key.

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

## The doors and the pickups: for Robin's ear, and not tested

Not heard by anyone; not in the game yet. Every one leads with a plain recording, but I picked them by what their
makers called them and by their shape. Robin judges: is the door a wooden door of a western town, or a cupboard? Is
the locked door clearly "it will not open"? Are the keys too bright (nearly all their sound is above 4 kHz)? Do the
rounds sound like brass in the hand?
