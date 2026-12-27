# The old houses of the first town: the stable, the saloon, the freight office, the store, the bank and the assay office

Virgil, AD, 2026-12-27. Asked for by Wade, GD (`art-demands.md`, "The wooden houses of the first town"). The look of them is **mine** until
Robin has judged it. The places, the sizes, the doors, the cover, the outlaws' posts and the ways through are Wade, GD's and stay where they were.
These six were the last plain buildings of the town with a room in them.

`before-after.jpg`: left as it was, right as it is now. `stable-saloon.jpg`: both from inside and from the street. `freight.jpg`: the freight
office, the two upper rows before and after. `store.jpg`: the store, the two upper rows before and after, its porch, and the ladder in the stable. `bank.jpg`: the bank, the two
upper rows before and after. `assay.jpg`: the assay office, the upper row before and after.

**In the game already:** the stable, the saloon and the roof line (77ab947), the freight office (476c02e); the store, the ladder and the bank
(8f1aed4). **New now:** the assay office. `town.patch` puts it in, against 8f1aed4; copy `signs\places.js` and the whole of `town\` with it.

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
- 19 100 triangles with its doors, 3 draws (a fourth, tiny, from far away). All 371 tests pass with it in a copy of the game.
- Not tested: a whole fight with him in it.

## The general store

Everything a town needs, on one wall: seed drawers, jars, bolts of cloth, tins, flour sacks, crockery, bottles. A long counter with a show case, a
scale, a coffee mill, sweets in jars. Boots, pans, lanterns and hams on a rail over it; tools on the south wall, coats and hats on a shelf, a case of
quilts at the back, the town's post in pigeonholes. Sage green and cream, so that a man in a dark coat stands out against it.

- **The same as before:** the counter and the shelf in the same boxes, both doors, the three windows, the porch, what lies there to be picked up, the
  barrel in the corner, and the roof: a man can stand on it as before (y 3.7).
- **New and solid:** the case of quilts against the back wall (1.8 by 0.36 m, 2.1 m high) and some sacks in the south-west corner.
- The rail hangs 2.3 m up and more: nobody walks into it. Jars, bottles and crockery break.
- 22 900 triangles with its doors, 3 draws (a fourth, tiny, from far away).
- To put it in: copy `signs\places.js`, `houses\furniture.js` (one word: its lamp glass may be used by others; without it the saloon will not load)
  and the whole of `town\`; its line in the level file is in.

## The bank

A floor of cream and dark green, walnut and brass, a marble counter with arches of brass bars. Straight ahead of the door, behind the outlaw's post,
the round door of the vault: he stands in front of it like a target. A wall of small brass doors, three of them broken open; a safe, a tall clock, a
desk; papers on the floor, because the gang has been in. The walls are a pale grey-green, so that every coat stands out.

- **The same as before:** the counter's box, the door, the two windows, his post, the canteen and the cartridges, the sun through the windows.
- **New and solid, all along the walls:** the vault's front (3.1 m wide, 0.4 m deep, behind him), the brass doors, the desk, the safe and the clock at
  the back; a writing desk, a bench and two palms at the front.
- **Only drawn:** the brass bars, the posts and the beam over the counter (2.5 m up). A ball goes through them, as over the counter before.
- The vault does not open. It is a picture on a wall; if the game wants a way in some day, that is a new piece of work.
- 16 200 triangles with its doors, 3 draws (a fourth, tiny, from far away).

## The assay office

Where a man learns what his stones are worth. A brick furnace with its fire, under an iron hood; a bench with scales in a case, green acids, two
flasks on their stands and a tray of samples; a wall of ore in every colour; a hand mill that breaks the stones; a desk with the book. On the back
wall a drawing of the inside of the mountain, with the shaft and its vein of gold. Pale walls over dark teal boards.

- **The same as before:** the door, the two windows, the porch, and the gold star at [-29.6, -29.8] with nothing within a metre of it. It hangs
  before the dark boards now, so it is the first thing he sees from the door.
- **New and solid, all along the walls:** the furnace (1.5 by 1.2 m, 1.1 m high) in the south-west corner, the bench on the south wall, the shelves
  on the north wall, the mill, the desk with its chair, a few sacks.
- **New high window** in the back wall, 2.25 m up: the evening sun falls through it over the star.
- **Only drawn:** the hood, the pipe, and the brick chimney on the roof.
- **For Hank, SD, if he wants it:** the fire in the furnace burns at about [-29.8, -24.5]; it is a lamp of the kind `fire`, as the hearths are.
- 14 900 triangles with its doors, 3 draws (a fourth, tiny, from far away).

## The ladder to the stable's loft

- The ladder stands at world [-17.8, 39.5], on the aisle's side of the loft, climbed looking west. The way past it is still about 2.2 m wide.
- The loft's floor is at y 2.75. **A man can stand** from x -20.5 to -17.95 and from z 38.1 to 40.65. The rest of the loft is hay, and solid.
- By the gable's window, at about [-20.4, 39.45], stands a box, 0.52 by 0.36 m and 0.36 m high, with a candle end on it: a place for the find, if
  you want one. Folded blankets lie beside it: somebody has slept here.
- Climbed in the running game: up from the aisle, across to the window, off the edge and down again. It works.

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
| the store | 22 900 with its doors | 3 at most (a fourth, tiny, from far away) | |
| the bank | 16 200 with its doors | 3 at most (a fourth, tiny, from far away) | |
| the assay office | 14 900 with its doors | 3 at most (a fourth, tiny, from far away) | |
| all six, plans and still light | | | 200 KB |

Views in Bitter Wells: 184 to 341 draws, 0.84 to 1.35 million triangles for the whole scene; the same view with the old boxes has about 0.05
million fewer. All 371 tests pass in a copy of the game with all this in it, and the test that walks through every door did.

## Open, and not tested

- Not tested: a weak laptop, and a whole gunfight in the new saloon. Robin has not seen it.

Everything is drawn in code from nothing; no photo, nothing from outside.
