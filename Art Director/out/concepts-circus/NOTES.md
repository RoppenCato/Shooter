# The circus of paper

Virgil, AD, 2026-12-27. **Picture 4 is the pick** (Robin, 2026-12-27: "Yeah thia paper looks much better"). Built for the game in `..\circus\`.

## 4: old prints, cut out (after Robin's own pictures)

Robin, 2026-12-27, with five pictures of old circus posters and paper stages: "For the paper im thinking this kind of style".
That sets the first three papers (below) aside.

- `4.jpg`: the still, 1920 by 1080. `4-near.jpg`: three nearer views. `4-moving.mp4`: ten seconds, walking in. Not in git.

**What I read in his pictures** (mine): figures engraved in fine ink lines like posters of the time, then cut out and stood in
layers. Faded colours: wine red, old gold, sea green, cream, on a violet night. Gold scrolls, clouds with curls, rays behind
everything, rows of small lamps, and a great laughing face to walk in through. **Nothing of them is copied**: no figure, name,
sign or arrangement. They stay on his disk.

**What is in it:** the jester's face as the way in, nine metres high: his eyes roll, his lids and brows move, his hair waves.
The theatre: seven depths of clouds, curtains and rays, and a lady who swings on a sickle moon. The ringmaster with his cane, the
elephant with her tower, the strong one with the bar, the rope walker with her parasol, the lion, a bear, a giraffe, a paper gunman,
two balloons, a moon in a nightcap, the wheel and the tents with lamps along them, a carpet, and scrolls that grow by the
path. The two real outlaws and the gun are there for size, and they stand out well.

**The lines are cut by code** (`stage\lib\paper\engrave.js`): each shape is swelled into a soft relief, light falls on it from
the upper left, and the dark is cut as lines that follow the form, thick where it is dark and crossed where it is darkest.
So a new figure needs only its outlines and colours.

### Two things that differ from before, for Robin and Wade, GD to know

- **There is red in it.** Until now only the neckerchief and blood were red. His pictures live on wine red, so the cloth is a deep
  wine and the jester's nose is red. The neckerchief is brighter than the cloth around it, but less alone than elsewhere.
- **The way in is a jester's face, not Wade, GD's lion's mouth**, because Robin's first picture shows a face. Same thing to
  play: a mouth to walk through.

### What it costs

Counted in the stage, not in the game.

| | triangles |
|---|---|
| all the paper in the view (40 pieces) | 47 000 |
| the theatre | 7 800 |
| the face at the gate | 3 800 |
| the wheel, the elephant, the ringmaster | 1 600, 1 500, 1 300 |
| every other figure | under 1 200 |

- Lighter than the first three, because the detail is in the picture and not in the cuts. Only the theatre is over Wade, GD's
  3 000. I would keep it as a great one, like the gate.
- **It needs pictures, and the budget said none.** One sheet for each figure, 1.4 MB as WebP for all of these, fetched with the
  level and not in the first load. On the graphics card about 100 MB as they are; half the size would do for the far ones.
  Painting them at the start of the level instead took about 10 seconds on this PC, so they should come as files.
- The same stencil for the shadows between the layers as in 1 and 3 (`stencilBuffer: true`), not measured in the game.

### If Robin says yes: what I ask of Wade, GD

- A figure in `src\data\paper.js` gets a `sheet` (its picture), and each part a place on it. Paths, pins, `in`, swings and slides
  stay as they are, and so do his `hide` and `hit`. A part may be several loops that overlap, all solid (his `solid`).
- `lamps: [[x, y], ..]` on a part: small glass lamps that shine and run.

### Wade, GD's answer, 2026-12-27 (a budget, not Robin's yes)

- 1.5 MB of WebP for all the sheets together, fetched when the level starts, **at half the size they are drawn at now** (about 25 MB
  on the graphics card). The theatre may take 8 000 triangles, the face as it is.
- The face may replace his lion. **Its opening must be 5 m wide and clear to 3 m**, with my cheeks where the lion's paws stand: from 2.5 to
  5.2 m out on each side of the middle, 4.7 m high (`hide` of `gate`). His whole gate is 17 m wide and 12.4 m high. Mine is 10 m
  wide, its opening 3.8 m wide and clear to about 2.6 m: to be drawn larger. Another width: send him the two rectangles.
- On Robin's yes he builds the `sheet`, the `lamps` and a plain back. He measures the stencil in the game first.
- Then in this order, each replacing his by its name: the gate, the ringmaster, the elephant, the theatre, the gallery's targets,
  the card gunmen, and after them the rest of his 54 (`http://localhost:5180/tools/paper.html`).

### Open, and not tested

- Not tried in the running game. Frames a second not measured.
- Seen far from the side, the theatre's back sheet sticks out behind its frame. It needs a side wall or a place where one cannot
  go round it.
- From behind, the figures show their own picture mirrored. The game should give them a plain back.
- The lion, bear, giraffe, wheel, tents and gunman are my first figures with the new lines. They would be drawn better.
- The shooting gallery, the ride, and what a bullet does to the paper are not drawn.

# The first three papers

Kept as they were shown. Set aside by Robin's pictures above.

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
