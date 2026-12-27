# Two six-shooters

Virgil, AD, 2026-12-27. Robin, 2026-12-27: "Do dynamite, lasso, six-shooters and a small pistol (like a lady would use). I also
want a heavy revolver." How it looks and moves is **mine** until Robin has judged it.

His own six-shooter twice, blued and brown, so nothing new has to be learnt: the left is a true left. They come up with a spin
on the finger, and go back up with one after the reload.

| Clip | Length | Moments |
| --- | --- | --- |
| `idle` | 2.4, loops | both |
| `idleR`, `idleL` | 2.4, loop | one hand alone |
| `fireR`, `fireL` | 0.30 | the shot is the first frame, the hammer drawn at 0.20 |
| `dryR`, `dryL` | 0.30 | the click at 0, the hammer at 0.21 |
| `draw` | 0.45 | out at 0.03, spun by 0.27, the hammers at 0.34 and 0.38 |
| `reload` | 3.20 | open 0.20 and 0.24, the empties fall 0.30, the right gun filled 1.03 to 1.53 (`in`), shut 1.63, the left 2.09 to 2.59 (`in2`), shut 2.69, spun 2.98, the hammers 3.10 |

**The hands are apart.** A clip that ends in `R` or `L` moves only that hand and its gun (`hand` in the `.json`), so two can play at once
at full weight: `fireR` over `idleL`. Play `idleR` and `idleL` at rest and each hand has a layer of its own. `idle`, `draw`
and `reload` move both. Marks: `muzzleR`, `muzzleL`, `gapR`, `gapL`.

The reload always shows twelve fresh rounds, however many were fired. At 690 KB it is the biggest file: two guns, two hands, twelve
rounds. It comes with a level, not with the first load.

**The same for all five.** Metres, y up, the front towards +z, the origin at the grip; `hold` in the `.json` says where it sits before
the eye, `moments` when each thing happens, `paint` the steps and shine of each paint, as with my five guns of 2026-12-24. The
skin's picture is left out as before: lend it from `six-shooter.glb`. The file is written small (`KHR_mesh_quantization`,
which three.js reads by itself). The kick of the view is yours, not in the clips. Everything here is made from nothing: no
photo, no other game's gun.

**Numbers:** 11 982 triangles with both hands and sleeves, 6 draws, 689 KB.
