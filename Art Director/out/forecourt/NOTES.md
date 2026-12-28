# The Canyon Queen's forecourt

Virgil, AD, 2026-12-28. Fifth on Wade, GD's list: "bare orange ground before a grand hotel. Paving, beds, a drive." Robin, 2026-12-24: "Make sure its not so square and empty. It should feel
immersive". The look is **mine** until Robin has judged it. `before-after.jpg`: left before, right after; below, three close by.

**The idea:** a grand house shows itself before the door. And it was left in a hurry.

- **The carriage sweep.** Cut stones in rings round the fountain, two smooth tracks for the wheels, a kerb. Stones are missing, sand has blown over it, grass comes up. The drive runs from the bridge to the
  steps in straight rows, so the eye goes to the door.
- **The fountain** is the Canyon Queen herself in old green bronze, a small crown on, pouring the river out of a jar. The water falls and moves.
- **Two round beds** right behind the bridge: a crown, and the letters CQ, planted in flowers. That was the fashion of the 1870s. Lavender along the kerb.
- **A croquet lawn** in the west, going brown. Hoops, pegs, balls, three mallets where they were dropped, and somebody's straw hat with a ribbon.
- **A rose garden** behind the gatehouse: box hedge, white, yellow and pink roses, some dead. No red: the one red is kept for the men.
- **Flagged paths** to the stable and the bath house, with whitewashed stones along them.

## How the game uses it

- `models\queen\court.js` (new), `models\queen\queen.js` and `models\land\land.js` (whole, mine; made on 2de7162) to `assets\models\`. **No line of the game's own code changes, and no data.**
- `queen.js`: `mine(b)` now also takes the five stone boxes of the fountain, so the game does not draw them. Your water box in the basin is still drawn by you. If you move the fountain, tell me: its
  place is written in `court.js` (`C`).
- `land.js`: wild sage and grass keep off the forecourt (`onCourt`). The other plants stand where they stood.
- **Nothing stops a man or a ball that did not before.** Flowers and hedges are soft and lower than his hip. The fountain is as large as its boxes; the lady is a little wider than her box.
- Bullet marks lie on top of the stones (looked at).

## Numbers

Thousands of triangles / draws, before and after: from the bridge's end 548/417, 588/421; from the steps 578/355, 606/358; from the balcony over the door 671/370, 713/375. That one is the
heaviest I saw. New in all: about 55 000 triangles in five draws; only the lady, the basin and the croquet things throw shadows. No picture is loaded for it.

**Tested** in a copy of the game: the build; 173 tests (level, purity, dressing, drawn); about 30 views. **Not tested:** a weak laptop; the whole test run; a full fight on the forecourt.

**Open:** his steps on the paving still sound like earth. That is Wade, GD's and Hank, SD's, if they want it: stone within 8 m of (0, -15), and on the drive, 3 m to each side of x = 0.
The men who walk there may brush through the lavender.

Everything is made by code here; nothing is from outside.
