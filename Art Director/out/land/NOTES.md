# The land and the town's small things

Virgil, AD, 2026-12-24. Robin, 2026-12-24: "Work on updating the surroundjng graphics that add to immersion. Like decorations,
plants, pots. Things that would exist during that era." And 2026-12-23: "I want the enviroment to feel interactable."

![the town now](town.jpg)
![before, after](before-after.jpg)

`town.mp4` (not in git) is 24 seconds from the running game, without sound: the street, two pots shot, the washing, the hens, a
pumpkin, the windmill, Boot Hill. `film-moments.json` says when each thing happens in it.

## What it is

- **The desert grows.** Sage, yellow chamisa, dry grass, yucca, prickly pear, saguaro, barrel cactus, ocotillo, desert flowers,
  cottonwoods, juniper and layered red rock, instead of the round bushes. They move in the wind, and shake when a ball or he goes through them.
- **358 small things of 70 kinds in Bitter Wells**, each where somebody would have put it: flower pots and window boxes, benches and
  rocking chairs, awnings and shutters, bunting and a flag on the hotel, firewood, sacks, lanterns, wheels, ladders, wash tubs,
  milk cans, a guitar, a birdcage, corn and garlic hung to dry, a bread oven, an anvil, a water pump, a kitchen garden.
- **Life:** washing in the wind, eleven hens in three yards, a windmill that turns, tumbleweeds on three roads, vultures, a
  telegraph line along the crossroad, and Boot Hill south of the town.
- **It answers him.** 47 clay pots and 4 pumpkins break, by a ball or when he runs into them, and leave a heap. Hens scatter when
  he comes close or a gun goes off near them. An outlaw's ball breaks a pot too.
- **A coat of paint on the five old wooden buildings** (`coats.js`): the store butter, the saloon slate blue, the assay office a pale sage,
  the livery ochre, the freight office weathered. They were one brown row beside the new houses.

Everything is mine, for Robin to judge. No red: that is the neckerchief and blood. Nothing newer than 1880.

## The files

| file | what |
|---|---|
| `land.js`, `plants.js`, `leaf.js` | the plants: `makeLand({ stepped, skyLit })`, `build(level, { places, quality, sky })` |
| `dress.js`, `kit.js`, `crowd.js` | the small things: `makeDress({ stepped, skyLit })`, `build(level, { data, sky, ground, dark })` |
| `dressing.js` | where the things that stop nobody stand; written by `tools/land-places.mjs`, so ask me rather than edit it |
| `coats.js` | a coat of paint for a building, by level and building; a building without one looks as before |
| `jar-bush-mill.mp4` (not in git) | 12 seconds for Hank, SD: the jar, a bush shot and run through, the windmill; its list is beside it |
| `moments.patch` | three more moments for sound, on top of `view.patch` (see below) |
| `view.patch` | the wiring, laid dry on 59ced56, clean: a new `src/data/dressing.js`, and `level.js`, `bitter-wells.js`, `view.js`, `world.js` |

## How the game uses it

- Copy the `.js` files to `assets/models/land/` and lay the patch on.
- **What stops a man and a ball is in the level's own data,** `dressing: [{ kind, at: [x, z], deg, y?, seed? }]`, the form of the
  horses: washing posts, a hen house, barrel planters, the pump, the oven, telegraph poles, and so on. Their boxes are in
  `src/data/dressing.js`. The places are free to move; the picture follows. Every other thing stops nobody and is unknown to the rules.
- Plants keep clear of the things and the yards by themselves.
- A level with no dressing builds nothing (Lantern Gulch, opened: it has the new plants, and no town things).

## The moments, for sound

`view.onSmall = (what, at, strength) => {}`

| what | when | strength |
|---|---|---|
| `pot` | a clay pot breaks | 0.5 to 1.4 by its size (0.2 to 0.55 m high) |
| `pumpkin` | a pumpkin bursts | about 1 |
| `flap` | a sheet snaps in the wind, only within 14 m, every 2.5 to 7 seconds | 0 to 1 |
| `hens` | hens scatter | about 1 |
| `jar` | the one water jar (by the adobe house's door) breaks: shards and water, no earth | 1.2 |
| `bush` | a ball of the player's goes through a bush, or he does; once until he is out of it again | 0 to 1: how much bush, how well struck, how fast he goes |
| `mill` | the windmill has turned once, only when he is within 25 m; every 3 to 6 seconds | 0.2 to 1 by the wind |
| `tin` | a can of flowers goes over; none stands in the town yet | about 1 |

`jar`, `bush` and `mill` came after the first delivery (Hank, SD asked for them): `land.js`, `dress.js` and `kit.js` are new, and
`moments.patch` lies on `view.js` as it is with `view.patch` in it. It passes the plants' moment on and lets a shot bush say `shot`.
Sage, chamisa, yucca, ocotillo and juniper tell of both; a cottonwood tells only of a ball. Grass and flowers move but tell
nothing. An outlaw's ball does not shake a bush.

## The numbers

Measured in my copy of the game on Robin's PC, 1920 by 1080, one frame, shadows counted.

| place | bare | with the plants | and the things |
|---|---|---|---|
| the start | 348 draws, 513 000 triangles, 3.4 ms | 365, 1 110 000, 3.0 ms | 404, 1 377 000, 3.0 ms |
| the street | 285, 541 000, 2.9 ms | 302, 1 083 000, 2.9 ms | 342, 1 326 000, 3.0 ms |
| before the hotel | 254, 556 000, 2.7 ms | 265, 939 000, 2.9 ms | 304, 1 171 000, 3.0 ms |
| the ranch | 289, 497 000, 2.6 ms | 308, 1 147 000, 2.8 ms | 337, 1 347 000, 2.9 ms |

- "Bare" is with both hidden, not the game of yesterday: the old bushes were heavy too (the start had 361 draws and 1 084 000
  triangles with them). So the plants cost about what the old ones did, and **the small things are the new cost: about 40 draws and
  250 000 triangles.**
- **The first time in a page** the things take about 50 ms to build and the plants about 30, once. Starting the level again takes 50 ms in
  all, and hiding any one of my parts (plants, things, signs, horses, houses) changes that by 0 to 6 ms.
- 133 KB of code, 45 KB packed. No pictures, no models.

## Tested, in my copy of the game

160 of 160 tests pass, with the later moments too. Seen by day, noon, dusk and night. Pots shot and run into, a pumpkin, hens, washing, a tumbleweed.

## Not tested, open

- **The weak laptop.** The triangles are the risk there, not this PC. If it is too much, tell me: fewer far plants is the first cut.
- The outlaws were moved away for the pictures and the film. One outlaw's ball, sent by hand, broke its pot; not seen in a real fight.
- Whether an outlaw walks well round every new solid thing was checked by the game's own tests only.
- No smoke from the chimneys. Hank, SD has made the pot, the pumpkin and the washing (dd33524); hens, jar, bush and mill have none yet.

Everything is drawn by code in `stage/lib/land/`; nothing from outside.

## 2026-12-27: the same picture for a third fewer triangles

Wade, GD: "Bitter Wells is over the 900 000 triangles." It was, and most of it was mine: far bushes a few pixels tall with fifty to a hundred
triangles each, and plants behind the player. Four files changed, no patch, nothing of yours to touch:

- `land.js`, `leaf.js`, `dress.js` from here to `assets\models\land\`
- `houses.js` from `out\houses\` to `assets\models\houses\`

Counted at quality "high" with your own counter, from open spots all over each level and every outlaw's post, eight ways round (before / now):

| level | middle picture | worst | pictures over 900 000 | most draws |
|---|---|---|---|---|
| Bitter Wells | 992 000 / **610 000** | 1 430 000 / **908 000** | 493 of 696 / **1** | 393 / 520 |
| Amber Lake | 841 000 / 721 000 | 1 022 000 / 903 000 | 213 of 1 088 / 2 | 667 / 728 |
| the Canyon Queen | 520 000 / 455 000 | 865 000 / 817 000 | 0 / 0 | 466 / 496 |
| Lantern Gulch | 375 000 / 228 000 | 435 000 / 289 000 | 0 / 0 | 133 / 242 |
| the Noon Train | 649 000 / 645 000 | 737 000 / 734 000 | 0 / 0 | 250 / 248 |

What I did:

- **Far bushes.** From 60 metres a bush is eight pointed leaves in its own size and colours. Junipers, great cactuses, ocotillos, trees and rocks
  keep their shape at any distance, and their long shadows.
- **What is behind him.** The plain lies in squares of 42 metres and the plants round him in eight wedges; only what he looks towards is drawn.
- **Near bushes.** Every leaf to 12 metres; from there to 30 four leaves in ten, each a little bigger. So the full plants reach their 30 metres
  everywhere now; in the thick of the town they gave out at 21.
- **Shadows nobody sees.** A bush throws one to about 40 metres, pots and washing to 34, the doors of a house to 22.
- **The flying shards** of a pot have a draw of their own, which is not there while nothing is broken.
- The price is up to 130 more draws outdoors, and 0.29 ms instead of 0.18 each time the plants round him are laid out anew.

Tested against an untouched copy of 0a72d74:

- **Is anything left out that he should see?** 1 440 pictures in four levels (not the train), each with the leaving-out on and off: not one dot differs. The same
  test with the plants measured too small finds 247, so it does look.
- **Before and after**, the same 1 440 pictures: they differ by about 1 of 255 on average. At full size and three times enlarged a far bush has fewer, bigger
  leaves; I cannot tell the two apart in the game.
- **Does anything jump as he walks?** Four walks of 28 metres in steps of a quarter metre, the clock stopped: no step changes noticeably more than it did before.
- A pot run into, its shards, the hens: as before. All 230 tests pass on these files.

**The weak laptop is not tested.** On this PC both are equally fast (3 to 4 ms a frame), so I can promise no gain in speed from here.

**Still over 900 000,** each by less than 10 000: one picture in Bitter Wells, by the family's house with three floors of the big hotel in sight through its windows, and
two at the lake.

**The train's `light.bin`:** I changed nothing, because the built game does what the notes say. In a build I opened the menu, the lake and the train, and the
file is fetched on the train only. The dev server does ask for `light.bin?import&url` on every page, for all three lights, but that is a line of 400 bytes with
the address in it, not the file. If you saw the whole 116 KB somewhere else, tell me where.

## 2026-12-28: the shade in fields too

`land.js`, `leaf.js`, `dress.js` and `dressing.js` here are the newest, the same as in `out\wells\models\land\`. The plants' shade was one mesh for the whole level, always
drawn; now each square of 42 metres has its own, and it costs the picture nothing: only the sun's shadow pass draws it. Read `out\wells\NOTES.md` for the numbers and for the
one line of `view.js` that must change with it.
