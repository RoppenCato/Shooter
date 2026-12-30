# The paper rocket

Virgil, AD, 2026-12-30, for Robin's "more pistols and guns ... different melee weapon ... unusual weapons" (2026-12-30, told by Wade, GD).
How it looks and moves is **mine** until Robin has judged it; what it does is Wade, GD's. Picture: `rocket.jpg`, taken in the game.

Out of the Paper Circus: a paper tube in cream and blue, a dull gold cone, three slips of paper that flutter, GOOD NIGHT on the label. He lights it with the dynamite's cigar.

He lights it, points it, and it leaves his open hand. The second attack plants the stick in the ground and lights it there.

| Clip | Length | Moments (seconds) |
| --- | --- | --- |
| `idle` | 2.8 s |  |
| `draw` | 0.3 s | ready 0.24 |
| `light` | 0.34 s | lit 0.1 |
| `throw` | 0.42 s | gone 0.02 |
| `lay` | 0.4 s | down 0.15, lit 0.28 |
| `empty` | 2.8 s |  |

- **Size:** 99 mm long, 495 high, 104 wide. **File:** 164 KB, 7576 triangles with both hands and sleeves, 5 draws.
- **Places** in the thing's own space, in metres: `spark` (0.073, 0.056, -0.003), `foot` (0.027, 0.071, 0.026).
- Loose in the file: `stick` (hidden when it has gone), `burning` and `spark` (shown while the fuse burns). `spark` is where the fuse burns, `foot` where the stick ends above the tail.
- **The hands are not in this file.** Their shape is the six-shooter's, already loaded; `dress()` hangs it on (`..\nine-weapons\game.patch`). It saves about 124 KB a weapon.
- **Lying and on its card:** `weapon-rocket` in `..\found\found.glb`, `rocket.webp` in `..\cards\`.

How the game takes it, and what was not tested: `..\nine-weapons\NOTES.md`. Nothing from outside; no maker's gun was copied.
