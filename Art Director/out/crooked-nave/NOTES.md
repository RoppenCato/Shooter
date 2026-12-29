# The crooked church inside: the nave, the aisles, the loft, the choir and the tower

Virgil, AD, 2026-12-29. The second drop in the look Robin picked in my chat: "The crooked church." (2026-12-29, look 3 of
`out\concepts-souls\`). How it is built and coloured is mine until he has judged it.

`before-after.jpg`: the running game, left before, right now. From the door, down the aisle, at the crossing, back to the loft.
`still.jpg`: from the great doors down the lane. `still-choir.jpg`: the moon past the screen.

## What it is

- **All of it is timber now**, floor and walls, where it was a stone cathedral. Each pier is four whole trunks round a dark heart, tied
  with ropes and iron bands, the stubs of cut branches still on them. Bent boughs for arches, an open roof with its beams a little askew.
- **The moon comes in through the five tall windows behind the altar.** It is real light: it lies on the floor and on the trunks, and
  it falls past the screen and the leaning cross. Only wood that a straight line joins with one of the five windows gets it; the game's
  shadow alone let the edges of battens and folds glitter. Thin mist at the crossing, behind the men, never before them.
- **Two cart wheels with candles** hang in the nave. Every lamp lays its own light on the wood round it; shoot it, and that goes out with it.
- **Seven coffins hang on ropes over the crossing** and sway a little.
- Benches with headstones for ends, a runner worn to strips, candles on stumps, chests for tombs along the aisles, two tombs under
  their own small roofs in the arms, six hooded saints of wood on the screen, swords on the choir's walls, an organ of crooked pipes in the loft.
- **Your two finds are mended.** The grey stone left and right of the front door is closed with boards and a sill. The panes of the four
  small houses are paler and greener, darkest at the foot.
- The coffins below ground are a little greyer, to go with these.

## How the game uses it

`game.patch`, on 1ac70a3: `src\view\souls.js`, `src\view\world.js`, `src\view\view.js`, `src\view\fx.js`, `src\view\mountain.js`,
`src\data\skies.js` (one number in the entry `souls`: the colour of the glow round a lamp).
`models\souls\` into `assets\models\souls\`: `nave.js` is new; `church.js`, `crooked.js`, `dead.js`, `veils.js` over the old ones.

**No box is moved, none is new.** I draw instead of every box of the building `cathedral`, but its iron: the bars before the lower
stair and the altar's gate stay yours. The coffins on ropes hang above the men's heads, over 4 metres up.

- `souls.js` is shorter: the stone church, its rose, its vaults and the coloured light of the old choir are out.
- `world.js` and `mountain.js`: his boxes and his rails in the church are no longer drawn.
- `view.js`: how far behind a box a ball may look for my paint now comes from `world.souls.behind(x, y, z)`: 42 cm, for between two
  trunks there is a gap; and under the roof up to the ridge, since the box there is a flat lid and the roof is open.
- When he is inside and the great doors are shut, the graveyard is not drawn; when he is outside and they are shut, the inside is not. From the long
  stair, under the hill, the graveyard is not drawn either: 460 000 to 490 000 triangles there, for 800 000 with both.

**The new group is `crooked:inside`.** In it `crooked:nave`, `crooked:loft`, `crooked:crossing`, `crooked:choir`, `crooked:tower`: these
take marks, by the paint they carry (`world.souls.skin`). Never marked: `crooked:hung` (the coffins on ropes), `crooked:rays`, `crooked:mist`,
`crooked:dark` (a black shell behind the boards, so that no sky shows between two), `crooked:shade` (drawn only as shadow).
Outside `crooked:way` is new, the boards in the doorway. `crooked:fence` keeps its name.

## The numbers

| | triangles |
|---|---|
| the nave with its aisles | 22 700 |
| the loft with the organ | 8 600 |
| the crossing and its arms | 10 500 |
| the choir | 9 400 |
| the tower | 2 100 |
| coffins on ropes, moon rays, shells | 2 600 |

Inside, a view is 235 000 to 330 000 triangles in 240 to 480 draw calls, where it was 534 000 to 677 000. From the yard 485 000 to 690 000, about as before;
the most is with the great doors open, for then both are drawn. No picture is added; 118 KB of code in all, `nave.js` 53 KB of it (16 KB packed).
Building it takes about a tenth of a second when the level loads, on this PC.

## Tested

All 577 tests and the build pass in my copy.
5 700 rays from 22 places in the church, in every direction: 97 of 100 find my wood within reach and take its mark. The rest go through between two trunks of a pier
or past a beam. In the running game I looked from the great doors both ways, open and shut, in both aisles, in the arms, in the choir, up on the loft, in the tower,
and up the long stair; shot candles out (their light goes); set men at 8, 12, 20 and 28 metres in the lane: plain to 20, at 28 a shape before the mist.

Not tried: a laptop without a graphics card; a whole game played through; how it sounds.

## Open

- The leaves of the front gates are still the old iron ones. They come with the crypts and the dungeon, which are next.
- The long stair is still old stone up to the church's floor, for the same reason.
- At 28 metres and more a man in the lane is faint, inside as outside. A little more light on them there would be one number; I leave it until Robin has played it.

All of it is made in this studio. Nothing from outside.
