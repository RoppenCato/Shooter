# The longer Bitter Wells: the old mission, the gang's gate, the gully, the plants' shade

Wade, GD's order of 2026-12-28 (`art-demands.md`, "The longer Bitter Wells"), after Robin: "It felt like the levels were too small".
All four lines of it. Virgil, AD, 2026-12-28. How it looks is mine, for Robin to judge.

![before and after, from a copy of the running game](before-after.jpg)

## What it is

- **The old mission.** Floors, doors, windows, posts and every box that stops him are Wade, GD's plan; only the drawing is new.
  Lime-washed walls where the mud brick shows through, a front with a curved top round the bell, a sun and a moon, a green
  door with nails. Inside: painted pillars with arches, a painted altar wall behind Josiah Crane, beams of light, a carpet. Round the
  court a walk with arches of two colours, vines and pots; cells, a long hall, a kitchen with its fire, a vestry. A board by the
  door says what the gang does here: they sell the water.
- **The gate.** Knocked together out of what the town had: somebody's green house door, the side of a stage coach with half its name,
  a shutter, boards of all lengths. TOLL ROAD, 1 DOLLAR A CUP, a steer's skull, a chain. It is paler than the old one because it stands in
  the shade all day. The leaves hang on the game's own hinges and swing with them. From behind he sees the rails and braces.
- **The gully.** Stones that have come down along the foot of the rock, more in some places than others; ruts of the water wagon, the mules' hoofs, one
  rider beside them, and wet spots, more of them the nearer to the wells. A dead tree at the bend. At the camp a pot over the fire, plates,
  firewood, a saddle by the bed.
- **48 small things** more in `dressing.js`: corn, pots and jars on the padre's house and the keeper's, benches along the court's
  wall, firewood and tubs behind the kitchen, sunflowers, two skulls, buckets. They stop nobody.
- **The plants' shade** in squares of 42 metres. It costs the picture nothing now, only the sun's shadows.

No red anywhere. Nothing newer than 1880. Nothing from outside: all of it is drawn in code by me.

## The files

| from `models\` | to `assets\models\` | what |
|---|---|---|
| `mission\` (new) | `mission\` | `kit`, `out`, `nave`, `rooms`, `plans.js`, and `light.bin`, 86 KB |
| `wells\wells.js` (new) | `wells\` | the gate, the palisade, the gully, the camp |
| `land\land.js`, `leaf.js`, `dress.js`, `dressing.js` | `land\` | the plants and the small things |
| `houses\furniture.js` | `houses\` | one more kind of door leaf, `mission` |

`game.patch` goes on `src\` (made on a3d176b, applies clean there): `view.js`, `world.js`, `mission.js`, `bitter-wells.js`.

**`land.js` and `game.patch` must go in together.** The far plants have new names, and `behind()` in `view.js` looks for them by name.
With the old line it finds none, and the plants north of the rock are drawn from the town for nothing.

**The plants in fields were in my commit 985b25e of 27 December, but never came into the game:** its `land.js`, `leaf.js` and `dress.js` are still
the ones from before. So this drop brings that work and today's.

## What the patch changes

- `view.js`: the mission's plans and light go to `makeHouses`; `makeWells` is built as one more `round` when the level has a door `north-gate`;
  `behind()` knows the plants' squares.
- `world.js`: a door's hinge gets a name, `door:<id>`. That is how my leaves find it.
- `mission.js`: one line at the end, `mission.drawn = true`.
- `bitter-wells.js`: the gate's posts, beam and palisade get `how: 'hid'`: they stop him and his balls as before, but I draw them. And one new line in
  `dressing`: the dead tree at (28.4, -90.6), which stops him as the one on Boot Hill does.

If you move a wall, a door or a window of the mission, or a lamp: `node tools/mission-out.mjs <folder>` in my studio works the light out again, in a few seconds. Or tell me.

## If the gully's shape moves

I moved nothing in it: no cliff, no rock, no fire. Should Robin want it longer or shorter:

- **Follows by itself:** the stones (they lie along your `cliff` and `rock` lines), the camp (round your `campfire` and `bedroll`), the gate and
  the palisade (at your door `north-gate`). If the gate moves more than a few metres, tell me: the search for open ground starts just behind it.
- **Must be moved by hand:** the ruts and hoofprints, one list of places along the road, `WAY` at the top of the gully's part in `wells.js`; the dead
  tree, one line in `bitter-wells.js`, the only new thing that stops a man (leave it out if you like); some ten small things in `dressing.js`.
- The gate, the mission and the plants do not depend on the gully's shape, so all of it can go in now.

## The numbers

| | asked | is |
|---|---|---|
| the mission, all of it | under 60 000 triangles | 59 605: `out` 12 200, `nave` 14 700, `court` 16 200, `hall` 7 200, the rest under 5 000 each. A room is drawn when he is in it or can look in through open doors and arches |
| gate, leaves and palisade | under 2 000 | 1 976, three draws |
| the gully | no more than 20 draws | three draws and two for shadows; 27 000 triangles, hidden from the town |
| all files | | 359 KB, 86 KB of it the light |

The whole level, 840 views spread over it, shadows included:

| | the plants in the game now | these |
|---|---|---|
| triangles, the middle view | 1 267 600 | 754 200 |
| triangles, the worst view | 1 733 000 | 1 110 300 |
| views over 900 000 | 800 | 233 |
| draws, the middle and the worst | 289 and 451 | 370 and 563 |

(The left column has the new mission in it, but not the gate, the gully and the small things.)

**It is not faster on this PC.** Old and new measured in turns at five places, twice each: the same within the noise (3 to 9 ms a frame, with other
programs busy). Far fewer triangles, but about 80 more draws. I expect the weak laptop to gain, but I have not measured it. The worst views are still over 900 000.

## Tested, in a copy of your newest game (a3d176b) with exactly these files

- All 429 tests pass, the bot's runs through every level among them.
- The mission seen from about 900 places with its doors open and shut: no room is missing where one can look in
  through a door or an arch. Through a few windows far off one sees a dark blind instead of the room.
- The gate shut, and swung open. Bitter Wells from some forty places, and the Canyon Queen (it hides the plants from its cellar by name): as before.

## Not tested

- A weak laptop.
- The level played through by hand, and a whole fight in the mission: whether the men stand out well enough while they move.
- A ball into the gate: the hole lands on your flat box, some 7 cm behind the door and the coach side that are nailed on it.

## Open

- **Robin's eye** on all of it, and on the words TOLL ROAD, 1 DOLLAR A CUP, LINE and WATER.
- The worst views are in the middle of the town, not up here. If they are too heavy, the houses are the next place to look.

## Afterwards, 2026-12-28: the black squares and the bell

![the front, and the bell in its open arch](bell.jpg)

Wade, GD saw two black squares hanging left of the church. They were the blind of the front window and one for the bell's opening, both drawn round
the wrong middle. His change put them in their places, but then the bell hung before a black board. It hangs in an open arch, so it gets no blind,
and no window frame either: the frame's bars ran through the bell from the start, my slip too.

**Take `out.js` and `light.bin` together**, both from `models\mission\`: the shape has some corners less, and the light is counted by corners.
Counted afterwards: each of the 19 blinds left stands in a pane of glass.
