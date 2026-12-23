# Wave 1, the things that can be handled: glass, wood, the hands, the cart (Hank, SD, 2026-12-23)

Robin, 2026-12-23: "I want the enviroment to feel interactable, thinga like: pushing on a cart to have it rolling to
use as cover; windows to shoot/crack/break; objects to break; bottles/glasses to shoot on tables/bars etc; objects you
can pick up and throw; barrels/boxes etc you can pick up and place to jump on to reach places like roofs/balconies".

Wade, GD asked the same day for what those things sound like (`Game Developer\docs\sound-demands.md`, "The things
that can be handled"). This is all of it: **21 sounds, 53 files, 393 KB.** Everything here is **mine** until Robin has
heard it. Nobody in the studio has heard any of it. **In the game since Wade, GD's commit e45db08** (2026-12-23).

**To try it in the game** (on the computer, `http://localhost:5180`, Play, Bitter Wells): shoot a bottle on a bar or
a shelf; shoot a window twice (the first ball cracks it, the second breaks it); three balls into a crate; E on a crate
takes it up, E again sets it down, Mouse 1 throws it; walk into either end of a hand cart to push it.

**Two things are weaker than the rest, and I say so plainly:**

- **The glass is a first cut.** One recording of glass breaking is on this PC: a Christmas ball falling and breaking
  (BigSoundBank 1121, CC0). The bottle, the drinking glass, the window's crack and the window are all cut from it,
  played slower for thicker glass. It is real glass, but it is one thin ball, not a bottle and not a pane. Real
  bottles and a real pane are on a list for Robin to say yes to (below); these four are rebuilt when they are in.
- **The cart's rolling is built, not recorded**: shaped noise over a recording of stone grinding. No recording of a
  wheel on dirt is on this PC. Two are on the same list.

**Listen:** `preview.mp3` (60 s). The breaking sounds and the landings are at the game's levels against each other;
**the hands and the cart are played 6 dB louder than that**, so a phone shows them.

| At | What |
| --- | --- |
| 0:00 | a shelf shot along: six bottles in a second |
| 0:02 | the three bottles, one by one |
| 0:05 | three drinking glasses |
| 0:07 | a window cracks, then breaks (0:08); again (0:10); a third window (0:12) |
| 0:14 | three crates; 0:17 three barrels; 0:21 three chairs |
| 0:25 | a crate taken up and set down, three times (the third lift has no grunt) |
| 0:31 | a bottle taken up and set down, twice; 0:34 no room, twice |
| 0:36 | a crate lifted, thrown, landing on the street; 0:39 thrown onto boards; 0:40 thrown at a man |
| 0:42 | the landings one by one: street, street, boards, boards, a man, a bottle landing whole (twice) |
| 0:47 | the cart: the creak as it takes the weight, six seconds rolling with the wheel's knocks coming faster, the stop (0:54) |
| 0:56 | the cart once more, shorter |

## What it is

The library first (Robin, 2026-11-01: "whenever you need a new sound, check if those could be used"). Four of his own
picks from the Survival game are in here, copied, never moved:

| His pick | What he said then | Here |
| --- | --- | --- |
| `boxbreak_v` (a box breaking) | pick: "a nice snappy comforting sound" | the crate breaking, a touch lower (a crate is bigger than a box) |
| `logthud_v` (a log's thud) | pick | a crate set down; a thing landing on the street; no room |
| `creak_b` (a hull creaking) | pick | the cart taking the weight; the cart settling as it stops |
| `swing_e`, `swing_f` (a light and a heavy swing) | pick (2026-10-15) | the air of a throw |

| Sound | Made from | What was added |
| --- | --- | --- |
| a bottle breaking | the glass ball's break at 0.72 to 0.84 of its speed, its own low half under it, four of its own pieces after | nothing synthetic |
| a drinking glass breaking | the same break at 1.04 to 1.24 of its speed (thinner, smaller), three pieces after | nothing |
| a window cracking | the first 40 ms of the break, a twig's crack with its low end taken off (the crack running), two small ticks | nothing; nothing falls |
| a window breaking | the break three times on top of itself, the lowest first (0.56 to 0.66 of its speed), fourteen pieces falling for 0.9 s, the frame's knock | nothing |
| a crate breaking | `boxbreak_v`, a heavy wood knock under it, three boards landing (0.25, 0.43, 0.6 s) | nothing |
| a barrel breaking | a real crack of thick wood (Independent.nu), a hollow plank slowed, two staves landing, an iron hoop ringing down | nothing |
| a chair breaking | a real piece of wood breaking (rubberduck), a crack on its front, a knock for its body, two sticks landing | nothing |
| a crate taken up | cloth, a board leaving the ground, the man's strain kept low and dull (HaelDB's man number one, the player's voice) | the third file has no voice, so the grunt is not there every time |
| a bottle taken up; set down | one piece of the glass, a small knock of wood, a breath of cloth | nothing |
| a crate set down | `logthud_v` slowed, a heavy wood knock under it | nothing |
| a thing thrown | the man's effort (man number one), then the air (`swing_f`, `swing_e`) | nothing |
| no room | `logthud_v` slowed, a soft heavy thump, under a low-pass at 1.3 kHz: one dull bump | nothing |
| landing on the street | `logthud_v`, a soft heavy thump | a little grit (shaped noise, 9 dB under) |
| landing on boards | a plank, a heavy wood impact, a wood hit, a small rattle 60 ms after | nothing |
| striking a man | a heavy punch with a wood knock in it. His cry is the game's own (`enemyHurt`) | nothing |
| a bottle landing whole | one piece of the glass slowed, a soft thump | nothing |
| the cart rolling | **built**: a low rumble, a crunch around 1.3 kHz that flutters (iron tyres on packed dirt), the bed's rattle around 480 Hz, all shaped noise, over a recording of stone grinding | everything but the grind |
| a wheel's knock | wood, a plank, a wood hit, a little iron, a small rattle after | nothing |
| the cart taking the weight | `creak_b`, a low wood knock as the wheels give | nothing |
| the cart stopping | a heavy wood impact, a plank, iron, the bed rattling, `creak_b` as it settles | nothing |

## The files, the gains, the events

The game's files are in `game\`: OGG Vorbis quality 4, 48 kHz, mono, with `game\wave-1-things.json`. **Play one of a
sound's files at random, multiplied by its gain.** The gains are set against the six-shooter's shot at 1.0
(`out\wave-1-guns\revolver_shot_1.wav`) by the hearing-weighted measure. Inside a sound every file is as loud as its
quietest one, so a file's peak is at or a little under -1 dBFS.

| Sound | Files | Length | Gain | Against the shot | The game's event |
| --- | --- | --- | --- | --- | --- |
| `smash_bottle` | 3 | 0.26 to 0.28 s | 0.563 | -10 dB | `smash`, kind `bottle` |
| `smash_glass` | 3 | 0.19 to 0.23 s | 0.502 | -13 dB | `smash`, kind `glass` |
| `crack_pane` | 2 | 0.13 s | 0.742 | -12 dB | `crack` |
| `smash_pane` | 3 | 0.88 to 0.92 s | 0.684 | -7 dB | `smash`, kind `pane` |
| `smash_crate` | 3 | 0.72 to 0.74 s | 0.55 | -8 dB | `smash`, kind `crate` |
| `smash_barrel` | 3 | 0.75 to 0.79 s | 0.447 | -7 dB | `smash`, kind `barrel` |
| `smash_chair` | 3 | 0.59 to 0.64 s | 0.376 | -10 dB | `smash`, kind `chair` |
| `lift_wood` | 3 | 0.30 to 0.40 s | 0.13 | -19 dB | `lift`, any kind but `bottle` and `glass` |
| `lift_bottle` | 2 | 0.13 s | 0.216 | -22 dB | `lift`, kind `bottle` or `glass` |
| `putdown_wood` | 3 | 0.30 s | 0.368 | -15 dB | `putDown`, any kind but `bottle` and `glass` |
| `putdown_bottle` | 2 | 0.06 s | 0.246 | -20 dB | `putDown`, kind `bottle` or `glass` |
| `throw` | 3 | 0.5 s | 0.172 | -16 dB | `throw` |
| `no_room` | 2 | 0.10 s | 0.207 | -17 dB | `noRoom` |
| `thud_dirt` | 3 | 0.29 s | 0.422 | -11 dB | `thud` on `ground` |
| `thud_boards` | 3 | 0.18 to 0.19 s | 0.463 | -10 dB | `thud` on a wall, a floor of boards, a roof, a porch |
| `thud_man` | 2 | 0.17 s | 0.442 | -9 dB | `thud` on `outlaw` |
| `thud_glass` | 2 | 0.07 s | 0.422 | -15 dB | `thud` with `mat` glass (a bottle that lands and does not break) |
| `cart_roll` | 1, **a loop** | 3.2 s | 0.104 | -19 dB at full speed | while a cart rolls |
| `cart_knock` | 3 | 0.12 s | 0.272 | -15 dB | a wheel's knock, every 0.85 m today |
| `cart_start` | 2 | 0.73 s | 0.389 | -15 dB | `cartStart` |
| `cart_stop` | 2 | 0.33 s | 0.417 | -11 dB | `thud` with kind `cart` |

Every OGG is between 4.2 and 12.1 KB, and the loop is 29.7 KB (the budget is 60); the fifty-three are 393 KB together.

**For Wade, GD, how to play them:**

- **The breaking sounds carry as you asked.** With your own falling-off (a reach of 16), a window at 16 m plays 4 dB
  under what it is beside the player: still as loud as a bullet into wood at his elbow. A bottle at 14 m plays 3.4 dB
  under: still 5 dB over a step on boards. Lay them by `hitDelay` after a shot as the stand-ins are.
- **Six bottles in a second**: each is a quarter of a second, so two overlap. Never the same file twice running.
- **The lift's grunt**: two of the three `lift_wood` files have it. If Robin finds a grunt at every crate too much,
  play only `lift_wood_3`.
- **`thud`**: keep your own speed factor (`min(1, 0.35 + speed / 9)`) on top of the gain. A thing of glass that
  lands whole is `thud_glass`; one that breaks is `smash`, and no thud is wanted under it.
- **`cart_roll` is a loop**: `"loop": true` in the json. 153600 samples, and the OGG decodes to exactly that; its end
  runs into its start (measured: no step at the seam). Start it when a cart moves and stop it when none does, with a
  fade of 0.1 s both ways. **Gain: the json's gain times speed / 2.6. Rate: 0.8 at a crawl to 1.15 at full speed**
  (`playbackRate = 0.8 + 0.35 * speed / 2.6`), so a fast cart is higher as well as louder. No filter is needed.
- **`cart_knock`** as your stand-in plays it: one each 0.85 m rolled, placed at the cart.
- **`cart_stop`** needs no speed factor below 1 m/s: a cart that only nudges a wall can skip it.

## For Robin's ear

1. **The glass: glass, or ice, or a light bulb?** It is one glass ball. If the bottle does not sound like a bottle,
   the answer is the download below, not more work on this.
2. **The cart: wheels on a dirt street, or a radio's hiss?** It is the one sound here made mostly from noise.
3. **The grunt when a crate is taken up** (0:25, 0:27): wanted, or tiresome? It was picked blind, by its length and
   its pitch alone. So was the effort in the throw (0:36, 0:38, 0:40).
4. **The crate** is his own pick from the Survival game, a touch lower. Still "snappy" and "comforting"?
5. **The window**: is 0.9 s of falling glass a pleasure, or too long when three go in a row?

## What I would download, with Robin's yes

All from BigSoundBank (Joseph Sardin, bigsoundbank.com), all **CC0** as its pages say, no sign-in needed. Nothing is
downloaded yet.

| Number | Name on the site | Length | Size | For |
| --- | --- | --- | --- | --- |
| 0649 | Recycling bin glass #1 | 1:12 | 1.5 MB (OGG) | bottles thrown into a glass bin: real bottle glass, many throws to cut from (the page does not say how many break) |
| 2681 | Recycling bin glass #2 | 0:25 | 377 KB (OGG) | empty glasses thrown into a container |
| 0771 | Broken glass | 0:09 | 767 KB (WAV) | a pane, the pieces falling |
| 0387 | A Mirror Explodes | 0:02 | 135 KB (WAV) | a pane's break |
| 0148 | Glass Burst | 0:02 | 157 KB (WAV) | a drinking glass on the floor |
| 1591 | Broken Glass of Champagne | 0:02 | 189 KB (WAV) | a drinking glass |
| 1122, 1123 | Broken Christmas Ball #2, #3 | 0:02 each | 131 and 126 KB (WAV) | two more of the one I have |
| 0214 | Bottle on a table | 0:28 | 733 KB (OGG) | a bottle set down, eleven times |
| 0487 | Bottle clink | 0:22 | 330 KB (OGG) | a bottle taken up, a bottle landing whole |
| 1316, 1317 | Devil handling #1, #2 (a hand truck rolling on a path) | 0:19, 0:15 | not shown on the list page; about 0.3 MB each as OGG | the cart rolling |
| 2516 | Squeaky wheelbarrow #1 | 0:44 | not shown; about 0.6 MB as OGG | the cart's axle |

Thirteen files, 4.4 MB for the ten whose size the site shows and about 1.2 MB more for the three of the cart, into
`sfx\ref\` (not into the game; the game gets only what is cut from them).

## Not tested

- Nobody has heard any of it. Lengths, levels, the loop's seam and the balance between low and high are measured.
- In the game it has run once with the volume at nothing (Wade, GD, 2026-12-23): all 53 files load, every event and
  a cart starting, rolling, stopping and starting again, no errors. Not heard there by anyone.
- The preview's cart is two loops laid end to end, so the seam is in it at 0:51. In the game the rate and the gain
  move with the speed; the preview does not show that.

## Origins and licences

All CC0, all already on Robin's PC, copied (the originals are untouched); `ref\README.md` has the list by sound.

- Robin's picks from the Survival game's library, fetched with `tools\fetch-common-sounds.mjs`: `boxbreak_v`,
  `logthud_v` (that studio's own builds from CC0 wood recordings), `creak_b` (its build from a tree creak and a wood
  squeak), `swing_e`, `swing_f` (remaxim's 3 melee sounds, from qubodup's "Swish", OpenGameArt; free for any use).
- The glass: "Broken Christmas ball #1", BigSoundBank 1121, Joseph Sardin, CC0 (downloaded 2026-10-24 for the Survival
  game, Robin's yes the same day).
- Wood: Independent.nu's wooden cracks (OpenGameArt, CC0); rubberduck's 100 CC0 metal and wood SFX; Kenney's Impact
  Sounds and RPG Audio (CC0).
- The voice: HaelDB's male grunts and yells (OpenGameArt, CC0), man number one, the player's voice in the hits too.
- The grind under the cart: `grind_1`, four seconds of stone grinding cut by the Survival game's studio from one of
  its BigSoundBank stone recordings (most likely "Tombstone: opening", 0580; its notes do not say which). CC0 either way.
