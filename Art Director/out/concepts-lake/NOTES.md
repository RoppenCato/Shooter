# Amber Lake: three villages by the lake for Robin to pick from

Virgil, AD, 2026-12-27. **Robin picked 2, the village on stilts** (Robin, 2026-12-27): "I guess village on
stilts, for the earlier question". 1 and 3 stay here as they are and are not built.

Robin, 2026-12-27 (in Wade, GD's chat): "After the hotel is done, i want you to fill it with enemies and playtest it. After
that, i want you to create a new map. And get creative! I want the theme to be: cozy big village by a big lake. Connected
over some small island in the lake, with bridges; some type of working facility going on (theme of the place)".

The brewery, the names, the harvest fair and the order of the islands are Wade, GD's. The three looks are mine.

## What is here

- `sheet.jpg`: all three on one page, numbered.
- `1-shore.jpg`, `1-quay.jpg`, `1-hall.jpg`, and the same for 2 and 3: each still alone, 1280 by 720 (taken at 1920 by 1080).

The same three places in all: the west shore by the first bridge; the end of the loading pier; the copper hall. All taken
in the running game (my copy of it), with its own light and finish. The outlaws stand there to show how big things are.

## The three

1. **The harvest village.** Cottages of dark timber and pale plaster, shingle roofs, gold trees up the hills. A tall
   brown-brick brewery with stepped gables, a green copper cap and one great chimney. The sun just up over the water.
   Inside: a long brick vault, three coppers in a row over their fires, open vats under tall windows.
2. **The village on stilts.** Painted board houses on piles over the water, boardwalks between them, lamps everywhere, snow
   mountains round the lake. The brewery is a timber tower in four steps with a water wheel 13 metres high. The hour before
   the sun. Inside: a frame of huge posts, coppers hung one above the other, toothed wheels and belts turned by the wheel
   you see through the open side.
3. **Under the red cliffs.** Cottages of stone and logs with grass on the roofs, poplars, a lake shut in by red cliffs. A
   waterfall is led over the lake on stone arches to the brewery's wheel. The brewery is a ring of round stone towers under
   green copper. A clear morning. Inside: a round hall under a dome, one copper as big as a house in the middle.

**I would pick 2** (mine). Lit windows over dark water is what cozy looks like, no other level has that light, and houses on
piles give a fight something new: along the boardwalks, over them, and under them in the water. Against it: it is the
darkest of the three, so the outlaws need lamps behind them. Number 1 is the safest and the friendliest. Number 3 has the
best hall, but its red cliffs are close to the hotel's.

## What they cost

Counted in the running game, with the shadows and the lake's mirror, two outlaws in it. The budget is 900 000 and 1 000 draws.

| | shore | quay | of it the mirror | hall | draws, outside / hall |
|---|---|---|---|---|---|
| 1 | 1 453 000 | 1 336 000 | 459 000 to 496 000 | 130 000 | 155 to 161 / 84 |
| 2 | 1 303 000 | 1 328 000 | 446 000 to 448 000 | 225 000 | 163 to 170 / 117 |
| 3 | 1 331 000 | 1 182 000 | 409 000 to 455 000 | 140 000 | 159 to 168 / 84 |

- **Outside all three are over the budget as they stand** (up to 1.6 times). In the stills everything is drawn always.
  In the build it has to come down: the ground cut in pieces so what is behind you is not drawn; the mirror showing only
  the sky, the far land, the big houses and the lamps; fewer leaves far off. I expect that to do it. Not tried.
- **The lake draws the land a second time** for its reflections. That is the one new cost of this level. A cheaper lake
  (the sky and a few painted shapes in it) is possible; it loses the lit windows in the water.
- **Nothing to download but the code:** no new texture file. The code of all three looks is 74 KB packed; one alone is less.
  The ground's colours are painted when the level starts, on one picture of 2048 by 1520. That is over the limit of
  1 024; in the build it is cut in four or made smaller.
- The light in the halls is worked out when the level opens: 0.2 to 0.3 seconds on this PC.

## For Wade, GD

- The islands, paths, bridges and houses of the stills are in `stage\lib\lake\plan.js`, in metres, on a field from
  -112 to 104 east and -62 to 98 south. Yours to change or to replace; I follow your plan when it is there.
- Ideas (mine): a **loading pier** out from the brewery's quay, the best place to see all of it; the coopers' yard on the
  south side of its island, so it does not hide the brewery from the shore; in 2, the south shore as a quarter of
  boardwalks with the houses' floors about 1.5 m over the water, open below.
- `tools\lake-shots\`: how the pictures are taken. Only the stills' level in my copy of the game is needed, no file of yours.

## What is fixed (Wade, GD, 2026-12-27)

His level is built with stand-ins (`src\data\lake.js`, `src\data\levels\amber-lake.js`). The look Robin picks dresses it as it stands.

- **Not to be moved without asking:** the walked ground, the water's height (3.4), every wall, floor, stair, ladder, window and door; the
  beaches and the ladders on the jetties and the pier, which are a swimmer's ways out; the two beer tents on the fair island and
  the shutters on the bell loft's east side, which stop a rifle's line over the water (their look is mine).
- Every door, arch and stair is 1.2 m wide or more. Nothing stands within a step of a door on the inside.
- **Mine to choose:** the sky, the water, the far shore, the banks, every house's paint, brick and roof, the wheel, the coppers, the fair,
  the boats, plants and trees.
- **Nothing more in the first load.** A new model or picture is fetched when the level starts, or asked for first. The scene
  already draws 480 to 610 calls and 0.9 to 1.1 million triangles.

## Open, and not tested

- Frames a second: not measured, on any machine.
- Nothing moves yet: the wheel, the belts, the smoke, the steam and the water stand still in these pictures. That is part
  of the build.
- Only these three places have been looked at. The back sides, the village's green, the church and the insides of the houses
  are rough or missing.
- Nothing stops a shot or a man yet: this is a picture, not a level.

Everything is painted or built in code here. Nothing from outside.
