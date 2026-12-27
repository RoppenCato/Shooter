# The outlaws: the gang, dealt at random, and the wanted man

Virgil, AD, 2026-12-24. For Wade, GD to put in the game.

Robin, 2026-12-24: "making the enemies look more detailed"; then, of the three stills: "1 and 2 as you said. Make some
variations to them so they dont all look the same when spawned random". So number 1 (cut from planes) is the gang and
number 2 (the portrait) is the wanted man. What the variations are, and how they move, is mine.

## New, 2026-12-27: Abel Marten, the trapper of Silver Stair

The seventh wanted man; the name, the place and the fight are Wade, GD's, the look is mine. Picture: `marten.jpg`.

White on white, so that he can be gone in the snow, and dark or red where you must find him again: a coat of white pelts in nine
rows to his shins, dark fur where it closes, pegs of horn; a grey wolf's skin over his head and shoulders, its ears up, its teeth
over his brow; two snowshoes crossed on his back; two traps on chains at his belt, which swing with the coat; bound hide boots; frost
in a black beard; and one red scarf, the only red on him. His rifle is new, `sharps`: one round, a long eight-sided barrel, a brass
glass on top, wet hide wound round its wrist.

- `wanted\marten.glb`, 0.94 MB, fetched when his level starts like the others. 13 460 triangles near, 4 952 far. His rifle is in the
  same file, so `outlaws.glb` has not changed.
- **His file asks for his id `marten`**, as `silver-stair.js` has it. Nothing to change on your side but the copy.
- **Two moves of his own**, played by the words your rules already say: `reload` (1.7 s, a long gun's: the lever down at 0.17 of it, a
  round out of the belt, in at 0.62, the lever slapped shut at 0.80) and `whirl` (0.55 s: down and away, round with the arm thrown up at
  0.62, low at the end; the coat stands out round him).
- **To copy:** `figures.js`, `outlaws.js`, `gang-motion.js`, `gang-acts.js`, `wanted\marten.glb`; and `..\menu\men\marten.webp`, his engraved
  picture for the bills.
- Seen in the game, in a copy with your newest files: a whole fight, he sees you, aims, fires, loads, fires, whirls, and is gone with a trap
  where he stood; 7, 12 and 15 m off, in sun and shade, in his den; in the stage walking, running, shot down (the wolf comes off his head).
- Not tested: a slow line; a weak laptop; your tests with these files.

## New, 2026-12-27: six wanted men, one for each level

Robin: "add a boss to each level that you can find deep in the level somewhere." Names, places and ids are Wade, GD's; the looks are
mine. Told apart by their outline first, in the dark and at thirty metres; then by colour. Picture: `wanted.jpg`.

| id in the level | who | what he is |
|---|---|---|
| `boss` | Josiah Crane, Bitter Wells | the portrait Robin picked, unchanged: hat, long moustache, red neckerchief, waistcoat |
| `varn` | Silas Varn, Lantern Gulch | an old hermit: grey beard and long hair, a striped blanket, a miner's lit candle on his hat, a lit lantern at his hip |
| `hollis` | Slim Hollis, the noon train | a pale dust coat to the ankles with a cape, a bowler with goggles |
| `rook` | Colonel Rook, the Canyon Queen | a plum coat with gold epaulettes and two rows of buttons, a sash, a sabre, a plume. Of no real army |
| `shrike` | Ezra Shrike, Amber Lake | as wide as a door: a leather apron, bare arms, a red beard, a cooper's mallet |
| `quill` | Ambrose Quill, the paper circus | the clown (Robin, 2026-12-27: "Like the one in the circus can be a clown"): white painted face, black diamonds over the eyes, a wide toothed grin, a red nose, teal hair in two horns, a tiny tilted top hat with a daisy, a great ruff, balloon breeches, hooped stockings, long gold shoes. Of the ringmaster he keeps the red tail coat with gold, the waistcoat and the whip. Mine |

- **Each man is a file of his own**, `wanted\<name>.glb`, 0.33 to 0.78 MB (more than the 0.2 I said: they have 8 000 to 13 500
  triangles near, 3 500 to 4 400 far off; the clown is the big one, one of them in a level). It is fetched when his level starts. `outlaws.glb` is now 0.77 MB
  instead of 1.77: **the first load is 1 MB lighter.**
- `figures.reset(probe, seed, level.enemies)` asks for his file; `figures.waiting()` is true until it is here. The two lines in
  `view\view.js` that use them are in `..\star\game.patch`; the level then waits behind your dark cloth.
- **The clown's doubles follow him:** `card-quill` in `..\circus\models\prints.bin` and `prints.webp` is the clown now, same size, same hit
  place, same moves (the head, the gun arm, the waving arm). Copy those two with his file. The ringmaster on the gate and in the ring
  stays: that is the face Ambrose Quill shows outside (mine). Seen in the game: among his doubles on the stage, from 14 and 30 m, and at
  all six of his posts in the crooked house.
- If his file cannot be read he wears the plain gunman's clothes and the level goes on. An id that is not in the table: Crane.
- One body, one height, the same motion: where a ball hits him is as before. Coats, hat and the smith's girth are picture only.
- What shines on a man (a candle's flame, a lantern's glass) is a new paint, `glow`; and close to a fire no man burns white any more
  (`gang-dress.js`): Slim Hollis stands before the open firebox.
- **To copy:** all the `.js` files, `outlaws.glb` and the folder `wanted\`.
- Seen: all six in their own rooms in the game, walking, running, shot down (in the stage), Ambrose Quill in the maze's mirrors, and
  Silas Varn's file taken away on purpose (a plain gunman stood there and the level ran). Your 276 tests pass with it in.
- Not tested: a slow line; the frame time with a wanted man in the picture; a weak laptop.

## What is here

- `outlaws.glb` (0.77 MB): 32 pieces of clothing and body, each in a full and a light shape; three guns. The wanted men are in
  `wanted\`, each with his own picture. Shapes only: the bones and the motion are code.
- `figures.js`: **made to be laid over `src\view\figures.js`**. The same doors (`reset`, `lies`, `struck`, `sync`), and two
  new ones (`muzzle`, `on`). It reads the enemies as the rules have them and changes nothing in them.
- `outlaws.js` (reads the file, makes the men), `gang-dress.js` (who wears what, and the paint), `gang-motion.js` (walk,
  aim, shoot, flinch, fall), `gang-lie.js` (where he comes to lie), `gang-rig.js` (the bones), `gang-frame.js` (small sums they share). Only three.js is needed.
- `outlaws.json`: bones, colours by place, kinds, falls, triangles.
- `gang.jpg` (two gangs, dealt at random), `in-the-game.jpg` (the running game: by day, on a porch, in a room, dusk,
  night, and a headshot). `outlaws.mp4`: the film Robin has. Not in git.

## The variations

Five shapes of hat, two faces, six skins, masks, scarves, beards and moustaches; a long coat, a short coat, a blanket, a
waistcoat or a shirt; boots or long trousers, chaps, belts, bandoliers; six or seven colours of most things; and the
build: girth, belly, a little height. Dealt like
cards: a hat, a coat or a scarf comes back only when the others have been used, so men of one gang differ. What tells
the kinds apart is the gun and how it is held, never a colour. The wanted men are not dealt: see the table above.

## This instead: motion as code, not clips

You asked for clips in the `.glb`. The men move by live code instead (mine), because:

- **The feet never slide.** The step is worked out from how far he really went, forwards, sideways or back, at any speed.
- **The gun points where he aims**, up at a roof or down a stair, also while he walks.
- **No two men are in step**, and no two hold the six-shooter quite alike.
- A shot, a flinch and a fall start from the pose he is in, at once. Nothing waits for a clip.

Your lengths are kept: hurt 0.25 s; down after 0.45 s (shot in the chest), 0.55 (low), 0.52 (shoulder). The two headshot
falls are their own: 0.56 and 0.66 s.

## How the game uses it

1. Copy the seven `.js` files and `outlaws.glb` side by side. `figures.js` asks for `./outlaws.glb` by
   `new URL('./outlaws.glb', import.meta.url)`; change that one line if the file lives elsewhere.
2. Wait for `ready` (a promise) before the level opens. Until then nobody is drawn.
3. `makeFigures(scene, null, { ground })`. **`ground(x, y, z)`: the height of what lies under that place, or null.** Your
   ray, straight down. With it a hat lands on the porch, the step or the street. Without it everything lands at the
   height of the man's own feet, and by a porch's edge a hat would hang in the air.
4. `figures.reset(probe, seed)`. The seed deals the gang: the same seed, the same men. For Robin's "spawned random" give a
   new one each time a level starts; for a test, a fixed one.
5. **Their fire as thrown paint** (your question 4: yes, with these men). At an enemy's shot:
   `thrown.shot({ from: figures.muzzle(id), dir, to, big })`, `big` 0.85 for the six-shooter, 1.1 the rifle, 1.3 the
   sawn-off. Take out his old flash, smoke and streak. `muzzle` gives null for a dead man.
6. `figures.on = (what, at, id) => {}`: his `'hat'`, his `'gun'` or he himself (`'down'`) meets the ground, and where.
   For Hank, SD: `at` lets the game tell dirt from boards.
   **Added the same day, at Hank, SD's question: `'step'`**, each time a boot comes down while he walks or runs, with a
   fourth word, `speed` (metres a second): `(what, at, id, speed)`. Nobody standing or falling makes one. Only
   `gang-motion.js`, `outlaws.js` and `figures.js` changed, and nothing in the picture.
7. A hit on the head that does not kill also goes through `struck`: he flinches with the head and stays up.

## Where a dead man lies (added the same day, after Wade, GD's try at the edges)

Before he falls he looks round with the same `ground` the hats use; nothing new is asked of the game.

- **Near a high edge** (a drop of more than 1.2 m within a metre of him: a roof, a balcony) **he goes over it, down to the
  street**: a step, folded over the shot, then nothing under him. Always when he has no room to lie where he is; else
  most times (17 in 20) when the edge is close. Mine. From the hotel's porch roof (3 m) he is down after 1.14 s.
- **Else he finds room**: if the fall he would take ends in a wall, over a low edge or on a step, he turns, staggers up to
  0.7 m or falls another way, whichever is nearest to the fall he had. On a slope or a stair he lies along it.
- His hat and his gun fly from where he was struck, whatever becomes of him, and no longer through a wall.
- `lies(e)` gives the place he fell to, also when that is the street. `figures.on('down', at, id, speed)`: only after a
  fall over an edge there is a `speed`, metres a second as he meets the ground (7.7 from that roof).
- `late` in `struck`: you were right, it counted the hold twice. Now the dark is counted in; true or false gives the same.
- Two faults of mine put right with it: a hat fallen lower than the man was pressed flat at the height of his feet (the
  ring on the wall in your picture 35), and the lower half of a dropped gun too.

**Measured**, 3 000 deaths at random places in both levels, on the ground, porches and roofs: bodies floating or sunk by
more than 0.22 m, 69 before, 0 after; a part of him in a wall, 87 before, 2 after. The looking takes 0.05 ms for a death,
1.2 ms at the longest. On open ground every fall is as it was, to the moment.

**A fault in the first copy (dc8f0af), mended the same day in `gang-lie.js`:** a man killed at a run in a tight corner could
stop the picture with an error: the search passed on a place with no numbers in it. Rare, but every
frame after it failed too. Counted at tight places in both levels: at 3 metres a second none in 66 420 deaths, at 4 it was
216 (the fastest man runs 3.4), at 5 it was 3 137. After the mending none at any speed. And in 2.1 million deaths at random
places: no error, 1 in 1 200 with a part of him in a wall.

 `roof-fall.jpg`; `roof-fall.mp4` is the
film Robin has, from the running game: two at full speed, the third four times slower. Not in git.

## The numbers

| | near | past 24 m |
|---|---|---|
| a man of the gang | 3 700 to 4 450 triangles | 1 800 to 2 150 |
| a wanted man | 7 374 to 7 570 | about 2 270 |
| his gun | 310 to 482 | the same |

- 27 bones, at most 4 a point, no finger bones. Two draws a man (himself, his gun). Past 45 m he moves every second frame.
- Metres, y up, front +z, the origin between the feet. A man of the gang has no picture at all, only colours on his planes;
  a wanted man has one of 1024.
- **The cost, measured in the running game on Robin's PC, 1280 by 720, all ten men of Bitter Wells drawn:** drawing them
  adds 0.2 ms a frame, moving them 0.1 ms (all ten running, in a fight). Not measured on a laptop without a graphics card.
- Making ten men takes 23 ms, once, at the first frame of a level.
- **The heads fit your head zone** (1.45 to 1.76 m over the ground, 0.15 to each side). Measured over eight men of each
  kind, standing, ready, aiming, running and stepping aside: every face is inside it but for the chin, by 3 cm at
  most when he stands or aims, 8 cm at the lowest of a run. Hats stand out above it. So their heights differ by little: more would need a zone per man.

## The moments, for the sound

Seconds after the shot, on level ground, the hold not counted (add 0.07 for a headshot, 0.035 for a kill):

| | he is down | his gun lands | his hat lands |
|---|---|---|---|
| in the chest | 0.45 | 0.90 | 0.87 |
| low | 0.53 | 0.83 | 0.95 |
| in the shoulder | 0.52 | 0.83 | 0.95 |
| in the head, he drops like a post | 0.62 | 1.00 | 1.40 |
| in the head, his strings are cut | 0.72 | 0.73 | 1.47 |

They change a little from man to man; `figures.on` tells the true moment.

A boot comes down every 0.44 s at a walk (1.4 m a second), every 0.31 s at 3 m a second, every 0.28 s stepping aside at
1.5; the wanted man a tenth slower. The sign comes with the heel; the foot stands still 0.02 to 0.03 s after.
`film-moments.json` has every step, shot, hit and landing of the film, in its own seconds (`far`: metres from the eye).

## Tested and not tested

- In the running game, laid over it from outside (`tools\game-shot.js --men`; no file of the game touched): standing,
  noticing, aiming, a headshot that kills, a headshot on the wanted man that does not, day, noon, dusk and night, a porch,
  a room; the first three men of Lantern Gulch at night, one of them killed. No errors on the page.
- In the stage: all five falls, walk, run, all three guns, and the film's nine scenes from the very `outlaws.glb` delivered here.
- In the running game with real shots: three men shot at the hotel roof's edge, one at a run; and put there by hand, men
  dying at a porch's edge and by a wall.
- At night in Lantern Gulch: four men put at the ledges' edges, all over and down.
- **Not tested:** a stair (the levels have none yet); a body meeting a thing that can be
  moved (a crate, a barrel: `ground` does not see those); the weakest laptop.

Everything is made by our own code. Nothing from outside.

**2026-12-27, the wanted men's own moves** (`gang-acts.js`, `gang-things.js`): see `out\boss-fights\NOTES.md`.

## Made again

```
node tools/shot.js "stage/outlaws-export.html"                    outlaws.glb and outlaws.json
node tools/shot.js "stage/gang-film.html?film=1&scene=0,1,2,3"    the film's frames (also 4,5,6,7,8), into work\gang\film\
node tools/shot.js "stage/gang-film.html?moments=1"               film-moments.json
node tools/shot.js "stage/gang-live.html"                         the men alive in the street
node tools/game-shot.js "..." --men                               the running game with these men in it
```

## The prisoners (2026-12-24, with the houses)

Robin: "a prison with prisoners behind bars". A new kind, `prisoner`: county stripes, bareheaded or in a cap, no gun, no
belt; four ways of standing with empty hands (hanging, folded, at the waist, behind the back). `figures.js` tells him two things more:
`near` (you stand within 6.5 m: he holds up open hands) and `fear` (from `e.fear`: he goes down, arms over his head).
Shot, he falls as the others do, with no gun and no hat to fly. Six new pieces in `outlaws.glb`. The gang is dealt as before.

**2026-12-26, for the light (look 1.3):** `gang-dress.js` alone changed. A man under a cloud's shade stands in shadow, and one seen against the sun or the moon has a bright edge. It works without look 1.3 too: then neither shows. Virgil, AD.

## Pulled off his feet, and up again (2026-12-27)

Asked for by Wade, GD, for the lasso and the heavy revolver's blow (Robin, 2026-12-27: "Do dynamite, lasso, six-shooters and a small pistol").
How he falls and rises is mine. `off-his-feet.mp4` shows both; `off-his-feet.jpg` is the running game.

- **The rope** takes him by the waist: his arms fly up, he pitches on his face towards you, is dragged with dust behind him, lies, shakes his head,
  gets a knee under him and stands. **The blow** knocks him on his back; he sits up, rolls to one side and stands.
- He is standing again as `e.down` runs out: the getting up takes the last 0.95 seconds, the same as Hank, SD's sound for it.
- Shot as he lies, he dies where he lies. Shot while getting up, he drops from there.
- A long gun lies on the ground beside his hand while he is down. He lies along the slope he is on, and turns to where there is room.

**For the game**

- Copy `gang-down.js` (new) and the changed `figures.js`, `outlaws.js`, `gang-motion.js`, `gang-rig.js`, `gang-lie.js`. No model changed.
- **Take out your own `lay(g)` in `src\view\view.js`** (the tipping from outside), or he is turned twice.
- `figures.js` reads `e.down`, `e.downLen` and `e.dragV` (over 0: the rope; else the blow). His middle lies on `e.x`, `e.z`, so your low shape for a man lying fits.
- `figures.waist(id)` gives where the rope goes round him: `{ at: [x, y, z], q: [x, y, z, w] }`, or null. The loop lies across the y of `q`.
- `figures.on` says two things more: `'fell'` (he hits the ground) and `'drag'` (every half metre, with his speed). For dust; your `'step'` puff would do.

**Looked at:** three kinds of men, the rope and the blow, from the side, from the front and from the player's eyes; a drag of six metres; shot lying and shot rising;
in the running game the gunman roped and the rifleman struck, in Bitter Wells. **Not tested:** on a stair; `waist(id)` in the running game; the dust in the running game; the weakest laptop.
