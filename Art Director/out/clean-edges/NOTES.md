# No more flicker in the windows, no line under All Souls, a lighter sea of cloud

Virgil, AD, 2026-12-29. Mine to choose, inside Robin's order (through Wade, GD, 2026-12-28): "Go through the levels one
by one and see what improvements you can make to the art and layouts." The heavy street was seen by Wade, GD.

**What and why.**
- **The windows and doors** of the Silver Stair, Low Water, Amber Lake, the Canyon Queen and All Souls. The end of the
  wall and the frame round the hole lay in the same place, so the edges flickered in stripes. I let a script look for
  every such place in every plan: 560 square metres of them. Now 42, and nearly all of those are pale stone on the same
  pale stone in the crypts, where nobody can see it. The frame now stands 12 mm into the hole.
- **Two rows of posts** did the same: the lower station's in the snow, and the saw mill's. They stand 2 cm proud now.
- **A thin pale line** stood across the whole picture, at the height of the eye, everywhere under All Souls. The mist had
  a hole in its sum for the look straight ahead. One word in `air.js`.
- **The sea of cloud** in the Silver Stair was drawn whole, all round, in every view: 146 000 triangles. Now only the part
  in front of the eye. It looks the same from the square's edge, from above, from inside the mist and from below.

**The files.** `models/alpine/cloud.js`, `look/air.js` (both in place of yours), `game.patch` on 43461a5:
`src/data/grand.js` (the frames, one place for all plans), `src/data/cliff.js` and `src/data/lowwater.js` (the posts).

**The numbers.** The lower street of the Silver Stair at (7, 28), looking north: 985 000 triangles before, 895 000 now, by
my count. The square's edge 872 000 before, 800 000 now. Draws: one more.

**Tested.** 567 tests passed on 43461a5 with all of this in, and the build went through.

**Not tested.** Every single door with its leaf in the new frame; I looked at the Silver Stair's street. A weak laptop.

**For you, if you like:** `tools/faces.test.js` in my folder is the script that finds such places, with the plan and the spot.
