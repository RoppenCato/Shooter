# The long revolver

Virgil, AD, 2026-12-30, for Robin's "more pistols and guns ... different melee weapon ... unusual weapons" (2026-12-30, told by Wade, GD).
How it looks and moves is **mine** until Robin has judged it; what it does is Wade, GD's. Picture: `marshal.jpg`, taken in the game.

A marshal's gun: a barrel as long as a forearm, blued as dark as a river at night, a star let into every chamber, straps of brass, a grip of bone with his star cut in it. THE LONG ARM OF THE LAW along the barrel. Six rounds, one by one through the gate.

A heavy arm: it climbs high, hangs, and he cocks it on the way down.

| Clip | Length | Moments (seconds) |
| --- | --- | --- |
| `idle` | 2.8 s |  |
| `dry` | 0.46 s | click 0, cocked 0.33 |
| `draw` | 0.45 s | out 0.06, cocked 0.31 |
| `reloadStart` | 0.68 s | gate 0.2, out 0.25, ready 0.5 |
| `reloadRound` | 0.34 s | seat 0.12, click 0.185 |
| `reloadRoundB` | 0.34 s | seat 0.12, click 0.185 |
| `reloadLast` | 0.34 s | seat 0.12 |
| `reloadEnd` | 0.45 s | shut 0.08, cocked 0.36, home 0.44 |
| `fire` | 0.6 s | shot 0, cocked 0.47 |

- **Size:** 428 mm long, 139 high, 48 wide. **File:** 329 KB, 9941 triangles with both hands and sleeves, 6 draws. That is 79 KB over your 250.
- **Places** in the thing's own space, in metres: `muzzle` (-0.002, 0.083, 0.402), `gap` (-0.000, 0.079, 0.088), `mouth` (-0.015, 0.064, 0.033).
- **The hands are not in this file.** Their shape is the six-shooter's, already loaded; `dress()` hangs it on (`..\nine-weapons\game.patch`). It saves about 124 KB a weapon.
- **Lying and on its card:** `weapon-marshal` in `..\found\found.glb`, `marshal.webp` in `..\cards\`.

How the game takes it, and what was not tested: `..\nine-weapons\NOTES.md`. Nothing from outside; no maker's gun was copied.
