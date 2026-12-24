# The horses

Virgil, AD, 2026-12-24. Robin, 2026-12-24: "Make horses that can stand a little bit of everywhere it makes sense,
outside salons etc."

![the horses](horses.jpg)

`horses.mp4` (not in git) is 14 seconds of them in the running game: calm at the saloon, a shot at the store, the hotel.

## What it is

A horse in the game's look: flat planes, light in clean steps. Twelve of them stand in Bitter Wells, no two alike.

- **The coat** is dealt like cards: bay, dark bay, chestnut, sorrel, black, buckskin, palomino, grey, dun, some with
  white patches; white on the face and the legs. Two side by side are never of the same kind.
- **What he wears** goes by the place. Tied at a rail: a saddle, a bridle, a blanket, and now and then a bedroll, saddle
  bags, a rifle, a rope, a canteen. Loose: a halter only.
- **He lives.** He breathes, shifts his weight, rests a hind leg, swings his tail, turns an ear, stamps, paws, dozes. At
  a trough he drinks, at the hay he eats. Come close and he lifts his head and looks at you; after a while he has seen
  enough. The rope hangs from his bridle and goes tight when he pulls.
- **He is afraid of guns.** A shot nearby throws his head up and his ears back, he pulls against the rope, and very
  near he comes up off his forefeet. Each has his own nerve: no two start or land together. Then he needs a while to be calm again.

All of this is mine, for Robin to judge.

## The files

| file | what |
|---|---|
| `horses.glb` | the shapes, 418 KB: 15 pieces, each near and far. No picture in it: the colours are worked out in code |
| `horses.json` | the numbers: size, bones, colour slots, coats, triangles |
| `horses.js` | the door: `makeHorses({ file })`, then `build(level, { sky })` |
| `coat.js`, `rig.js`, `motion.js` | the coats and the paint; the bones; how he moves |
| `view.patch` | the wiring, as I have it in my own copy of the game |

## The numbers

- 1.50 m at the withers, 2.3 m long, 0.6 m wide. Metres, y up, he faces +z, the origin on the ground under his middle.
- **Triangles:** 3 664 to 3 988 dressed, 2 696 bare; 894 to 1 194 from 28 m (your limits: 4 000 and 1 200).
- **Draws:** the whole herd of twelve costs 16 to 22 with its shadows (your limit: 30). One material. All ropes are one
  draw. 22 000 to 34 000 triangles a frame. On Robin's PC no difference in time that I could measure (2.6 to 3.2 ms a
  frame with or without).
- Past 40 m a horse is moved every third frame only.

## How the game uses it (for Wade, GD)

1. Copy the folder to `assets/models/horses/`.
2. In the game's folder: `patch -p1 < "../Art Director/out/horses/view.patch"`. Tried dry on 2d21163: clean. It touches
   `src/view/view.js` (load, build, update, dispose, who is struck, an outlaw's shot), `src/view/world.js` (the stand-in
   goes) and `src/data/levels/bitter-wells.js` (the list, and one more hitching rail by the freight office). The plain
   `horse` in `src/view/props.js` is then used by nothing.
3. `herd.struck(id, dir)`: a ball in that horse. `herd.heard(x, y, z, r)`: a shot that `game.noise` does not tell of (an
   outlaw's). The player's shots it reads from `game.noise` itself.
4. A horse stands to drink or eat by himself when a `trough` or a `hay` is within 0.8 m of a point 1.5 m before him.

## For the ear (Hank, SD)

`herd.on = (what, [x, y, z], strength, id) => {}` is called at the moment itself:

| what | when | strength |
|---|---|---|
| `stamp` | a forefoot put down hard; lighter when he paws | 1, or 0.5 |
| `step` | a hoof set down: shifting his feet, or landing from his fright | 0.35 to 1 |
| `snort` | he nods and blows; or a fright, as his head comes up (0.2 to 0.35 s after the shot) | 0.4, or how near the shot was |
| `pull` | his weight comes on the rope and the rail (0.25 to 0.4 s after the shot) | how near the shot was |
| `rear` | he comes up off his forefeet (not every frightened horse does) | how near the shot was |
| `chew` | he starts a bout at the hay | 1 |
| `drink` | he starts a bout at the trough | 1 |

`film-moments.json` has every moment of `horses.mp4`, in seconds from its start.

One shot frightens the whole street, so up to twelve horses snort in the same moment. Play the nearest one or two only. A frightened horse tells at most one hoof in 0.9 s,
and the rope once in 4 s.

## The places in Bitter Wells

Two at the saloon's rail and one at its trough; two at the store; one at the bank; two before the hotel; one inside the
livery, the first thing you see; two in the corral, one drinking and one at the hay; one by the freight office.

## Tried

- The game's own tests with the list in: 158 of 158 pass, and the bot finds its way through the town on every seed.
- In the running game by day, at dusk and at night, near and far, 1920 by 1080.
- A ball in a horse: the right one is told, and he rears.
- The motion in numbers (`tools\horse-check.mjs`, 200 seconds of each of six cases): no bad numbers, no hoof under the
  ground, no jump. It found two jumps on the first frame of a fright, in the tail and the head; both are gone. The list of moments then showed all twelve rearing on the same
  frame; that is gone too.

## Not tried, and open

- **A weak laptop.** Not measured.
- **The sounds:** the four moments are called; nothing listens yet.
- **Can a horse be hurt?** Robin's to say (the brief's open question 14). Until then he starts, and that is all.
- In a hard fright his body leans up to 0.2 m out of the boxes that stop men and balls.

## Where it comes from

All our own work, sculpted in code (`stage\lib\horse\`) and thinned in Blender. The proportions were measured from a
public domain plate, M. H. Hayes, *Points of the Horse*, frontispiece (Wikimedia Commons); no picture of it is used.

To make it again: `node tools/horse-net.mjs`, `node tools/blender.js tools/horse-thin.py -- 1390 480`,
`node tools/shot.js "stage/horses-export.html" --wait 60`.
