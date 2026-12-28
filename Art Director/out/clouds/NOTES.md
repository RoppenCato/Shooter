# The clouds of Silver Stair: the mist he rides up through, the sea of cloud, a calm sky

Robin, 2026-12-28, in Wade, GD's chat: "The clouds were also buggy at the start. The clouds look kinda crap tbh." Wade, GD's order of the same day. The town's look is not touched
(Robin's pick, picture 1). How the clouds look now is mine, for Robin to judge. Virgil, AD, 2026-12-28.

![before and now, from the same places in the cart](before-after.jpg)

`ride.mp4`: the whole ride at its real speed; he only turns his head.

## What was wrong, and what is there now

- **In the thick, great flat wedges and a thin line.** That was 16 000 flat round pictures that always faced the eye, seen from inside, and a grey shell 26 m round him that cut through them.
  Now it is mist: thick at the bottom, thinner on the way up. First only the tower stands in it, then the town comes through. Broad soft drifts go past the cart.
- **Over it, plates and potatoes.** Now one soft sea: calm swellings with mist between them and heaps on top, bright above and blue below. Every edge melts. What stands in it, the tower, the town's
  legs, the cliff, fades out as it goes down.
- **The great cloud in the sky, blotched.** Now it is lit by its broad form, softly. Its outline is the same. Only this level's sky; no other sky changes.
- **Sunbeams shone through the thick.** They now fade in the mist.

## The files

| from | to | what |
|---|---|---|
| `models\alpine\cloud.js`, `alpine.js` | `assets\models\alpine\` | the sea, the drifts, the mist before the sky |
| `look\air.js` | `assets\look\` | new: a mist can be `deep`, as thick all the way down under its height |
| `look\look.json` | `assets\look\` | `alpine` only: the mist, and `clouds.calm` 0.8 |
| `look\beams.js` | `assets\look\` | the beams fade in a deep mist |
| `look\clouds-soft.webp` (new, 14 KB) | `assets\look\` | the painted clouds smoothed, for a calm sky (`tools\clouds-soft.py`); fetched only when a sky asks for it |

`game.patch` goes on `src\view\` (made on 6d5bcda, applies clean there). **All of it must go in together.**
- `view.js`: the lines that turned the haze grey in the thick are out, with `CLOUD_GREY`. The mist does it now.
- `snow.js`: the grey shell is out. `thick(y)` stays, nothing of mine asks for it.
- `sky.js`: `clouds.calm` and the small strip.
Your stand-in `cloud-sea` stays and is hidden, as before.

## How it works

- **The sea is one net that goes with the eye**, finer near him. Its heights come from one small picture, painted once on the graphics card at the start and read at two sizes that drift past each other.
  Its corners lie on fixed places of the land, so nothing swims. On it stand soft heaps, drawn from the far ones to the near.
- **Round him there is only mist.** The sea begins 10 to 22 m from him and is full at 34 to 60 m, so nothing cuts through the cart, and it shows only once his eye is over it.
- **The land's lie** (`alpine.js`, `layout`): the sea lies low under the streets and along the cable and rises away from the town.
- The numbers to turn: `mist` of `alpine` in `look.json` (`thick` 0.17, `at` 12.5 the height it is full at, `high` 2 how fast it thins over that), and `CLOUD` on top of `cloud.js` (the six colours).
- No full-screen pass.

## The numbers

On Robin's PC at 1920 by 1080, the scene alone, before and now:

| | the graphics card, before | now | triangles, before | now |
|---|---|---|---|---|
| in the thick | 0.89 ms | 0.84 ms | 758 000 | 711 000 |
| low over the cloud | 1.03 ms | 0.86 ms | 759 000 | 861 000 at the most |
| behind him, 30 m up | 0.49 ms | 0.51 ms | 759 000 | 700 000 |
| from the town | 0.48 ms | 0.50 ms | 760 000 | 739 000 |

The clouds themselves cost 0.3 ms at the most. My older way of measuring, where the finished picture is waited for (the 3.5 ms of your order came from it), gives 4.9 to 5.2 ms low over the cloud now
and 5.1 to 5.7 ms before, on the same afternoon. So it is no dearer than it was, but both are over 3.5 today: nearly all of it is the processor's work on the town's many pieces, and it swings
from run to run. Please measure yours.

**The weak laptop is what to watch.** With no graphics card at all, on Low at 960 by 540, a frame from the town takes about 210 ms, before it was about 95. Nobody can play at either; it says that
the sea asks more of a weak card per dot than the balls did. On Low it already looks two steps into the cloud in place of seven and reads fewer pictures. If it is too dear on a real laptop, say so:
the next thing to go is the net's near rings (`half` 36).

## Tested

- The whole ride filmed, 1 030 frames, with the head turned all the way round, and each frame measured against the one before. Three small jumps in light are left, none from the clouds: his eye gets used to
  the light as he leaves the station's roof (that was there), and the tower's shadow goes over the cart twice.
- The ride's start, the town and the level's title once more in your newest game (6d5bcda), with the drop put in as you will. The test suite passes there: 480 of 480.
- The Canyon Queen and Bitter Wells beside your running game: the same.
- Low and High. No shader errors.

**Not tested:** a real weak laptop; Safari and Firefox; the other three levels by eye (they share `air.js`, `beams.js` and `sky.js`, and have neither `deep` nor `calm`).

## Open

- Seen from right above, close by, the tower's lowest legs still show as a very pale shape in the mist. I left it.
- The signposts, the church and the drifts in stages come in a drop of their own.

Nothing from outside: all of it is painted in code by me.
