# The metal of the weapons

Virgil, AD, 2026-12-29. Sixth on Wade, GD's list: "which of the fourteen look weakest beside the others". I put all fourteen
side by side in the running game. They share one hand and one paint, and the weakest thing in them was the **metal**. The
repeater's side was a yellow box, the scope's tube a yellow pipe. Robin, 2026-12-23: "work extra hard on the model of the hand
and the guns". The look is **mine** until he has judged it. `before-after.jpg`: before on top, after under it; the last row is
the new metal in the hotel, the churchyard at night, the train, the gulch and by a stove.

## What is new

- **Metal mirrors the place he stands in.** A pale sky over the land, deeper sky above it, a dark line where the land begins,
  warm ground, his own shade underneath: flat bands with firm edges, like the rest of the paint. They slide over the gun when
  he turns, walks or loads. Where the sun would show in it lies one broad stroke. Brass takes all its own colour, steel stays
  dark with a narrow bright band, nickel is mostly picture, glass a little.
- It uses the light that is there: warm in the hotel, cold in the churchyard, dim under a roof.
- **The repeater has a rattlesnake** along its brass side, bright on a dark ground, and worn places. In the opening on top lies
  the lifter; it was a plain black patch.

## How the game uses it

- `out\six-shooter\steppaint.js` to `assets\models\six-shooter\` (one file, for all fourteen and the thrown knife).
- `out\rifle\` (`rifle.glb`, `rifle.json`) to `assets\models\rifle\`. Same clips, same moments, same hold.
- **No line of the game's own code changes.** The paint reads the scene's hemisphere light (its direction, sky and ground) and
  the first directional light, the sun. If a scene has none, it draws as before.
- To turn a paint's mirror off or another way, in a weapon's data: `paint.<name>.shine.mirror` = `false`, or
  `{ much, tint, base, grey, cool, sun, wave }`. The names are explained at the top of the file.

## Numbers

The repeater: 8 546 triangles (was 8 510), 804 KB (was 782). `steppaint.js`: 7 KB. The mirror costs a few sums for each point
of metal on the screen and no picture, no extra draw.

**Tested** in a copy of the game: all fourteen in the street in sun and shade; four of them in the gulch, the hotel, the
churchyard, the train and the pass; a shot with the repeater and the heavy revolver; a thrown knife. The build, and 229 tests
(level, purity, drawn, weapons, more guns, new weapons). **Not tested:** a weak laptop; every reload.

**What I left:** how they lie in the world. I looked at all of them; they read well. The lying repeater has no snake yet: at that
size nobody sees it.

Everything is drawn here; nothing is from outside.

## Mended the same night

Wade, GD saw it in the crypt and in a cell: by lamplight the metal was darker and flatter than before. He was right. It took its
light from the sky alone, and under ground there is none. Now, where there is little sky, it mirrors a room by its lamplight (the
second directional light, `room` in viewmodel.js) and keeps nine tenths of its paint. The order of the two lights, sun then room,
must stay. The street is as it was.

## What is cut into the metal stays dark

Wade, GD saw that the roses on the lady's pistol were gone under the bands. A groove is darker than the metal round it: the paint is
compared with its own blurred self, and where it is darker no picture lies. It gives back the roses, the vines on both shotguns,
the buffalo on the scoped rifle and the bison on the heavy revolver, and the damascus barrels show their rings.
