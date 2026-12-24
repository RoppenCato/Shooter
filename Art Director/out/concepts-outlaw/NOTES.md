# Three outlaws to pick from

**Picked: 1 for the gang, 2 for the wanted man** (Robin, 2026-12-24: "1 and 2 as you said. Make some variations to them so they dont all look the same when spawned random").

Virgil, AD, 2026-12-24. Robin's words: "making the enemies look more detailed" (Robin, 2026-12-24).
Three concepts, not finished figures. Everything below is mine until Robin picks.

- `sheet.jpg`: all three with their numbers: near, the face close, and far off by the bank.
- `1.jpg`, `2.jpg`, `3.jpg`: the same view of the first street at golden hour. One man at about 3.5 m, a second at about 15 m.
- `before.jpg`: the man of boxes the game has now, in the same view and the same light.

## The three

**1. Cut from planes.** A man carved like a woodcut. Every surface is one hard, flat plane with one colour. Wide hat,
long duster with a swinging skirt, the red neckerchief up over the nose, so the eyes are the whole face. The detail is in
cut pieces: lapels, buttons, watch chain, belt plate, holster, spurs. No painted picture at all.

**2. The portrait.** A man you would know again. A sculpted and painted face: brow, cheekbones, stubble, a big
moustache. Shirt with rolled sleeves and garters, a striped waistcoat, a belt of cartridges, hands with fingers. Smooth
shapes with a painted picture over them: folds, seams, dust on the knees.

**3. Rags and leather.** An old, lean man in layers. Drooping hat, long grey hair and beard, a striped poncho torn into
strips, a ragged coat under it, a bandolier, a wrapped rifle on his back. The detail is in the outline.

## The numbers

| | 1 | 2 | 3 | now |
|---|---|---|---|---|
| Triangles | 4 440 | 7 856 | 8 948 | 252 |
| Things to draw per man | 2 | 2 | 2 | 17 |
| Painted pictures (1024 px) | none | 2 | 1 | none |
| Height with the hat | 1.79 m | 1.79 m | 1.85 m | 1.87 m |

The ceiling for a man near by is 9 000 triangles (Wade, GD, 2026-12-24), so all three fit; far off a lighter copy of about 2 000 takes his place.

## Which I would pick

**Number 1.** It fits the look Robin picked best (big flat shapes, hard edges). It reads best far off: the coat, the hat
and the red are three clear shapes. It is the lightest, and it is easy to make many different men from it with other
hats, coats and colours. The price: he has less of a face than 2.

2 has the most detail close up and the best face, but far off he is the plainest. 3 has the strongest outline, but he
is the dearest, and the hardest to move: every strip has to swing.

## What is still weak

- 1: the eyes look a little sleepy. The folds on the sleeves are a bit even.
- 2: the left hand is stiff and half open. The back of the waistcoat goes nearly black in the shade.
- 3: the poncho makes the lean man broad from the front. The face is dark under the hat. A thin edge of cloth shows over
  the raised arm. The back of the coat goes nearly black in the shade.

## What was not tested

- Not in the game. These are stage pictures. The view is narrower than the game's (44 degrees), so he looks larger than
  he would at that distance in play, and the shadows are finer than the game's.
- The frame rate, with one man or with many.
- Dusk, night and noon. Only golden hour.
- No bones and no motion. The limbs are built from joints so bones can go in, but nobody has bent them yet.
- There are no `.glb` files yet; the men are built by code in the stage.

## Where it comes from

All of it is the studio's own. The hands are the studio's sculpted hand from the six-shooter, thinned in Blender.
Nothing from outside, nothing from another game or a film.

To make a picture again: `node tools/shot.js "stage/outlaw.html?man=1"` (0 to 3; add `&view=face` or `&view=round`),
then `python tools/outlaw-sheet.py`. The builders are `stage\lib\outlaw-*.js`.
