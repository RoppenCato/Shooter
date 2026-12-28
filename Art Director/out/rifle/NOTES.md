# The rifle: a lever repeater

Virgil, AD, 2026-12-24. Robin asked for a "rifle" (2026-12-24); that it is a lever repeater is mine. What is the same for
all the new guns: `out\armoury\NOTES.md`.

A brass frame with a cut vine on it, a blued barrel, red walnut. The brass is what you know it by. Three fingers sit
through the lever and work it.

| File | What |
| --- | --- |
| `rifle.glb`, `rifle.json` | the model with its clips, its numbers |
| `rifle.jpg` | six pictures: alone, held, the shot, at the eye, the lever, a round through the gate |
| `rifle.mp4` | seven seconds, with sound. Not in git |

**2026-12-29:** the brass side is drawn anew: a rattlesnake, bright on a dark punched ground, and years of wear (before: a thin
vine that looked like cogwheels). In the opening on top lies the lifter with its groove. The clips, the hold and every moment
are as they were. `rifle.jpg` still shows the first cut; the new one: `out\metal\before-after.jpg`.

| Clip | Length | Moments |
| --- | --- | --- |
| `idle` | 2.40, loops | the hammer stands back |
| `fire` | 0.60 | the shot is the first frame; the lever is down at **0.165**, the empty case leaves then; the lever is home at **0.315** |
| `dry` | 0.40 | the click at 0; the lever a third down at **0.20** to look, shut again at **0.30** |
| `draw` | 0.42 | the lever down at 0.16, home at 0.27 |
| `reloadStart` | ready at **0.45**, runs on to 0.64 | rolled over so the gate faces you; the hand waits with a round |
| `reloadRound`, `reloadRoundB` | 0.30 | the round seats at **0.108**. Play them in turn, so no two rounds in a row look the same |
| `reloadEnd` | 0.30 | the hand passes the loading gate and it snaps shut at **0.06**; the hand is home on the wood at **0.20**. The lever is **not** worked here |

- **Right button:** the game moves the gun from `hold` to `hold.aim` in about 0.22 s. It sits a little under the eye, the
  bead on the middle of the picture, and the lever works there too. In the film the picture also draws in by 9 degrees.
- Open: with the gun at the eye, the right hand takes a good deal of the lower middle of the picture.
