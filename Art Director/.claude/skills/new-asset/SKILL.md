---
name: new-asset
description: Suggest and then build a new model for Shooter (an outlaw or another figure, a gun in the hand, a prop, a plant, a building piece), as a low .glb with its clips and data. Use when Robin or Wade, GD says "a new outlaw for the gulch", "we need a rifleman", "make the repeater", "a water tower", "what should stand in the street", or names a thing to be designed or built.
---

# A new asset: a figure, a gun, a prop, a plant, a building piece

Two halves: the list to pick from, then the build. Stop after the list unless Robin has already picked. The look is
`docs\direction.md`; the game's `..\Game Developer\docs\art-demands.md` says which things are needed, in what order
and inside which budget. Never work in `C:\dev\Shooter\Game Developer`.

## 1. The list (what Robin picks from)

Only where there is a choice to make (a new kind of outlaw, a gun). A barrel is built and shown.

- Read the brief and the game's data for the thing: what it does (`src\data\enemies.js`, `weapons.js`, `props.js`),
  its size in metres, where it stands in the levels, the game's idea bank for what Robin has noted.
- Offer three to five, **each with a picture**: a quick still in the street at the game's distance, beside the outlaw
  we have, on one picture with a number and a caption each (`tools\concepts.js`). Robin picks from pictures, never
  from names. For each, in three lines:
  1. **Name and what it is**, in one sentence. What it does in a fight is Wade, GD's; say only what the look promises
     (slow and heavy, quick and nervous, far away with a long gun).
  2. **The look**: the one thing that carries the shape at sixty pixels (the hat, the coat, the gun), and its colours:
     dyes of 1880, and whether it carries the one red.
  3. **The cost**: triangles, textures, clips.
- Say which you would do first and why. Then stop and let Robin pick.

## 2. Big work gets three concepts

The outlaw, the gun in the hand if Robin wants to pick, anything `art-demands.md` marks as big: the skill
`three-concepts` before any full model or bones. A prop or a plant goes straight to the build.

## 3. The build (after the pick)

- Write the design in `work\<name>\NOTES.md` first: the size in metres; the shape from the front and the side; the
  colours from the palette in `look.json`; the parts that move; what it shares with what already exists (the outlaws
  share one body and one set of clips; hat, coat and neckerchief change per kind by colour and by a few swapped
  parts).
- **The form** (the game's rules): metres, y up, the front towards +z, the origin on the ground under the middle (a
  figure between the feet, a gun in the hand at the grip); one material where it can be; under the budget (figure
  6 000 triangles, prop 1 500, gun in the hand 8 000, building piece 2 000). Name the materials for what they are
  (`steel`, `brass`, `walnut`, `coat`, `hat`, `kerchief`) so the game can recolour them, and name the parts that move.
- **Period:** nothing newer than 1880. Check a gun, a hat or a wagon against a public domain photograph of the time.
- **Motion** goes inside the `.glb`: a figure's `idle`, `walk`, `run`, `aim`, `fire`, `hurt`, `die`; a gun in the
  hand's `idle`, `fire`, `alt`, `reload`, `draw`. The windup before a shot is the tell: it changes the shape, not only
  the colour. Humanoid clips may come from Mixamo: Robin downloads them on his own account (the list and the settings
  are in `CLAUDE.md`); the raw files never go into the repo.
- Build, quick check, look; iterate. `stage\model.html` shows one model alone and in its place, with its triangle
  count: `node tools/shot.js "stage/model.html?lib=<file>&fn=<builder>&mode=figure"`.
- **Judge** in the street (`stage\street.html`) at 1920 by 1080 under the golden light: at the game's distances (five,
  fifteen and thirty metres for a figure; in the hand for a gun), in sun and in shadow, against a lit wall and against
  the sky; in grey at a quarter size; at all four times of day; the motion at real speed. Then the check in
  `docs\direction.md`, each point answered in the notes.
- **Deliver** into `out\<name>\`: the `.glb`, its textures, a `<name>.json` with the size in metres, the triangle
  count, the material names, the part names, the clips with their lengths and the frame the shot leaves on; a still
  from the stage; a moving page or a short MP4 if it moves; `NOTES.md` (what it is, how the game uses it, what was not
  tested). The log; the inventory row. Send the picture into the chat. Tell Robin what is his to decide, and tell
  Wade, GD what the game gets.
