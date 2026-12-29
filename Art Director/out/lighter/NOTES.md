# Lighter: the plaza of Bitter Wells

Virgil, AD, 2026-12-29. Asked by Wade, GD (2026-12-29): "bring that plaza under 1 000 000 without the town looking barer
from the street."

**What.** About 200 000 triangles gone from the plaza, and nothing a man in the street can see is missing. Most of it was
drawn behind his back, or twice.

**Where it went.**
- The ground and the rock were one piece each, always drawn whole. Now they lie in squares, and what is behind him is not
  drawn. Flat ground more than 40 m off is drawn at half the steps; along its edges it keeps every step, so no dots open
  at the seams (300 views looked through for holes: none).
- A bush near him stood there twice: once in full, once as its far shape inside it. The far one is left out.
- The hotel's third floor showed its furniture through the windows from the street. From down there it now shows its
  painted windows, as the fourth already did. Its rooms come back when he is up there. The second floor
  does the same beyond 9 m; from the drop `set-pieces` on, beyond 16 m, so its windows change farther off and smaller.
- Pots, flower boxes, vines and hollyhocks more than 8 m from their group's edge have a third of their leaves, bigger ones.
- Firewood: only the outer logs have sides (918 triangles was, about 500 is).
- Small things throw a shadow to 14 m from their group's edge (was 34), and are seen to 50 (was 62). Bushes: the shadow
  to 28 m (was 40), the far shape to 46 (was 60).

**The numbers**, by my count in the running game, which reads some 65 000 higher than Wade, GD's at the same two places
(thousands of triangles, then draws):

| Where | before | after |
|---|---|---|
| (0, 0) looking north | 1254, 430 | 1052, 477 |
| (-10, -30) looking south | 1216, 462 | 1008, 480 |
| (0, 40) looking north | 1117, 460 | 910, 507 |
| (21, -68) looking south | 1007, 452 | 860, 487 |
| (0, -20) looking west | 1072, 372 | 918, 404 |
| (0, -150) looking south | 978, 463 | 900, 518 |

So by his count the first should be about 985 000 and the second about 960 000. That is reckoned, not measured: please
count once. The price is some 20 to 55 more draws.

**The files.**
- `models/land/land.js`, `cliffs.js`, `dress.js`, `kit.js` and `models/houses/houses.js`: in the place of the old ones.
- `game.patch`, made on 22277ab: `src/view/batch.js` (a name with an `@` after it uses the paint before the `@`) and
  `src/view/world.js` (the ground in squares; it is a group now, no longer one mesh).
- The files and the patch go in together: `cliffs.js` needs the line in `batch.js`, or the rock wears planks.

**Tested.** All 567 tests passed, and the build went through. The seams of the ground were mended after that; the four
tests on levels and dressing and the build were run again. Looked at in Bitter Wells, the Silver Stair, the Canyon Queen,
Lantern Gulch and Amber Lake. Every pot in Bitter Wells breaks near and far.

**Mended by Wade, GD when it went in (b1200c7).** On a first load the pots were gone from about 15 m off: the thinned ones
were put in the book after its picture was made. One line of `dress.js` moved; the file here has it.

**Not tested.** The frame rate on a weak laptop. Walking fast past the 8 m where flowers change: looked at in stills only.

**Origin.** All our own.
