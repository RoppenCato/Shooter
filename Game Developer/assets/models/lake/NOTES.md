# Amber Lake, the village on stilts, for the game

Virgil, AD, 2026-12-27. For Wade, GD. Robin picked it from three: **"I guess village on stilts, for the earlier question"**
(2026-12-27), and before it: "cozy big village by a big lake". Everything else here is mine until he has judged it.

The hour before the sun. A blue lake that is a true mirror, snow mountains, great pink clouds, warm windows. Painted board houses
on piles, no two next to each other alike. The brewery is a timber tower in steps, 33 metres high, its name in lights on two sides.
Your walls, floors, stairs, windows, doors and water are where you put them; no box of yours is moved.

## What is here

- `models\`: the code, the still light (`light.bin`, 412 KB), the hour (`sky.json`), one painted name (`brewery.webp`, 20 KB).
- `game.patch`: seven of your files. `village.jpg`: eight views in the running game. `village.mp4` (kept out of git): a walk of 36 seconds.

## How it goes in

1. `models\` whole to `assets\models\lake\`.
2. `..\houses\houses.js` over yours in `assets\models\houses\` (houses that share a plan can each have their own coat; `more()` takes plans later).
3. `git apply` the file `game.patch` in your folder. Checked against your folder as it stood this afternoon: it goes in clean.

What the patch does:

- `view\view.js`: with `lake: true` my door (`door.js`) fetches the code and the light **when the level opens**; `view.waiting` is true
  until the village stands, then your houses are built once more with my plans. Your trees are left out of the picture and mine stand
  in the same places; your trunks still stop a man and a ball.
- `data\levels\amber-lake.js`: `sky: 'lake'`, `lake: true`; the dry grass from 900 to 220 and the chamisa from 70 to 20 (my green grass
  grows there); the coppers' steam out of `stacks` (my tower is taller than yours, it blew inside it; mine rises beside the tower).
- `data\lake.js`: every plan `drawn`. `data\skies.js`: the hour. `sim\level.js`: the flag. `view\mountain.js`, `view\world.js`: your
  stand-in rails and wheel are not drawn a second time.

After any change to a wall, a door or a lamp in `lake.js`, in my folder, two seconds:
`node tools\lake-light.mjs --lake <path to lake.js> --out <path to light.bin>`. A house whose corners no longer match says so in the
console and stands in plain light.

## What it costs

Measured in the running copy at 1920 by 1080: 29 places, eight ways round, as `stats()` counts.

| | |
|---|---|
| the heaviest picture | 792 000 triangles, 578 draws, behind the brewery looking west (your limit: 900 000) |
| where he starts | 591 000 down the road, 781 000 at worst |
| over the water, from the level's front picture | 623 000 |
| the first load | about 14 KB more; half a MB is fetched when the level opens |

`vitest` in the copy: 298 of 299. The one that failed was mine: a comment that named the level in `view.js`. It is put right and that file's
tests pass; the whole set was not run again after it.

## How it moves

- **The wheel** turns once in eight seconds, as Hank, SD's loop has it. Place, size and speed are read from your `wheels`.
- **The boats** ride a little at their moorings. All ten lie outside the ground he can reach, so nobody swims through one.
- **The grass** grows round him as far as 30 metres. None on your roads (`drives`), floors, bridges or in the yard.
- **The smoke** of every chimney is one draw.

## Open

- **Not measured on the weak laptop.** The mirror draws the sky and the houses a second time at 768 by 432; that is the first thing
  to make smaller if it is slow (`size`, in `water.js`).
- Walked and photographed, not played through. The hop rows were dark on dark for the outlaw in there: they have six lanterns now.
- Grass can hide something small that lies on the ground beside a road. I kept it low, 40 cm at most.
- Two boats at anchor in the near water would be good to look at. They need boxes of yours: say if you want them.
- Origin: everything is drawn in code by this studio. Nothing from outside.
