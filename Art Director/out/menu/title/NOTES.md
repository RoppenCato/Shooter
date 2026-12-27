# The title board

Virgil, AD, 2026-12-27, for Wade, GD's new menu.

Robin, 2026-12-27, on the paper menu: "No that menu looks awful. Do something more clean. Wooden, western." Then, about the
town's painted signs: "Yeah better with those "signs style" i think".

![the six names](names.jpg)
![in the game's own title views](hanging.jpg)

## What it is

The town's SALOON sign, new and clean, with the game's name on it. Dark blue planks, a gold line and a thin one inside it,
gilt letters with a cream edge and a brown shade, two small ornaments at most. Seven of them:

| file | the name | the two ornaments |
|---|---|---|
| `shooter.webp` | SHOOTER | scrolls |
| `gunpowder-waltz.webp` | 1, my pick | scrolls |
| `six-feet-west.webp` | 2 | a gold line with a gem |
| `six-bad-men.webp` | 3 | stars |
| `paid-in-lead.webp` | 4 | coins |
| `bitter-wells.webp` | 5 | scrolls |
| `big-sky-bad-men.webp` | 6 | stars |

Robin has not picked a name yet. The boards, the ornaments and the names are mine, for him to judge.

## The numbers

- 1520 by 520 dots each, for 760 by 260 on a 1080 screen. Clear ground. 68 to 79 KB. Only one is loaded.
- The board itself is 1504 by 503 dots of it: 8 dots of air left and right, 5 above the crown, 12 below.
- The strip along the foot is the thickness of the wood, seen from a little below. It is in the picture.
- **Chains:** they take hold on the two shoulders, at (250, 72) and (1270, 72) dots: (125, 36) and (635, 36) on a 1080 screen.
- The shadow it throws is not in the picture. If it needs one: a hard one, down and right, no blur.

## How to make another

`stage\lib\signs\title.js` has a line for each name; `node tools/shot.js "stage/title.html"`, then `python tools/title-pack.py`.
`shop.js` has one thing more than the copy Wade, GD took: `even: 5` in a word's settings evens out the chisel in letters
over about 100 dots high. Smaller letters do not need it, and nothing else in the file changed.

## Not tested

- On Robin's phone and at 1280 by 720 in the game. In the pictures it is laid over the game's title views, not in the menu.
