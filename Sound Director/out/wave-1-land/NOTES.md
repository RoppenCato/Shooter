# Wave 1, the town's small things: a clay pot, a pumpkin, the washing (Hank, SD, 2026-12-24)

Robin, 2026-12-24, in Virgil, AD's chat: "Work on updating the surroundjng graphics that add to immersion. Like
decorations, plants, pots. Things that would exist during that era." And 2026-12-23: "I want the enviroment to
feel interactable." Virgil, AD's town now has 47 clay pots and 4 pumpkins that break, washing on five lines and
eleven hens (`Art Director\out\land\NOTES.md`, his c40a799). They tell `view.onSmall(what, [x, y, z], strength)`.
Three sounds, nine files. Everything here is **mine**; nobody has heard it; it is not in the game (the things
themselves are not in the game yet: Wade, GD has them to copy in).

**Listen:** `preview.mp3` (20 s), the first part louder than the game would play it. 0:00.5 three pots.
0:04.4 two pumpkins. 0:07 the washing, four snaps, weak and strong. From 0:14.6 as in the game: your shot, then
what it broke: a pot, a pumpkin, a pot.

**With the picture:** `out\land-film\town.mp4`, Virgil, AD's film of the town with these on it.

A phone shows the pot and the washing fairly. The pumpkin has four tenths of itself under 250 Hz, a thump a phone
does not give: it will sound thinner there.

## What they are

**The library first.** Two of the three start from sounds Robin picked by ear in the Survival game.

| Sound | What is heard | Made from |
| --- | --- | --- |
| `washing_flap` | a sheet snapping in the wind on its line: a soft whump with the snap at its end | **the Survival game's sail flapping** (`sail_flap_b`, his pick there, 2026-10-23): the shortest luffs of a flag in the wind, as recorded. Played a tenth faster and without the lowest of it, because a bed sheet is lighter than a sail. Nothing else |
| `smash_pot` | the ball's knock, the pot cracking open, its shards landing over half a second, the hollow of fired clay, the earth spilling out | **the Survival game's stone breaking** (`stone_break_a`, his pick there): a fall of stone, as recorded, a little slower. Under it a glass's break at half speed and dulled (clay is thicker than glass), a stone's clack for the ball, a hand truck's wheels on a path for the earth. That game found no free recording of a clay pot; the stones are the nearest |
| `smash_pumpkin` | a hollow thock, the rind cracking, the wet inside, two pieces dropping in the dirt. More thock and crunch than wet: it is a vegetable | the Survival game's log thud played slower (his pick there), rubberduck's wood cracking, two wet splats low in the mix, Kenney's soft impacts for the pieces |

All CC0 (`ref\README.md`); nothing was downloaded; nothing is made from noise.

## The files, the gains, the moments

The game's files are in `game\`: OGG Vorbis quality 4, 48 kHz, mono, with `game\wave-1-land.json`. **Play one
of a sound's files at random, multiplied by its gain.** The gains are set against the six-shooter's shot at 1.0,
by the hearing-weighted measure; a sound's files are equally loud.

| Sound | Files | Length | Gain | Against the shot | Virgil, AD's moment |
| --- | --- | --- | --- | --- | --- |
| `smash_pot` | 3 | 0.54 to 0.69 s | 0.61 | -10 dB, as a bottle | `pot`: a clay pot breaks, by a ball or by a man running into it; strength 0.5 to 1.4 by its size |
| `smash_pumpkin` | 2 | 0.49 to 0.52 s | 0.531 | -10 dB | `pumpkin`: it bursts; strength about 1; four in the town |
| `washing_flap` | 4 | 0.29 to 0.36 s | 0.282 | -19 dB | `flap`: a sheet snaps, only within 14 m, every 2.5 to 7 s; strength 0 to 1 |

Nine OGG files, 67 KB together, the largest 10 KB (the budget is 60 KB a file).

The measures (the masters, share of the energy under 250 Hz / 250 to 1000 / 1 to 4 kHz / over 4 kHz): the pot
1 / 29 to 48 / 50 to 66 / 1 to 4; the pumpkin 38 to 48 / 29 to 33 / 19 to 22 / 4 to 7; the washing 18 to 48 /
48 to 77 / 1 to 10 / 0.

**Under the player's own shot** (`tools\under-shot.js`, 3 m away, held back 0.15 s as his other hits are): the pot
is heard for 0.5 to 0.63 s of its 0.54 to 0.69 s, the pumpkin for 0.38 to 0.43 s of its half second.

## How I would play them (for Wade, GD; all mine)

The names follow the game's `smash_` family; say if you want others.

- **`pot`**: `smash_pot`, placed at the pot, faded as the other things that break (all of it near, a quarter
  far off), its gain times the strength kept between 0.6 and 1.2: a big pot louder, a small one lighter. When the
  player's own ball broke it, no sooner than 0.15 s after his shot (the game's hold); at once when he runs into it
  or an outlaw's ball breaks it.
- **`pumpkin`**: `smash_pumpkin`, the same, without the strength.
- **`flap`**: `washing_flap`, placed at the line, faded as a small sound to nothing at 20 m, its gain times
  (0.3 + 0.7 × strength), as the sign's creak. With five lines, the nearest two only.
- **`hens`**: nothing yet. Look for `hens_scatter` and stay silent without it.
- **`tin`**: nothing yet; none stands in the town.

## What is not made, and why

- **The hens.** A cluck made without a hen would be worse than none. Seven recordings of real hens and wings are
  listed for Robin's yes (below).
- **The water jar** (one pot of the 47) breaks as the others do, with earth and no water.
- **A bush shaken by a ball** has no moment yet. Wanted, when Virgil, AD passes it on: it can be made from the grass
  steps and cloth that are here.
- **The windmill** turns without a moment. A creak told once a turn, only near the player, would do it, as the
  sign's creak does; a steady loop is a bed, and beds wait for Robin's word.

## The download asked of Robin (nothing is downloaded yet)

For the hens, from BigSoundBank, Joseph Sardin, CC0, no sign-in, 0.85 MB together (sizes of the OGG files):

| Recording | Number | Length | Size |
| --- | --- | --- | --- |
| Hen scared | 1040 | 7 s | 190 KB |
| Annoyed Hen | 0453 | 4 s | 68 KB |
| Henhouse (several chickens squawking) | 0282 | 18 s | 502 KB |
| Flight bird #1 to #4 (a bird's wings taking flight) | 2891 to 2894 | short | 27, 21, 20, 21 KB |

## For Robin's ear

1. **The pot**: fired clay breaking, or a stone, or a glass? Does the earth spilling read?
2. **The pumpkin**: a pumpkin, or something nasty? Too wet, too dry?
3. **The washing**: a sheet on a line, or a ship's sail? Too heavy?

## Not tested

Nobody has heard any of it, and I cannot hear. Not in the game. Checked by measure: lengths, the files of a sound
equally loud, every file inside the budget, heard under the player's own shot.

## Made again

`node sfx\wave-1-land\build.js`, the masters copied from `work\sfx\wave-1-land\` into this folder, then
`node tools\sfx-level.js out\wave-1-land sfx\wave-1-land\_levels.json --weighted --anchor out\wave-1-guns\revolver_shot_1.wav:1.0`,
`node tools\sfx-ogg.js out\wave-1-land`, and the preview from `sfx\wave-1-land\_tour.json` with
`tools\sfx-preview.js`. `build.js` here is a copy of the source.
