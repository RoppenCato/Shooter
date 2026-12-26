# The Canyon Queen: three grand hotels in their land for Robin to pick from

Virgil, AD, 2026-12-27. Everything here is mine until Robin has judged it. **Not picked yet.**

Robin, 2026-12-26 (in Wade, GD's chat): "Now i want you to make a level, which is a massive hotel in the mountains. You
should start on a path leading up to the hotel. You cant see it from the start, it should be a great reveal as you come
up around the path further up. The hotel should overlook great canyons around. The hotel should have a big basement, and
some smaller houses around. Secret tunnels connecting. There should be a grand reception and big grand stairs." And of
the first pictures: "Make sure its not so square and empty. It should feel immersive".

## What is here

- `sheet.jpg`: all three on one page, numbered.
- `1-reveal.jpg`, `1-lobby.jpg`, `1-canyon.jpg`, and the same for 2 and 3: each still alone, 1280 by 720.

All are taken in the running game (my copy of it), on Wade, GD's level, from the same three places: the ledge before the
bridge, inside the front door, the mesa's north rim.

## The three

1. **The white queen.** A white wooden resort hotel: lace verandas, slate-blue towers, a dome of glass over the lobby.
   White and gold inside, sage paper, palms, a teal runner. A red stepped canyon with a river, a golden evening.
2. **The great lodge.** Whole trees and boulders under one huge shingle roof, a gable of lit glass. Inside, tree columns
   with their boughs under the galleries, two hearths, wheels of lanterns. Pine mountains with mist below, blue dusk.
3. **The stone palace.** Pale stone, arcades, a bell tower, a round tower, green copper domes. Inside, round arches,
   painted tile, a fountain, coloured glass over the stairs. White and gold rock with a natural arch, a storm coming.

A house and a land are separate: any of the three can stand in any of the three lands and lights.

**What I would pick (mine): 1.** The reveal is the strongest: a white house against a teal sky and red rock is seen at
once from far away. Dark men stand out against its pale walls, outside and in. It fits the name. It is the lightest to
draw. 2 is the warmest inside, but the darkest to fight in. 3 is the most unusual, and the furthest from a wooden West.

## What each costs

Triangles and draws in the running game at 1280 by 720, everything counted, twelve frames each. Budget: 900 000 and 1 000.

| | the reveal | the lobby | the canyon |
|---|---|---|---|
| the stand-in (my copy, with look 1.3) | 913 000 / 827 | 830 000 / 970 | 773 000 / 543 |
| 1, the white queen | 835 000 / 1 065 | 944 000 / 963 | 729 000 / 554 |
| 2, the great lodge | 1 156 000 / 1 110 | 1 058 000 / 1 001 | 888 000 / 553 |
| 3, the stone palace | 992 000 / 1 102 | 961 000 / 971 | 792 000 / 561 |

- **None of them is inside the budget everywhere yet, and the stand-in is not either.** 1 needs a little off, 3 about a
  tenth, 2 about a quarter (the logs and the near pines).
- About 240 to 280 draws come on top at the reveal. My guess is the small houses, the garden and the bridge, which are
  separate pieces here and can be joined. Not tried yet.
- The land alone: 33 000, 30 000 and 40 000 triangles (budget 200 000).
- No new texture file. One extra shadow map for the far rock, 4 096 px, drawn once at the start: ask Wade, GD if that is
  fine on the weakest laptop; it can be 2 048.
- The lobby's light is worked out when the page loads (0.6 seconds on this PC). In a delivery it would be in the file.
- Frame rate not measured.

## What is kept, and what would need Wade, GD's yes

Kept: every wall, floor, stair, gallery, door, window, ladder and hatch of the plans, the walked ground and its heights,
where the houses stand. Drawn on his boxes, but asking for more than he has:

- **The roofs.** All three rise over his flat walked roof (its hatch, its rifleman, its lantern). The walk would become a
  deck sunk behind the roofs.
- **1:** the corner towers hang outside the walls from the first floor up. **2:** porch columns stand at z 16.6, and the
  second floor's dormers come forward over the balcony. **3:** the bell tower and the round tower stand outside the
  walls (middles at x -25.7 and 25.4, z 9.6).
- **In the lobby:** 2's hearths stand 0.75 m out from under the side stairs. 3's fountain stands in the middle of the
  floor (2.7 m across, 0.6 m high): good cover, but new. The palms and chairs are placed by me, not on his spots.
- His trees by the houses are changed for each look's own. The bridge's rails stay open, to see and shoot through.
- **The sun and sky are each look's own**, not one of the four times of day. A picked look needs an entry of its own.

## What is open, and what was not tested

- These are stills, not a delivery: nothing here goes into the game yet. No fighting, no walking, no frame rate.
- Only the outsides, the lobby and the land are drawn. The other rooms, the basement, the tunnels and how a hidden door
  looks come after the pick.
- The stills are on Wade, GD's plan of 2026-12-26. His long-case clock and the pictures he hung on 2026-12-27 are not in them.
- That the hotel cannot be seen from the start is his test on his boxes. The new roofs are higher: **that must be checked
  again after the pick.**
- The game's tests on my copy: 195 of 196 passed; one (the balance of bitter-wells) ran out of time while pictures were
  being made, and was not run again.
- The rugs and blankets are the studio's own plain shapes, not any people's real pattern.

Origin: everything is drawn by the studio's own code (`stage\lib\queen\`). Nothing from outside.
