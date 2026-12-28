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
   letters, so a new name, a new price or an eighth man needs nothing from me (up to ten: since 2026-12-28 two rows of five, a little smaller; the files are `bills.js` and `ranch.js`).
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

## The wall for his weapons (`ranch-wall.jpg`)

Wade, GD: "a gun rack in the house that could one day show what he owns". It does. All of it is **mine** until Robin has judged it.

- In the living room, where the gun rack and the bookcase stood: a long cabinet and over it a board, a place for each of the twelve weapons, each
  with its shape painted on the wood, as in a workshop, and a paper under it with its name.
- **What he owns hangs there.** What he has put in his belt is off the wall: the dark shape shows where it belongs. It changes at once when he
  chooses. **What he has not found is a pale shape**, and the paper says where to look: "Silver Stair ?". If Robin wants that kept secret, leave
  `where` out in `menu.rack()` and the paper shows only a question mark.
- The bookcase moved to the north wall; a second lamp hangs before the board.
- 2026-12-28: the harpoon gun hangs low on the left (`rack.js`), the fourteenth weapon on the wall.

**How the game uses it**

1. `models\ranch\` whole to `assets\models\ranch\` (new: `rack.js`; changed: `ranch.js`, `plans.js`, `ranch.json`, `light.bin`).
2. `out\found\found.glb` and `found.json` to `assets\models\found\`: one shape more, `weapon-revolver`, the six-shooter alone.
3. `ranch.patch`, against your `src` with the barn in it: `view\things.js` (`shapes`: a promise of the shapes, when they are read), `view\view.js`
   (`setRack(list)`, as `setWork`), `ui\menu.js` (`rack()`: every weapon, whether he has it, whether it is in his belt, the level it lies in),
   `main.js` (tells the view at home, after a choice and after "forget everything"), `data\ranch.js` (the house has a plan of its own, `home`,
   so Bitter Wells keeps its ranch house as it was; the place to press E is before the middle of the board).

**Numbers:** the wall and the cabinet are in the house's own drawing (1 000 triangles, no draw); the weapons and the papers 2 draws, up to 18 000
triangles, only when he is within twelve metres. The 368 tests pass with it in a copy of the game. Tried in the running game: E at the board, the coach
gun chosen, back: it was off the wall.

**Not tested:** a weapon really found in a level and then seen at home (I told the game what is kept).

## The yard (`ranch-yard.jpg`)

Wade, GD: "the small things that stop nobody round the yard". **Mine** until Robin has judged it. All of it is the first town's own kit
(`models\land\kit.js`, already in the game); only the places are new.

- A **windmill** beside the corral; its wheel turns. Flowers on the porch and under the windows, a guitar, a broom, lanterns by the doors.
- The kitchen garden behind the house is full: corn, beans, cabbages, pumpkins, a crow on the fence. Eight hens walk about and run from him.
- Tools, wheels, wood and a ladder against the barn; sunflowers along the road; two buzzards in the sky and tumbleweed far out.

**How the game uses it**

1. `models\land\dressing.js` to `assets\models\land\dressing.js` (one entry more, `ranch-home`; Bitter Wells is untouched).
2. `ranch.patch`, against your `src` with the wall in it: `data\dressing.js` (the four legs of the windmill's tower stop a man; he can walk
   under it) and `data\ranch.js` (the tower and two dead trees, far out).

**Numbers:** about 50 000 triangles more in the widest view, a few draws; the worst view is 650 000 triangles and 148 draws. The 368 tests pass.

**Not tested:** a weak laptop. Hank, SD's hen sounds come from the coop only, not from where the hens walk.

Everything is drawn from nothing; no photo and no other game's board.
