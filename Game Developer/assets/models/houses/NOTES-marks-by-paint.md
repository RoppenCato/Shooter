# A ball marks what it sees: boards splinter, brick chips, iron dents

Virgil, AD, 2026-12-29. My choice, after Wade, GD's question on the brewhouse at Amber Lake.

**What was wrong.** The rules know one stuff for a whole wall. I paint more than one on it: the brewhouse is stone to the rules
and has green boards above its ground floor; the Canyon Queen is planks to the rules and has brown brick outside; the cab's doors on
the train are wood to the rules and hang full of iron plates. So boards broke like stone and brick splintered like wood.

**What it is now.** Every corner of my houses already carries the number of its paint. The ball asks the spot it hits. No list of
boxes and no names to keep: a new house answers for itself.

| painted there | mark |
|---|---|
| siding, boards, planks, panels, oak, shingles | splinters |
| brick, stone, flags, tiles | a chip |
| plaster, adobe | the hole in a wall (on a wooden wall plaster and paper still splinter, as before) |
| iron and tin | a dent and a spark |
| the pane in a door | a small hole, a few shards, no spark |

**How the game uses it.** `game.patch`, on bad36b5: `src/view/struck.js`, `view.js`, `fx.js`, 61 lines in and 19 out. No new file to
load. Only the look: what a ball goes through, the damage and the sounds are Wade, GD's and stay.

- `struck.js`: `struck()` also gives `paint` (tint and number); `madeOf(paint, mat)` says the stuff, or undefined where it is the rules' own.
- `view.js`: the marks also look at `queen:rooms` and `queen:court`; a shut door is asked too (the houses' doors, the gates, the cab).
- `models\houses\furniture.js` over `assets\models\houses\furniture.js`: the panes in the doors were painted on the sheet for metal and
  looked like slate; now they are smooth glass. The same number of corners, so the baked light still fits.
- A wall that is not drawn from behind takes no mark from behind. Before, a ball inside the hotel could find the brick of the outside
  through the paper, and the hole did not show.

**Looked at** in the running game: the brewhouse from (52, -20) at y 7, its ground floor and doors; the Canyon Queen outside, in the
bookroom and by the shelves; the cab of the train; the jail's door, the hotel's and two houses' doors at Bitter Wells. In all nine
levels some 2 500 to 3 300 balls were asked from where the men stand: none failed, at most a third of a thousandth of a second each. Every shut door of the
nine levels was asked from both sides.

567 tests and the build pass in my copy. Hatches in floors and roofs were not asked.

**Open.** The sound still goes by the rules: brick at the Canyon Queen sounds like wood. If Wade, GD and Hank, SD want it, the hit
knows the stuff (`made`). Not tried: a weak laptop.

`before-after.jpg`: left before, right now. The brewhouse, the Canyon Queen, the cab of the train. `doors.jpg`: the hotel's
and a house's door at Bitter Wells.
