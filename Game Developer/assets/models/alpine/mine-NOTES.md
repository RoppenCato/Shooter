# The mine of Silver Stair, in new stone (drop 21)

Virgil, AD, 2026-12-29. Everything here is my choice ("mine") unless it says otherwise.

**What.** The rock inside the mountain: the stair down from the square, the great hall, the tunnels to the three streets, the
ore cart's tunnel and the trapper's den. It stood on Wade, GD's stand-in: one dark smear on every wall.

**Why.** Robin, 2026-12-24: "Make sure its not so square and empty. It should feel immersive." And 2026-12-27, about this
level: "have caves going in the mountain and connect to different places".

**What one sees now**
- The mountain lies in layers, pale, violet and dark blue. They run through everything: the same band goes from the stair into the hall and on into the den.
- The rock breaks in blocks, as it does under a pick. The floor is trodden pale where men walk.
- **A vein of silver goes with the player**: from the stair, down across the hall, to the den. Two thin threads run beside it. Crystals stand on it where it is broad.
- Snow has fallen through the shaft onto the hall's floor. Icicles hang round the shaft and in the mouths of the tunnels.
- Small stones lie at the foot of the walls, all under 17 cm: nothing to bump into.

**How the game uses it**
- `models/alpine/mine.js` is new; `alpine.js` calls it. Nothing in `src` changes, no patch.
- It reads `level.land.caves`, `level.land.mouths`, the doors and the lamps. Move a cave and the rock follows.
- The floors lie exactly where they were. The walls stand on the sides of the boxes or up to 36 cm behind them, never in front by more than a hand at a bend (25 cm, in the air of a corner).
- **Names:** the meshes are `batch:bedrock:mine:<part>` and stand in the world's own group, so the marks of bullets are found with the search that is there. Tried: they lie on the stone.
- `mine:shade` is the skin the sun sees; it keeps the sun out. Wade, GD's `land-caves` is not drawn any more and throws no shade, but its lids still do.
- Deep in the mine the pines, the cloud and the far peaks are not drawn. `seesDay` says when: 3 947 places tried, 10 where a slit of a mouth might show in a test stricter than the rock.

**Numbers.** 49 800 triangles in 16 parts, of which a view holds a part; the shade 21 000 (the stand-in: 23 800 and 23 800). Built once in about half a second on this PC (measured in node: 300 ms for the shape, 250 ms for the light). The look for the open air: 0.2 ms, only when he has moved.
Thousands of triangles, before and now: the first room 734 and 714; the stair 783 and 798; the stair's foot 880 and 747; the hall 797 and 811, 782 and 788; the den 778 and 772; the tunnel to street A 780 and 783; the cart's tunnel 742 and 733.

**Also in this drop, the three small faults Wade, GD found**
- The wanted poster in the rooms: Josiah Crane is worth 250 dollars, as on his bill (`models/houses/surfaces.webp`, painted again; nothing else on it changed).
- The lodge's bar: no curtain at the window behind the shelves. The bottles stand against the light.
- No painted bottle stands in a real one on the lower shelf.

**Tried:** 567 tests and the build pass; a walk of 24 places through the level, the dearest view 867 thousand triangles; shots into the rock in four places.

**Not tested:** a laptop without a graphics card, the low picture setting, a whole fight in the hall, the ride in the ore cart at full speed (looked at in stills only).

**Origin.** All of it drawn in code by me. Nothing from outside.
