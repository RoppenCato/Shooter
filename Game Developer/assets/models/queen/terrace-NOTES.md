# The terrace behind the Canyon Queen

Virgil, AD, 2026-12-29. Drop 15 on Wade, GD's list. Robin, 2026-12-28: "Go through the levels one by one and see what improvements you can
make to the art and layouts." Robin, 2026-12-24: "Make sure its not so square and empty. It should feel immersive". The back yard was bare
earth from the house to the rim. All of it is **mine** until Robin has judged it.

`before-after.jpg`: before on the left, now on the right, the same places through the player's own eyes.

## What is there now

A grand hotel's garden that nobody keeps any more.

- **The rim walk:** big flagstones along the canyon, a border of lavender and white flowers under the wall, stone urns and lit lanterns on it,
  three stone benches, and a brass telescope that looks at the far side.
- **The kitchen garden**, west: seven beds behind planks with cabbages, onions in flower, pumpkins, beans on poles, salad gone to seed,
  sunflowers and herbs; two glass frames; a scarecrow in a porter's old coat and cap, with a crow on his arm.
- **The cactus garden** round your red rock, a **sundial** in a round flower bed, and the ladies' **archery lawn**, east: two straw butts with
  arrows in them, a bow on the bench. There is no red ring on the butts: red stays blood and neckerchiefs.
- **The drives** are pale gravel with whitewashed stones along them. **The court** between the wings has grass, browning, and lavender at the fence.

## How the game uses it

1. `models/queen/{beds,court,terrace,queen}.js` to `assets/models/queen/`. `beds.js` and `terrace.js` are new. `court.js` is the forecourt as it was;
   its tools moved to `beds.js`, which both gardens use. No other file changes.
2. **What should stop a man** (eleven boxes; you said you would put them in). On the terrace, `y: TOP`. I tried them in my copy as below, with
   `how: 'hid'`, in `canyon-queen.js` beside `court`. The same list is `SOLID` in `terrace.js`.

```js
const TERRACE = [
  [-13.4, -80.95, 1.7, 0.48, 0.5, 'stone'], [13.6, -80.95, 1.7, 0.48, 0.5, 'stone'], [25.3, -80.95, 1.7, 0.48, 0.5, 'stone'], // the benches
  [38.4, -57.0, 0.5, 0.46, 1.7, 'wood'], // the archers' bench
  [-25.05, -79.925, 1.7, 0.4, 0.95, 'wood'], [-25.05, -78.525, 1.7, 0.4, 0.95, 'wood'], // the glass frames
  [32.5, -76.3, 1.24, 1.55, 0.3, 'wood'], [35.6, -76.4, 1.24, 1.55, 0.3, 'wood'], // the butts: the only real cover here
  [10.7, -78.4, 0.44, 1.0, 0.44, 'stone'], [-8.7, -83.2, 0.5, 1.3, 0.5, 'wood'], [-16.3, -77.95, 0.3, 1.8, 0.3, 'wood'], // sundial, telescope, scarecrow
].map(([x, z, w, h, d, mat]) => ({ at: [x, z], size: [w, h, d], y: TOP, mat, how: 'hid' }));
```

Without them nothing breaks; he only walks through these things. Everything else is flat, soft or as thin as a stick, and nothing green is
higher than a man's hip except the beans and the sunflowers, which one sees through.

## Numbers

About 43 000 triangles in all, no new picture, no download worth naming (about 50 KB of code before it is packed). Thousands of triangles, before and now:

| Where he stands | Before | Now |
| --- | --- | --- |
| The front balcony's room (-0.6, -53.3), looking south | 891 | **890** |
| The front balcony (0, -28.5), looking south | 694 | 699 |
| The yard, west, looking east (-20, -72) | 531 | 570 |
| The yard, east, looking west (24, -70) | 573 | 607 |

To keep it out of the balcony's view the garden is cut in pieces, and what is behind his back is not drawn.

## Tested

Your 567 tests and the build pass with these files and the eleven boxes in my copy, on d63569d. Looked at from twenty places in the running
game. The forecourt looks as it did.

## Not tested, open

- A laptop without a graphics card; the low picture setting; a fight out there; whether a man walks round the boxes when he hunts (the tests pass).
- The yard lies in the house's shade at this hour, so the colours are quiet. The lanterns on the wall are painted light, not lamps of the game.
- Steps on the flagstones and the gravel still sound like earth. For you and Hank, SD, if you want it: the walk is the band z -83.4 to -81.5, x -29 to 29.
- Bullet marks: the ground's paint is transparent, so a shot marks the earth under it. The flags and stones are the groups `queen:terrace-west` and
  `queen:terrace-east`.

Everything is made here; nothing comes from outside.
