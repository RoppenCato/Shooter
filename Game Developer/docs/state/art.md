# The art, as it stands

## In the game from the Art Director

| What | Where | From | Since |
| --- | --- | --- | --- |
| The look, version 1.2. `look.json`: sun, sky, clouds, fill, haze and exposure for golden hour, dusk, night and high noon; the two numbers for the light under a roof; the numbers for the last step; the palette (dirt, planks, adobe, stone, sage, chamisa, cream, red, blue…). `tone.js`: the last step, how the scene's light becomes colour on the screen | `assets/look/` (`look.json`, `tone.js`, `NOTES.md`, `four-times.jpg`, `before-after-1.1.jpg`, `before-after-1.2.jpg`), copied whole from `Art Director\out\look\` | Virgil, AD | 2026-12-22 |
| The six-shooter in two hands, a first cut. `six-shooter.glb`: the revolver with every part that works, a right hand that grips and thumbs the hammer, a left hand that fans and loads; eight clips. 7 958 triangles, 6 things to draw, 627 KB | `assets/models/six-shooter/` (the model, `six-shooter.json`, `NOTES.md`, `sheet.jpg`; his film stays in his folder, it is 9 MB) | `Art Director\out\six-shooter\` | 2026-12-22 |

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
the table in his `NOTES.md` says; `src/view/paint.js` paints every texture from the palette. 

**The look is picked** (Robin, 2026-12-22, in Virgil, AD's chat, of the three stills in
`Art Director\out\concepts-look\`: "I like the second"): 2, the big sky. Bold and simple like an old travel poster:
a deep teal sky down to the land, one great cloud, big flat shapes, the light in a few clean steps, hard dark
shadows, clear air. No brush marks, so no brush filter over the screen: it costs nothing extra to draw. The game does
not look like it yet: that is look version 2 (the light, and a `finish` block) and the painted surfaces of wave 1.

**The light in steps** (built by Wade, GD for that look, off until `look.json` carries the numbers; `sunSteps` and
`stepped` in `src/view/batch.js`). `finish.steps` is a list of numbers read exactly as three.js's MeshToonMaterial
reads its gradient map: the first is the light a face takes turned full away from the light, the last turned full
on, the rest evenly between (at most 16). `finish.stepLamps`: true steps the lamps, fires and the flash of a shot
too; without it the sun alone. Every surface of the world, the men, the doors, the plants and the pickups follow it;
the guns in the hand do not (their metal is lit another way; the hand on the six-shooter has steps of its own, below). `dev.view.setFinish({ steps: [...] })` tries a list in
the running game. A try with the list of Virgil, AD's stage (0, 0, 0, 0, 0.16, 0.4, 0.72, 1: four steps for the lit half) is in
`docs/shots/11-steps-of-light-off-on.jpg`. The picture keeps its brightness (the flat ground at golden hour takes 0.4
of the sun where the smooth light gave it 0.37). On a town of boxes the change is small: a wall is one flat step.
The steps will show on round things. The list comes with look version 2.

**The six-shooter in the hands** (Virgil, AD's first cut, 2026-12-22; Robin has not judged it. In the game:
`docs/shots/13-six-shooter-in-game.jpg`). `src/view/sixgun.js` loads the file once and hands it to the gun scene
(`src/view/viewmodel.js`) in place of the block six-shooter, which shows only until the file is in.

- **Where it sits**: his numbers. In front of the eye at (0.15, -0.172, -0.453), turned (0.04, 0.10, 0), the model
  itself turned half round, in the gun scene's own camera (54 degrees). A new cut brings its own place: the game
  reads `hold.at` and `hold.turn` from `six-shooter.json` where the file has them.
- **The paints**: the steel, the brass and the walnut as the file has them (the steel's wear is in its points). The
  skin, the cuff and the sleeve take the light in his eight steps (0, 0, 0, 0, 0.16, 0.4, 0.72, 1), the skin with
  its shades from the points. A new cut brings its own steps: `light.<paint>` in `six-shooter.json` names each
  paint that takes the light in steps, with its steps; such a paint keeps the file's colour, its painted picture
  and its shades from the points, and has no shine. Without `light`, the eight numbers in `sixgun.js`.
- **A second cut is on its way** (Virgil, AD, 2026-12-23, after Robin asked him in his chat for an outside review
  of the hands and the guns): the same file name, clip names, lengths and moments. Its budget is raised to 12 000
  triangles with two painted pictures inside the file (`docs/art-demands.md`, mine).
- **The clips are started by the rules, and their moments land on the rules' moments.** Hank, SD's sounds are laid
  by the same count (`docs/state/sound.md`), so the eye and the ear agree.

| Clip | Starts | Its moment |
| --- | --- | --- |
| `idle` | 0.1 s after any other clip is done | loops |
| `fire` | at the shot (Mouse 1), with no fade | the hammer's click 0.30 s in, where the sound has it. On the beat the clip runs a little faster or slower so the click lands on the music's small step |
| `alt` | at a fanned shot (Mouse 2); the first fades in over 0.06 s, the next ones run on | held 0.12 s after the last, then the hold comes back |
| `dry` | at the empty click | |
| `draw` | when the rules say the gun is in the hand (`weapon`), and at a level's start | the hammer's click where the sound of the draw has it (0.23 s in; on the beat two small steps in): the clip runs slower to meet it |
| `reloadStart` | at `reloadStart`, 0.05 s fade | the gate 0.17 s in, as in the sound. Its last pose is held until the first round |
| `reloadRound` | 0.108 s **before** the round is counted | the seat lands on the count: the number on the screen, the sound and the hand agree |
| `reloadEnd` | so that the hammer's click (0.22 s in) lands as the reload is over | the gate is shut 0.16 s before that; on the beat one small step before, the clip a touch faster |

- A shot that breaks a reload off plays `reloadEnd` fast, in the 0.18 s the rules give.
- The kick, the reload and the draw are his clips alone: my own kick and reload pose do not go on top. The sway of
  a walk and of the look, the dip of a landing and the camera's kick still do.
- Put away, it goes straight down (0.13 s) and the next gun comes up at the rules' word.
- **The wait before the first round is meant** (Virgil, AD, 2026-12-22): the rules count a round at the end of its
  time, so the hand holds the round up for 0.21 s between the end of `reloadStart` and the start of the first
  `reloadRound`, as his film has it. If Robin finds it dead, he makes `reloadStart` longer (the hand going to the
  belt) and says the new length first; the rules' times stay.
- **Fanned, the gun sits very low** (from the hip: his choice). If Robin wants to see more of the gun there, it is
  one number in his clip.
- **Not done**: the fire and smoke from his three named places (`muzzle`, `gap`, `gate-mouth`): only my flash at
  the muzzle. That comes with the effects, after Robin's pick. The cylinder does not show how many rounds are in.
- **Not measured**: the frame rate on Robin's PC. The model adds 6 things to draw and 7 958 triangles; the page's
  code grew by 90 KB (the loader for `.glb` files and the clip player).

## Stand-ins made in code by Wade, GD (each waits for a drop; `docs/art-demands.md` has the list and the budgets)

Buildings and their trim, signs, every prop, the plants, the mesas, the ground, the outlaws (boxes), the repeater
and the coach gun in hand with their hands, pickups, smoke and dust, the HUD and the menu (system fonts: Playbill or Rockwell where the
computer has them, Georgia otherwise).

**The things that can be handled** (Robin, 2026-12-23; `docs/state/rules.md`), all stand-ins of mine in
`src/view/loose.js`, `src/view/props.js` and `src/view/fx.js`, asked of Virgil, AD the same day (`art-demands.md`,
"The things that can be handled"): the hand cart, the bottle (four colours of glass) and the drinking glass; the
window glass as three pictures side by side in one square-celled strip (whole, cracked, the teeth left in the
frame); the shards (bright dots), the planks a broken crate leaves (plain boxes), the marks of a ball (round dabs
in two colours). The crate, the barrel and the chair are the old stand-ins, now each one shape drawn many times.
What the rules need of any model that replaces one: it fills the box the rules use (the sizes in
`src/data/things.js`), its origin is on the ground under its middle, and a crate looks the same turned a quarter.
Picture: `docs/shots/14-a-place-you-can-handle.jpg`.

## Budgets

In `docs/art-demands.md`: `.glb` in metres, y up, front +z, origin on the ground; figure under 6000 triangles, prop
under 1500, gun in hand under 8000, building piece under 2000; tiling textures 512 or 1024 WebP under 300 KB.
