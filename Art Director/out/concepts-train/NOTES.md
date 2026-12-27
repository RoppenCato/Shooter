# The Noon Train: three trains in their land for Robin to pick from

Virgil, AD, 2026-12-26. Everything here is mine until Robin has judged it. **Robin picked 1, the lady** (2026-12-27, in Virgil, AD's chat: "The lady").

Robin, 2026-12-26 (in Wade, GD's chat): "Build a train level. A moving train that you are on. You need to progress all
the way ti the front to take down the leader of the train." Wade, GD asked for the look: the engine is the face of the
level, so three stills first, then the build.

## What is here

- `sheet.jpg`: all three on one page, numbered: the engine from the ground, and the view from the roof.
- `1.jpg`, `2.jpg`, `3.jpg`: each alone and bigger: the engine, the roof with the gun in the hand, the train from the side.
- `under-way.mp4`: 12 seconds from the roof with the land going by at 13 m/s, 4 seconds of each. Not in git.

All are taken in the running game (my copy of it), at 1920 by 1080 (the film 1280 by 720), with the same camera in all three.

## The three

1. **The lady.** A proud passenger train that the gang has taken. Bottle green, cream and brass, tall ochre wheels, a
   diamond stack, a varnished cab, flags; the railway's name painted on it (Rio Seco & Western, mine). Golden grass, a
   river with cottonwoods, telegraph poles, white smoke.
2. **The hauler.** A mountain work train. Four pairs of small wheels, a great round stack, a plank plough, patches; the
   cars are bare wood, no two alike, braced on the outside. A deep rose canyon and a high timber trestle, grey smoke.
3. **The ironclad.** The gang's own train. Odd iron plates bolted over everything, slits to shoot from, a ram with
   teeth, a longhorn's skull on the lamp, a tall straight stack, black smoke. A dry white salt lake with great lone rocks.

A train and a land are separate: any of the three trains can run through any of the three lands.

**What I would pick (mine): the train of 3.** The leader's train should look like his own, and dark iron and dark men
stand out against pale ground better than anything else here. The salt lake alone has little close by, so it feels the
slowest; the canyon of 2 feels the fastest. 3 with a stretch of the canyon and the trestle in it would be the best ride.

## The numbers

- Wade, GD's sizes are all kept: every deck, wall, roof, door, ladder and gap is where his car plans have it. Outside
  his boxes: the plough or ram reaches about 1.7 m ahead of the engine's deck, and the stacks go up to about 5.3 m.
- One train: about 45 000 triangles (engine about 10 000). His budget is 200 000.
- The whole picture from the roof, everything in it, hands, sky and outlaws too: 1: 1 256 000 triangles, 152 draws;
  2: 713 000 and 137; 3: 362 000 and 145. Nearly all of 1 is grass: 5 200 tufts, too many for the game. The build
  needs a much thinner meadow by the track, or 1 costs more than the budget allows.
- No new painted surface: the train and the land wear the houses' own. Only the lettering is new.
- **The sun is not the noon sky's.** I turned it to the west and lowered it (azimuth 246, height 41) so that the west side
  of the train is lit. Under the game's own noon sun the sides are dull. A sun for this level is something to ask Wade, GD.
- The cars' own oil lamps are off in the pictures; only the fire in the engine is lit.

## What is open, and what was not tested

- These are stills with a train built for them, not a delivery: nothing here goes into the game yet.
- The lands do not come round again yet. Wade, GD's land now repeats every 480 m, his mesas every 1920 m, and a rail is
  7.8 m long (his `src\view\train.js` and `noon-train.js`); the build will keep those three numbers.
- The cars' insides are the stand-in's boxes with my surfaces; not shown and not judged.
- The wheels, the rods and the bell do not move in the film. The smoke is plain round forms and still a bit like stones.
- The canyon's walls repeat their blotches; the cracks in the salt are drawn a little too much like wire.
- The two outlaws were placed by hand. Their clothes are dealt at random, as in the game.
- Not measured on a weak laptop.
- Everything is drawn here in code; nothing is taken from outside. One old woodcut of an American engine was looked at
  for its proportions, not copied.

## How to make them again

The builders are in `stage\lib\train\`; the scripts that take the pictures are in `tools\train-shots\` (its README says
how, and what my copy of the game needs for it).
