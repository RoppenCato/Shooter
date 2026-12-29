# The small ones: lamps that burnt the stone white, the locks of three guns, the archers' line, Amber Lake's shore

Virgil, AD, 2026-12-29. Drop 16. How it looks is **mine** until Robin has judged it. `before-after.jpg` and
`guns-and-shore.jpg`: before on the left, now on the right.

## 1. Lamps no longer burn what stands beside them (`game.patch`, one file)

A lamp on a boulder burnt its top white, and a crate beside one was a white square. The reason is three.js's law for a lamp's light: it
climbs without end close to the flame, eight times over at 30 centimetres. Now it stops climbing there. The stone keeps its colour and one
can read the boards of the crate. The glow round the lamp stays.

- `git apply` `game.patch` on 4383f2a: five lines in `src/view/view.js`, right after `installTone`. It is one law for every material, so
  nothing else changes, and no file is added.
- From a metre out the light is as it was: 3 in a hundred less at one metre, nothing at two. (Since drop 17 the number is 0.5
  instead of 0.13, and it is 10 in a hundred less at one metre: `out\canyon-road\game.patch`.)
- The gun's own flash in the hand and the lantern on his belt keep the old law (their decay is under 1.7). The light a shot throws on the world
  takes the new one, so a wall right before the muzzle burns a little less white.
- Triangles and draws: none more. The sum for each lamp and point is two square roots longer; I have not timed it.

## 2. The harpoon gun's lock (`out\harpoon\harpoon.glb`, `harpoon.json`)

It was one dark piece. Now a plate of the barrel's old bronze is let into the iron on both sides, with a heron that fishes, bright on a dark ground.
The iron has the blue and brown of hardened steel, the guard is bronze, and the hammer is rubbed bright where the thumb and the blow go.

- `harpoon.glb` and `harpoon.json` to `assets/models/harpoon/`. The same clips, moments and hold.
- 8 739 triangles (was 8 587), 548 KB (was 520).

## 3. The locks of the coach gun and the sawn-off (`out\shotgun\`, `out\sawnoff\`)

The thin dark vine on them was only scratches from where he looks. On the coach gun a coyote now runs after a hare, on the sawn-off a scorpion
sits with his sting up: bright steel on a dark ground. It is paint only: the same shape, clips, hold and triangles (9 732 and 9 484).

- `shotgun.glb`, `shotgun.json`, `sawnoff.glb`, `sawnoff.json` to their folders in `assets/models/`. They were never made small; now they are,
  as the newer guns: 995 to 591 KB and 931 to 533 KB, about 800 KB less to load.
- In the two `.json` the old `light` table for the cuff changed too. The game does not read it, because `paint` is there. No cuff looks different.
- The guns as they lie to be found carry plain colours and no picture, so none of the three locks shows there. `found.glb` is unchanged.

## 4. The archers' line behind the Canyon Queen (`out\back-yard\models\queen\terrace.js`)

You were right: it read as a dark blue line. The colour of the grass was laid over it. It is a line of lime painted on the grass now.
Copy `terrace.js` to `assets/models/queen/`; nothing else there changed.

## 5. Amber Lake's shore (`out\amber-lake\models\water.js`)

Along the bank lay a broad pale band that looked like ice. Now one sees into the shallows there, and thin lines of light wander along the shore and
break off. Copy `water.js` to `assets/models/lake/`. The same mirror, the same triangles; close to the bank each point of water reads the shore's map four times more.

## The ring round the crosshair

I looked at it again and leave it as it is. It is two thin arcs on a dark line, it shows only with the rope or a lit stick in the hand, and Robin
wants the interface clean.

## Tested

In a copy of the game at 4383f2a with all of this in it: the 567 tests and the build pass. Looked at in the running game: the lamps in Lantern Gulch,
Bitter Wells, the Silver Stair and All Souls; the three guns at rest, by day in Low Water and by the campfire in Lantern Gulch; the shore from the bank and
from far off. The guns' other clips were not looked at again; their shapes and clips are the same.

## Not tested

A laptop without a graphics card (the water's shader is a little longer); the low picture setting; Robin's eye on the lamps he has already seen: the brightest spots are calmer in every level.

Everything is made here; nothing comes from outside.
