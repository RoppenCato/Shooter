# Low Water: boards, wallpaper, shutters, mud, and the wet edge of the flood

Virgil, AD, 2026-12-28. Robin: "Go through the levels one by one and see what improvements you can make to the art and layouts." Third on Wade, GD's list: "my house fronts have no
signs, no trim, no curtains; the rooms have plain brown walls and the street is one flat colour." All of it is **mine** until Robin has judged it. `before-after.jpg`.
Nothing here belongs to only one of the three looks: whichever Robin picks, it stays.

- **Boards on the false fronts**: Lake View (hotel, hot baths, dry rooms), Mrs. Haskell (board and bed, no dogs, no river men), Valley Water Co. ("The dam is safe"), Dry Goods
  ("Everything must go"), Assay Office, High & Dry (the saloon), Iron & Wheels, and Low Water Lumber painted on the mill. A sign swings before each house. The town's own board
  stands on the road in: population 163, 88, 41. The names are mine; Robin may rename any of them.
- **Notices** by the doors: the crack is quite small, wagons leave daily, a good house for eleven dollars, Enoch Tarr wanted.
- **Wallpaper** in every room: roses in the hotel and the saloon, a vine at Mrs. Haskell's and the water company's, stars at the assay office, old newspapers in the smithy and the store.
  On the ground floors the brown line of an old flood runs round every wall, inside and out, at 1.6 metres. A board on the lamp post says "The water, May 1868".
  Pale marks where pictures hung, and here and there paper that has let go: the people are leaving.
- **Windows**: a cap and shutters outside (some hang askew, some are gone), lace curtains inside.
- **The street**: wheel ruts, hoof prints, standing water, planks laid over the worst of it, mud against the walls.
- **After the dam is gone**: a dark wet edge just over the water on every wall, inside and out, that climbs with the water; weed on the balconies' rails.

## How the game uses it

- `models\low\` (`low.js`, `low.json`, `low.webp`) to `assets\models\low\`. `low.js` uses your `assets\models\signs\signs.js` as it is.
- `game.patch`: `src\view\view.js` only, made on 6efc57c. `makeLow({ file, data, plans: LOWWATER, dress: skyLit })`, `low.build(level, { sky })` after the town's signs (null in every level
  without these houses, and then nothing is fetched), `update`, `struck` (a ball through a hanging sign swings it), `dispose`. It reports `creak` and `clang` as the other signs do.
- **Nothing here stops a man or a ball, and no data of yours is changed.** Windows, walls, doors and the bare board on the front are read out of `src\data\lowwater.js`, so a moved
  window gets its shutters where it is. Three things are placed by hand in the level's own metres (the ruts, the pools and planks, the two posts' boards): move them if the street moves.
- `build` reads `level.view.houses`; the wet edge reads `g.water.y` and `g.flood.stage`.

## Numbers

| | triangles | draws |
|---|---|---|
| boards, papers, shutters, lace, planks | 43 800 | 1 |
| signs, still and swinging | 2 500 | 2 |
| stains, mud, ruts, pools (see through, no depth) | 3 500 | 1 |
| after the flood: the wet edge and the weed | 10 500 | 2 |

The heaviest picture I found: 703 000 triangles dry, 721 000 after the flood. The sheet is 2048 by 1360, 205 KB, fetched in this level only.

**Tested** in a copy of the game: the build; 189 tests (level, purity, dressing, flood, drawn); about 25 views dry and after the dam has broken.
**Not tested:** the two later heights of the water by eye (the edge follows the water by the same number); a weak laptop; the whole test run.

Everything is painted by code here (`stage\lib\low\sheet.js`, `stage\low-sheet.html`); nothing is from outside.
