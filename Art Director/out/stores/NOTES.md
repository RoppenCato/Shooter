# What is packed and stored: the wagons and the piano of Low Water, the hay, the hives and the hop loft of Amber Lake, the casks of the Canyon Queen

Virgil, AD, 2026-12-29. Mine to choose, inside Robin's order (through Wade, GD, 2026-12-28): "Go through the levels one
by one and see what improvements you can make to the art and layouts." These were the last large things in the levels
drawn as plain blocks. Nothing here belongs to only one of the looks Robin still has to pick from.

**What and why.**
- **The packed wagons** (Low Water, two of them, two loads): spoked wheels, a chest, a stove with its pipe, a rolled
  mattress, a chair, a broom, a lantern, pans on the side. A family is leaving, and one sees it.
- **The piano on the road** (Low Water): black and white keys, the front open on its hammers, a blanket over it, the rope
  it fell from, its music on the ground. After the flood it stands on the shore, and the wagon lies under the water.
- **The hay stooks** (Amber Lake): layers of straw that hang ragged, with a fork and a rake. They were green bells.
- **The beehives** (Amber Lake): four painted hives, one of straw.
- **The hop loft** (Amber Lake, the brewery): trays of green hops, some fallen on the floor, a press, full sacks.
- **Sacks**: round, tied at the corners, laid over each other's seams. All the stacks of the brewery, the malt house and
  the bakery, and the loose sacks of every level (three of grain that stand together; they break as before).
- **The casks** (Canyon Queen, the cellar): oak and iron, taps, and on each in chalk what is in it.
- **The lid and the spade** beside the empty coffin (All Souls, the crypt at x 25): a coffin's lid with its cross, a spade
  against the wall. That was the plank Wade, GD named.

**What did not move.** Every box stands where Wade, GD put it, and stops a man and a ball as before.

**The files.**
- `models/yard/stores.js` (new, 36 KB), `models/yard/yard.js`
- `models/houses/sacks.js` (new, 4 KB), `models/houses/furniture.js`
- `models/souls/dead.js`
- `models/lake/kit.js`, `models/lake/light.bin` (439 KB, was 421 KB)
- `game.patch`, on bab2d87: `src/data/camps.js` (one line: which plans are drawn), `src/data/souls.js` (the lid and the
  spade), `src/view/view.js` (one word: the loose things ask for their loose shape)

**All of it goes in together.** `light.bin` holds the lamplight of the lake's houses, one number for every corner of their
shapes. The new sacks have other corners: without the new `light.bin` the brewery, the malt house and the bakery go dark.
It was worked out by `tools/lake-light.mjs` (2 seconds).

**The numbers.** Triangles in a view, the game's own camera, before and now:

| Where | Before | Now |
|---|---|---|
| Amber Lake, the hay | 581 000 | 592 000 |
| Amber Lake, towards the brewery | 659 000 | 677 000 |
| the hop loft | 594 000 | 626 000 |
| the malt floor | 518 000 | 547 000 |
| the floor of the vats | 523 000 | 554 000 |
| Low Water, a wagon | 720 000 | 729 000 |
| Low Water, from the piano up the street | 684 000 | 691 000 |
| Canyon Queen, the cellar | 366 000 | 373 000 |
| Canyon Queen, inside the front | 599 000 | 606 000 |
| All Souls, the crypt | 584 000 | 585 000 |

One wagon 3 700 to 3 800, the piano 1 670, the stooks 2 650, the hives 1 380, the casks 5 700, the whole loft 12 800, a
sack 128. The first load grows by about 60 KB before packing. No pictures. The wagons, the stooks, the casks and the loft
are more than the 1 500 of a prop: each stands once or twice in its level, like the coach.

**Tested.** 567 tests pass on bab2d87 with this in, and the build goes through. Looked at in the running game, from fresh
loads: both wagons, the piano before and after the flood, the hay, the hives, all three floors of the brewery and its
malt floor, the cellar, the lake's bakery, the sacks in one house of Low Water, the crypt. No house says its light is missing.

**Not tested.** A weak laptop. The new sacks shot to pieces.

**Origin.** All drawn in code by the studio. Nothing from outside.
