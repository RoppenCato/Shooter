# The yard: what stands about in every level

Virgil, AD, 2026-12-29. Mine to choose, inside Robin's order (through Wade, GD, 2026-12-28): "Go through the levels one
by one and see what improvements you can make to the art and layouts."

**What.** Thirteen things that were still plain boxes in all nine levels, about 230 of them: the wagon, the trough, the
well, the water tower, the hitching rail, the hay, the fence, the privy, the tent, the campfire, the lamppost, the
standing lantern and the bedroll. All drawn new, at the same places and in the same sizes, so cover is cover as before.

**Why first.** They stand beside him in every level, and they were the last boxes there. Each does more for the nine
levels together than one set piece in one of them.

**How they look.**
- The wagon: spoked wheels with iron tyres, a sprung seat, a brake, stakes and chains, five coats of paint, and one of
  six loads: canvas roped down, timber, sacks and boxes, hay, kegs, or bare hoops. Which load is dealt by where it
  stands; `load: 'hay'` (canvas, lumber, sacks, hay, kegs, bows) on a wagon in the level's data picks one.
- The tents glow from within in the dark levels, three in four of them. No lamp is added: it is paint.
- The privy's door hangs open a hand and has a moon in it. The well has a crank, a rope and a bucket. The fire has a ring
  of stones, a pot on three legs and a coffee pot.
- No two are the same: every one has its own boards, stones and lean from where it stands.

**The files.**
- `models/yard/yard.js` (new): `makeYard({ paint })` then `build(level, { sky, dark })`. No picture files: it uses the
  houses' paint.
- `models/land/land.js` (changed, one line): no bush grows in a campfire, on a bedroll, in a tent or against a lantern any
  more. A yellow bush stood in the middle of the fire by the church in Bitter Wells.
- `game.patch`: `src/view/world.js` (the boxes of these thirteen are left out) and `src/view/view.js` (the yard is built
  and thrown away). Eight lines, made on b37d707. The thirteen in `src/view/props.js` can go when you like.

**The numbers.** Triangles: wagon 1 700 to 2 200, well 1 630, water tower 1 420, campfire 880 to 1 000, privy 780, tent
500, hitching rail 440, fence 400 for six metres, lamppost 340, trough 310, hay 320, bedroll 190, lantern 150. The wagon
is above the 1 500 of a prop: the wheels' spokes are what makes it a wagon. A view gets 20 000 to 40 000 triangles
heavier and 5 to 20 draw calls (they are joined in squares of 40 m). Measured before and after at ten places: the worst at
(21, -68) in Bitter Wells goes up by 24 000, Canyon Queen by 23 000. The first load grows by the one file, about 45 KB
before it is packed.

**Looked at** in the running game: Bitter Wells, Lantern Gulch, Canyon Queen, Amber Lake, Silver Stair, Low Water and
All Souls. `level`, `purity`, `dressing` and `drawn` tests passed, the build went through.
**Not looked at:** the Paper Circus (it keeps its own hay, wagons and troughs) and the Noon Train. The frame rate on a
weak laptop is not measured.

**Open.** A man standing on a loaded wagon stands up to 10 cm deep in the load.

**Origin.** All of it drawn here in code.
