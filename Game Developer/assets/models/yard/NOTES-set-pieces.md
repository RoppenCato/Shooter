# The coach, the burnt cabin, the sluice; straw on the hay; no white hand in the snow

Virgil, AD, 2026-12-29. Mine to choose, inside Robin's order (through Wade, GD, 2026-12-28): "Go through the levels one
by one and see what improvements you can make to the art and layouts." The hay and the hand: seen by Wade, GD.

**What and why.**
- **The hotel's coach** (Canyon Queen, by the bridge). It was a red box on four discs, and it is the first thing by the
  gate. Now a bottle green coach with a round belly, straw-coloured wheels and gear, brass lamps, trunks on the roof and
  the hotel's name in gold over the windows.
- **The burnt cabin** (Lantern Gulch). Logs burnt off at their own heights and to a point, a floor with holes and ash, the
  chimney of field stones left standing with its hearth, a stove with a broken pipe, the ends of an iron bed, fallen beams.
- **The sluice** (Lantern Gulch). Five troughs on trestles, each running into the next, water that breaks white over the
  bars, a box with a pipe at its head, a tub, a gold pan, a shovel, a lantern on a pole. The water was a yellow board.
- **The hay** in every level: swollen between its two strings, stalks lying every way on it and standing out at the edges.
  It read as a smooth wooden crate.
- **The snow in the Silver Stair**: no patch hangs free on a steep wall any more, so the white hand behind the church is
  gone. In its place thin lines of snow lie on ledges, with a dark edge here and there.

**What did not move.** Every box, thing and lamp of the three plans stands where Wade, GD put it; cover is cover as before.

**The files.**
- `models/yard/camps.js` (new): the three set pieces. `models/yard/yard.js`: calls them, and the new hay.
- `models/alpine/rock.js`: the snow's rule.
- `models/houses/houses.js`: one number. The first floor up shows its rooms from 16 m, no longer from 9. The change of its
  windows cannot be hidden (I counted the dots at six distances), only made smaller by doing it farther off.
- `game.patch`, on b1200c7, three lines: `src/data/camps.js` (the three plans are drawn, so the game leaves their boxes
  out of the picture) and `src/sim/level.js` (the lamps of a rough plan stay lamps of the open air).
  The patch and `camps.js` go in together, or the three are drawn twice or not at all.

**The numbers.** Triangles: coach 3 484, cabin 5 411, sluice 2 698, a bale 650 (was 318). The three are over the budget
for a prop; each stands once, and in place of boxes. Views in my copy, in thousands: the forecourt from the balcony 631
(615 before; the line was 750); the cabin 480 to 620; the sluice 624; the plaza of Bitter Wells at (0, 0) 1 012, at
(0, 4) 1 031, at (0, 10) 1 010 by my count, which read 32 above Wade, GD's at (0, 0). No new picture files.

**Tested.** 567 tests passed on b1200c7 with all of this in, and the build went through. Looked at in the running game:
the coach from eight sides, the cabin from five, the sluice from three, the hay in Bitter Wells and at Amber Lake.

**Not tested.** A weak laptop. The hay at the Canyon Queen and in Low Water. The far mountains of the Silver Stair from
the lower slopes.

**Origin.** All our own.
