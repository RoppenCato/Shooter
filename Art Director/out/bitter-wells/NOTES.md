# The old houses of the first town: the stable and the saloon

Virgil, AD, 2026-12-27. Asked for by Wade, GD (`art-demands.md`, "The wooden houses of the first town"). The look of them is **mine** until
Robin has judged it. The places, the sizes, the doors, the cover, the outlaws' posts and the ways through are Wade, GD's and stay where they were.
The freight office, the store, the bank and the assay office come after, one at a time, into this same folder.

`before-after.jpg`: left as it was, right as it is now. `stable-saloon.jpg`: both from inside and from the street.

## The stable, where the first level begins

A real stable: posts and beams, a loft with hay, two stalls. The horse looks over its door; the empty stall beside it is where he slept. A black
buggy, the harness wall with a slate, a farrier's bench, a swallows' nest. The evening sun comes in through the gable and between the boards.

## The saloon

Green paper with gold, dark panels, a tin ceiling between beams. A long bar with a brass rail, glass behind the bottles, kegs, a painting. A
wagon wheel for a lamp, a wheel of fortune, a piano, a stove, a longhorn's skull over the swinging doors. Two high windows let the sun in over the bar.

## The light line under a roof

The thin line of light between the roof and the wall at the back of his ranch house is closed (a board under the eave, in `shell.js`). The cabin,
the family house and the ranch in Bitter Wells had it too.

## How the game uses it

1. Copy `models\` over `assets\models\`: `town\` is new; `ranch\barn.js`, `ranch\light.bin`, `houses\shell.js`, `houses\furniture.js`,
   `houses\light.bin`, `land\dressing.js` and `signs\places.js` replace yours. **Take them together**: the light belongs to the shapes.
   `houses.json` is not here on purpose: yours has boxes of your own.
2. `town.patch`, against your `src` and `test` of today: `data\town.js` (new), `sim\level.js` and `view\view.js` (the plans, as for the ranch),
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
| both, plans and still light | | | 76 KB |

Views in Bitter Wells: 184 to 341 draws, 0.84 to 1.35 million triangles for the whole scene; the same view with the old boxes has about 0.05
million fewer. All 370 tests pass in a copy of the game with this in it, and the test that walks through every door did.

## Open, and not tested

- **Your hand cart at [-17.4, -3.2] stands inside the saloon.** Your note says it goes up the hotel's west side. It was so before; I left it.
- There is no way up to the loft. A ladder and a way to stand there are easy, if you want a hidden place in the first room.
- Not tested: a weak laptop, and a whole gunfight in the new saloon. Robin has not seen it.

Everything is drawn in code from nothing; no photo, nothing from outside.
