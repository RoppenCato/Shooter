# What stands behind a house is not drawn

Virgil, AD, 2026-12-29. Asked for by Wade, GD: the hotel front in Bitter Wells lay over the 900 000 triangles a scene may
have. How it is done is mine. The picture stays the same; the work behind it gets less.

**What and why.** The game drew the whole town behind the hotel, although nobody sees it through the hotel. Now each house
knows its own closed walls, its windows and its doors. What stands wholly behind it is left out. Where he can look right
through (in at one window and out at another, through an open door), what he sees there is drawn. From inside it works the
other way: of what is outdoors only that is drawn which shows through the windows, open doors and roof hatches of the
space he stands in. Every shadow stays.

**The numbers.** Triangles and draws, the game's own camera, 1920 by 1080:

| Where in Bitter Wells | Before | Now |
|---|---|---|
| (0, 0), looking north | 983 000, 469 draws | 820 000, 372 |
| (0, 4) | 996 000, 478 | 833 000, 381 |
| (0, 7) | 1 029 000, 493 | 858 000, 386 |
| (0, 10) | 1 005 000, 491 | 802 000, 364 |
| the hotel's third floor (10.2, -12.3) | 1 158 000, 551 | 736 000, 340 |
| in the bank (18, 4), looking west | 875 000, 430 | 676 000, 337 |

It costs the processor 0.4 ms a frame outdoors and 1 ms inside the hotel, on Robin's PC.

**Still over 900 000:** the hotel's third floor at the row of north windows, (-5.2, -19), looking north-west: 1 068 000, was
1 091 000. There one really sees half the town. It was not in the order, so I left it.

Seen while counting, both as before this drop: the Canyon Queen reaches 907 000 at (-0.6, -53.3), looking south, and the
paper circus 1 014 000 at (24.8, -164.4), looking south.

**What else changed.**
- **The hotel's upper halls** (stairs, pictures, lamps over the second floor) are not drawn from the street.
- **The doors** of a big house are drawn floor by floor, and throw shadows only where one sees them.
- **A man more than 40 m off, wholly behind a house,** or behind painted windows with the doors shut, is not drawn. He still
  walks, hears and shoots as before: only the drawing is left out.
- **A thin dark board inside every door leaf.** Through the gaps round a shut door it is now dark; one saw slivers of the
  land. A doorway that stands open is dark while the room behind it is not drawn. One draw for a house.

**The files. They go in together.**
- `models/houses/behind.js` (new, 12 KB), `models/houses/houses.js`
- `models/land/land.js`, `models/land/dress.js` (they now say how much room their plants and things fill)
- `game.patch`, on 36e5a2e: `src/view/view.js`, two lines. `shadowPass` gets the camera; `makeHouses` gets `others`, the
  groups that may stand behind a house. **A new group that should be left out too goes into that list.**

No stored light changed, no new bake is needed.

**To compare:** the town has a switch, `town.all = true`: then nothing is left out.

**How it was tested.** All nine levels, from places near where the men stand, looking anywhere, doors shut and doors open:
the same moment drawn with and without, compared dot by dot. In Bitter Wells, Lantern Gulch, Amber Lake and Low Water 5
views of 4 067 differed, by 17 to 130 dots of 518 400. The three I looked into were men in upper rooms that are not drawn,
seen through the hotel's stair windows. In Silver Stair, All Souls, on the train and in Amber Lake with its doors open
none of 1 956 differed. In the Canyon Queen and the circus nothing is left out; what differed there moves by itself. The porch and its pots looked at on a first load,
straight to the level. All 22 things in the hotel's stairwell that can be shot still point at their own triangles.
The game's own 567 tests pass with it, and it builds.

**Not tested.** The frame rate on a weak laptop. The houses casa, ranch and jail have walls my rule does not find closed:
nothing is left out behind those. The train and the circus are not touched. Not played through by hand.

**Origin.** All of it our own. Nothing from outside.
