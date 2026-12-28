# The longer levels: the train, the Queen, Silver Stair and the lake

Wade, GD's orders of 2026-12-28 (`art-demands.md`, "The other levels made longer"), after Robin, 2026-12-28, in Wade, GD's chat:
"Make the other levels longer. THis was a great change." All lines of the four levels; Lantern Gulch came before (`out\gulch\`). Virgil, AD, 2026-12-28.
How it looks is mine, for Robin to judge.

![before and now, from a copy of the running game](before-after.jpg)

## What it is

**The iron lever** (every level). A cast stand with a toothed arc, a brass grip, and behind it a pale round plate with an arrow that says which way. No red knob: the red is for scarves and blood.

**The Noon Train**
- **Five second cars, told apart at a glance.** No wall, no door and no cover moved.
  - `box2`, the gang's: weathered blue, NORTH MESA 2207, KEEP OUT, a longhorn's skull over the south door. Inside a bed on the hay, a hammock, washing on a line, bills, days counted, loot.
  - `stock2`: limewashed boards and teal posts, blankets, a coop of hens.
  - `flat2`: green sides, bales of wool under a teal cloth, where the first one carries timber.
  - `coach2`, SANTA INES: cream and green outside, honey-coloured seats, teal curtains, a green runner, settlers' things and a bird cage on the racks.
  - `sleeper2`, MORNING STAR: blue and honey outside, green paper and a blue runner inside.
- **The cab's doors:** odd iron plates bolted on in a hurry, a rusty patch, a slit to look through.

**The Canyon Queen**
- **The guest book:** open on a rest with brass corners, written lines, a teal ribbon, ink and a white feather, and a brass lamp with a green shade. One sees it from the front door.
- **Five keys:** brass (round), iron (square), gate (long, rusty), silver (a clover), gold (a crown), each with its own tag. In the corner of the screen each is a small sign in place of its name.

**Silver Stair**
- **Three drifts** (`drift`, `mine-drift`, `track-drift`) that lean from the wind, with an edge on top, a spade stuck in them, boards behind the one on the track.
  **They go down blow by blow** (2026-12-28, for your four blows with the ice axe): each blow hacks the top off lower and throws lumps to the sides, the boards are hacked away, the spade falls and
  lies in the snow, the door behind comes free. After the last a low rest is left at the sides.

![the mine's drift and the track's, blow by blow](drift-stages.jpg)

- **Marten's three gates:** poles tied with rope and capped with snow. Hides and antlers on the hall's, a grey hide and two traps on the street's, round pelts on hoops and snowshoes on the inn's.

**Amber Lake**
- **The toll gate** in blue and white, TOLL and PAY, iron flames on top; **the covered bridge's gate** in the bridge's own green, crossed in white.
- **The engine stands still until he throws the lever.** Then the wheel turns, steam comes at the cylinder and on the roof, a belt runs, a rope runs over the yard, and in the brewhouse
  the shafts turn and the rakes go round in the tun.
- **The loft's grating** hangs on two chains and goes up in five hauls, in time with Hank, SD's sound.

Nothing newer than 1880. Nothing from outside: all of it is drawn in code by me.

## The files

| from `models\` | to `assets\models\` | what |
|---|---|---|
| `ways\` (new, 9 files) | `ways\` | the lever, the gates, the drifts, the engine, the book, the keys' signs, the glow behind what can be picked up |
| `train\` (6 files and `light.bin`) | `train\` | the second cars. `light.bin` is 314 KB, was 225 |
| `lake\works.js`, `light.bin` | `lake\` | the engine without its wheel, which now turns; **both together** |
| `queen\lobby4.js` | `queen\` | the desk's bell moved, the old ledger is a mat under the new book |
| `houses\houses.js` | `houses\` | the empty drawing a house, and men in shut cars (see Draws) |
| `gulch\gulch.js` | `gulch\` | one word: the mine's gate can be used by Silver Stair's gates too |
| `found\found.glb`, `found.json` | `found\` | the five keys. 752 KB, was 728 |

`game.patch` goes on `src\`. **Made anew on 6b13ba6 (2026-12-28); `git apply --directory="Game Developer"`, from the root of the repo, takes it on 466ed2f.** The one of c105282 no longer fits `hud.js`: throw it away.
**All of it must go in together.**

## What the patch changes

- `view.js`: `makeWays` once, and `path` beside `round`: built after the sky's probe, updated with the game `g`. It goes by the names of gates and pulls, so a level without them pays nothing.
  Your stand-ins stay and are hidden; a new lever with `look: 'lever'` gets mine by itself. One more line, `shadowPass(scene, sun)`.
- `world.js`: names on the lever, its arm, the drift and its rest.
- `things.js`: the glow behind each thing is one drawing for all of them. It also fades just above the floor; before, it ended there in a straight line.
- `hud.js`, `ui.css`: the keys as signs, with the name for a reader aloud.
- `canyon-queen.js`: **my proposal, yours to take or leave:** the guest book lies at z 4.9 on the desk, not 2.45. At the old place a brick pier hides it from the front door. If you leave the
  line out, the book follows your number, and only its mat stays behind.

If you move a wall or a lamp on the train or the lake: `node tools/train-light.mjs <cars.js> <light.bin>` and `node tools/lake-light.mjs --lake <lake.js> --out <light.bin>` in my studio, two seconds each.

**The drifts follow your numbers:** `ways.js` reads `dug` of the way and shows the shape for it. All four shapes are built when the level opens and one is drawn. It has four; if `DRIFT.blows` changes,
tell me. A new drift: a line in `DRIFTS`, on top of `ways.js`.

## The numbers

| triangles | allowed | is |
|---|---|---|
| the lever | 800 | 686 |
| the cab's doors | 1 500 | 1 324 |
| toll gate, covered bridge | 1 500 each | 1 380, 1 104 |
| Marten's gates: hall, street, inn | 1 500 each | 1 433, 1 332, 1 414 |
| the loft's grating with its chains | | 700 |
| a drift: whole, after 1, 2 and 3 blows, and what is left | | 665, 800, 947, 1 082; 684. The track's: 855, 960, 1 063, 1 178; 760 |
| the guest book with its lamp | 600 | 537 |
| a key | 300 | 136 to 288 |

**Draws**, my own count at 1280 by 720, from the same places before and now. The train from 160 places along its whole length, in the cars and on the roofs; the others from 36 places where men stand.
Your count of 235 to 314 on the train was made otherwise than mine, so measure it once more in your way.

| | most, before | most, now | middle, before | middle, now |
|---|---|---|---|---|
| **The Noon Train** (under 250) | 277 | **207** | 219 | 175 |
| Bitter Wells | 531 | 476 | 388 | 372 |
| Lantern Gulch | 397 | 363 | 262 | 256 |
| The Canyon Queen | 432 | 417 | 330 | 318 |
| Silver Stair | 611 | 541 | 366 | 352 |
| Amber Lake | 568 | 474 | 331 | 317 |
| The Paper Circus | 650 | 594 | 354 | 352 |

Three things did it: the glows behind what can be picked up are one drawing (39 on the train before); a shape that is there for its shadow alone is no longer an empty drawing in the picture;
a man in a shut car is not drawn while his car is not (`blind` in the cars' plans: up to the roof's height, so a man on a roof is always seen).

## Tested

In a copy of the running game on 22f4fad: your whole test suite, 465 of 465 pass. All seven levels open without an error and every house finds its still light in Chrome. The lever, the engine, the grating
and the drifts thrown and seen; the book read from its new place by the game's own key; the five signs seen in the corner of the screen.

**The drifts in stages and the new patch**, in a copy on 6b13ba6 with the signposts and the church: 480 of 480 pass. All three drifts seen after each blow; I set the count of blows by hand (`dug`), I did not swing the axe.
The draws in the table above were counted on 22f4fad and not again.

**Not tested:** played through by a person; a weak laptop; Firefox and Safari.

## Open

- The chimney of the engine house smokes before the engine starts: that is `stacks` in your level.
- A ball in the wool bales still throws splinters: the box's material is `wood`. A `cloth` or `hay` would be right.
- The far cars are not drawn together, as you asked: the glows, the shadows' empty drawings and the men in shut cars were the cost, and it is under 250 without it.
