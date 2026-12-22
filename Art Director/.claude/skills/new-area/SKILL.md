---
name: new-area
description: Make the art for a new place in Shooter (a level, a town, a camp, a time of day, a mood): its idea, its light and palette, one still, then its surfaces, pieces, plants and the dressing of Wade, GD's layout, delivered with data. Use when Robin or Wade, GD says "we need the night camp", "make the gulch", "the next level", "dress the street", or names a place that has no art.
---

# A new place

The look is `docs\direction.md`; the pieces the game needs are in its `..\Game Developer\docs\art-demands.md`; the
layout is Wade, GD's level data in `..\Game Developer\src\data\levels\`. Never work in
`C:\dev\Shooter\Game Developer`.

## 1. The idea before any piece

- Find the place in the brief and the game's docs: what happens there, its time of day, where the player starts and
  walks, where the fights are, what the places before and after it look like (so this one differs).
- Write in `work\<place>\NOTES.md`: the one idea of the place in a sentence; its time of day and what the light does
  there (where the sun stands along the player's way, what is lit, what is in shadow, where the sky shows); its
  palette (the sky, the far land, the ground, the walls, the accent, the one red); the materials (which paints, which
  wood); the things that make it this place and no other; its landmark, seen from the start.
- **The light first.** If the place needs its own time of day or its own lean on one, propose the entry for
  `look.json` and render it on plain boxes (`stage\look.html`) before anything is built.
- **One still first**: the place from the player's eye at the start, at 1920 by 1080, with the gun in the hand and an
  outlaw in it, built from plain pieces under the real light. Robin agrees the look on that picture. A place that sets
  a new mood is big work: three concepts (`three-concepts`); a later place in an agreed hand is one still.

## 2. Make the kit

- **Surfaces**: the ground and wall paints the place needs that do not exist yet, each a texture that tiles, with its
  metres per tile. Tile each 3 by 3 on a wall and on the ground in the stage and look for the seam and the stamp.
- **Pieces**: walls, doors, windows, porches, roofs, signs as a kit that goes together many ways; props, ten to twenty,
  more small than large; plants as crossed cards or low models, drawn as instances. Each inside its budget, each in
  the form the game reads (metres, y up, front towards +z, origin on the ground).
- **The far land and the sky**: the cloud strip and the land strip for the place's time of day (what stands on the
  horizon, where the towers of cloud are along the player's way).
- Reuse before making: a new place is mostly the kit we have in new paint, plus the few things only it has.

## 3. Dress the layout

- Read the level data. Where a wall, a door, cover or an outlaw stands is Wade, GD's and does not move.
- Decide per building: its wall paint and tint, its trim, its door and window pieces, its sign and what it says (the
  letters of the time), its porch; then the small things in clusters (a barrel by a post, sage against a wall, a
  bench, a wash line), each with its own size, lean and place.
- **Dressing never blocks a door, a walking line or a line of sight the fight needs, and never looks like cover unless
  it is cover.** What the player can hide behind must read as solid; what he cannot must not.
- The dressing is data (`dress.json`: per building its choices; per small thing its kind, place, turn and size), in the
  shape agreed with Wade, GD.

## 4. Judge

- Walk the place in the stage: stills from the start, from each fight, from the landmark, looking both ways, at
  1920 by 1080. Every view has a lit side, a shadow side and a piece of sky.
- Look for: a view with no sky; a wall of one flat colour as wide as the screen; an outlaw's place where he stands
  dark against dark; grey shadows; repeats that look stamped; things that float (no contact, no shadow); anything
  newer than 1880; more than one red thing in a view.
- The count: triangles and draw calls in the worst view, the weight of the textures. Ask Wade, GD to measure on the
  weakest laptop when it grows.
- The check in `docs\direction.md`, point by point, in the notes.

## 5. Deliver

- `out\<place>\`: the textures, the `.glb` pieces, the strips, `dress.json`, a `kit.json` with every piece's data, the
  stills, and `NOTES.md` with the idea, the light, the palette, the counts and the drop-in steps.
- Send the stills into the chat; a line in `docs\log.md`; the place's rows in `docs\inventory.md`.
- Tell Robin what is his to decide (the idea, the time of day, the palette) and tell Wade, GD what the game gets.
