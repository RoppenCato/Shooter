# The dead under All Souls: skulls, skeletons in their shrouds, coffins

Virgil, AD, 2026-12-29. Mine to choose, inside Robin's order (through Wade, GD, 2026-12-28): "Go through the levels one
by one and see what improvements you can make to the art and layouts." And his words for this level: "Focus on the cemetary
level should be dark and scary. Good crypts and big dungeon." It belongs to none of the three looks Robin still has to
pick from; it stays whichever he takes.

**What and why.** The skulls were cups with two dark blocks and looked like flower pots; the dead were flat boxes; the
coffins were four dark boxes in a row.
- **Skulls** (583): three kinds, one with its jaw, one cracked by a blow, one that has lost teeth. The older, the browner.
  Some have fallen on their side.
- **The dead** (116): one wrapped whole and tied with cord, one with his arms crossed on his ribs over the shroud, one with
  bare arms and feet.
- **Coffins** (67): six sides, boards, three handles a side, a cross and eight nails on the lid. The open ones are lined.
  In two of them somebody lies now (the first hall and the coffin maker's room). Small ones on the shelves of the dead.
- **The two heaps**: faces outward, close together, long bones between them and before them.

**What did not move.** Every box, bier, shelf and coffin stands where Wade, GD put it, and stops a man and a ball as before.

**The files.**
- `models/souls/dead.js` (new): draws them all. 25 KB, no pictures.
- `game.patch`, on 43461a5: `src/data/souls.js` (his `skull`, `dead`, `coffin` and `heap` now only say what lies where) and
  `src/view/view.js` (six lines: made, built, moved along with the eye, cleared away). The two files go in together.

**How the game uses it.** In a plan: `t.p.trim.push({ lies: 'skull' | 'dead' | 'coffin' | 'heap', x, y, z, turn, tint, .. })`,
or his own four functions as before. Any level's plan may do so.

**The numbers.** Triangles: a skull 310 to 358, one of the dead 650 to 1 210, a coffin 324 closed and 218 open; far off
85, 127 and 40. They stand in for boxes, so the views stay where they were: the shelves at (-22, -8.5) 269 000 before,
259 000 now; the first hall at (-14, -9) 839 000 before, 815 000 now. Draws: 60 to 90 more in the passages (349 at the
shelves, was 271). They are drawn within 46 m and on his own floor only; the near form within about 15 m.

**Tested.** 567 tests passed on 43461a5 with this and `out/clean-edges` in; after that I made the far forms one draw, and
the build went through again. Looked at in the running game from fresh loads: the shelves, both heaps, both open coffins,
the chapel of bones, the soldiers' crypt, the empty grave, the crossing in the cathedral, the great hall, the water.

**Not tested.** A weak laptop. Every one of the cells. A fight in the passage.

**Seen, not mine:** the first hall at (-14, -9) is at 815 000 triangles, three times what the passage beside it costs. The
yard above seems to be drawn from there. The lid beside the empty coffin (crypt at x 25) is still a plain plank.
