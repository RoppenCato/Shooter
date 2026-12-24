# Wave 1, the town's small things: a pot, a pumpkin, the washing, the jar, a can, a bush, the windmill (Hank, SD, 2026-12-24)

Robin, 2026-12-24, in Virgil, AD's chat: "Work on updating the surroundjng graphics that add to immersion. Like
decorations, plants, pots. Things that would exist during that era." And 2026-12-23: "I want the enviroment to
feel interactable." Virgil, AD's town now has 47 clay pots and 4 pumpkins that break, washing on five lines and
eleven hens (`Art Director\out\land\NOTES.md`, his c40a799). They tell `view.onSmall(what, [x, y, z], strength, by)`.
Seven sounds, twenty files, made in two goes the same day: the pot, the pumpkin and the washing first; then the
water jar, a can, a bush and the windmill when Virgil, AD told their moments (his 9d9ab17). Everything here is
**mine**; nobody has heard it. **All seven are in the game** (Wade, GD's ac61b00 and 44dc191), played as asked
below; the can has none standing in the town, and the hens are silent.

**Listen:** `preview.mp3` (20 s), the first part louder than the game would play it. 0:00.5 three pots.
0:04.4 two pumpkins. 0:07 the washing, four snaps, weak and strong. From 0:14.6 as in the game: your shot, then
what it broke: a pot, a pumpkin, a pot.

`preview-more.mp3` (24 s), the four later ones, louder than the game would play them. 0:00.5 the water jar, twice.
0:03.3 a can of flowers going over, twice. 0:06 a ball through a bush; from 0:07.2 a run through a thicket, five
in a row. 0:10.2, 0:14.4 and 0:17.6 the windmill's wheel coming round, the wind picking up. 0:20.2 your shot, then
the jar. 0:22.2 your shot, then a bush.

**With the picture:** `out\land-film\town.mp4`, Virgil, AD's film of the town with the first three on it.

A phone shows the pot and the washing fairly. The pumpkin has four tenths of itself under 250 Hz, a thump a phone
does not give: it will sound thinner there.

## What they are

**The library first.** Two of the three start from sounds Robin picked by ear in the Survival game.

| Sound | What is heard | Made from |
| --- | --- | --- |
| `washing_flap` | a sheet snapping in the wind on its line: a soft whump with the snap at its end | **the Survival game's sail flapping** (`sail_flap_b`, his pick there, 2026-10-23): the shortest luffs of a flag in the wind, as recorded. Played a tenth faster and without the lowest of it, because a bed sheet is lighter than a sail. Nothing else |
| `smash_pot` | the ball's knock, the pot cracking open, its shards landing over half a second, the hollow of fired clay, the earth spilling out | **the Survival game's stone breaking** (`stone_break_a`, his pick there): a fall of stone, as recorded, a little slower. Under it a glass's break at half speed and dulled (clay is thicker than glass), a stone's clack for the ball, a hand truck's wheels on a path for the earth. That game found no free recording of a clay pot; the stones are the nearest |
| `smash_pumpkin` | a hollow thock, the rind cracking, the wet inside, two pieces dropping in the dirt. More thock and crunch than wet: it is a vegetable | the Survival game's log thud played slower (his pick there), rubberduck's wood cracking, two wet splats low in the mix, Kenney's soft impacts for the pieces |

| `smash_jar` | the pot's knock and shards without the earth, and its water: a splash, then the rest running out | the pot's stone and glass; **the Survival game's puddle splash** (`splash_a`; his verdict there: play) |
| `tin_over` | thin metal falling and coming to rest, a little earth out of it | rubberduck's metal falling, at two thirds of its speed: the recording is a small thin piece, a can of earth is bigger and duller |
| `mill_creak` | the windmill's wheel coming round: a long groan of wood and iron, an iron squeal low under it, the pump rod's clunk at the end | **the Survival game's hull creaking** (`creak_b`, his pick there) played slower; rubberduck's iron hinge, slowed; Kenney's metal impact at half speed |
| `bush_shake` | **a first try made without leaves**: a sweep, a dry crackle, two twigs | a cloth's sweep for the branches, a hand truck's wheels on a path above 1.8 kHz for dry leaves, a grass step, the first of two wood cracks. A stand-in until there is a recording of dry leaves (asked of Robin, below) |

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
| `smash_jar` | 2 | 0.70, 0.72 s | 0.525 | -10 dB | `jar`: the water jar breaks; one, by the adobe house's door; strength 1.2 |
| `tin_over` | 2 | 0.60, 0.66 s | 0.168 | -14 dB | `tin`: a can of flowers goes over; none stands in the town yet |
| `bush_shake` | 4 | 0.30 to 0.35 s | 0.211 | -18 dB | `bush`: a ball through it (`by` 'shot', 0.6 to 1) or the player going through (by his speed); never two closer than 0.22 s |
| `mill_creak` | 3 | 0.89 to 0.96 s | 0.182 | -20 dB | `mill`: once each turn of 3 to 6 s, only within 25 m; strength 0.2 to 1 by the wind; the wheel is 7.75 m up |

Twenty OGG files, 163 KB together, the largest 11 KB (the budget is 60 KB a file). The nine files of the first
go are the same to the byte.

The measures (the masters, share of the energy under 250 Hz / 250 to 1000 / 1 to 4 kHz / over 4 kHz): the pot
1 / 29 to 48 / 50 to 66 / 1 to 4; the pumpkin 38 to 48 / 29 to 33 / 19 to 22 / 4 to 7; the washing 18 to 48 /
48 to 77 / 1 to 10 / 0; the jar 1 to 3 / 41 to 45 / 52 / 2 to 4; the can 2 / 4 / 50 to 60 / 34 to 45; the bush
0 / 13 to 45 / 45 to 69 / 7 to 21; the mill 1 to 3 / 77 to 82 / 17 to 19 / 1.

**Under the player's own shot** (`tools\under-shot.js`, 3 m away, held back 0.15 s as his other hits are): the pot
is heard for 0.5 to 0.63 s of its 0.54 to 0.69 s, the pumpkin for 0.38 to 0.43 s of its half second, the jar for
0.55 s of its 0.7 s, the bush for 0.2 to 0.25 s of its 0.3 s.

## How I would play them (for Wade, GD; all mine)

The names follow the game's `smash_` family. Wade, GD took `smash_pot`, `smash_pumpkin`, `washing_flap` and
`hens_scatter` as they are, and named the can `tin_over`.

- **`pot`**: `smash_pot`, placed at the pot, faded as the other things that break (all of it near, a quarter
  far off), its gain times the strength kept between 0.6 and 1.2: a big pot louder, a small one lighter. When the
  player's own ball broke it, no sooner than 0.15 s after his shot (the game's hold); at once when he runs into it
  or an outlaw's ball breaks it.
- **`pumpkin`**: `smash_pumpkin`, the same, without the strength.
- **`flap`**: `washing_flap`, placed at the line, faded as a small sound to nothing at 20 m, its gain times
  (0.3 + 0.7 × strength), as the sign's creak. With five lines, the nearest two only.
- **`jar`**: `smash_jar`, as the pot (its strength of 1.2 kept as it is).
- **`tin`**: `tin_over`, as a small thing that breaks, at 0.7 of its gain as he has it.
- **`bush`**: `bush_shake`, placed at the bush, faded as a small sound to nothing at 25 m, its gain times
  (0.3 + 0.7 × strength). Under the hold when `by` is 'shot'; at once when the player goes through it. The game plays no bush
  twice within 0.2 s (Wade, GD's), so a run through a thicket is a row of them.
- **`mill`**: `mill_creak`, placed at the wheel, faded as a small sound to nothing at 35 m (it is told within 25),
  its gain times (0.3 + 0.7 × strength).
- **`hens`**: nothing yet. Look for `hens_scatter` and stay silent without it.

## What is not made, and why

- **The hens.** A cluck made without a hen would be worse than none. Seven recordings of real hens and wings are
  listed for Robin's yes (below).
- **The bush is a stand-in.** It has no leaf in it. Three recordings of dry leaves and twigs are listed for Robin's
  yes (below); with them it is made again under the same name.
- **The windmill** is a creak once a turn, not a steady sound: a steady loop is a bed, and beds wait for Robin's
  word.

## The download asked of Robin (nothing is downloaded yet)

For the hens, from BigSoundBank, Joseph Sardin, CC0, no sign-in, 0.85 MB together (sizes of the OGG files):

| Recording | Number | Length | Size |
| --- | --- | --- | --- |
| Hen scared | 1040 | 7 s | 190 KB |
| Annoyed Hen | 0453 | 4 s | 68 KB |
| Henhouse (several chickens squawking) | 0282 | 18 s | 502 KB |
| Flight bird #1 to #4 (a bird's wings taking flight) | 2891 to 2894 | short | 27, 21, 20, 21 KB |

For the bush, the same source and licence, 0.8 MB together:

| Recording | Number | Length | Size |
| --- | --- | --- | --- |
| Feet in leaves #2 (a step in dry leaves) | 2889 | | 632 KB |
| Broken twigs #1 (several twigs broken by hand) | 1299 | 5 s | 124 KB |
| Broken twigs #2 | 1300 | 2 s | 42 KB |

## For Robin's ear

1. **The pot**: fired clay breaking, or a stone, or a glass? Does the earth spilling read?
2. **The pumpkin**: a pumpkin, or something nasty? Too wet, too dry?
3. **The washing**: a sheet on a line, or a ship's sail? Too heavy?
4. **The jar**: is the water heard, or only a pot?
5. **The can**: a tin can going over, or a spoon dropped?
6. **The bush**: dry brush, or cloth? (It is made without leaves.)
7. **The windmill**: a wheel groaning round, or a door? Tiring, every few seconds beside it?

## Not tested

Nobody has heard any of it, and I cannot hear. In the game it is counted by Wade, GD at no volume, not heard; the
jar under the player's own shot is not counted (his shots missed it). Checked by measure: lengths, the files of a sound
equally loud, every file inside the budget, heard under the player's own shot.

## Made again

`node sfx\wave-1-land\build.js`, the masters copied from `work\sfx\wave-1-land\` into this folder, then
`node tools\sfx-level.js out\wave-1-land sfx\wave-1-land\_levels.json --weighted --anchor out\wave-1-guns\revolver_shot_1.wav:1.0`,
`node tools\sfx-ogg.js out\wave-1-land`, and the previews from `sfx\wave-1-land\_tour.json` and `_tour-more.json` with
`tools\sfx-preview.js`. `build.js` here is a copy of the source.
