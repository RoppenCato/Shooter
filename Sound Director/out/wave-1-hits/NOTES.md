# Wave 1, the hits: where a bullet lands, and the man it lands in (Hank, SD, 2026-12-22)

Eight sounds, twenty-four files. Everything here is **mine** until Robin has heard it. Made the day Virgil, AD's film of
the three takes on blood and gunfire was ready, so the film could have its sound (`out\concepts-fx-sound\`).

Robin, 2026-12-22: "I want the blood and shooting effects to be expressive, impactful and artistic."

**Listen:** `preview.mp3` (19 s): three bullets into the street, three into wood, three men hit, then three men
killed, each with his body landing 0.6 s later. From 0:13 three into stone, three into cloth, and from 0:17 three
bullets passing close.

## What it is

- **A bullet into a man is one sharp moment** (Virgil, AD's pictures: the man is one flat shape for 0.08 s and the
  blood is biggest in that same instant). A slap and a smack lead, meat and a little wet under them, and his grunt
  close behind. All inside a third of a second.
- **The bullet that drops him is the same family, heavier**: the weight is let in, there is more wet, and he cries
  out. His body lands later, as its own sound.
- **Into the street:** a soft spit and a few grains after. **Into wood:** a hard crack, the board's knock, splinters.
- **Into stone or rock** (added later the same day, because the game was silent there): a hard chip, a smaller chip
  flying off, grit. **Into cloth:** a dull slap. **A bullet passing close:** a real arrow's pass played fast: air,
  no tone.

Robin's rules from the earlier games hold: the slap, between 1 and 4 kHz, is the loudest moment; weight never leads;
the plain recording first. Every layer of the hit is a recording his Survival game already uses.

| Sound | Made from |
| --- | --- |
| a bullet into the street | shaped noise (the spit and the grains) and Kenney's soft heavy impact, far under |
| a bullet into wood | rubberduck's wood hits (the crack), Kenney's heavy wood impacts (the knock), rubberduck's wood cracking (splinters) |
| a bullet into stone | stone on stone (BigSoundBank's "Fall of stone"), grit (noise), Kenney's pick impact far under |
| a bullet into cloth | Kenney's cloth, a puff of noise, a soft impact far under |
| a bullet passing | an arrow passing, played 2.3 to 2.8 times faster (from the Survival game's bow recordings) |
| a man hit | a slap and a punch (BigSoundBank), a punch (qubodup), a wet splat (Independent.nu), a man's grunt (HaelDB) |
| a man killed | the same, with a low punch for weight (BigSoundBank), more splat, and a man's cry (HaelDB) |
| the body landing | a real body fall (BigSoundBank 2452, 2453, 2455), a little dust (noise) |

All CC0. Origins: `ref\README.md`.

## The files, the gains, the events

The game's files are in `game\`: OGG Vorbis quality 4, 48 kHz, mono, each file's peak at -1 dBFS, with
`game\wave-1-hits.json` (files, gain, lengths, `peak_ms`, the event). One of a sound's files at random, multiplied by
its gain. The gains are set against the six-shooter's shot at 1.0.

| Sound | Files | Length | Gain | Against the shot | The game's event |
| --- | --- | --- | --- | --- | --- |
| `bullet_ground` | 3 | 0.22 s | 0.214 | -15 dB | `shot`, a hit with mat `ground`; placed at the hit's point |
| `bullet_wood` | 3 | 0.12 to 0.14 s | 0.351 | -12 dB | `shot`, a hit with mat `wood`; placed at the point |
| `bullet_stone` | 3 | 0.16 to 0.18 s | 0.544 | -12 dB | `shot`, a hit with mat `stone` or `rock`; placed at the point |
| `bullet_cloth` | 3 | 0.13 s | 0.237 | -17 dB | `shot`, a hit with mat `cloth`; placed at the point |
| `bullet_pass` | 3 | 0.18 to 0.21 s | 0.442 | -9 dB | `enemyShot` that misses and passes close: at the ear, to the side it passes; it passes at `peak_ms` (0.10 to 0.12 s in) |
| `outlaw_hurt` | 3 | 0.22 to 0.30 s | 0.786 | -7 dB | `enemyHurt`; placed at the outlaw |
| `outlaw_died` | 3 | 0.38 to 0.50 s | 0.617 | -5 dB | `enemyDied`; placed at the outlaw; **instead of** `outlaw_hurt`, not on top of it |
| `outlaw_fall` | 3 | 0.32 to 0.34 s | 0.324 | -11 dB | no event yet: the body landing, about 0.6 s after `enemyDied` |

Every OGG is between 4 and 8 KB; the twenty-four are 138 KB together.

For Wade, GD:

- **Ready to copy.** `enemyHurt` and `enemyDied` are the sounds the player learns to listen for: at these gains a
  hit's peak is nearly as high as the shot's, on purpose. If the guard pumps on them, say so and I lower them.
- **The bullet lands a moment after the shot.** In the film a hit at 15 m is laid 0.07 s after the shot and one at
  35 m 0.15 s after, so the ear hears boom, then the hit. The game's distance may give that by itself; if a hit
  plays in the very frame of the shot, the shot covers it.
- **`outlaw_fall` needs a moment**: when the body reaches the ground (0.62 s after the kill in the film).
- **In the game since your commit b6e4cb7** (the first five): a hit is laid the distance / 250 m/s after the shot,
  `outlaw_fall` 0.45 s after the kill. `bullet_stone`, `bullet_cloth` and `bullet_pass` came after that copy.
- `bullet_pass` is for a shot that misses the player: start it so that `peak_ms` falls when the ball is beside him.
- `hay` and `plant` have no sound of their own (`bullet_ground` is the least wrong). `head` on `enemyHurt` has none
  yet either; a stone's whine is left out on purpose (a made tone).

## The measurements

| File | Length | Attack | Centre | under 250 Hz | 250 Hz to 1 kHz | 1 to 4 kHz | over 4 kHz |
| --- | --- | --- | --- | --- | --- | --- | --- |
| bullet_ground_1 to 3 | 214 to 233 ms | 0.7 to 1.7 ms | 3248 to 3524 Hz | 4 to 7 % | 2 to 9 % | 51 to 61 % | 32 to 38 % |
| bullet_wood_1, 3; 2 | 120 to 136 ms | 0.1 to 1.0 ms | 1084, 1163; 4169 Hz | 2 to 4 % | 77, 74; 14 % | 17, 19; 35 % | 4, 5; 47 % |
| bullet_stone_1 to 3 | 157 to 173 ms | 0.3 to 0.7 ms | 1968 to 4112 Hz | 0 to 8 % | 3 to 7 % | 48 to 89 % | 7 to 37 % |
| bullet_cloth_1 to 3 | 130 ms | 0.8 to 1.0 ms | 1098 to 1358 Hz | 32 to 40 % | 17 to 32 % | 31 to 37 % | 4 to 8 % |
| bullet_pass_1 to 3 | 175 to 198 ms | it passes at 92 to 104 ms | 4012 to 4540 Hz | 0 % | 2 to 4 % | 48 to 60 % | 37 to 48 % |
| outlaw_hurt_1 to 3 | 218 to 299 ms | 0.5 to 0.8 ms | 881 to 1710 Hz | 2 to 7 % | 52 to 88 % | 6 to 26 % | 4 to 15 % |
| outlaw_died_1 to 3 | 380 to 502 ms | 0.1 to 0.9 ms | 769 to 1422 Hz | 4 to 6 % | 63 to 79 % | 12 to 23 % | 3 to 8 % |
| outlaw_fall_1 to 3 | 314 ms | 4.5 to 28 ms | 281 to 486 Hz | 43 to 81 % | 16 to 50 % | 3 to 7 % | 1 % |

Over the whole sound the voice carries most of a hit's energy (250 Hz to 1 kHz). In the first 30 ms, where the hit
itself is, a hurt has 58 to 80 % of its energy above 1 kHz and a kill 46 to 65 %: the slap leads.

## What is for Robin's ear

Nobody in the studio can hear. Robin judges:

1. **The men's voices were picked blind**, by their length and shape. One of them may be a fighting shout and not a
   man hit. Say which number is wrong and it is swapped (there are 63 to choose from).
2. Is a hit sharp enough to be heard under the shot? Is the kill clearly more than a hit?
3. Is it too much, or not enough? (His words were "expressive, impactful"; mine was "not gory" before that.)
4. Into the street: a bullet in dirt, or a hiss? Into wood: a board hit, or a knock on a door?
5. Into stone: a chip of stone, or two pebbles? The bullet passing: a ball going by, or an arrow?

## Not tested

Not heard by anyone. The first five are in the game (Wade, GD, b6e4cb7); stone, cloth and the pass are not yet.

## How it is made again

`node sfx\wave-1-hits\build.js` writes the masters to `work\sfx\wave-1-hits\`; copy them here (fresh, every time:
levelling a file twice changes it); then `node tools\sfx-level.js out\wave-1-hits sfx\wave-1-hits\_levels.json
--weighted --anchor out\wave-1-guns\revolver_shot_1.wav:1.0`, `node tools\sfx-ogg.js out\wave-1-hits`, and the
preview from `sfx\wave-1-hits\_tour.json`.
