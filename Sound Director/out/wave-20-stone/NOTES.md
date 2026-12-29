# A boot on stone

Hank, SD, built 2026-12-28 and delivered 2026-12-29, asked by Wade, GD ("footsteps on stone, his and the outlaws'"). Robin, 2026-12-28, in Wade, GD's chat, of All Souls: "dark and scary". Everything here is
**mine** until Robin has heard it. **Nobody has heard it**: I cannot hear; it is measured. In the game since 2026-12-29 (Wade, GD, 4afad2a), played as written here.

## To listen

`preview.mp3` (1:08), headphones, as loud as in the game: 0:00 the hotel's drive, four steps on earth, then on the paving · **0:07 a crypt: you walk, a man walks behind you to the left, you stop, he goes on for a bit** · 0:21 the lower
dungeon, wet: you creep, a man comes · 0:31 the church, which is timber now, and you jump off a step. From 0:41 each alone and louder: earth, boards, **stone**, wet stone; an outlaw on earth, on stone, on wet stone; the landing; the
three rooms. On the phone page: the World tab, at the top. A phone shows the crack and the room, not the weight, and not who is left or right.

## The sounds

Gain: the six-shooter's shot is 1.0. `game\wave-20-stone.json` has the gains and the rate.

| Name | Files | Length | Size | Gain | How I would play it (mine; Wade, GD's to change) |
| --- | --- | --- | --- | --- | --- |
| `step_stone` | 4 | 0.13 to 0.14 s | 19 KB | 0.202 | footstep on stone: his own boot, at the ear. A quiet step is the same file at a quarter, as step_dirt. Dry: where stone is also over his head, step_vault or step_nave goes with it |
| `outlaw_step_stone` | 4 | 0.14 s | 19 KB | 0.193 | an outlaw's boot on stone, placed, as outlaw_step_wood (never one file twice running, a walk at 0.75). Dry, as his |
| `land_stone` | 3 | 0.14 to 0.16 s | 14 KB | 0.417 | land on stone: both boots. Scaled by the fall's speed, as land |
| `step_stone_wet` | 4 | 0.15 to 0.16 s | 19 KB | 0.141 | in the place of step_stone in the lower dungeon (`where` low), where the floor is wet but not under water |
| `outlaw_step_stone_wet` | 4 | 0.15 to 0.17 s | 19 KB | 0.148 | in the place of outlaw_step_stone there |
| `step_vault` | 2 | 0.89 to 0.96 s | 13 KB | 0.064 | what a vault gives back to a step: started with the step, the same moment, the same scale (a crouched one at a quarter), at the ear for his and placed for an outlaw's. The crypts, both dungeons, the cellar, a tunnel in the rock. No step in it |
| `step_nave` | 2 | 2.12 to 2.22 s | 20 KB | 0.074 | the same in a hall in the rock: the answer comes late and lasts more than 2 s. Not in the church any more: that is step_church |
| `step_church` | 2 | 1.08 to 1.12 s | 13 KB | 0.068 | **new 2026-12-29:** the same in the church of All Souls, which is timber: an answer of 1.1 s, warm. With step_planks or step_stone, whatever the floor is |

**25 files, 137 KB in all**, a folder of its own; nothing in the first load. What was asked for is the first three (11 files, 51 KB); every one is about 5 KB, as `step_dirt`. The other four are my answer to "the wet lower dungeon", and the room.

## Three questions, answered

- **A landing on stone?** Yes: `land_stone`. `land` is a dull thump with sand in it, 57 to 65 % of it under 250 Hz; off a crypt's lid it would say earth. In the place of `land`, scaled by the same speed.
- **Wet below, dry above?** Yes, and for a reason of play: with his eyes shut he should know he has gone down. `step_stone_wet` and `outlaw_step_stone_wet` in the place of the dry ones where your `ward(g)` says `low`. Where the floor is under
  water it stays `step_water`.
- **The room.** The steps are dry on purpose, for the hotel's drive lies under an open sky. What makes a crypt a crypt is what comes back, so that is a sound of its own, **without a step in it**: start it together with the step, the same instant.

| Where he is | With each step |
| --- | --- |
| All Souls, `ward(g)` `crypt` and `low`; a tunnel in the rock (`caveAt(g)` 1); the hotel's cellar | `step_vault` |
| a hall in the rock (`caveAt(g)` 2) | `step_nave` |
| All Souls, the church (2026-12-29: timber, Robin's pick "The crooked church.") | `step_church`; the step itself is `step_planks` where the floor is boards |
| All Souls, Pell's hall under the altar | `step_vault` |
| under the open sky (the drive, the graves) | nothing |

For his own: at the ear, at the step's own scale (1, a crouched one 0.25). **For an outlaw's: at the square root of the step's scale, and a third of its pan.** That is how a vault does it: a man far off is heard by his echo before he is heard by
his boots, and you know someone is there before you know where. Only the nearest one or two men, for it lasts a second. For a landing: `step_vault` or `step_nave` at 2.2 times its gain.
If it is too much work: the first three alone are worth having.

**So it is in the game** (Wade, GD, 4afad2a): all seven, the echo of an outlaw's step for the nearest two and only when he and the man stand in the same kind of room. His addition: in All Souls a metre of height counts for five, so a man on the floor below is not heard as if beside him. Right in the rock (mine);
under the open sky I would count a metre as a metre: the terrace lies 6 m over the yard, which makes 30, and past 25 no boot is heard.

**An idea, not made, for you or for Robin to judge (mine):** in the lower dungeon, (in Wade, GD's idea bank since 2026-12-29, for Robin) when he stops walking, once in a long while one step more is heard behind him: `outlaw_step_stone_wet` with `step_vault`, 0.5 s after his last, and nobody there. No new sound is needed. Twice in the whole
level at most, and never when a man is really near, or he stops trusting his ears.

## What it is made of, and why

A real man in hard shoes on a tiled floor (his), and a leather shoe that creaks (the outlaws', played slower, so they weigh more), both from an old film sound library. The heel comes first, then the sole; in the recording 0.11 s after
it, here 0.07, since he walks faster than that man did. Kenney's steps on concrete lie under them for the weight, the front has the edge of a stone's clack, and there is a little sand. The outlaws keep their spur.

- **The first try sounded like boards, by the numbers:** the tiled floor rings at 500 to 630 Hz, exactly where my steps on boards do, and four fifths of each step lay between 250 Hz and 1 kHz. That ring is cut by 9 to 11 dB and the crack over 1.5 kHz brought up.
- The first room was too short and too soft: it was gone under the crypt's air 0.15 s after the heel. It now lasts 1.4 s to nothing, and between two steps it lies 5 dB over the air.

## Measured

| | Under 250 Hz | 250 to 1000 | 1 to 4 kHz | Over 4 kHz | Middle |
| --- | --- | --- | --- | --- | --- |
| a step on earth (`step_dirt`) | 27 to 49 % | 40 to 60 | 8 to 12 | 2 to 4 | 520 to 810 Hz |
| a step on boards (`step_planks`) | 14 to 18 % | 67 to 83 | 2 to 17 | 0 to 1 | 490 to 650 Hz |
| **a step on stone** | 17 to 28 % | 26 to 34 | 31 to 45 | 6 to 11 | 1320 to 1510 Hz |
| **on wet stone** | 9 to 16 % | 44 to 49 | 34 to 45 | 2 to 4 | 980 to 1230 Hz |
| **an outlaw's on stone** | 9 to 32 % | 33 to 64 | 26 to 34 | 1 to 2 | 820 to 1020 Hz |

Wet against dry: 15 to 70 ms after the heel there is 9 to 11 dB more of the bright part in his steps, 3 to 6 in the outlaws' (their leather shoe is longer to begin with). His step is a decibel louder than on earth and one under boards; an outlaw's 2.5 over his own on earth, so that he is heard. The heel sounds 5 ms after a file's start. All takes of one sound are equally loud.
Every packed file is as long as its master and silent after it.

## For Robin's ear

Is it stone, or a kitchen floor? Does the crypt feel like a crypt? Is the man behind you a man, and does it make you turn round? Is the wet one wet? Do your own steps wear on you after a minute?

## Where it comes from

New, downloaded for this (Robin, 2026-12-27: "Download sounds you need"): three recordings from "Red Library: Footsteps 1" at the Internet Archive (https://archive.org/details/Red_Library_Footsteps_1), sound effects of the USC cinema school and the
Sunset Editorial collection, **CC0**, no sign-in: "Footsteps on Hard Tile Floor" (7.5 MB), "Steady Leather Shoe" (14.3 MB), "Shoes on Tile Floor" (10.6 MB, not used: noise). Fourteen single steps of them are kept in `sfx\ref\steps\`. The rest was here: Kenney (CC0), rubberduck (CC0),
BigSoundBank (CC0), the Survival game's library. Which piece is in which sound: `sfx\ref\README.md`.

## To build it again

`node sfx\wave-20-stone\build.js`, `bash work/pack.sh wave-20-stone` (levels and the game's files), `node sfx\wave-20-stone\_listen.js` (the listening file).
