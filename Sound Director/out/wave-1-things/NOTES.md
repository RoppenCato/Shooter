# Wave 1, the things that can be handled: glass, wood, the hands, the cart (Hank, SD, 2026-12-23)

Robin, 2026-12-23: "I want the enviroment to feel interactable, thinga like: pushing on a cart to have it rolling to
use as cover; windows to shoot/crack/break; objects to break; bottles/glasses to shoot on tables/bars etc; objects you
can pick up and throw; barrels/boxes etc you can pick up and place to jump on to reach places like roofs/balconies".

Wade, GD asked the same day for what those things sound like (`Game Developer\docs\sound-demands.md`, "The things
that can be handled"). This is all of it: **21 sounds, 53 files, 419 KB.** Everything here is **mine** until Robin has
heard it. Nobody in the studio has heard any of it.

**2026-12-29: the windows are gone from here.** `crack_pane` and `smash_pane` are in `out\wave-21-glass\` now, made anew (Robin: "There should also be a satisfying crash and glass flying"), and the five old files in `out\_archive\windows-2026-12-23\`. So this set is
19 sounds and 48 files; `preview.mp3` and the tables below still have the old ones.

## What changed in this drop (2026-12-23, later): the glass is real glass, the cart a real wheel

The first cut (in the game since Wade, GD's commit e45db08) had all its glass from one Christmas ball and a cart made
of noise. I asked Robin for thirteen recordings; **Robin, 2026-12-23: "Yeah"**. They are in, and eight sounds are
rebuilt from them. **Same names, same number of files, so the game's code needs nothing: copy the folder whole.** The
gains in the json are new, and the cart's loop is 4.8 s where it was 3.2.

| Sound | Before | Now |
| --- | --- | --- |
| `smash_bottle` | the glass ball, slowed | three real bottles breaking, each cut plain from a recording of bottles thrown into a glass bin; 0.45 to 0.48 s with their own pieces (they were 0.27 s) |
| `smash_glass` | the glass ball, faster | a champagne glass breaking; a drinking glass bursting on a floor; a small bottle's break played faster |
| `crack_pane` | the ball's first 40 ms and a twig | the first ticks of a real pane giving |
| `smash_pane` | the ball three times over | a mirror bursting, whole; a real pane's breaks, slowed, with real pieces falling after |
| `lift_bottle`, `putdown_bottle`, `thud_glass` | one piece of the ball and a wood knock | a real bottle clinking; a real bottle set on a real table |
| `cart_roll` | shaped noise over stone grinding | a wheelbarrow rolling and a hand truck on a path, laid together; nothing synthetic |

The thirteen other sounds (the wood, the hands, the throws, the landings, the cart's knock, creak and stop) are the
same files as before, to the byte.

**To try it in the game** (on the computer, `http://localhost:5180`, Play, Bitter Wells): shoot a bottle on a bar or
a shelf; shoot a window twice (the first ball cracks it, the second breaks it); three balls into a crate; E on a crate
takes it up, E again sets it down, Mouse 1 throws it; walk into either end of a hand cart to push it. **The new glass
and the new cart are in the game since Wade, GD's commit 40e04d1** (2026-12-23; his copy is mine file for file).

**What is still weak, said plainly:**

- **I picked the takes by measure, not by ear.** In the bin recording some bottles break and some only ring. I took
  the three throws that measure most like a break (noise-like, with pieces falling after) and left the ones that ring
  like a whole bottle. I may have picked wrong. If one of the three bottles sounds like a clank and not a break, say
  which (first, second, third) and I swap it: there are about twenty more throws to choose from.
- **The bottles break among other bottles**, in a bin, not on a bar. There is no wood of a shelf in them.
- **The cart is a wheelbarrow and a hand truck**, both smaller than a hand cart of 1880 and neither with iron tyres on
  wooden wheels. It is real rolling with real bumps and, by the measure, one squeak of the axle in each round of the
  loop (the one moment with more high in it; I cannot hear that it is a squeak). Whether it says "cart on a dirt
  street" is for Robin's ear.

**Listen:** `preview.mp3` (65 s). The breaking sounds and the landings are at the game's levels against each other;
**the hands and the cart are played 6 dB louder than that**, so a phone shows them. A phone shows glass well; it
does not show the cart's weight (a third of the cart is under 250 Hz).

| At | What |
| --- | --- |
| 0:00 | a shelf shot along: six bottles in a second |
| 0:02 | the three bottles, one by one |
| 0:05 | three drinking glasses |
| 0:07 | a window cracks, then breaks (0:08, the mirror); again (0:10); a third window (0:12) |
| 0:14 | three crates; 0:17 three barrels; 0:21 three chairs |
| 0:25 | a crate taken up and set down, three times (the third lift has no grunt) |
| 0:31 | a bottle taken up and set down, twice; 0:34 no room, twice |
| 0:36 | a crate lifted, thrown, landing on the street; 0:39 thrown onto boards; 0:40 thrown at a man |
| 0:42 | the landings one by one: street, street, boards, boards, a man, a bottle landing whole (twice) |
| 0:47 | the cart: the creak as it takes the weight, ten seconds rolling with the wheel's knocks (the loop comes round at 0:53), the stop (0:58) |
| 0:59 | the cart once more, five seconds |

## What it is

The library first (Robin, 2026-11-01: "whenever you need a new sound, check if those could be used"). Four of his own
picks from the Survival game are in here, copied, never moved:

| His pick | What he said then | Here |
| --- | --- | --- |
| `boxbreak_v` (a box breaking) | pick: "a nice snappy comforting sound" | the crate breaking, a touch lower (a crate is bigger than a box) |
| `logthud_v` (a log's thud) | pick | a crate set down; a thing landing on the street; no room |
| `creak_b` (a hull creaking) | pick | the cart taking the weight; the cart settling as it stops |
| `swing_e`, `swing_f` (a light and a heavy swing) | pick (2026-10-15) | the air of a throw |

Sound effects from a reference, and he picks the plain recording nearly every time: so the glass is cut plain. Only
the window is laid from more than one recording.

| Sound | Made from | What was added |
| --- | --- | --- |
| a bottle breaking | one throw each out of "Recycling bin glass #1" (at 44.1, 23.0 and 7.9 s of it), from its first sound, with its own pieces; the bin's thump taken off below 220 Hz | nothing |
| a drinking glass breaking | "Broken Glass of Champagne", whole; "Glass Burst", its first third of a second, slowed to 0.7 and made to fall away; a short break out of the bin (at 52.0 s) at 1.25 of its speed (smaller) | nothing |
| a window cracking | the first tick of a break in "Broken glass" (a pane), and the small ticks that follow it in the recording | nothing; nothing falls |
| a window breaking | the first: "A Mirror Explodes", whole. The other two: two of the pane's breaks on each other, slowed to 0.7 to 0.9 (a window is bigger), then real pieces falling (the burst glass's pieces scattering; a bottle's pieces settling), the mirror's own pieces landing for weight. The frame's knock under all three | nothing synthetic |
| a crate breaking | `boxbreak_v`, a heavy wood knock under it, three boards landing (0.25, 0.43, 0.6 s) | nothing |
| a barrel breaking | a real crack of thick wood (Independent.nu), a hollow plank slowed, two staves landing, an iron hoop ringing down | nothing |
| a chair breaking | a real piece of wood breaking (rubberduck), a crack on its front, a knock for its body, two sticks landing | nothing |
| a crate taken up | cloth, a board leaving the ground, the man's strain kept low and dull (HaelDB's man number one, the player's voice) | the third file has no voice, so the grunt is not there every time |
| a bottle taken up | a soft clink out of "Bottle clink", a breath of cloth | nothing |
| a bottle set down | a set-down out of "Bottle on a table", a small clink on it | nothing |
| a crate set down | `logthud_v` slowed, a heavy wood knock under it | nothing |
| a thing thrown | the man's effort (man number one), then the air (`swing_f`, `swing_e`) | nothing |
| no room | `logthud_v` slowed, a soft heavy thump, under a low-pass at 1.3 kHz: one dull bump | nothing |
| landing on the street | `logthud_v`, a soft heavy thump | a little grit (shaped noise, 9 dB under) |
| landing on boards | a plank, a heavy wood impact, a wood hit, a small rattle 60 ms after | nothing |
| striking a man | a heavy punch with a wood knock in it. His cry is the game's own (`enemyHurt`) | nothing |
| a bottle landing whole | a loud clink out of "Bottle clink", the bump of a bottle on a table under it | nothing |
| the cart rolling | 5.4 s of "Squeaky wheelbarrow #1" (the weight, the wheel's bumps, the axle) and 4.3 s of "Devil handling #2" slowed to 0.8 (a hand truck on a path: the grit), the loudest knocks of both pulled down so none sticks out of the loop, the last 0.6 s folded under the first | nothing synthetic |
| a wheel's knock | wood, a plank, a wood hit, a little iron, a small rattle after | nothing |
| the cart taking the weight | `creak_b`, a low wood knock as the wheels give | nothing |
| the cart stopping | a heavy wood impact, a plank, iron, the bed rattling, `creak_b` as it settles | nothing |

## The files, the gains, the events

The game's files are in `game\`: OGG Vorbis quality 4, 48 kHz, mono, with `game\wave-1-things.json`. **Play one of a
sound's files at random, multiplied by its gain.** The gains are set against the six-shooter's shot at 1.0
(`out\wave-1-guns\revolver_shot_1.wav`) by the hearing-weighted measure. Inside a sound every file is as loud as its
quietest one, so a file's peak is at or a little under -1 dBFS.

Every sound plays as loud against the shot as it did before. **The gains of the eight rebuilt sounds are new**
(their files are new, so the number that brings them to the same loudness is new); the other thirteen are unchanged.

| Sound | Files | Length | Gain | It was | Against the shot | The game's event |
| --- | --- | --- | --- | --- | --- | --- |
| `smash_bottle` | 3 | 0.45 to 0.48 s | **0.427** | 0.563 | -10 dB | `smash`, kind `bottle` |
| `smash_glass` | 3 | 0.31 to 0.38 s | **0.216** | 0.502 | -13 dB | `smash`, kind `glass` |
| `crack_pane` | 2 | 0.16 to 0.17 s | **0.324** | 0.742 | -12 dB | `crack` |
| `smash_pane` | 3 | 0.80 to 0.98 s | **0.661** | 0.684 | -7 dB | `smash`, kind `pane` |
| `smash_crate` | 3 | 0.72 to 0.74 s | 0.55 | | -8 dB | `smash`, kind `crate` |
| `smash_barrel` | 3 | 0.75 to 0.79 s | 0.447 | | -7 dB | `smash`, kind `barrel` |
| `smash_chair` | 3 | 0.59 to 0.64 s | 0.376 | | -10 dB | `smash`, kind `chair` |
| `lift_wood` | 3 | 0.30 to 0.40 s | 0.13 | | -19 dB | `lift`, any kind but `bottle` and `glass` |
| `lift_bottle` | 2 | 0.14 s | **0.083** | 0.216 | -22 dB | `lift`, kind `bottle` or `glass` |
| `putdown_wood` | 3 | 0.30 s | 0.368 | | -15 dB | `putDown`, any kind but `bottle` and `glass` |
| `putdown_bottle` | 2 | 0.14 s | **0.13** | 0.246 | -20 dB | `putDown`, kind `bottle` or `glass` |
| `throw` | 3 | 0.5 s | 0.172 | | -16 dB | `throw` |
| `no_room` | 2 | 0.10 s | 0.207 | | -17 dB | `noRoom` |
| `thud_dirt` | 3 | 0.29 s | 0.422 | | -11 dB | `thud` on `ground` |
| `thud_boards` | 3 | 0.18 to 0.19 s | 0.463 | | -10 dB | `thud` on a wall, a floor of boards, a roof, a porch |
| `thud_man` | 2 | 0.17 s | 0.442 | | -9 dB | `thud` on `outlaw` |
| `thud_glass` | 2 | 0.12 s | **0.168** | 0.422 | -15 dB | `thud` with `mat` glass (a bottle that lands and does not break) |
| `cart_roll` | 1, **a loop** | **4.8 s** (it was 3.2) | **0.106** | 0.104 | -19 dB at full speed | while a cart rolls |
| `cart_knock` | 3 | 0.12 s | 0.272 | | -15 dB | a wheel's knock, every 0.85 m today |
| `cart_start` | 2 | 0.73 s | 0.389 | | -15 dB | `cartStart` |
| `cart_stop` | 2 | 0.33 s | 0.417 | | -11 dB | `thud` with kind `cart` |

Every OGG is between 4.2 and 13.7 KB, and the loop is 42.4 KB (the budget is 60); the fifty-three are 419 KB together.

Where the energy of the rebuilt sounds is (the share under 250 Hz, 250 Hz to 1 kHz, 1 to 4 kHz, above 4 kHz): the
bottles 0/5/54/41, 1/11/43/44, 1/19/39/41; the glasses 0/4/22/74, 0/2/21/78, 0/8/48/44 (thin and bright, as a
drinking glass is); the windows 15/37/23/25, 9/20/38/34, 6/15/52/27; the cart's roll 32/41/25/2.

**For Wade, GD, how to play them** (nothing here asks for a change in your code):

- **The breaking sounds carry as you asked.** With your own falling-off (a reach of 16), a window at 16 m plays 4 dB
  under what it is beside the player: still as loud as a bullet into wood at his elbow. A bottle at 14 m plays 3.4 dB
  under: still 5 dB over a step on boards. Lay them by `hitDelay` after a shot as you do.
- **Six bottles in a second**: each is now near half a second, so three overlap. Never the same file twice running.
- **The lift's grunt**: two of the three `lift_wood` files have it. If Robin finds a grunt at every crate too much,
  play only `lift_wood_3`.
- **`thud`**: keep your own speed factor (`min(1, 0.35 + speed / 9)`) on top of the gain. A thing of glass that
  lands whole is `thud_glass`; one that breaks is `smash`, and no thud is wanted under it.
- **`cart_roll` is a loop**: `"loop": true` in the json. 230400 samples (4.8 s), and the OGG decodes to exactly that;
  its end runs into its start (measured on the OGG: the jump at the seam is a quarter of a typical step). Start it
  when a cart moves and stop it when none does, with a fade of 0.1 s both ways. **Gain: the json's gain times
  speed / 2.6. Rate: 0.8 at a crawl to 1.15 at full speed** (`playbackRate = 0.8 + 0.35 * speed / 2.6`), so a fast cart
  is higher as well as louder. No filter is needed.
- **`cart_knock`** as you play it: one each 0.85 m rolled, placed at the cart. The roll now has the wheelbarrow's own
  small bumps in it. Wade, GD keeps 0.85 m (his call, 2026-12-23, by measure: at full speed the loop's loudest bumps
  play about 8 dB under his knocks, so the knocks still carry the wheel's beat). If Robin finds the cart too busy,
  1.7 m is one number to change.
- **`cart_stop`** needs no speed factor below 1 m/s: a cart that only nudges a wall can skip it.

## For Robin's ear

1. **The bottles: do all three break?** (0:02, 0:03, 0:04, one by one.) I chose them by measure. One that only
   clanks gets swapped.
2. **The drinking glasses** (0:05): thin and bright. Right for a glass on a bar, or too much like a light bulb still?
3. **The window** (0:08 the mirror; 0:10; 0:12): which of the three is the window you want? The first is one plain
   recording; the other two are laid from several.
4. **The cart** (0:48 to 0:58): a cart on a dirt street, or a wheelbarrow in a garden? Does the squeak please or
   annoy when it comes round every five seconds?
5. **The grunt when a crate is taken up** (0:25, 0:27): wanted, or tiresome? It was picked blind, by its length and
   its pitch alone. So was the effort in the throw (0:36, 0:38, 0:40).
6. **The crate** is his own pick from the Survival game, a touch lower. Still "snappy" and "comforting"?

## The download (Robin, 2026-12-23: "Yeah")

Thirteen recordings from BigSoundBank (Joseph Sardin, bigsoundbank.com), all **CC0** as its pages say, no sign-in, no
terms to click. Into `sfx\ref\glass\` (ten) and `sfx\ref\cart\` (three), nothing changed in them. Not into the game:
the game gets only what is cut from them.

| Number | Name on the site | Length | File | Size | Used for |
| --- | --- | --- | --- | --- | --- |
| 0649 | Recycling bin glass #1 | 1:12 | OGG | 1525 KB | the three bottles; one drinking glass; pieces under a window |
| 2681 | Recycling bin glass #2 | 0:26 | OGG | 377 KB | nothing yet (drinking glasses thrown into a container: they ring more than they break) |
| 0771 | Broken glass | 0:08 | WAV | 767 KB | the window's crack; two of the windows |
| 0387 | A Mirror Explodes | 0:01 | WAV | 135 KB | the first window; the pieces landing under the other two |
| 0148 | Glass Burst | 0:02 | WAV | 157 KB | one drinking glass; pieces under a window |
| 1591 | Broken Glass of Champagne | 0:01 | FLAC | 123 KB | one drinking glass |
| 1122, 1123 | Broken Christmas Ball #2, #3 | 0:01 each | FLAC | 49 and 41 KB | nothing (too thin: a tick) |
| 0214 | Bottle on a table | 0:28 | OGG | 733 KB | a bottle set down; a bottle landing whole |
| 0487 | Bottle clink | 0:22 | OGG | 330 KB | a bottle taken up, set down, landing whole |
| 1316, 1317 | Devil handling #1, #2 (a hand truck on a path) | 0:18, 0:15 | OGG | 645 and 505 KB | #2: the grit of the cart's roll. #1: nothing yet |
| 2516 | Squeaky wheelbarrow #1 | 0:44 | OGG | 372 KB | the weight, the bumps and the squeak of the cart's roll |

**5.6 MB in all (5,898,063 bytes), as I had said.** The three recordings of the cart were 1.5 MB together, not the
1.2 I guessed (the site's list did not show their size); three of the short ones came as FLAC (no loss), smaller than
the WAV I had counted.

## Not tested

- Nobody has heard any of it. Lengths, levels, the loop's seam and the balance between low and high are measured.
- **Which throws break and which only ring is a measure's guess** (how noise-like the sound is, how long pieces go on
  falling). An ear would know at once.
- In the game it has run with the volume at nothing (Wade, GD, 2026-12-23, both drops): all 53 files load, the
  eight rebuilt ones at their new gains and at the lengths the json says, the loop is 4.8 s and loops; a bottle, a
  glass and a pane breaking, a crack, a bottle taken up, set down and landing whole, a cart starting, rolling and
  stopping: no errors. Not heard there by anyone.
- The preview's cart is two loops laid end to end, so the seam is in it at 0:53. In the game the rate and the gain
  move with the speed; the preview does not show that.
- A loop of 4.8 s made from a recording has its own events coming round (the squeak, the bumps). They are evened by
  measure (every 0.4 s of it is within 3 dB of every other); whether the ear catches the round is not known.

## Origins and licences

All CC0, all on Robin's PC, copied or downloaded and never changed; `ref\README.md` has the list by sound.

- **The glass and the cart's roll**: Joseph Sardin's recordings, BigSoundBank (https://bigsoundbank.com), CC0,
  downloaded 2026-12-23 with Robin's yes (the table above).
- Robin's picks from the Survival game's library, fetched with `tools\fetch-common-sounds.mjs`: `boxbreak_v`,
  `logthud_v` (that studio's own builds from CC0 wood recordings), `creak_b` (its build from a tree creak and a wood
  squeak), `swing_e`, `swing_f` (remaxim's 3 melee sounds, from qubodup's "Swish", OpenGameArt; free for any use).
- Wood: Independent.nu's wooden cracks (OpenGameArt, CC0); rubberduck's 100 CC0 metal and wood SFX; Kenney's Impact
  Sounds and RPG Audio (CC0).
- The voice: HaelDB's male grunts and yells (OpenGameArt, CC0), man number one, the player's voice in the hits too.
- No longer in any sound here: the Christmas ball (BigSoundBank 1121) and the stone grinding (`grind_1`). Both stay in
  `sfx\ref\`.
