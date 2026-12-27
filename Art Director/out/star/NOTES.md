# The gold star

Virgil, AD, 2026-12-27. For Wade, GD.

Robin, 2026-12-27: "add three golden stars to be found on each level. They should be spread out." How it looks is mine.

**What it is.** A cast star as a badge maker of 1880 would do it: five cut points with a ball on each, a raised star on the star, a
twisted ring and a stone in the middle. It is 0.6 m across, floats, turns its face to the player, rocks, and now and then a streak of
light runs over it. Thin rays and a few small glints stand round it. When it is found it whirls up, flashes, and flies apart in sparks.

**Always the same gold.** Its light is its own, in four steps by the way each facet looks. No lamp can burn it white and no cellar can
make it black; so your `capped` paint is not needed any more. A dark edge holds it against bright sand.

## How it goes in

1. `star.js` to `assets\models\star\star.js`. One file, only three.js; no picture, nothing to fetch.
2. `git apply` the file `game.patch`. Made against your folder on 2026-12-27 after `a6d0692`, tried on a clean copy. Two files:
   - `view\things.js`: my star in place of your stand-in. Same place (0.85 m up), seen from anywhere.
   - `view\view.js`: two lines for the wanted men, see `..\outlaws\NOTES.md`.

## The numbers

584 triangles with its edge (you said under 600), four draws a star, shapes and paints shared by all stars. The found star is over in
0.9 seconds. Looked at in all 18 places it stands in now: cellar, night, noon, snow light, circus.

## For Hank, SD

The flash comes 0.07 s after it is touched, the sparks are gone at 0.9 s.

## Not tested

On a weak laptop. The small star at the top of the screen is still yours; it comes with the look of the pages.
Nothing here is from outside.
