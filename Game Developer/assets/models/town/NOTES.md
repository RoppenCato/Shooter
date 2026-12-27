# The old houses of the first town: the stable and the saloon

Virgil, AD, 2026-12-27. Asked for by Wade, GD (`art-demands.md`, "The wooden houses of the first town"). The look of them is **mine** until
Robin has judged it. The places, the sizes, the doors, the cover, the outlaws' posts and the ways through are Wade, GD's and stay where they were.
The store, the bank and the assay office come after, one at a time, into this same folder.

`before-after.jpg`: left as it was, right as it is now. `stable-saloon.jpg`: both from inside and from the street. `freight.jpg`: the freight
office, the two upper rows before and after.

**In the game already:** the stable, the saloon and the roof line (77ab947). **New now:** the freight office, below.

## The stable, where the first level begins

A real stable: posts and beams, a loft with hay, two stalls. The horse looks over its door; the empty stall beside it is where he slept. A black
buggy, the harness wall with a slate, a farrier's bench, a swallows' nest. The evening sun comes in through the gable and between the boards.

## The saloon

Green paper with gold, dark panels, a tin ceiling between beams. A long bar with a brass rail, glass behind the bottles, kegs, a painting. A
wagon wheel for a lamp, a wheel of fortune, a piano, a stove, a longhorn's skull over the swinging doors. Two high windows let the sun in over the bar.

## The freight office, where Josiah Crane waits

A hall for goods: heavy timbers, a crate hanging in its slings from a rail, canvas thrown over the beams, wheels and ropes on the walls, bays
numbered I to IV, shelves of parcels. In his corner a rug, a map of the territory, a safe with the coins he has counted. The lower part of the
walls is painted blue, the outside's own colour, so that he and his man stand out against it. The evening sun comes in from the west.

- **The same as before:** his post and his man's, every crate and barrel, the table and the chair, the locked door, the four windows, the ammunition
  and the knife. The shelf stands where yours stood (its boxes are in the plan now), with parcels instead of bottles.
- **New and solid:** the safe behind his table (0.8 by 0.7 m, 1.2 m high, against the back wall) and a few sacks and boxes in the corners. The crate
  in the slings hangs 2.35 m up, over the west side: a man walks under it, and it stops a ball.
- **New high windows** in the front and in the west wall, 3 m up: for the sun only.
- The door is the same width and lock, drawn as two leaves with braces.
- To put it in: copy `signs\places.js` and the whole of `town\`, and `town.patch` (the level file only, against yours with the cart moved).
- 19 100 triangles with its doors, 3 draws (a fourth, tiny, from far away). All 371 tests pass with it in a copy of the game.
- Not tested: a whole fight with him in it.

## The light line under a roof

The thin line of light between the roof and the wall at the back of his ranch house is closed (a board under the eave, in `shell.js`). The cabin,
the family house and the ranch in Bitter Wells had it too.

## How the game uses it

1. Copy `models\` over `assets\models\`: `town\` is new; `ranch\barn.js`, `ranch\light.bin`, `houses\shell.js`, `houses\furniture.js`,
   `houses\light.bin`, `land\dressing.js` and `signs\places.js` replace yours. **Take them together**: the light belongs to the shapes.
   `houses.json` is not here on purpose: yours has boxes of your own.
2. The patch for these two, which you have put in: `data\town.js` (new), `sim\level.js` and `view\view.js` (the plans, as for the ranch),
   `data\levels\bitter-wells.js` (two buildings become two houses; the saloon's bar, shelf and piano are in its plan now, in the same boxes),
   `test\things.test.js` (it counts the windows of these houses too).

## What is new to a man walking or shooting

- The stable's door is 2.5 m high (it was 2.15), as wide as before. Its leaves open inwards.
- New and solid in the stable: the two stalls, two posts each side of the middle way, the buggy, the bench, the feed bin. The middle way is free,
  2.4 m wide, and what lies there to be picked up is where it was.
- New and solid in the saloon: a stove in the back corner. The rest stands where your boxes stood.
- New high windows: one in the stable's back gable, two in the saloon's back wall.
- The horse `livery` stands in its stall (3 cm to the side, turned to look over the door).

## The numbers

| | triangles | draws | size |
|---|---|---|---|
| the stable | 25 200 with its doors | 3 at most | |
| the saloon | 17 500 with its doors | 3 at most (a fourth, tiny, from far away) | |
| the freight office | 19 100 with its doors | 3 at most (a fourth, tiny, from far away) | |
| all three, plans and still light | | | 105 KB |

Views in Bitter Wells: 184 to 341 draws, 0.84 to 1.35 million triangles for the whole scene; the same view with the old boxes has about 0.05
million fewer. All 370 tests pass in a copy of the game with this in it, and the test that walks through every door did.

## Open, and not tested

- A ladder to the stable's loft and a place to stand up there: asked for by Wade, GD, comes next.
- Not tested: a weak laptop, and a whole gunfight in the new saloon. Robin has not seen it.

Everything is drawn in code from nothing; no photo, nothing from outside.
