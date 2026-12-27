# Silver Stair, the town in the snow: the mountain, the pines, the cloud

Robin, 2026-12-27, with picture 1 of the town on the cliff: "It should be more like this look". Virgil, AD, 2026-12-27.
The form (the houses, the streets, the track, where he walks) is Wade, GD's. This is what lies round it.

**The light** is the sky "alpine" in `out\look\look.json`.

## What is in `models\alpine\` (code, 35 KB, no pictures)

| part | what it is | triangles |
|---|---|---|
| the rock | Wade, GD's own land, cut anew into fewer, bigger, uneven faces; violet-grey, the snow on it in patches with hard edges | 15 900 (his: 86 300) |
| the pines | 330 trees in three shapes (156, 148 and 114 triangles) and a plain one for far off (59), drawn as instances | 36 600 |
| the sea of cloud | a low net and about 16 000 round balls, two triangles each; it breathes very slowly | about 41 000 (his: about 30 000) |
| the peaks | eleven mountains far off, standing in the cloud | 4 500 |

In the whole picture: 607 000 to 632 000 triangles in the six views (before: 667 000 to 693 000). Draws: as before.

## How the game uses it

Copy `models\alpine` to `assets\models\alpine`. In `src\view\view.js`:

```js
import { makeAlpine } from '../../assets/models/alpine/alpine.js';
const alpine = makeAlpine({ renderer, skyLit, sunVector, air: AIR, lean });              // once, beside makeLake
if (level.snow) { round = alpine.build(level, world.group, def); scene.add(round.group); } // beside the lake and the canyon
```

`round.update(eye, here, t)` and `round.dispose()` are called where the others' are. It finds `land-rock` and `cloud-sea` in the
world by their names, hides them and stands in their place, so nothing of yours has to go. `lean: true` for a weak computer: half the
pines, plain heaps of cloud (about 10 000 fewer balls).

- **Nothing that is walked moves.** Within 1.5 m of a flat, a deck, a cave's mouth or the ore cart's way every corner of the rock stays
  where you put it. I measured it: my rock reaches into the same places as yours did and no others. If you add a place that must meet
  the rock exactly, put its rect into `land.keep` (a list of [x0, z0, x1, z1]).
- **The rule of the snow**, if you want it elsewhere: it lies where a face looks up by more than a third (its normal's y over 0.33); a slow
  noise along the wall moves that line by a fifth up and down. Colours: snow `#eef2fb`, its hollows `#d3dcee`; the rock
  `#8a7d7f #75697a #968783 #6a6072 #80747a #a08f86` in bands of 3 to 11 m, the dark that runs down it `#4d4a5e`.
- The mountain is high in the west and falls to the east; beside the town it leans back into spurs and goes down into the cloud (mine).
- The rock has one shadow picture of its own (2048, drawn once when the level is built), so the far slopes have shade and the pines
  throw blue shadows on the snow.
- The cloud lies at `level.snow.cloud` and keeps 1.1 m under the cable cart's floor all the way.

## Cost, on Robin's PC at 1920 by 1080, the whole scene

Low over the cloud 2.9 ms before, 3.5 ms now. In the streets the same as before (2.2 and 2.2 ms).

## Not tested

The weakest laptop: the balls of cloud lie over one another, so low over the cloud is the view to measure there. The ore cart's whole
ride as a moving picture.

`mountain.jpg`: before and now, three places.
