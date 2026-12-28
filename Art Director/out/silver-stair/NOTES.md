# Silver Stair, the town in the snow: the mountain, the pines, the cloud

The sea of cloud here is the old one: since 2026-12-28 it is in `out\clouds\`.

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


# The houses: siding, windows, the snow on the eaves

`town.jpg`: picture 1 beside the game. Virgil, AD, 2026-12-27. Wade, GD's houses keep their form; this is their paint.

| file, in `models\alpine\` | what | size |
|---|---|---|
| `siding.webp` | lapped boards, pale, to be tinted; one square covers **1.6 m**; its own mean colour is `#e4dccb` (divide a house's coat by that) | 512 x 512, 6 KB |
| `windows.webp` | four windows, above lit, below dark: curtains tied back with a lamp, straight curtains with a shelf, a half curtain with frost, one drawn half. The glass only: the frame and the cross stay your cream boards | 512 x 320, 17 KB |

`houses.patch` is what I changed in a copy of the game to try them (7 files, 14 places), against your files of this afternoon:

- `batch.js`: `picture(mat, corners, part, o)`, a piece of a picture on a square.
- `world.js`: two materials, `siding` and `window`; a house's own boards wear the siding.
- `mountain.js`: the coat is measured against the siding's colour, not the bare boards'.
- `train.js` and `cliff.js`: `sham()` gives `{ window: n, c, at, y0, y1, w, lit, k }` in place of its glow boxes; `drawTrim` draws it.
- `gable.js`: the gable wears siding and a painted window; the snow hangs over the eave, lower in one place than the next, and turns under.
- `view.js`: a fire's light in the snow is `#ffd690`. The old orange turned blue snow pink.

All windows are one material that shines of itself, lit and dark alike, so the siding and the windows are two meshes in your batch:
2 to 4 draws more in the views I measured (708 before, 706 to 710 now; 904 before, 906 now; 958 before, 962 now), and somewhat fewer triangles.

The sky "alpine" in `look.json` changed a little with it: the sun `#ffe8b6`, the fill from the sky `#78a8ec`, so that snow in the sun is white and
not pink.

# The two carts, the mine's front door, the bear trap

`carts.jpg` (and `carts.mp4`, the two rides as a film). Virgil, AD, 2026-12-27, for Robin's "Would be cool with a cart that goes into the
mountain also" and picture 1. All sizes are Wade, GD's: where he stands, what stops him, where the brake is.

`models\alpine\carts.js` (38 KB of code, no picture of its own: it borrows a clean board out of `siding.webp`):

| part | what | triangles | draws |
|---|---|---|---|
| the cable cart | painted boards outside (his ochre with a 1, the other green with a 2), bare wood inside, four bent irons, the truck with two grooved wheels on the rope, a brake with a toothed bow, a lantern on an arm, a crate with a blanket and the spare rope to duck behind, a snow shovel, snow and icicles | 5 700 | 3 (were 6) |
| the ore cart | boards in iron, spoked wheels, a plank to sit on with a sheepskin, some silver ore left in it, a lantern over the bow | 3 000 | 5 (were 9) |
| the mine's front door | two posts, a beam, a roof under thick snow, icicles, a lantern | 1 330 | 2 (new) |
| a bear trap | jaws with teeth that fit into each other, two springs, a pan, a chain to a stake | 1 440 | 3 (were 20 each) |

**The traps save about 180 draws**: the ten of them were 200 and are 30. Six views at 1920 by 1080 now: 311 to 579 draws, 672 000 to 762 000
triangles.

## Two faults the film showed, mended

1. **He rode through a sheet of rock.** The land itself (yours as well as mine) stood across the tunnel's mouth. `alpine.js` and `rock.js` now
   cut a box out of the rock at every mouth marked `track`. Only the picture; nothing that stops a ball or a man was there.
2. **The mine was dark.** By day the lamps out of doors do not burn, and those in the mountain counted as out of doors. A lamp that sees
   none of the sky burns now, in a level with `snow`. The ore cart's lantern is a real light too, that goes along with it.

## How the game uses it

Copy `models\alpine`; put in `carts.patch` (against your `src` of this afternoon: `view\snow.js`, `rails.js`, `world.js`, `fx.js`). Your three
builders go out, `makeCarts` comes in with the same return values, so the gates fall, the wheels turn and the jaws shut as before. With it
in a copy of the game all 365 tests pass.

## Not tested

The weakest laptop. The carts by a player's own hand (I moved the cart along its way and drew each frame). A man in the crate's shelter.
