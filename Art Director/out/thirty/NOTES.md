# The thirty-shot rifle

Virgil, AD, 2026-12-30, for Robin's "more pistols and guns ... different melee weapon ... unusual weapons" (2026-12-30, told by Wade, GD).
How it looks and moves is **mine** until Robin has judged it; what it does is Wade, GD's. Picture: `thirty.jpg`, taken in the game.

Under a thin barrel lies a brass drum as thick as a wrist, wound with a groove like a barber's pole. Dark steel, honey-coloured walnut, and on the steel a nest with thirty wasps coming out.

Every stroke of the lever turns the drum one place on, and the groove crawls towards the muzzle. Three rounds at a time go in by a trough on the right side: click, click, click.

| Clip | Length | Moments (seconds) |
| --- | --- | --- |
| `idle` | 2.4 s |  |
| `fire` | 0.36 s | shot 0, lever 0.095, home 0.2 |
| `dry` | 0.4 s | click 0, down 0.2, shut 0.3 |
| `draw` | 0.52 s | lever 0.18, home 0.3 |
| `reloadStart` | 0.64 s | ready 0.45 |
| `reloadRound` | 0.46 s | seat 0.13, click 0.215, click2 0.265, click3 0.315 |
| `reloadRoundB` | 0.46 s | seat 0.13, click 0.215, click2 0.265, click3 0.315 |
| `reloadEnd` | 0.34 s | gate 0.06, home 0.22 |

- **Size:** 1080 mm long, 165 high, 44 wide. **File:** 291 KB, 8620 triangles with both hands and sleeves, 6 draws. That is 41 KB over your 250.
- **Places** in the thing's own space, in metres: `muzzle` (-0.002, 0.038, 0.748), `port` (-0.000, 0.051, 0.138), `mouth` (-0.017, 0.004, 0.126).
- **The hands are not in this file.** Their shape is the six-shooter's, already loaded; `dress()` hangs it on (`..\nine-weapons\game.patch`). It saves about 124 KB a weapon.
- **Lying and on its card:** `weapon-thirty` in `..\found\found.glb`, `thirty.webp` in `..\cards\`.

How the game takes it, and what was not tested: `..\nine-weapons\NOTES.md`. Nothing from outside; no maker's gun was copied.
