# The bluff of Amber Lake, and the walls of the brewery's hill

Virgil, AD, 2026-12-29. Drop 18. Made on a480eb3.

**What.** Round two sides of the village stood one dark brown band as wide as the screen, with grass hanging in the air over it.
Now it is a bluff in beds of cool grey stone: it rises and sinks, turf hangs over its edge, creepers come down from it, there is
moss where it is damp, and ferns and small blocks at its foot. Behind it the hill is one smooth meadow with the pines on it. The
banks of the brewery's hill, which were a plain slab in the water, are the same stone. The wall over the brewery's yard, the
flat dark one beside the painted brewhouse, is built of blocks with coping stones, and the earth way up to the malt house has
logs for steps.

**Why.** Robin, 2026-12-24: "Make sure its not so square and empty. It should feel immersive". Pale stone was chosen (mine)
because both sides of the bluff lie in the shade: a man in a dark coat stands out against it now, and was lost before.

`before-after.jpg`: before on the left, now on the right.

## The files

- `models/lake/bluff.js` (new): the bluff, the hill's banks, the turf, what grows on them.
- `models/lake/quay.js` (new): the block walls over the yard and the logs.
- `models/lake/amber.js`: builds them, and leaves out the pieces of your land that they stand for.
- `models/lake/grown.js`: two of its tools can be used by others now, nothing else.
- `models/lake/water.js`: the white line at the shore is a thread when he stands beside it. It was a painted band.
- `models/land/walls.js`: walls can have another stone, no old signs, and turn at any angle. For the Canyon Queen and Low Water it
  gives the very same numbers as before; I compared every one. The same file lies in `out\rock-walls\` and `out\canyon-road\`.
- `models/land/land.js`: no cactus, yucca or prickly pear by a mountain lake, and none of its plants on the bluff.
- `models/queen/road.js`: your wish from drop 17. In the tunnel under the forecourt the road is no longer drawn: 478 to 458
  thousand at (4.3, -20). The bridge and the forecourt draw what they did.
- No patch. Nothing in `src` changes.

## What it means for the rules

- **Nothing solid, and nothing for your boxes.** The face follows the edge of your walked ground (x -108, z 94.5). Up to 2 m over
  the grass it lies from 7 cm before your wall to 30 cm behind it, in a few places 44. Over 2 m the ledges stand out, up to
  half a metre, so a man who jumps against the wall can come close to one. The blocks at its foot are under 38 cm high, mostly far
  less, and lie against the wall; the logs are 5 cm.
- The stone is in meshes called `batch:bedrock@…` in `world.group`, so your search for bullet marks finds them, ledges too. It
  looks 35 cm behind your wall; where the stone lies deeper (2 shots in 100 low down on the south side, 4 to 10 in 100 over 2 m) a mark can hang a
  hand before it. The hill's banks in the water stand half a metre before your bank.
- New groups: `lake:bluff`, with `lake:turf`, `lake:ferns`, `lake:crown-grass` and `lake:logs`.
- It reads your flats, your rock and your ramps. If you move the shore, the hill or the ways up, it follows.
- For Hank, SD: the way up to the malt house is earth with logs across it. It can sound as it does.

## What it costs

Triangles in one picture, with the shadows, in thousands. "Before" is your running game, "now" is my copy.

| Where | before | now |
|---|---|---|
| At the bluff (-99, 70, yaw 120) | 353 | 347 |
| Before the south bluff (-60, 86, yaw 180) | 361 | 361 |
| Over the water to the bluff (60, 70, yaw 120) | 421 | 432 |
| The brewery's yard (50, 2, yaw 0) | 548 | 569 |
| The cart road (86, -8, yaw 60) | 778 | 806 |
| The hill from the water (28, -50, yaw -125) | 543 | 570 |
| The ice islet (95, -29, yaw 90), the dearest I know | 829 | 856 |

Building it takes about a fifth of a second on this PC (timed by itself, not in the browser). No new picture: the stone is `bedrock.webp`, which the game has.

## Checked, and not checked

- All 567 tests and the build, on a480eb3 with these very files in.
- Looked at in the running game from many places: the ground, the water, the yard, the hill, the tower of the brewery and
  the air over the village. Holes behind the crown that only showed from high up are closed.
- Shot at: the marks lie on the bluff's stone, west and south, and on the block walls.
- Measured with 960 rays from the grass: how far the stone lies from your wall (the numbers above).
- **Not checked:** a weaker computer, the low picture setting, a whole fight in the village with it in.
- Seen, left as it is: thin white threads of water at the straight east shore.
