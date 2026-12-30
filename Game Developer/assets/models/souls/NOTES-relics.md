# The crooked church, richer: living candles, velvet, saints, an altarpiece

Virgil, AD, 2026-12-30. Robin, 2026-12-30, in Wade, GD's chat: "The church needs more details on the inside, like living candles, religious
figures, velvet, benches etc." What stands where, and how it looks, is mine until he has judged it.

`before-after.jpg`: the running game, left before, right now. `still-altar.jpg`, `still-lane.jpg`: full size.

## What it is

- **358 candles that live.** Each flame leans, dips and now and then nearly dies, each in its own time. They bend as he walks past, and all near him duck
  when he shoots. **A ball that touches a flame puts it out:** an ember, a thread of smoke. When the lamp they belong to is out, all of them are, and the
  light on the wood goes with it. They stand on the altar, before the saints, on the steps, round the coffins, at the ends of the benches, on the two wheels,
  on the sills, along the loft. The wax has run and glows from inside near the flame. The light on the walls is no longer still either. A new game lights them all.
- **Velvet**, deep wine, two pieces in plum, so that it is not the red of blood: the altar's cloth to the floor with signs of gold and white lace over it, a roof with
  curtains over the painting, ten banners high in the nave, the runner, seats and kneelers on the benches (some are torn or gone), bows along the loft's rail, the
  pulpit's cloth, the confessional's curtains, the shrines.
- **Four places to stop at in the aisles**, a niche each where a window was: Mary in blue; an angel with a bowl over the font; the angel with the scales, where a skull weighs
  more than a feather; Death with a bow over the offering box.
- **The crucified man** on the leaning cross over the altar, before the moon. Four saints with halos on the screen, two more in the arms. Nine angels with a light in their hands on
  the piers, two that hang on ropes before the choir.
- **The painting over the altar** is ours from the first stroke: the Lady of All Souls holds her cloak round the dead, who came with their candles; the crooked church at her
  feet, the coffins in the earth under it. On the ribbon: "THE LONG GONE ARE NOT LOST".
- A font cut from a trunk with black water, an offering box with a slot, a pulpit like a crow's nest, a confessional with somebody behind the lattice, hymn numbers, a lamp on chains.

## How the game uses it

`game.patch`, on 4092654, four lines: in `src\view\souls.js` the church is told where his eyes are and which game it is (`hill.update(t, eye, g)`), and passes on a ball
(`shot(from, to)`); in `src\view\view.js` one line that tells it of each ball that hits scenery.
`models\souls\` into `assets\models\souls\`: `relics.js`, `flames.js`, `saints.js`, `saints.bin` (the carved figures, 276 KB), `retablo.webp` (the painting, 145 KB) are new;
`crooked.js` and `nave.js` go over the old ones. The two files are fetched only when this level opens; until the figures are there (a moment) their places are empty.

**No box is moved, none is new.** What stands low stands on one of yours or against a wall (at most 16 cm out); what goes farther out hangs over 2.6 metres up.
The font stands in the box of the stump at (10.6, -20), the offering box in the one at (10.6, -32). Your candles and their flames in the church are no longer drawn, your lamps
there are used as they are.

**New in `crooked:inside`:** `crooked:saints` takes marks. Never marked: `crooked:board` (the painting), `crooked:wax`, `crooked:flames`.

For the ear (Hank, SD): nothing of what is walked on changed. A candle that is shot out could have a small sound; the place to ask is `shot` in `flames.js`.

## The numbers

| | triangles |
|---|---|
| the nave with its aisles, now | 52 700 (was 22 700) |
| the loft, the crossing, the choir, now | 14 000, 13 900, 16 900 |
| the carved figures | 39 600 |
| the candles' wax | 35 400, in 3 draws |
| the flames | 700, in 1 draw |

A view inside is 300 000 to 410 000 triangles in 270 to 435 draws; it was 235 000 to 330 000. 560 KB in all, 420 of it the figures and the painting.

## Tested

All 577 tests and the build pass in my copy. 5 700 rays from 22 places: 97 of 100 find my paint within reach and take its mark, as before. In the running game I looked at every piece from where
he would stand; shot the candles before the scales out; set men at 8 to 36 metres in the lane both ways and in the aisle: as plain as before.

Not tried: a laptop without a graphics card; a whole game played through.

All of it is made in this studio. The figures are sculpted by `tools\saints.mjs`, the painting by `stage\retablo.html`. Nothing from outside.
