# The art, as it stands

## In the game from the Art Director

| What | Where | From | Since |
| --- | --- | --- | --- |
| The look file, version 1: sun, sky, clouds, fill, haze and exposure for golden hour, dusk, night and high noon; the palette (dirt, planks, adobe, stone, sage, chamisa, cream, red, blue…) | `assets/look/` (`look.json`, `NOTES.md`, `four-times.jpg`), copied whole from `Art Director\out\look\` | Virgil, AD | 2026-12-22 |

How the game reads it: `src/data/skies.js` gives `SKIES` and `PALETTE`; `src/view/view.js` sets the light exactly as
the table in his `NOTES.md` says; `src/view/paint.js` paints every texture from the palette. Robin has not picked the
look yet: the three stills are the Art Director's next delivery.

## Stand-ins made in code by Wade, GD (each waits for a drop; `docs/art-demands.md` has the list and the budgets)

Buildings and their trim, signs, every prop, the plants, the mesas, the ground, the outlaws (boxes), the three guns
in hand and the hands, pickups, smoke and dust, the HUD and the menu (system fonts: Playbill or Rockwell where the
computer has them, Georgia otherwise).

## Budgets

In `docs/art-demands.md`: `.glb` in metres, y up, front +z, origin on the ground; figure under 6000 triangles, prop
under 1500, gun in hand under 8000, building piece under 2000; tiling textures 512 or 1024 WebP under 300 KB.
