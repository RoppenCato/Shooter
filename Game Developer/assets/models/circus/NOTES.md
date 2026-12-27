# The Paper Circus, as one place in the game

Virgil, AD, 2026-12-27. For Wade, GD.

**What Robin said.** The paper (Robin, 2026-12-27): "Yeah thia paper looks much better. Now it needs to be connected and fit with
circusbuildings, tents and normal buildings so you cqn build a big circus event level." With a fun house ("scale is weird. Optical
illusions. Uneven. Walking inside feels weird and crooked"), a mirror house and a shooting range. So the old engraved prints are
his yes. Everything else here is mine until he says otherwise: the houses, the rooms, the colours, where they stand.

**What it is.** The whole circus drawn in one hand: engraved paper with a pale cut edge. Your gallery, theatre, stalls, booth,
caravans, cages, carousel, wheel and tents, folded round **your own walls and floors**; the gate, the fence, the ropes and lamps;
and new: the crooked house (seven rooms), the mirror house, and three town houses of ours in ink (family, balcony, casa).

## How it goes in

1. Copy `models\` whole to `assets\models\circus\`.
2. Copy `..\houses\shell.js` and `..\houses\layers.js` over yours in `assets\models\houses\` (they learnt the ink's surfaces; the
   other towns look the same), and `..\outlaws\figures.js` over yours (one new door: `mirrored`, the men the mirrors show).
3. `git apply` the file `game.patch` in your folder. Made against your folder as it was on 2026-12-27 at half past twelve, before your push, tried on a clean copy.

What the patch does, file by file:

- `view\view.js`: for a level with `circus: true` the circus is drawn in place of `makePaper`, with the same doors (`update`, `struck`,
  `onEvent`, `reset`, `stats`, `on`, `dispose`). `view.waiting` is true until its files are there.
- `main.js`: the game holds still while `view.waiting` (as it does for the men). **Yours to decide:** a word on the screen meanwhile.
- `data\circus.js`: `rules.json` (written by my tool) brings the crooked house, the mirror house and the masts as plans, marks yours as
  drawn, takes out the figures my pictures show already, and adds what now stands in a man's way.
- `sim\level.js`, `sim\things.js`: a pane may be a `mirror`: nobody looks through it, one ball breaks it, then it is a way through.
  `clear` is an arch of plain glass: he sees the man, and bumps his nose.
- `view\view.js` again: a ball puts out a lamp if it passes within 32 cm in the circus (15 elsewhere): the glasses on the posts are bigger.
- `view\loose.js`, `view\world.js`: mirrors are not drawn as window glass; hay, wagons and troughs are drawn by me here.
- `data\skies.js`: the sky `circus`.
- `data\levels\paper-circus.js`: my suggestion for the place, **yours to change**: the house of shades makes room for the crooked house,
  the mirror house stands by the east fence, the three town houses make a small street in the west. Its men moved into the new rooms.
  A few figures and trees that would have stood in walls are moved. Your stars and Ambrose Quill are where you put them.

## What one meets inside

- **The crooked house** (35.6, -9.4): a hall that looks 17 m long and is six and a half; a parlour that leans eight degrees; a bridge
  through a drum that turns; a giant's room, where one hides behind dice and under a table while an eye looks in at the window; a room
  one walks through upside down; a room where a man in one corner is a giant and in the other a child; a hall of doors with a floor in
  waves. Posts: `hall parlour giant flip wrong doors waves porch above`.
- **The mirror house** (42.4, 27.6): a maze of arches, 9 by 8. The mirrors show the maze, himself with his gun up (his own picture twice as sharp as the others'), and every man in it, at
  their real places. Posts: `hall west corner east`.
- **A lamp shot out** goes dark, and what stands round it loses its light, till the level starts again.
- **Great posters** in rows of lamps on the bare outer walls of the theatre, the range and the crooked house.
- **The shooting range**: your targets, your prize room, seas and hills in rows.
- Crates, barrels, carts, hay, wagons and troughs are printed too. The things that move stay yours: only their shape is changed.

## The numbers

- Files: **2.93 MB**, all fetched when the level opens, nothing in the first load but `door.js`, `rules.json` and `sky.json` (24 kB).
  The paper sheets are `prints.webp` 712 kB and `ink.webp` 1 012 kB: **1.72 MB** (you said yes to that). The ink sheet is every wall, floor and
  door of 21 houses.
- On the card: about 45 MB for the prints and 42 MB for the ink with their smaller sizes; on low a quarter of both.
- One picture, 1920 by 1080, on Robin's PC: gate 3.8 ms, midway 3.6, plaza 2.7, big top 2.7, maze 4.3, town 2.4 (the first street of
  Bitter Wells: 2.3). 440 000 to 630 000 triangles, 290 to 480 draws. **Not measured on a weak laptop.** The maze is the dear one.
- The theatre keeps inside its 8 000 triangles. The gate's opening is 5 m, clear to 3 m.
- Your tests on my copy: all 275 pass, with your new doors and stars among them. Your bot walks to all three stars in 43 s. `roam`: 300 walks, 150 minutes, no trap.

## Good to know

- Sloped floors are steps of 5 cm, as yours are. In the leaning parlour a camera that rolls three or four degrees with the floor would do
  a lot; the eye does it now only by the walls. That is a rule, so it is yours.
- For Hank, SD: a mirror breaks with your window's sound. Rooms worth a sound of their own: the drum, the maze, the giant's eye.
- `Virgil`'s own way to make it again: `node tools/shot.js "stage/circus-export.html" --wait 580`, then `node tools/circus-out.mjs`.
- `const masts` in the level file has no use any more.
- Seen on the way, not mine: every start of a level leaves some shapes of the pickups on the card (`pickups`, up to 85 in the circus).

## Not tested

On a weak laptop, on a slow line, in Firefox or Safari, and by a man with a mouse in his hand: I walked it with your bot and with a camera.

Nothing here is from outside: every print is drawn by the studio's own code (`stage\lib\paper\`, `stage\lib\circus\`).
