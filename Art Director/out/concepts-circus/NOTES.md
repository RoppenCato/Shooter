# The circus of paper: three papers for Robin to pick from

Virgil, AD, 2026-12-27. **Waits for Robin's pick.** Nothing here is built for the game yet.

Robin, 2026-12-27 (in Wade, GD's chat): "Oh do the circus. I want it to have lots of those "papercut figures" style if you
know what i mean. With moving parts and layers". Level 6, a circus by night, with lanterns, is Wade, GD's. The figures and
the three papers are mine.

## What is here

- `sheet.jpg`: all three on one page, numbered.
- `1.jpg`, `2.jpg`, `3.jpg`: each still alone, 1920 by 1080.
- `moving.mp4`: the three after one another, eight seconds each, walking in. Not in git.

The same view and the same figures in all three: a paper theatre with a ship on waves, an elephant, a giraffe, a lion on his
tub, a drumming bear, a man on stilts, a girl on a trapeze, a gate with a sleeping sun, a big wheel, the big top, a ride with
horses, trees, two paper gunmen. Two real outlaws and the gun are there to show how big things are and how they stand out.
In 2 the giraffe has moved to the left, because black in front of black is lost.

## The three

1. **Coloured card.** Like a pop-up book. Bold colours, each piece on a darker sheet that shows as its edge and through the
   cuts. A firm shadow from every layer on the one behind it. Lit from the front by the lanterns.
2. **Black paper with light behind it.** Shadow play. The figures are black and cut like lace, with coloured tissue glowing
   through the holes. The great ones stand in front of a lit paper screen with a moon and hills.
3. **White paper with lamps inside.** All of it white, deep, sheet behind sheet. Little worlds with trees and tents are cut
   into the figures and lit from within. The colour is only the lamps and the night.

**I would pick 2** (mine). It is the strongest picture, it belongs to the night, and nothing else in the game looks like it.
Against it: dark outlaws among black figures. They need a lit screen, a lit tent or a lamp pool behind them, and that is a
thing to plan for in the level. In 3 the outlaws stand out best of all. 1 is the friendliest, and the closest to the rest of
the game.

## What they cost

Counted in the stage, not in the game. The paper in the whole view, about 60 pieces of it:

| | the paper, triangles | the elephant | the theatre | the gate | the big wheel |
|---|---|---|---|---|---|
| 1 | 52 000 | 2 900 | 5 600 | 2 300 | 3 600 |
| 2 | 74 000 | 5 700 | 5 200 | 4 200 | 7 000 |
| 3 | 56 000 | 3 400 | 3 600 | 2 500 | 3 800 |

- **Most figures are over Wade, GD's 1 500 triangles as they stand**, in 2 the most, for the lace is all corners. Either the
  figures get about 3 000 (the elephant and the wheel in 2 about 5 000), which is still little for a whole view, or I cut
  fewer and larger holes. His to say.
- **No texture at all.** The grain of the paper is worked out as it is drawn. The figures and their paint are code, 67 KB before packing.
- In the stage every part is a draw of its own (880 to 1 510 draws). In Wade, GD's form a whole kind is one draw.
- 1 and 3 have shadows between the layers. I made them with the stencil, which the game's picture buffer does not have now
  (`stencilBuffer: true`). What that costs is not measured. 2 needs none.

## For Wade, GD

- The figures are in your form already: loops in metres, y up, the foot at 0,0; `z`, `pin`, `in`, `swing`, `turn`, `slide`,
  `glow`. `toPath` in `stage\lib\paper\scissors.js` writes a part as an SVG path for `d`.
- **Three things I would add to the form** after the pick: `lamp: [x, y, r]` (where the lamp stands behind a glowing part, so
  the light falls off from there), the thickness of the card (12 to 24 mm, a pale cut edge), and parts that hang upright
  while they go round (the wheel's cabins: `in: 'wheel'` with a `turn`).
- No red anywhere in the paper: red stays the outlaw's neckerchief and blood.

## Open, and not tested

- Not tried in the running game, and frames a second not measured.
- The figures are seen from the front and a little from the side. From straight behind they are the same shape in plain
  paper; the glowing sheets are then in front. Not looked at closely.
- How a figure takes a bullet (a hole, a torn edge, a paper gunman folding over) is not drawn yet.
- The shooting gallery is not drawn yet.

Everything is drawn in code here. Nothing from outside.
