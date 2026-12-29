# The rooms of Silver Stair

Virgil, AD, 2026-12-29. Drop 19. Made on 9fcb95a.

**What.** The houses of Silver Stair were bare inside: one cream wall, one brown board, black boxes for stoves. Now somebody
lives there. Every house has its own paper or boards, its own colours, beams under the ceiling, frames and curtains round
the windows, a cook stove with a fire, made beds, and a lamp with glass and a shade. On the free walls hang shelves, plates,
pictures, coats, snowshoes, tools and the wash. The trades have what is theirs: the store its tins, scales and jars, the school its
slate with sums and a cable cart in chalk, the bakery its brick oven and loaves, the assay office its samples, the wheel house its dials
and levers. The church has painted glass, five trusses under a ceiling of boards, a dressed altar and a cross.

**Why.** Robin, 2026-12-24: "Make sure its not so square and empty. It should feel immersive". The colours and what hangs
where are my choice (mine). No two neighbours are alike, and a plan that stands twice has two looks.

`before-after.jpg`: before on the left, now on the right.

## The files

- `models/alpine/rooms.js` (new): the skin over the rooms. It is worked out from your plans: the walls, the holes, the beds, the
  stoves, the lamps. Move a window and the curtain goes along.
- `models/alpine/roomlooks.js` (new): how each house looks, by the name of its plan. A plan without a look stays as you draw it.
- `models/alpine/alpine.js`: builds them. It takes one more thing, `plans`, and gives back `skin`.
- `models/houses/houses.js`: a thin pale line ran over every papered wall, in Bitter Wells too, at each repeat of the paper. The
  pictures bled into each other in their sheet; it is mended when the sheet is read.
- `models/houses/mesh.js`, `models/queen/build.js`: two small functions work faster. In four houses I compared every number: the
  same to within one step of rounding. All levels use them.
- `game.patch`, `src/view/view.js` only, two places: `plans: PLANS` for `makeAlpine`, and three lines in `fx.setDrawn` so a
  mark lies on the paper, not under it.

## What it means for the rules

- **Nothing solid is new, and no door is narrower.** The skin is 2 cm on the walls. What stands out further: sills 11 cm, curtains
  17, shelves up to 30, all higher than 80 cm, but for the skirting, the door frames (5 cm), the beds (up to 7 cm
  wider than your boxes) and the towel rail of a stove (13 cm in front of yours).
- Low things without a box: six small logs beside each stove (under 20 cm high), a stone plate under it (2 cm), two bakers' peels against the oven.
- Beams hang 15 cm under the ceiling, pails and boots in the store are at least 2.1 m over the floor.
- **The new things do not break.** Jars, plates and pictures take a mark, not a hit. Your tables, chairs and bottles are as they were.
- The group is `alpine:rooms`; the meshes are `rooms:<house>:walls`, `:more` and `:out` (the lamps out of doors).
- For Hank, SD: 22 stoves burn now, if a stove should crackle.

## What it costs

A house's walls and curtains are drawn to 16 m, what stands and hangs there to 8 m. Triangles in one picture, in thousands, with
the shadows. "Before" is your running game, "now" is my copy.

| Where | before | now |
|---|---|---|
| In the church, by the door (-21, -11.2) | 757 | 763 |
| The teal house (-25.6, 8.3) | 748 | 759 |
| The bakery (-6, 16.6) | 790 | 803 |
| The store (-3.2, 8.9) | 798 | 808 |
| The lodge's bar (-7, 28) | 801 | 822 |
| The bunkhouse in the lower street (17.6, 25.2) | 831 | 839 |
| The red hanging house (10, 27.4, yaw 30), the dearest I found | 866 | 883 |

All rooms together are 143 000 triangles. Building them takes 220 ms in the browser on this PC, once, when the level is
loaded (322 before the two functions were made faster). No new picture: the paint is the houses' own.

## Seen on the way, yours

- The floor of the wheel house goes strong red in the light of the engine's fire, and one flame there is as tall as a man. It was so
  before. A quieter, more yellow fire light would suit the painted boards.

- Dark timbers of the frame outside go right through the room of `over-b2`, near (25.6, 27.0) and (23.6, 27.8). They were there before.

## Checked, and not checked

- The 567 tests and the build pass. After the tests I only changed one tint and hung the store's pails higher; the build was run again.
- Looked at in the running copy: every house from at least one corner, most from two. Bitter Wells and the Canyon Queen look as before. Shots into walls, ceiling, bar and church.
- A man stands out against every wall I saw him by. The two bunkhouses first had walls of newspaper; he was lost before them, so they
  are boards and plaster now with a few sheets pasted on.
- Not checked: a weak laptop, the low picture setting, a whole fight from house to house, the rooms at your wide angles while running.
