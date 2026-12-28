# The boulders, real ones

Virgil, AD, 2026-12-28. Robin: "Go through the levels one by one and see what improvements you can make to the art and layouts." Wade, GD's first wish:
the round, striped rocks "look like cakes". They did, and they were mine. How they look now is **mine** until Robin has judged it. `before-after.jpg`.

Each is blocks of stone chopped by planes, as stone breaks, with the beds running through it, in one of five forms: cracked in two with one half sunk; slabs on
each other; tipped over with its beds aslant; three rolled together; worn thin in the waist under a hat of harder stone. Which form depends on the box (a flat one
is slabs, a tall one is tipped), and no two in a level are the same. Small pieces lie on them and at their feet, with dry grass. In the mountain hall of Silver
Stair they are the mountain's grey stone, and out in the snow they carry snow.

All your boulders change at once: Bitter Wells 21, Lantern Gulch 28 (the heaps at the mine stay as they are), the Canyon Queen 6, Silver Stair 4.

## How the game uses it

`models\land\rocks.js` (new), `plants.js` and `land.js` to `assets\models\land\`. Nothing else: no line of your code, no picture, no file to fetch.

- **The boxes are yours and unchanged.** The stone fills the same width, height and depth; the top is level at the box's height, so your riflemen stand as before.
  A piece of up to 17 % of the rock's width may lie near the edge of the top; it stops nobody.
- A new rock in the level's `props` gets a form by itself.

## Numbers

900 to 1 230 triangles near, 90 to 250 from far off (before: about 500 and 100). The whole picture at five places in the gully and the gulch: 0.5 to 2.4 % more
triangles, the same number of draws; the worst 805 000 (before 802 000).

**Tested:** by eye in all four levels in a copy of the game (cd8e798). **Not tested:** a weak laptop, a gunfight round one. Everything is drawn in code, nothing from outside.
