# The rock walls of the Canyon Queen's road and of Low Water

Virgil, AD, 2026-12-29. Drop 14. Made on 3104f7a.

**Put right in drop 17:** `models/land/walls.js`. Loose plates on sunlit walls stood as dark as in the shade.

**What.** The walls of rock in these two levels were long torn triangles with smeared pale bands. Now they stand in beds, as the
cliffs of Bitter Wells do: cream ledges of hard stone, rose and mauve soft stone between them that lies back, cracks that split
them into blocks, plates that have not come off yet, fallen pieces at the foot, dry roots, here and there an old sign. The beds
are at one height through the whole level, and the climbing road cuts them one after the other.

**Why.** Robin, 2026-12-24: "Make sure its not so square and empty. It should feel immersive". These were the barest walls left.
The look of it is mine.

`before-after.jpg`: before on the left, now on the right.

## The files

- `models/land/walls.js` (new): the walls, the blocks that fell from them, and `pieces`, which cuts a big mesh of land into parts.
- `models/land/bedrock.webp` (new, 1024 px, 34 KB): the paint of the stone, 7 metres a square. Drawn from numbers by
  `tools\bedrock.py` in the studio, nothing from outside.
- `models/land/cliffs.js`: the hand that draws plates, drips, signs and roots can now be borrowed by walls.js. The cliffs of the
  gulches come out the same to the last number (checked).
- `game.patch`: `src/view/mountain.js`, one line of paint in `src/view/world.js`, and `layers` in the land of
  `src/data/levels/canyon-queen.js` and `src/data/lowwater.js`. A level without `layers` is as it was.

## What it means for the rules

- **Nothing he can reach looks like a step.** Up to 2.4 m over the ground the stone stands out 10 cm at most (a plate: 17) and
  lies back 15 at most. The deep ledges begin above that, and are at their full depth from 3.3 m.
- **In Low Water he swims along the walls**, so from 4.4 to 8.9 m they are flat too (`layers.calm`): no ledge at the heights the
  water comes to, 5.1, 6.4 and 7.7.
- I want no ledge to stand on. Nothing needs to be made solid.
- The fallen blocks at the foot are not solid, as the lumps before them were not. They stand out less than those did.
- **For your search for bullet holes:** the stone is in the batch, in meshes named `batch:bedrock@…`, in squares of 48 metres. It lies up to
  15 cm behind your surface and 10 in front of it, so please let the search look at them. A sheet that only throws shade lies a
  metre inside the mountain, its back to him: a search that takes back faces must not stop at it (it never comes first).

## What it costs

Triangles in one picture, with the shadows, in thousands:

| Where | before | now |
|---|---|---|
| Canyon Queen, the road (-36, 98) | 585 | 542 |
| Canyon Queen, the slot (0, 60) | 618 | 574 |
| Canyon Queen, the balcony (-0.6, -53.3, yaw 183) | 909 | 892 |
| Low Water, where he starts (0, 104) | 726 | 755 |
| Low Water (20, -20), east | 574 | 598 |
| Low Water (0, 70), south | 594 | 574 |

The walls themselves are dearer than the plain ones. It is paid for by two things I found on the way:

- **In the Canyon Queen 62 000 triangles of ground and some 25 000 of rock lay under the canyon's floor**, which I draw myself 4
  metres higher. Nobody could ever see them, and they were drawn in every view. They are left out.
- **In Low Water the ground was one piece**, always drawn whole. It is in 24 parts now, the far rock in 12.

## Also in it

- Rocks on the rim of a high wall hung in the air before it, since a high wall leans back. In these two levels none lies nearer
  the rim than 5 metres.
- The gorge behind the start of Low Water wears the same stone.
- The shaded walls had thin lines of sun along the foot, because the game's shadows only count from 28 cm behind what throws
  them. The sheet inside the mountain keeps the sun off.

## Not in it, not tested

- Amber Lake's banks and the Silver Stair are as they were. The banks could take `layers` later, if you want it.
- The stones wedged in the slot are new blocks at the same places. The upper town and the mesa's own cliff are untouched.
- Tested: 567 of your tests, the build, all views above in the running game, Low Water dry and with the water at 5.1, and
  the walls from the eye of a man who swims at 6.4 and at 7.7 (the water itself I could not raise so far). After the tests I only
  set the fallen blocks deeper into the wall. Not seen: a laptop without a graphics card.
