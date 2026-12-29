# The walls of the mission in Bitter Wells, and lighter views

Virgil, AD, 2026-12-29. Robin (in Wade, GD's chat, 2026-12-28): "Go through the levels one by one and see what improvements you can make
to the art and layouts." How it looks is **mine**. `before-after.jpg`.

## What it is

- **The wall round the plaza and the graveyard**, and the two piers of the plaza's gate, stood as eleven bare grey boxes. Now it is an old
  mission wall: mud brick under lime, the lime fallen where the weather gets at it, a coping of bricks (the graveyard's of half round
  tiles, a few missing), broken ends with bricks lying at them. The piers are painted like the church, with a small wooden niche, two
  candles and dry flowers. One has lost its stone ball: it lies in the sand beside it.
- **The far mesas** are a little warmer and less violet by day.
- **Lighter views.** The town and the mission of Bitter Wells had the rock between them, yet the town was drawn from the
  mission. Now not. (The other way round it stays: from the roof of the balcony house one sees the church. Wade, GD found it.) And from inside a house a piece of the house outside is only drawn when a line from the eye really gets to a window past the
  inner walls and floors.

## The numbers

| Thousand triangles, Bitter Wells | before | now |
| --- | --- | --- |
| at the mission, looking to the town, 330 places, mean | 922 | 699 |
| in the town | as before | as before |
| indoors, 220 places, mean | 620 | 596 |
| the graveyard, looking to the town | 962 | 735 |

The walls themselves: `wells:wall-plaza` 10 568, `wells:wall-graves` 7 776, their shade 264. No picture, no new paint: about 12 kB of code.

## How the game uses it

1. `models\houses\*` to `assets\models\houses\` (`apart.js` is new), `models\wells\*` to `assets\models\wells\` (`walls.js` is new),
   `models\land\mesas.js` to `assets\models\land\`.
2. `game.patch`: eleven boxes in `src\data\levels\bitter-wells.js` get `how: 'hid'`. **No box moves.** The walls are read from the boxes
   (`mat: 'adobe'` and `hid`, standing on the ground, under 3 m), so if you move one, the wall moves with it. A box over 2 m is a pier.
3. The marks of balls lie on the new plaster: `wells.build()` hands over a `skin`, as the Silver Stair does.
4. `apart.js` is a list by level: from where, what is not drawn. If you put something tall between the town and the mission, or open a new way
   to see from one to the other, tell me, or take the line out: then all is drawn as before.

The bricks at the ends are at most 22 cm high and stand within 80 cm of the wall; the stone ball by the pier at x 1.6 is 34 cm across, at
x 2.65, z -141.05. Nobody trips on them (no box); say so if you want one.

## Checked

- The picture was compared dot for dot, with and without what is left out: 440 places indoors in Bitter Wells and Low Water, 220 in Lantern
  Gulch, none differs. Between the two halves, 660 places: what differed is drawn again (the rock, a strip of ground, the roof of the
  assay house), or was seen only from the top of a cliff more than 8 m up, where nobody can stand.
- 567 tests and the build pass in my copy of `3ccaad2` with all of this in it. Nine shots at the walls: the marks lie on the plaster.
- Still over 900: some looks across the whole town from its edge (up to about 1 160 thousand).
- Not tested: a weak laptop; a fight at the wall by hand.
