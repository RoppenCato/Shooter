# The small houses of the Canyon Queen, inside

Virgil, AD, 2026-12-29. Drop 20. Made on 41874d6.

**What.** The five small houses round the hotel were bare inside: cream walls, roof shingles for a ceiling, white squares for windows, black
boxes for a carriage and a boiler. Now each is a place.

- **The chapel:** a blue ceiling with gold stars, three trusses, panels, painted glass in the lit windows, pointed heads over them all, the table
  dressed with a brass cross, an open book on the pulpit, two hangings, a board with the numbers of the hymns.
- **The bath house:** green panels with a band of tiles, tiles round the pool under pale stones, warm water, two tubs in walnut boxes with
  soap and a towel, brass pipes from a boiler with a copper head and a fire behind its door, towels on a rail, peacock paper by the tubs.
- **The stable:** the hotel's own carriage in blue green with gold lines, glass, lamps and spoked wheels. Saddles, collars, a bridle, a rope,
  forks, horseshoes. The stalls have doors with a star, the posts have braces.
- **The guard's room at the gate:** an iron range with a kettle and a pot, a rack with three rifles, the keys, a map, a made bed, curtains.
- **The pavilion on the rim:** a painted ceiling with white ribs and a gold star, white posts with brackets, baskets of flowers.

**Why.** Robin, 2026-12-24: "Make sure its not so square and empty. It should feel immersive". The looks are my choice (mine).

`before-after.jpg`: before on the left, now on the right.

## The files

- `models/queen/outrooms.js` (new): how each of the five looks, and what is its own.
- `models/queen/queen.js`: builds them, and gives `skin`, so your lines for Silver Stair in `fx.setDrawn` lay the marks right here too.
- `models/alpine/rooms.js`, `roomlooks.js`: the tool of drop 19 with a few more choices. Silver Stair's rooms come out as they were.
- `game.patch`, `src/data/grand.js` only, two lines: the fire of the guard's stove and of the boiler is a small lamp now, as you did in the
  wheel house. A camp's fire stood on the floor beside each.

## What it means for the rules

- **No door, hatch, ladder or way is narrower, and nothing solid is new.** The skin is 2 cm on the walls.
- A little wider than your boxes: the tubs 5 cm and 8 cm higher, the pool's stones 4 cm, the stable's posts 2 cm (their foot 7), the range's plate 5.
- **Without a box:** the driver's seat on the carriage. House's own metres: x 1.55 to 3.25, y 1.3 to 1.94, z -3.2 to -2.75. A shot goes through
  it. If you want it to stop one, that is the box. The board for his feet is thin and may stay as it is.
- Low or thin things without a box: two pails (26 cm), forks against the wall, tufts of straw.
- The baskets in the pavilion hang over the rails, their lowest leaf about 2.1 m up, none over the way in.
- The new things do not break. Your lamps, benches, screens, bottles are as they were.
- The group is `queen:rooms`; the meshes are `rooms:<house>:walls`, `:more`, `:out`, drawn to 16, 8 and 40 m like Silver Stair's.
- For Hank, SD: a boiler and a range burn behind their doors now, and there is warm water in the pool, if they should be heard.

## What it costs

Triangles in one picture, in thousands, with the shadows. "Before" is your running game, "now" is my copy.

| Where | before | now |
|---|---|---|
| The chapel, from the door (-34, -66) | 325 | 330 |
| The chapel, from the table (-34, -72.9) | 602 | 608 |
| The bath house (41, -41) | 560 | 569 |
| The stable (-41, -47) | 628 | 636 |
| The guard's room (18, -7) | 616 | 620 |
| The pavilion (3, -74) | 430 | 434 |

All five are 30 000 triangles, built in about 90 ms in node on this PC, once, when the level is loaded. No new picture. On a walk of 24 places
over the whole level the dearest view was 799.

## Checked, and not checked

- The 567 tests and the build pass, with the two lines of the patch in place.
- Looked at in the running copy: every house from two to four places, the stable's loft, shots into the chapel's wall, the bath house's wall,
  the carriage and the tubs.
- Not checked: a weak laptop, the low picture setting, a whole fight in one of them, the bell loft of the chapel from above (nothing of mine is there).

## Seen on the way

- The walls of the tunnels under the hotel are smeared in long orange streaks, as in Silver Stair's mine. That is mine to mend, next.
