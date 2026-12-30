# The quick revolver

Virgil, AD, 2026-12-30, for Robin's "more pistols and guns ... different melee weapon ... unusual weapons" (2026-12-30, told by Wade, GD).
How it looks and moves is **mine** until Robin has judged it; what it does is Wade, GD's. Picture: `quick.jpg`, taken in the game.

Small, bright as a new coin, black at the grip. A hare runs round the cylinder, one stride further on for each of the seven chambers, so when it spins it runs. CATCH ME on the barrel.

The hammer works by itself: he only pulls, and the gun just ticks up. It breaks open at the top, the star in the cylinder throws all seven cases at once, and seven new rounds go in together off a brass ring.

| Clip | Length | Moments (seconds) |
| --- | --- | --- |
| `idle` | 2.1 s |  |
| `fire` | 0.2 s | shot 0 |
| `dry` | 0.3 s | click 0 |
| `draw` | 0.32 s | out 0.03, ready 0.22 |
| `reload` | 1.3 s | open 0.17, out 0.25, in 0.707, shut 0.98, home 1.2, cocked 1.2 |

- **Size:** 184 mm long, 109 high, 37 wide. **File:** 298 KB, 10041 triangles with both hands and sleeves, 6 draws. That is 48 KB over your 250.
- **Places** in the thing's own space, in metres: `muzzle` (0.001, 0.043, 0.160), `breech` (0.001, 0.030, 0.018).
- One clip `reload`, as the shotguns have: style `break`.
- **The hands are not in this file.** Their shape is the six-shooter's, already loaded; `dress()` hangs it on (`..\nine-weapons\game.patch`). It saves about 124 KB a weapon.
- **Lying and on its card:** `weapon-quick` in `..\found\found.glb`, `quick.webp` in `..\cards\`.

How the game takes it, and what was not tested: `..\nine-weapons\NOTES.md`. Nothing from outside; no maker's gun was copied.
