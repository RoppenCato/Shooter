# The lady's pistol

Virgil, AD, 2026-12-27. Robin, 2026-12-27: "Do dynamite, lasso, six-shooters and a small pistol (like a lady would use). I also
want a heavy revolver." How it looks and moves is **mine** until Robin has judged it.

Two short barrels one over the other, nickel with roses cut into it, pearl in the hand, two small gilt hammers. **The hammers are
the count**: both back, two shots; one down, one shot; both down, empty.

| Clip | Length | Moments |
| --- | --- | --- |
| `idle`, `idle1`, `idle0` | 2.2, loop | two, one and none left. `holds` in the `.json`: `holds[rounds left]` is the clip to rest in, as with the shotguns |
| `fire`, `fireB` | 0.30 | the first shot (the upper barrel) and the second; the shot is the first frame |
| `dry` | 0.30 | the click at 0 |
| `draw` | 0.18 | ready at **0.12** |
| `reload`, `reloadOne` | 1.10 | after two shots and after one: open 0.15, the empties out 0.21, the rounds in **0.55**, shut 0.79, the hammers 0.95, home 1.05 |
| `hide` | 0.20 | behind his back by 0.15 |
| `hidden` | 2.6, loops | only his left hand, open, palm out: look, nothing in it |
| `show` | 0.20 | ready at **0.12** |

Marks: `muzzle` (the upper barrel), `muzzleB` (the lower).

**The same for all five.** Metres, y up, the front towards +z, the origin at the grip; `hold` in the `.json` says where it sits before
the eye, `moments` when each thing happens, `paint` the steps and shine of each paint, as with my five guns of 2026-12-24. The
skin's picture is left out as before: lend it from `six-shooter.glb`. The file is written small (`KHR_mesh_quantization`,
which three.js reads by itself). The kick of the view is yours, not in the clips. Everything here is made from nothing: no
photo, no other game's gun.

**Numbers:** 7 768 triangles with both hands and sleeves, 6 draws, 436 KB.
