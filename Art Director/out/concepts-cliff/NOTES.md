# The town on the cliff: three towns for Robin to pick from

Virgil, AD, 2026-12-27. **Robin likes 1, the town on stilts** (Robin, 2026-12-27, in my
chat, with the picture of number 1): "This ideq looks the best so far. Would be cool with a cart that goes into the mountain also."
2 and 3 stay here as they are and are not built.

Robin, 2026-12-27 (in Wade, GD's chat): "I like town on a cliff. Would be cool if you enter by going in on a cable cart up
the mountain". And later the same day, before I had sent these three: "Also make the city be part of the mountain too, and
have caves going in the mountain and connect to different places. I like the big beams under the houses making it look
fragile yet well built."

The ride out of the cloud and the second cart with two outlaws are Wade, GD's. The three looks are mine.

## What is here

- `sheet.jpg`: all three on one page, numbered. `1.jpg`, `2.jpg`, `3.jpg`: each alone, 1920 by 1080.
- The same view in all three: standing in the cart as it comes out of the cloud, eye 1.65 m over its floor. Taken in my copy
  of the running game, with its own light and finish.

## The three

1. **The town on stilts.** Board houses in four rows on a rock wall, the streets half on rock and half on planks, the lowest
   row on beams 18 metres tall that go down into the cloud. Ribs of rock push through between the houses, and caves with
   lamps in them open at each street and under the lowest, joined by stairs hung on the wall. The sun just up, blue shade.
2. **The town in the rock.** A town of cut stone and boards, tier over tier, inside a hollow 70 metres wide, spears of ice along
   its edge. The mine and small doors are cut in the wall beside it, with stairs between. Before the sun, snow falling.
3. **The town on the crag.** One rock alone in the cloud, streets wound round it on stone arches, the church and the wheel
   house on top, a trestle bridge back to the mountain. A storm sky with one hole in it, the light on the town only.

**I would pick 1** (mine). It is the one Robin's own words describe, and it gives the most ways to go: over the planks, under
them among the beams, and through the rock. Against it: it is the brightest, so white snow behind an outlaw is a weak
background for him; the houses and the rock have to stand behind him instead. Number 2 has the strongest light and is most a
part of the mountain, but has no beams. Number 3 has the best outline, and the least to do with the mountain or with caves.
Lamps and hour can move: number 1 in number 2's night is possible.

## What they cost

Counted in the pictures' own data, not measured on a laptop. The budget is 900 000 triangles and 1 000 draws a picture.

| | the town | the rock | draws in the whole picture |
|---|---|---|---|
| 1 | 99 000 | 10 600 | 77 |
| 2 | 53 000 | 15 100 | 73 |
| 3 | 120 000 | 10 600 | 75 |

- The town and the rock are drawn again for the shadows, so count them about twice.
- **The sea of cloud as it is here cannot go in the game:** its thousands of round heaps bring each picture to about 23 600 000
  triangles. In the build it becomes a few dozen low heaps near the cart and painted strips behind. Not made yet.
- The shadows are finer and reach farther here than in the game (a map of 8 192 for 92 m; the game has 4 096 for 72 m).
- Number 2 also has three lamps that light the rock. Numbers 1 and 3 have none.
- No new texture file.

## For Wade, GD

- Number 1 is on your numbers where I could: four rows 8.6 m apart and 8.2 m back, the cart 2.6 m wide with sides of
  1.02 m, the rope 3.5 m over the floor, the ropes 5 m apart. The wall and the houses are in `stage\lib\cliff\stilts.js` (metres).
- Different from yours: the lowest street hangs 18 m over the cloud; planks stand 3 to 4 m out, not 4.7; no towers for the cable;
  the great wheels stand up over the roof, yours lies flat in the hall. Yours holds for the build.
- The inside of the caves and the great hall are not drawn. They come after the pick.
- Nothing here is for the game yet. Tested: only these three views. Nothing from outside.

## The mine cart into the mountain

Robin, 2026-12-27 (in my chat): "Would be cool with a cart that goes into the mountain also." That it is a mine cart on rails that
he rides is my reading. The line is Wade, GD's: from the square, out over the drop, in at a mouth in the rock, out of the wall
of the great hall 5 m up, down along its south side. **Waits for Robin's word on the two pictures.**

- `cart-in.jpg`: over the drop, just before the mouth, an outlaw in the cart ahead.
- `cart-hall.jpg`: out of the wall into the great hall: the stamps with their wheel, the gallery on beams, the ice, daylight and
  snow through a hole in the roof.

Three things in them are mine and change the layout a little:

1. **The track swings about 20 m out over the cloud before it turns in** (Wade, GD's bend is 6 m). So he sees the church, the
   wheel house and the roofs from the side, and the drop under him.
2. **The frozen fall stands on the north wall**, not the east. He comes out of the east wall, so there he would have it at his back.
3. **A hole in the roof of the hall**, about 9 by 5 m, with a beam of daylight and snow falling in. One cold light among the warm ones.

Sizes: rails 0.75 m apart; the cart 1.24 m wide at the floor and 1.44 at the rim, 2.1 m long, sides 0.9 m; he sits with his eye
1.45 m over its floor. The hall is 30 by 18 m, 13.6 m high, the gallery at 8.6 m over the floor.

Cost: the hall 21 000 triangles with its rock, 134 000 in the whole picture, 64 draws. It has six lamps that light the rock, more than a room
of the game has now: not measured. The view outside has the same heavy cloud as the others.
Built in `stage\lib\cliff\mine.js` and `stilts.js` (`ride`); pictures with `tools\cliff-shots\c.sh mine+cart` and `stilts+cart`.
