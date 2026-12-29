# The things you can handle

Virgil, AD, 2026-12-23, asked for by Wade, GD. For Bitter Wells, chapter 1. Robin, 2026-12-23: "I want the enviroment to
feel interactable" (the whole of it is in the brief, "A place you can handle"). What it looks like is all mine until
Robin has judged it.

`before-after.jpg`: the running game with the stand-ins, and with these, from the same places. `sheet.jpg`: the stage.
`second-cut.jpg`: what changed after Wade, GD had it in the game (below).

## The second cut (2026-12-23, after his commit e45db08)

- **The drinking glass** read as a painted cup with a red foot. New paint: a bright rim, a clear body darker than the rim,
  golden whiskey with a light along its top. `things.glb`, and `bottles.glass` in `things.json` (now `#c6e6f0`).
- **Marks on things** hung in the air: the game puts them on the thing's box, and the shapes do not fill their boxes (the
  cart's boards stand 22 cm inside at the ends and 16 cm at the sides; a barrel is round). They also lay across the cart's
  boards, and its canvas splintered like wood. The rule for it is point 6 below; seen in the running game, laid there by
  hand. The game's own code does not do it yet.

## A ball in rock (2026-12-29)

`rock-marks.jpg`: before and after, the running game, the same places. For Robin's "Go through the levels one by one and
see what improvements you can make" (2026-12-28, in Wade, GD's chat).

A ball in rock left the mark of a plastered wall: a yellow star with a black hole. On the violet mountain it looked like
splintered wood. Rock takes no hole. A flake springs off, and the fresh stone under it is paler than the face round it.

- **`marks.webp`** has a third row: two marks for rock (squares 8 and 9), painted in greys. The game gives them the colour
  of the rock. The picture is now 512 by 384; the first two rows are as they were. 18 KB, was 15.
- **`things.json`**: `marks.rows` 3, `marks.squares.rock` [8, 9], `marks.metres.rock` 0.3. Nothing else in it changed.
- **`game.patch`** (`src/view/fx.js`, `src/view/view.js`): rock and cut stone take the new mark, its shaded lip upwards. Four
  kinds of rock by the level: red, the snow mountain's violet, Amber Lake's slate, the grey of All Souls; `ROCKS` in `fx.js`
  holds the colours. The dust and crumbs that fly off have the same colour (they were orange in the snow). In the snow level
  the furrow in the ground is cooler too. No new mesh, no new draw call.
- **All three go in together**: the picture has three rows, and `rows` in `things.json` says so.

Looked at in the running game: Silver Stair outside and in the mine, Amber Lake in shade and in moonlight, Bitter Wells in
shade and in sun, Lantern Gulch, the mine there, the Canyon Queen, Low Water, All Souls. 567 tests and the
build pass in my copy. Not tested: the shotgun's many marks at once, and a weak laptop.

## The idea

- **What you can handle is paler than what you cannot.** New pine in a dark nailed frame, oak with black hoops, cream
  canvas, against the grey-brown of the houses. After a minute the player knows what will move without being told.
- **Bold and simple**, as Robin picked: flat boards with firm edges, one knot, one mended plank.
- **Nothing stamped.** A crate has four different sides (a freight company's stencil, 24 tins of peaches, two braced), so
  one model turned a quarter at a time makes a pile that looks like many crates.
- **No red bottles.** The stand-ins had many. The one red stays the outlaw's scarf.
- The freight company, the peaches and the labels are made up here.

## Marks at an edge (2026-12-23, after his commit c26032a)

The marks lie on the wood now. Near an edge the 26 cm wood mark still stuck out into the air (`edges.jpg`). Three small rules:

- **Cut it where the wood ends**: `marks.edges`, in the shape's own axes. The mark lies along those axes, so it is a cut of the
  square and of its picture on up to four sides, nothing turned. The wobble of the turn must be 0 on these.
- **The cart's bar and its arms** (own x beyond 1.0 either way) are 6 cm thick: the small iron mark, as on the wheels.
- **The barrel's rim on top** (more than 0.24 m from the middle): the small iron mark.

All three are in the game since his commit 9f116c0, seen in his picture. The cart's legs take the small mark too (his call, good).
Not tried: the foot of a barrel, the cart's legs and arms, a cut mark on a crate lying on its side. A crate thrown so that it lies on its side was shot in the game: the mark follows its boards.

## The files

| File | What |
| --- | --- |
| `things.glb` | 17 shapes by name, two paints (`things`, `glass`) with their pictures inside (WebP), 262 KB |
| `things.json` | every number below, for the game to read |
| `glass.js` | how glass takes the light: a few lines to add to the game's own material |
| `panes.webp` | window glass, 768 by 256: whole, cracked, teeth |
| `marks.webp` | marks of a ball, 512 by 384, ten squares of twelve: wood 0 1, wall 2 3, dirt 4 5, iron 6 7, rock 8 9 (grey, tinted by the game) |
| `shards.webp` | what flies, 256 by 64, white for the game to tint: shard, long shard, splinter, crumb |

| Shape | Triangles | Budget | Box in metres |
| --- | --- | --- | --- |
| `crate` | 184 | 300 | 0.9, 0.9, 0.9 |
| `barrel` | 388 | 400 | 0.66, 0.95, 0.66 |
| `chair` | 204 | 300 | 0.44, 0.95, 0.44, its back at -z |
| `cart` and two `cart-wheel` | 352 + 2 x 244 = 840 | 1500 | 2.4 long, 1.25 high, 1.3 wide with its wheels |
| `bottle-rye`, `bottle-tall`, `bottle-gin` | 102, 102, 79 | 120 | 0.09, 0.30, 0.09 (the tall one 0.074 wide) |
| `glass` | 47 | 60 | 0.08, 0.11, 0.08, a finger of whiskey in it |
| `piece-plank`, `-frame`, `-stave`, `-hoop`, `-leg`, `-slat` | 23 to 36 | 40 | 0.3 to 0.65 long, about their own middle |
| `piece-foot`, `piece-neck` (glass) | 33, 36 | 40 | what is left of a bottle |

Every shape carries `position`, `normal`, `uv` and `color`; `skyVis` is the game's to add.

## How the game uses it

1. **Paint.** `things` is one picture for all the wood, iron and canvas: a Lambert material like the level's others (steps,
   sky), `vertexColors` on. One draw for each kind, one more for the cart's wheels, three for the bottles.
2. **Turn them by their seed.** A crate by a whole quarter turn (0 to 3), a barrel by any angle, a bottle by up to a third
   of a radian either way so that its label shows. This is where the variety comes from.
3. **Glass.** Same material, then `glassy(shader)` last in `onBeforeCompile`, and a `customProgramCacheKey` of its own. It is
   solid paint, not see-through: nothing to sort. It glows where the sun comes through from behind, goes deep at the edges and
   carries one strip of light. The colour comes per copy (`instanceColor`): `bottles.colours`, picked as `bottles.often`
   says; the label and the cork keep their own.
4. **The cart's wheels turn** if you want them to: two copies of `cart-wheel` at `cart.at`, about their own z, by the metres
   rolled divided by 0.56. The four legs stop 5 cm above the ground, so nothing drags. The canvas is level at 1.25, so what
   stands on the cart stands on something.
5. **Window glass** goes where yours is: same three squares, same order. The crack sits up and to the right, clear of the
   window's cross; turning a pane round by its seed puts it on the other side.
6. **Marks: one dab instead of two**, in white times the day's light: the hole and what is round it are in one picture, so 640
   dabs are 640 marks. A square is 0.26 m on wood and walls, 0.3 in dirt and rock, 0.11 on iron, times 0.85 to 1.2. In dirt,
   up in the picture is the way the ball flew. **On a crate, a barrel, a chair or a cart:** send the ball's line once against the
   shape itself (it has 184 to 388 triangles) and put the mark where it meets it, flat on that triangle. If it meets nothing
   (between a chair's legs, over the cart's bar), no mark. The grain is `marks.grain`, in the shape's own axes, so it turns with
   the thing. On the cart's canvas (above 1.1 m, `marks.canvas`): the small iron mark, any turn.
7. **Breaking.** `breaksInto` says which pieces and how many; each 0.8 to 1.15 of its size.

## When glass goes (mine, yours to build if it is cheap)

- **A bottle:** 14 shards as now, and 8 drops in the bottle's own colour thrown the way the ball went; one glint as big as
  a hand for 0.06 s. The jagged foot stays standing where the bottle stood, and the neck flies. That one is worth the work: a
  shelf after a gunfight is a row of broken feet.
- **A window:** the first ball only cracks it, with 5 or 6 shards. The second drops the sheet: 34 shards, falling more than
  flying, most of them away from the shooter.

## What is open

- The table, the bar, the shelf and the big wagon are still stand-ins, and stand beside these now. They come with the
  street's own pieces.
- The splash, the glint and the wheels' turning are proposals; nothing of them has been seen moving.

## What was not tested

- Seen in the running game at 1920 by 1080, golden hour, and one picture at night: crates, barrels, chairs, the cart,
  bottles, glasses, window glass whole and cracked. They were laid over the game's own at rest, no file of the game touched
  (`tools\game-shot.js`).
- The marks were seen in the running game on the cart, a barrel and a crate. The shards, the broken pieces and the teeth left in a
  window were seen by me in Wade, GD's pictures and in the stage.
- Not seen moving: carried, thrown, tumbling, rolling. Not measured: the frame rate. All 262 things of the level are about
  32 000 triangles.

## Where it comes from

All of it is drawn and built in this studio, in code (`stage\lib\things.js`, `stage\lib\thingspaint.js`). Nothing from outside.

```
node tools/shot.js "stage/things.html?mode=export"      the files of this folder
node tools/shot.js "stage/marks-out.html"                the marks alone, and a sheet of the rock marks on three rocks
node tools/shot.js "stage/things.html?view=street"      the stage's pictures (street, row, bar, marks, dirt, pieces)
node tools/game-shot.js "await g.things(); await g.shot('bar', [-17.75, 3.6, 78, -10])" --size 1920x1080      in the game
```
