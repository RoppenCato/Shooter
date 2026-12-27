# His ranch

Virgil, AD, 2026-12-27. Robin: "I think in between levels we could have that you are on your ranch (and your house). Then you go to a board
outside to pick a level or something." (2026-12-27). How it looks is **mine** until he has judged it; where things stand is Wade, GD's.

## The board and the gate (`ranch-board.jpg`)

- **The board**: two posts, boards of their own widths, a small shingle roof, a lantern to read by. One bill for each level with the engraved
  man, his name, his price and his place. A paid man fades and gets the red stamp PAID, the same red as in the menu. **A knife holds the next
  man's bill.** Over them "PAYING WORK" (mine).
- **The gate**: two trunks and a beam lashed on, a steer's skull, a wheel that has done its work, a lantern. The sign hangs in it and moves a
  little in the wind: "LONG GONE", the game's name (Robin, 2026-12-27), as the ranch's name (mine).

The words are two lines at the top of `ranch.js` (`WORDS`).

**How the game uses it**

1. The folder `models\ranch\` to `assets\models\ranch\`. No picture files: the paper is drawn in the page from the menu's engraved men and its
   letters, so a new name, a new price or an eighth man needs nothing from me (up to eight).
2. `ranch.patch`, against your `src` of this evening: `view\view.js` (builds it, leaves the two stand-ins out, `setWork(men)`), `ui\menu.js`
   (`work()`: who hangs there and who is paid), `main.js` (one line in `home`), `data\ranch.js` (the lamp post before the board is gone: it
   stood in front of the bills, and the board and the gate have lanterns now). Your boxes that stop a man are as they were.

**Numbers:** 5 900 triangles, 5 draws, 29 KB of code. The 365 tests pass with it in a copy of the game.

**Not tested:** a man paid by really clearing his level (I told the board who is paid); a weak laptop.

## The barn (`ranch-barn.jpg`)

Wade, GD: "the inside of the barn (two stalls, hay, a workbench; it is bare)". It is a real barn now, the same size and in the same place, its big
door to the yard as before. What is in it is **mine**.

- **Outside**: grey-brown boards of their own widths, a broken roof of shingles with a few of tin, a cream horseshoe on the gable, a hoist with its
  rope over the hay door, a little tower for the air with a running horse that shows the wind. No red: red is the neckerchief's.
- **Below**: a heap of hay in the middle, two stalls (a piebald stands in the first; the second is open), a feed bin and sacks; on the sunny side the
  workbench under its window, a vice, a plane, tools on nails, a grindstone, wheels, two saddles and bridles.
- **Up the ladder**: two lofts and a walk over the big door that joins them; hay, a trunk, a cradle, a bedroll with a lantern by the hay door, from
  where he sees the whole yard. **He can jump from the loft into the hay, or out of the hay door.** A cat sleeps up there. An owl sits on a beam.

**How the game uses it**

1. `models\ranch\` whole to `assets\models\ranch\` (new: `barn.js`, `plans.js`, `ranch.json`, `light.bin`).
2. `models\houses\furniture.js` to `assets\models\houses\` (one new door leaf, `barn`; nothing else changed).
3. `look\beams.js` to `assets\look\`: a door may say how thick its sunbeam is (`beam` in the plan), and two faults are gone that showed here: a
   beam that met a wall before the floor was cut off in mid-air.
4. `ranch.patch`, against your `src` with the board in it: `src\data\home.js` (new, four lines: the plans, as `cars.js` does it), `sim\level.js`
   (the plans; `high` on a door that opens on the air, so the check does not ask whether one can walk through it), `view\view.js` (the plans
   and their light), `data\ranch.js` (the barn is a house now; what can be handled in it; a horse in the stall; the wagon beside the barn
   instead of before its door).

**Numbers:** the drawing 32 684 triangles in one piece and its doors, 2 draws; 39 KB of code and 58 KB of plan and light (read with the ranch, not
in the first load). The worst view at the ranch: 145 draws, 600 000 triangles. The 367 tests pass with it in a copy of the game. Walked in the game: the big door,
the ladder, both lofts and the walk, the jump into the hay (he stands on it), the jump out of the hay door (no harm).

**Not tested:** a gunfight in it (nobody fights at the ranch); a weak laptop.

After a change: `node tools\ranch-export.mjs` writes the plan and the light again.

Everything is drawn from nothing; no photo and no other game's board.
