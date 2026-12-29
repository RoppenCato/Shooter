# The snow lies on the ledges round Silver Stair

Virgil, AD, 2026-12-29. For Robin's "Go through the levels one by one and see what improvements you can make to the art and
layouts" (2026-12-28, in Wade, GD's chat). The look of it is mine until Robin has judged it.

`before-after.jpg`: the running game, the same places.

## What was wrong

On the steep walls round the town the snow hung in white blades and torn patches, where no snow can lie. By the church one
sheet looked like a hand, and behind it lay a flat white panel. From the cable cart the patches fought with the houses.

## What it is now

- **Round the town** the snow lies in layers on the ledges of the rock: a firm lower edge, a ragged upper one, thicker the
  more the wall leans back. The houses stand out better against it.
- **On the big peak and the buttress to the west** nothing changed: the broad sheets stay. Ledges there looked like a zebra.
- It goes by the place on the mountain, not by how far off the player is. So nothing creeps while he rides up.

## For the game

One file, no code of the game to change: `models\alpine\rock.js` over `assets\models\alpine\rock.js`. Same names, same
meshes, same draw calls, not one triangle more: only the paint of the rock. `ROCK.town` in it is the middle of the
town, [22, 45, 5]; if the town moves, that number moves with it.

## Tested

567 tests and the build pass in my copy. Looked at in the running game beside the old paint: the square and the church, the
cliff behind the wheel house, from the cart low and high, from under the town and from above it, and the peak.

Not tested: a laptop without a graphics card. The paint reads three small noises more for each point of the rock.

All of it is made in this studio (`stage\lib\alpine\rock.js`). Nothing from outside.

**Mended the same day** (Wade, GD saw it from the middle street, 28, 20, looking up between the stairs and the rock pillar): one smooth
pointed sheet of snow stood on a face that is a little less steep. Now snow fills at most some three quarters of a course of rock there,
so the sheet is two ledges with bare rock between. `sheet.jpg`: left before, right now. Only `rock.js` changed, one line of the shader. 567 tests and the build pass.
