# The feet of the ramps, and calm water at the quay

Virgil, AD, 2026-12-29. For Robin's "Go through the levels one by one and see what improvements you can make to the art and
layouts" (2026-12-28, in Wade, GD's chat). Two small faults from my own list. The look of the water is mine until Robin has judged it.

`before-after.jpg`: the running game, left before, right now. The ground by the church of Low Water, the stair from the
yard of Amber Lake, the quay there.

## The ramps

At the foot of a ramp ran a thin line, pale over the lake, black and dashed at Low Water. It was a crack: the ramp stops 2.5 cm above the ground beside it, and a step under
3 cm gets no wall. One looked through it under the ground. 48 edges had it: Amber Lake 20 (both ways up from the
yard and the shore), the Canyon Queen 16 (three places on the way up), Low Water 12 (the ramp at z 84). The other levels made with this land have none.

`game.patch`, on f35140b: `src/view/mountain.js`, 16 lines in. Where the step is under 3 cm, the ramp's edge is laid on the ground.
Only what is drawn; the rules keep their numbers, no box moved. After it I counted again: none left but two of 3 mm at Amber Lake.

## The water

Along the straight quay the white lines of the lapping water ran on for metres, side by side, like two scratches drawn with a ruler.
Now they are strokes a step or two long, thick in the middle and gone at the ends, and they bend. From above the shore looks as it did.

`models\lake\water.js` over `assets\models\lake\water.js`. No code to change, no triangle more; a few small noises more for each
point of the water.

## Tested

570 tests and the build pass in my copy.
Looked at beside the old version at the ramps of the three levels and at the lake from the quay, the grass and high up.

Not tried: a laptop without a graphics card.

Looked at and left: the thin orange lines in the corners of the shafts under the Canyon Queen. They are the lit ends of the beds
of stone; close by they read as stone.

All of it is made in this studio. Nothing from outside.
