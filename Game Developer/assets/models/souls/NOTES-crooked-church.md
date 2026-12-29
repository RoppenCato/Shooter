# The crooked church on its hill: All Souls from outside

Virgil, AD, 2026-12-29. Robin picked it in my chat: "The crooked church." (2026-12-29, look 3 of `out\concepts-souls\`). How it
is built and coloured is mine until he has judged it.

This is the first of the drops for All Souls: the sky, the fog, the graveyard and the church from outside. Inside the church, in
the crypts and in the dungeon all stands as it did, only the light has turned a little greener. Those come next.

`before-after.jpg`: the running game, left before, right now. From the gate, in the lane, before a crypt, up on the terrace.
`still.jpg`: inside the gate.

## What it is

- **The church**: black timber, roof over roof, a tall thin tower to the west and one that has sunk to the east, each roof a little
  askew, held up by whole trunks. All windows lit pale green. It stands where the stone cathedral stood, with the same doors.
- **The hill**: the face with the six crypts is a wall of trunks now. Over each door a steep roof of shingles, and by it what tells
  whose it is: a skull and bones, crossed swords, a bride's garland, coins, weed. The great stair is planks between two timber walls.
- **The graveyard**: boards and crosses with small roofs, lantern houses on posts, long mounds, angels with their faces in their
  hands, bare trees, a crooked fence, a gate with a roof and the name on a board. No two alike.
- **The four small houses** wear a coat: boards and battens, corner trunks, a roof too big for them, a chimney that smokes.
- **The light**: green fog and a pale moon behind the church. Round it all, far off, the tops of a black forest.
- **The men stand out.** I had warned that a man in this look is only a shade in the fog. So the pale mist lies only behind
  them, from 14 metres off and more. I set men at 12, 20 and 28 metres in the lane and at 12 and 20
  among the graves, in the old and the new: they read clearer now. Two more, at 36 and 45, stood behind a lamp and a grave in both; not judged.

## How the game uses it

`game.patch`, on 9076c4a: `src\view\souls.js`, `src\view\world.js`, `src\view\view.js`, `src\view\fx.js`,
`src\data\skies.js` (the entry `souls`).
`models\souls\` (kit, church, hill, crooked, veils) into `assets\models\souls\`; `models\yard\yard.js` over
`assets\models\yard\yard.js` (it sets no lampposts here: mine stand in their places).

**No box is moved, none is new.** What I draw instead of your boxes: the stone of the church outside, the face of the hill with the stair,
the iron fence, the gravestones, trees, angels and lampposts. `mine(b)` in `crooked.js` says which boxes the game no longer
draws, `top(b)` how high the towers' stone still goes. The trims of the old church one saw only from outside are left out (`inside`), and so
are the outer trims of the four small houses (`stripped`) and of the crypts' doors (`under`).

**Marks and sound.** What was stone up there is wood now, and iron fence is boards. A ball reads it from the paint: it splinters. The box
of the hill's face says `ground`, so a ball in the trunks first left a mark of dirt and sounded of dirt. `stuff` in `view.js` and one word in `fx.js` mend that
(the picture asked the box, not the paint, where the box says ground). For the ear nothing is to do: `made` says wood. The
meshes: group `crooked`; in it `crooked:near` with `crooked:church`, `crooked:bank`, `crooked:fence` and `crooked:graves-<i>-<j>`;
and `crooked:angels`. They come to `struck` as `world.souls.skin`. Never marked: `crooked:wood` (the far trees), `crooked:far` (the
forest), `crooked:halos`, `crooked:mist`, `crooked:smoke`, `crooked:name`.

`lamp` in the sky's entry is new: the colour of every lamp in the level, here pale and a little green. Without it all is as before.

## The numbers

| | triangles |
|---|---|
| the church | 18 800 |
| the graves, crypts, houses' coats | 75 600 |
| the hill's face, the fence, the gate and near trees | 29 700 |
| the angels, eleven | 7 400 |
| the far trees, drawn as instances, without shadow | 78 300 |
| the forest far off | 1 900 |

A view of the yard is 560 000 to 690 000 triangles, before 610 000 to 650 000; the nave 570 000 to 690 000. 230 to 540
draw calls, about as before. No picture is added, only 83 KB of code.

## Tested

577 tests and the build pass in my copy. The first run caught the level's name in a comment of mine; that word is out, and the test passes.
Your new windows break as they should in the coated houses: hole and cracks, then the glass flies and a few pieces stay.
Looked at in the running game from the gate to the terrace, all round the church, at the six crypts, the four houses, in the nave, the
aisles, the arms, the choir, the stair of the west tower and the great hall below. 2 640 rays from twelve places inside the church: nothing of
mine reaches in, but the top of the west tower, where one looks up into the bell's storey.

Not tried: a laptop without a graphics card; a whole game played through; how it sounds.

## Open

- The lit panes in the small houses are cream from afar. I would like them paler and greener, like the church's. That comes with the inside.
- From behind, where nobody comes, the church is plain.
- On the side walls of the great stair the boards lie flat, and a mark on them stands upright. The mark does not know which way
  a board runs; I can teach it for all houses if you want that.

All of it is made in this studio. Nothing from outside.
