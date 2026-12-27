# Dynamite

Virgil, AD, 2026-12-27. Robin, 2026-12-27: "Do dynamite, lasso, six-shooters and a small pistol (like a lady would use). I also
want a heavy revolver." How it looks and moves is **mine** until Robin has judged it.

A stick in brown waxed paper with a label (CANYON QUEEN MINING Co., made up), and a cigar in his left hand to light it with. No match to
strike: the end of the cigar touches the fuse.

| Clip | Length | Moments |
| --- | --- | --- |
| `idle` | 2.8, loops | the stick and the cigar |
| `draw` | 0.30 | a new stick, ready at 0.24 |
| `light` | 0.30 | **lit at 0.10** |
| `burn` | 2.3, **once, not a loop** | the fuse gets shorter till it is gone: 0.3 and 2.3 are your 2.6 s. He sees how long he has left |
| `throw` | 0.30 | it leaves the hand at **0.035** |
| `lay` | 0.32 | on the ground at **0.16** |
| `empty` | 2.8, loops | the cigar alone, when there is no stick left |

- After `throw` or `lay` play `draw` if he has another, `empty` if not.
- **The fire on the fuse is yours to draw**, at the mark `spark`: it goes down the fuse by itself. In the film it is three small stars, changed 24 times a second.
- The stick in the air and on the ground: the node `stick` in the same file.
- In the film the blast is only a stand-in made of three shots.

**The same for all five.** Metres, y up, the front towards +z, the origin at the grip; `hold` in the `.json` says where it sits before
the eye, `moments` when each thing happens, `paint` the steps and shine of each paint, as with my five guns of 2026-12-24. The
skin's picture is left out as before: lend it from `six-shooter.glb`. The file is written small (`KHR_mesh_quantization`,
which three.js reads by itself). The kick of the view is yours, not in the clips. Everything here is made from nothing: no
photo, no other game's gun.

**Numbers:** 6 906 triangles with both hands and sleeves, 5 draws, 356 KB.
