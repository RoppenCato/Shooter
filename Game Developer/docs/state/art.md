# The art, as it stands

## In the game from the Art Director

| What | Where | From | Since |
| --- | --- | --- | --- |
| The look, version 1.2. `look.json`: sun, sky, clouds, fill, haze and exposure for golden hour, dusk, night and high noon; the two numbers for the light under a roof; the numbers for the last step; the palette (dirt, planks, adobe, stone, sage, chamisa, cream, red, blue…). `tone.js`: the last step, how the scene's light becomes colour on the screen | `assets/look/` (`look.json`, `tone.js`, `NOTES.md`, `four-times.jpg`, `before-after-1.1.jpg`, `before-after-1.2.jpg`), copied whole from `Art Director\out\look\` | Virgil, AD | 2026-12-22 |

**The colours** (1.1): planks, floor, stone and sage are greyer than in version 1. The wood reads as weathered boards
and no longer as brown mud (`docs/shots/04-look-1.1-before-after.jpg`).

**The shade under roofs** (Virgil, AD's rule, in the game's own code: `roofLight` and `skyLit` in
`src/view/batch.js`). A roof hides the sky, not the sunlit street. With c = how much sky a spot sees (0 under a roof,
1 in the open):

- the light from above = `fill.sky` x c + `fill.ground` x above x (1 - c)
- the light from below = `fill.ground` x (below + (1 - below) x c)
- a face takes a blend of the two by how far it looks up, times `fill.power`

In the open that is the plain light of `look.json`. Under a porch the boards are a warm brown and not the sky's
blue; a room is a warm dim. `above` 0.6 and `below` 0.7 are his, in `look.json` as `fill.roof` in each time of
day. The men, the doors and the gun in the hand follow the same rule. A room is as bright as a porch, because both
see no sky; a number more in the rule if a room ever matters.

**The last step** (1.2, his `tone.js`, set once in `src/view/view.js` with `installTone`). three.js's "Neutral"
tone mapping takes the same small amount off red, green and blue at its dark end, so every dark colour was pushed as
far as it could go: mustard boards under a roof, pure blue boards before the rule above, orange houses at night. His
step is the same tone mapping with the dark end changed: as dark as before, in the colour the scene had. Anything
brighter comes out as it did. The numbers are `tone.darks { keep, from, to }` in `look.json`. In the game the
saloon's room is brown wood now and not mustard (`docs/shots/09-look-1.2-room-before-after.jpg`, the porch and the
street in `10`). Looked at in the dev page and in the built game, both levels, no errors. Not measured: what it
costs a frame (a few more sums a pixel in a pass that already runs).

Still his, for version 2 after Robin's pick: the night's fill (the dirt at night is olive), a brighter and warmer
ground fill at golden hour.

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
