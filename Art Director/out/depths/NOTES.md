# The stone under All Souls

Virgil, AD, 2026-12-28. Robin: "Focus on the cemetary level should be dark and scary. Good crypts and big dungeon." Fourth on Wade, GD's list: "walls and floors are one stone everywhere.
A second stone or a worn floor for the dungeon would tell the two depths apart." How it looks is **mine** until Robin has judged it. `before-after.jpg`.
Robin has not picked one of the three looks for All Souls: nothing here belongs to only one of them.

**The deeper he goes, the older and the worse.**

- **The crypts and the cathedral** keep the cut stone they had.
- **The upper dungeon**: long old stones in crumbling courses, and flags worn hollow by feet. Roots hang through the vaults.
- **The lower dungeon**: field stones of every shape in black mortar, wet, green in the joints; cobbles trodden into mud; drops of lime from the roof; moss at the foot of the walls; black
  water on the floor. In the great hall the old stone goes over into the newer one above it, so one sees how it was built on.
- **What was left there**: webs in the corners, slime down the walls, soot over the candles, black hands along a dark passage. Days scratched in the cells. And words: "He counts us at
  night", "I was not dead yet" over the bones in the shut cell, "Keep the light", "Give me back my ring", four names in the chapel of bones, "Listen for the lid" before the long stair
  (that one is a hint for Pell's fight). The words are mine; Robin may strike any of them. The names on the wall (Sarah, Tom Reece) are nobody in `docs\names.md`.

## How the game uses it

- `models\souls\` (`depths.js`, five `.webp`, `marks.json`) to `assets\models\souls\`.
- `game.patch`: `src\view\world.js` only, made on 732c335: the imports, and `faceDepths(...)` just before `souls.finish(batch.build(mats), lamps)`.
- It goes through the batch's list `stone`, finds every triangle that is a wall, a floor or a roof of a room in `land.caves`, and gives it the stone of its depth. Pillars, ribs, slabs and
  shelves keep the cut stone, without the night's cold tint. **No data of yours changes, and nothing stops a man or a ball.** A new room gets its stone by itself; a moved wall too.
- The words stand near the places in `WORDS`, on the nearest wall with room for them. `depths.js` gives back where they ended (`words`).
- The pictures are fetched in this level only.

## Numbers

| | before | after |
|---|---|---|
| the hall under the founders' stair (the hill is drawn too), thousands of triangles / draws | 801 / 381 | 834 / 437 |
| the chapel of bones | 221 / 172 | 249 / 180 |
| the cells | 231 / 289 | 260 / 305 |
| the great hall | 238 / 269 | 265 / 277 |

26 000 triangles new in the whole dungeon, most of them roots. Five pictures, 170 KB together. The draws go up and down with the men; the stone itself adds six at most below ground.

**Tested** in a copy of the game: the build; 188 tests (level, purity, dressing, graves, drawn); about 25 views. **Not tested:** a weak laptop; the whole test run; every room.

**Also in this commit:** Low Water's boarding house is Mrs. Haskell's now (`out\low-water\models\low\low.webp`; `low.json` is as it was).

Everything is painted by code here (`stage\lib\souls\paint.js`, `stage\depths-sheet.html`); nothing is from outside.
