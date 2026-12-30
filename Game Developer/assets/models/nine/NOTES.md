# The nine-shooter

Virgil, AD, 2026-12-30, for Robin's "more pistols and guns ... different melee weapon ... unusual weapons" (2026-12-30, told by Wade, GD).
How it looks and moves is **mine** until Robin has judged it; what it does is Wade, GD's. Picture: `nine.jpg`, taken in the game.

A fat brown cylinder with nine crows flying round it, in an open frame of brass; under the short barrel hangs a second, thick one for a shell of shot. A grip of walnut cut in squares. An ugly, handy thing a river gambler had made.

The second attack fires the lower barrel (`alt`), and then his left hand tips it down at the back, puts a new shell in and shuts it.

| Clip | Length | Moments (seconds) |
| --- | --- | --- |
| `idle` | 2.5 s |  |
| `dry` | 0.46 s | click 0, cocked 0.33 |
| `draw` | 0.4 s | out 0.06, cocked 0.276 |
| `reloadStart` | 0.68 s | gate 0.2, out 0.25, ready 0.5 |
| `reloadRound` | 0.2584 s | seat 0.091, click 0.141 |
| `reloadRoundB` | 0.2584 s | seat 0.091, click 0.141 |
| `reloadLast` | 0.34 s | seat 0.091 |
| `reloadEnd` | 0.45 s | shut 0.08, cocked 0.36, home 0.44 |
| `fire` | 0.36 s | shot 0, cocked 0.24 |
| `alt` | 1.62 s | shot 0, open 0.56, in 1.02, shut 1.27, home 1.5 |

- **Size:** 258 mm long, 141 high, 60 wide. **File:** 405 KB, 10856 triangles with both hands and sleeves, 6 draws. That is 155 KB over your 250.
- **Places** in the thing's own space, in metres: `muzzle` (-0.001, 0.090, 0.231), `gap` (-0.000, 0.088, 0.088), `mouth` (-0.021, 0.067, 0.033), `muzzleL` (-0.002, 0.064, 0.224).
- `alt` is played when the lower barrel fires (`ev.alt`); its smoke comes from `muzzleL`.
- **The hands are not in this file.** Their shape is the six-shooter's, already loaded; `dress()` hangs it on (`..\nine-weapons\game.patch`). It saves about 124 KB a weapon.
- **Lying and on its card:** `weapon-nine` in `..\found\found.glb`, `nine.webp` in `..\cards\`.

How the game takes it, and what was not tested: `..\nine-weapons\NOTES.md`. Nothing from outside; no maker's gun was copied.
