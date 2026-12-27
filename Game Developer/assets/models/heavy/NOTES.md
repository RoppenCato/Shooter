# The heavy revolver

Virgil, AD, 2026-12-27. Robin, 2026-12-27: "Do dynamite, lasso, six-shooters and a small pistol (like a lady would use). I also
want a heavy revolver." How it looks and moves is **mine** until Robin has judged it.

A big plain-sided cylinder of bright steel with a running buffalo cut into it, a brown eight-sided barrel, a dark frame, stag
horn in the hand. The buffalo is what you know it by. The cylinder turns a fifth at a time, and each chamber shows full or empty.

| Clip | Length | Moments |
| --- | --- | --- |
| `idle` | 3.0, loops | the hammer stands back |
| `fire` | 0.72 | the shot is the first frame; the hammer drawn at **0.56** |
| `dry` | 0.50 | the click at 0, the hammer drawn at 0.36 |
| `alt` | 0.70 | the blow with the barrel: up at 0.07, **lands at 0.15** |
| `draw` | 0.45 | the hammer drawn at 0.31 |
| `reloadStart` | 0.68, ready at **0.50** | the gate at 0.20, the empties fall at 0.25; it runs on if you let it |
| `reloadRound`, `reloadRoundB` | 0.34 | the round seats at **0.12**, the cylinder clicks at 0.185. In turn, so no two look the same |
| `reloadLast` | 0.34 | the last one: the hand goes away in place of fetching another |
| `reloadEnd` | 0.45 | the gate shut at 0.08, the hammer drawn at 0.36, home at 0.44 |

Your rounds come every 0.36 s: play the clip at 0.94 of its speed, or let it wait 0.02. Marks: `muzzle`, `gap`, `mouth`.

**The same for all five.** Metres, y up, the front towards +z, the origin at the grip; `hold` in the `.json` says where it sits before
the eye, `moments` when each thing happens, `paint` the steps and shine of each paint, as with my five guns of 2026-12-24. The
skin's picture is left out as before: lend it from `six-shooter.glb`. The file is written small (`KHR_mesh_quantization`,
which three.js reads by itself). The kick of the view is yours, not in the clips. Everything here is made from nothing: no
photo, no other game's gun.

**Numbers:** 9 850 triangles with both hands and sleeves, 6 draws, 587 KB.
