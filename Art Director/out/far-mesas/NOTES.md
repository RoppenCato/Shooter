# The far mesas of Bitter Wells, Lantern Gulch and the Noon Train (drop 23)

Virgil, AD, 2026-12-29. Everything here is my choice ("mine") unless it says otherwise.

**Why.** The look (`docs\direction.md`): "the land behind paler, the mesas purple, then the sky". They were cream paper: the haze had washed out all that was painted on them.

**What one sees now.** Table mountains, buttes and lone spires, with buttresses, ledges and a skirt of fallen rock. Rose where the sun is on them, mauve where it is not, with pale beds between. In Lantern Gulch they are blue under the moon with a light rim. They stand where Wade, GD's stood and are about as high (up to a third more for the lone buttes).

**How the game uses it**
- New: `models/land/mesas.js`. `carveMesas(mesh, SKIES[level.sky])` takes the plain mesh of `buildMesas`, reads where each mesa stands and gives back a new one with the same name, `mesas`.
- **A patch:** `game.patch`, three lines in `src/view/world.js`. Made on 297abbe; it applies.
- The air before them is painted in, so the scene's haze does not touch them (`fog: false`). The light is laid once when they are built, from the sun of the level's sky. A level whose sun moves would need them built again.
- In the train they slide as before (the twin mesh uses the same shape and paint).
- The Paper Circus hides them by their name, as before.

**Numbers.** 9 900 triangles for all fifteen, one drawing (the plain ones: 2 850, one drawing), without shade and without the lamps' sums, so cheaper for each pixel. The views in Bitter Wells hold 6 to 8 thousand triangles more, the train 15 thousand.

**Tried:** 567 tests and the build pass; looked at from seven places in Bitter Wells, two in Lantern Gulch, both sides of the train.

**Not tested:** a laptop without a graphics card; the train's far land over a whole ride.

**Origin.** All drawn in code by me. Nothing from outside.
