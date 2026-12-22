# The art, as it stands

## In the game from the Art Director

| What | Where | From | Since |
| --- | --- | --- | --- |
| The look file, version 1.1: sun, sky, clouds, fill, haze and exposure for golden hour, dusk, night and high noon; the palette (dirt, planks, adobe, stone, sage, chamisa, cream, red, blue…) | `assets/look/` (`look.json`, `NOTES.md`, `four-times.jpg`, `before-after-1.1.jpg`), copied whole from `Art Director\out\look\` | Virgil, AD | 2026-12-22 |

Version 1.1 (2026-12-22) changed four lists of the palette only: planks, floor, stone and sage, all greyer. The light
is untouched. In the game the wood now reads as weathered boards and no longer as brown mud
(`docs/shots/04-look-1.1-before-after.jpg`). The shaded fronts were still dark: that was the light, not the paint.

**The shade under roofs** (2026-12-22, Virgil, AD's call, in the game's own code): a spot under a roof now keeps 0.65
of the fill light, where it kept 0.38 (`SKY_FLOOR` in `src/view/batch.js`). A roof hides the sky, not the sunlit
street. Porches and shaded fronts show their boards now (`docs/shots/05-shade-lifted-before-after.jpg`; a room and a
porch in `06`). Still his for version 2, after Robin's pick: a brighter, warmer ground fill at golden hour.

How the game reads it: `src/data/skies.js` gives `SKIES` and `PALETTE`; `src/view/view.js` sets the light exactly as
the table in his `NOTES.md` says; `src/view/paint.js` paints every texture from the palette. Robin has not picked the
look yet. The three stills are in `Art Director\out\concepts-look\` since 2026-12-22 (1 the gallery oil, 2 the big
sky, 3 the loose brush), waiting for his pick.

**What each look costs in the game** (Wade, GD, 2026-12-22; worked out from the shader, not measured: the laptop was
not here). 2 costs nothing extra. 1 and 3 use a brush filter over the whole screen: 36 and 100 texture reads a pixel,
too dear on a laptop without a graphics card, and it swims when the player moves. So whichever he picks, the brush
goes into the painted textures, the sky and the cloud strips; a light filter on a half-size copy of the picture may
be added on "High" only.

## Stand-ins made in code by Wade, GD (each waits for a drop; `docs/art-demands.md` has the list and the budgets)

Buildings and their trim, signs, every prop, the plants, the mesas, the ground, the outlaws (boxes), the three guns
in hand and the hands, pickups, smoke and dust, the HUD and the menu (system fonts: Playbill or Rockwell where the
computer has them, Georgia otherwise).

## Budgets

In `docs/art-demands.md`: `.glb` in metres, y up, front +z, origin on the ground; figure under 6000 triangles, prop
under 1500, gun in hand under 8000, building piece under 2000; tiling textures 512 or 1024 WebP under 300 KB.
