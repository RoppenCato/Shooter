---
name: three-concepts
description: Three real and different concept stills for a significant piece of Shooter's art (the look itself, the outlaw, the gun in the hand, a title screen, the interface, a place that sets a new mood), at 1920 by 1080 in the stage, numbered on one page, for Robin to pick from. Use when Robin says "show me some directions for X", "give me a few options", "what could the outlaw look like", or before any big piece is built. Not for a barrel, a plant or a button.
---

# Three concepts

The procedure for anything that matters a lot. Robin picks from pictures; words do not converge (`docs\rules.md` 38
to 40). Nothing is modelled in full, given bones or delivered before he has picked.

## 1. Decide whether it is big work

Big: the look of the game, the outlaw, the gun in the hand if Robin wants to pick, a title screen, the interface's
hand, a place that sets a new mood. Not big: a prop, a plant, a wall paint, a sign, a button, a later place in an
agreed hand. Those are built and shown. The game's `art-demands.md` marks which pieces are big. When unsure, one line
to Robin: "this is big enough for three concepts; I will make them unless you say go straight to it."

## 2. Make three that really differ

- Three **real** stills: rendered in the stage with the game's own three.js under `look.json`, at 1920 by 1080, from
  the player's eye, with the gun in the hand and an outlaw in the street where the scene calls for them. Not sketches,
  not a sheet of parts.
- Three **different** stills: a different hand, construction or idea each, not three colourways of one idea. If two
  are the same vision with a change, make a third that is not.
- The same view in all three, so what differs is the vision.
- For a figure or a gun: the thing at the distance it is seen from in the game, and a close view beside it.
- Say in one line each what the vision is and **what it costs in the game** (a full-screen pass, a bigger shadow map,
  more triangles, more work per piece). Wade, GD measures the cost; say what is not measured yet.
- Say which you would pick and why, in one line. Robin decides.

## 3. Show them

- Into `out\concepts-<name>\`: the three stills, one picture with all three numbered (`sheet.jpg`), a pick page, and
  `NOTES.md`.
- The pictures themselves sent into the chat (SendUserFile), the numbered one first. The pick page
  (`viewer\pick.html`, copied beside the pictures with its JSON block filled) published as an
  artifact when a link helps.
- Ask in plain words at the end of the message. Never a button.
- Then stop. Do not start on number 1.

## 4. After the pick

- Write Robin's words and the date into `docs\direction.md` (or the asset's notes), as his decision.
- If he rejects all three: ask for references, with a board of real pictures to react to (`tools\board.js`), and ask
  for two of his own. Then three new ones from those.
- If he picks one with changes: those changes, then one still of the result before the build.
- If the pick changes the light or the colours: a new `look.json`, delivered whole, and tell Wade, GD.
- A line in `docs\log.md`.
