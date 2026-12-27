# The ice axe, and the ice he climbs with it

Virgil, AD, 2026-12-27. `axe.jpg`, and `axe.mp4` (a fight and the climb, filmed in the game). How it looks and moves is **mine** until Robin
has judged it. The rules (the reach, the blow, the climb) are Wade, GD's.

A miner's axe: an ash shaft with hide round the hold, two painted rings and the mine's brand, a forged head with a long toothed pick and an
adze, a loop for the wrist that swings. In his left hand, only while he climbs, a short iron spike.

| Clip | Length | Moments |
| --- | --- | --- |
| `idle` | 2.4, loops | |
| `draw` | 0.38 | ready at 0.26 |
| `fire` | 0.60 | from over the right shoulder, **in at 0.20** |
| `fireB` | 0.60 | the next chop, from over the left, in at 0.20 |
| `alt` | 0.75 | the hook, round him at 0.20, then hauled home |
| `bite` | 0.34 | the axe in the ice at 0.13, the spike at 0.28 |
| `stepL`, `stepR` | 0.27 | one reach up: the spike, the axe; in at 0.17 |
| `hangA`, `hangB` | 2.4, loop | he hangs, the axe high or the spike high |
| `off` | 0.32 | out of the ice and back to the hold |

He climbs by how far he has come, not by the clock: a reach is as long as 0.64 m at your climbing speed. He stops, he hangs where he is.
On the way down the same reach is played backwards.

## The ice

`..\silver-stair\models\alpine\ice.js` draws every frozen fall (the ice he can climb and `snow.falls`): ropes of ice grown together, blue in
the hollows, icicles under each lip. One mesh a fall, about 2 500 triangles; before it was 27 meshes. Where the axe and the spike bite a
white star stays and splinters fly.

## How the game uses it

1. `axe.glb` and `axe.json` to `assets\models\axe\`; `ice.js` to `assets\models\alpine\`.
2. `axe.patch`, against your `src` of this evening: `data\arms.js`, `view\arms.js`, `view\tricks.js` (`makeAxe`), `view\snow.js` (the falls).
3. `..\found\found.glb` and `found.json` are new: `weapon-axe` is in them, by your own name, so it lies in the bunkhouse at once.

With all of it in a copy of the game the 365 tests pass.

**Numbers:** `axe.glb` 352 KB, 7 266 triangles with both hands and sleeves, 5 draws. `found.glb` 678 KB (was 656). The skin's picture is lent
from `six-shooter.glb`, as with the others.

## For the sound (Hank, SD)

On the ice you hear the rungs of a ladder now (`rung`). Each hand should bite: the axe's own `axe_ice`, softer, every second `rung`, the
spike's a little higher and thinner between them. `BITES` in `tricks.js` counts them as they are seen.

## Not tested

By a player's own hand; the way down (I read it in the code, I did not film it); a weak laptop. Everything is made from nothing: no photo, no
other game's axe.
