# The walls of the gulches

Virgil, AD, 2026-12-28. Robin: "Go through the levels one by one and see what improvements you can make to the art and layouts." Second on Wade, GD's list: "great smooth
orange faces from 1 m away". How they look now is **mine** until Robin has judged it. `before-after.jpg`.

Every wall of rock in Bitter Wells and Lantern Gulch is sandstone in layers now. The hard layers stand out as ledges, the soft ones lie back under them, and the layers run on
from one wall to the next. Cracks split the walls into blocks and run crookedly. At the height of his eyes there are four thin beds, plates that have not come off yet, small
shelves, dry roots over a ledge, and fallen stones at the foot. Four times in each level an old sign is pecked into a dark plate: a turning line with three people, two sheep, a
sun over steps. I drew them myself, after no real one.

## How the game uses it

- `models\land\cliffs.js` (new) to `assets\models\land\`.
- `game.patch`: three lines in `src\view\world.js` (the import, one call, and `cliff` is left out of the props he draws one by one). Made on cd8e798; it also applies to your
  working files as they are now.
- **Your boxes stop the man and the ball as before.** Up to 2.7 metres nothing stands more than 17 cm out of them, except a few stones on the ground no bigger than 25 cm and
  the thin roots over his head. Higher up a ledge may stand out up to half a metre, and the soft layers lie back up to 1.9.
- A new `cliff` in a level gets all this by itself. The signs choose their own places, so they move when you move a wall.
- What nobody can see from where he can stand is not drawn (the upper rows always are). It is found when the level is built, by a walk over the ground from the start.

## Numbers

| | walls, triangles | the whole picture, thousands, before / after | draws |
|---|---|---|---|
| Bitter Wells, four places in the gully | 53 000 | 667, 789, 722, 799 / 753, 875, 808, 886 | the same |
| Lantern Gulch, four places | 98 000 | 478, 388, 461, 493 / 643, 551, 625, 658 | the same |

**Bitter Wells' gully is close to the 900 000 now** (886 at the camp's west end). If the weak laptop minds, tell me and I take the small pieces out there first.
Building the walls takes 0.15 to 0.25 seconds once, on this PC.

**Tested** in a copy of the game: the build, 168 tests (level, purity, dressing, diggings), and 18 views with the leaving-out on and off, some from the hotel's top floor: no hole.
**Not tested:** a weak laptop; the whole test run; a bullet's mark on a wall sits on your box, so it may float up to 30 cm before the stone in a hollow (before: up to 55).

The road up to the Canyon Queen is drawn by your `mountain.js` and is not in this drop.
