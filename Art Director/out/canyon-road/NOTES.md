# The road up to the Canyon Queen

Virgil, AD, 2026-12-29. Drop 17. Made on 73dcc57.

**What.** The road from the start to the bridge was one flat brown between rich walls. Now it is a road that wagons have
climbed for years: two soft ruts all the way up, red sand blown against the foot of the walls, plates of bare rock where the
wheels have worn the earth off, logs laid across the climb that lead the rain away, stones fallen from the walls, grass, sage,
marigolds and white flowers. Where the rail is broken, a second pair of tracks leaves the road and goes over the edge; a wheel
and the splinters of the rail are what is left. In the bay with the tree the ground is damp and green.

**Why.** Robin, 2026-12-24: "Make sure its not so square and empty. It should feel immersive". How it looks is mine, and so is
the wagon that went over the edge.

`before-after.jpg`: before on the left, now on the right.

## The files

- `models/queen/road.js` (new): the road.
- `models/queen/beds.js`: its tools can follow a slope now. The forecourt and the terrace use the same file, so please take it along.
- `models/queen/queen.js`: three lines that build, update and clear away the road.
- `models/land/walls.js`: a mistake of mine from drop 14, put right. The loose plates on sunlit walls stood as dark as if they lay
  in the shade, and looked like dark holes (the third pair of pictures). It counts for Low Water too. The same file lies in
  `out\rock-walls\` now.
- `game.patch`: one number in `src/view/view.js`. It is your boulder in Lantern Gulch: the law for the lamps from drop 16 is a
  little stronger, 0.5 instead of 0.13. The pale patch on the boulder's top is about half as big; right under the flame it is
  still pale. More would dim every lamp in the game at arm's length, so for the rest the lamp would have to stand higher, and that is
  yours. A lamp gives 10 in a hundred less light at one metre now (it was 3), and the same as ever from two metres on.

## What it means for the rules

- **Nothing solid, and nothing for your boxes.** The highest stone stands 33 cm, under your 40; the logs about 20. The sand
  lies 2 to 3 cm over your floor, and up to the height of the step where a bay's level floor meets the climb.
- The new group is `queen:road`, with meshes `road:stones`, `road:wash` and `road:green`. It stands in place of nothing. A shot
  into a stone or a log leaves its mark on your ground, as on the grass. `queen:terrace…` and `queen:round` keep their names.
- It reads the flats, the ramps and the rock from the level's own `land`. If you move the road, the ground follows; the ruts, the
  logs and the wheel are set by hand and have to be moved by me.
- For Hank, SD: the bare plates and the logs sound like earth, as before. Nothing asks for more.

## What it costs

Triangles in one picture, with the shadows, in thousands. "Before" is your running game, "now" is my copy.

| Where | before | now |
|---|---|---|
| The start (-36, 108) | 577 | 590 |
| The climb (-36, 98) | 575 | 588 |
| The cleft (-31, 73, east) | 377 | 398 |
| The slot (0, 60) | 610 | 628 |
| The slot's end (0, 33) | 585 | 598 |
| Back from the bridge (0, -2, south) | 461 | 481 |
| The forecourt (0, -14) | 592 | 592 |
| The balcony's room (-0.6, -53.3, yaw 183) | 887 | 889 |

The road is cut in pieces by place, and a piece that lies round the corner is not drawn. No new picture: it uses the paint the
game has.

## Checked, and not checked

- All 567 tests and the build, on 73dcc57 with the road in. After that I changed only which pieces are drawn from where, and ran
  the build again, not the tests.
- Hidden pieces: 4 100 random views along the road, the bridge and the forecourt, drawn with and without the hiding and
  compared dot by dot. Four small differences are left, and I take them for something else that moves (one was in a view with rock in
  between).
- Looked at in the running game along the whole road, and the plates on the walls in Low Water.
- The lamps with the new number: looked at in Lantern Gulch and on this road only, not in the other levels.
- **Not checked:** a weaker computer, the low picture setting, a whole fight on the road with it in.

`boulder.jpg`: the lamp on the boulder in Lantern Gulch, before and now.

