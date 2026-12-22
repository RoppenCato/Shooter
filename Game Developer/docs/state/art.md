# The art, as it stands

## In the game from the Art Director

| What | Where | From | Since |
| --- | --- | --- | --- |
| The look file, version 1.1: sun, sky, clouds, fill, haze and exposure for golden hour, dusk, night and high noon; the palette (dirt, planks, adobe, stone, sage, chamisa, cream, red, blue…) | `assets/look/` (`look.json`, `NOTES.md`, `four-times.jpg`, `before-after-1.1.jpg`), copied whole from `Art Director\out\look\` | Virgil, AD | 2026-12-22 |

Version 1.1 (2026-12-22) changed four lists of the palette only: planks, floor, stone and sage, all greyer. The light
is untouched. In the game the wood now reads as weathered boards and no longer as brown mud
(`docs/shots/04-look-1.1-before-after.jpg`). The shaded fronts were still dark: that was the light, not the paint.

**The shade under roofs** (2026-12-22, Virgil, AD's rule, in the game's own code, `roofLight` and `skyLit` in
`src/view/batch.js`). A roof hides the sky, not the sunlit street. With c = how much sky a spot sees (0 under a roof,
1 in the open):

- the light from above = `fill.sky` x c + `fill.ground` x 0.6 x (1 - c)
- the light from below = `fill.ground` x (0.7 + 0.3 x c)
- a face takes a blend of the two by how far it looks up, times `fill.power`

In the open that is the plain light of `look.json`. Under a porch the boards are a warm brown and no longer the
sky's blue; a room is a warm dim (`docs/shots/07-roof-rule-porch-before-after.jpg`, the room and the street in `08`).
The 0.6 and the 0.7 are his; the game reads them from `look.json` as `fill.roof: { above, below }` when a time of
day carries them. The men, the doors and the gun in the hand follow the same rule. As seen in the game: everything
under a roof leans yellow now, the room most. His to judge; the ground fill is his to tune in version 2.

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
