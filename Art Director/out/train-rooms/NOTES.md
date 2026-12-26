# The Noon Train: five rooms on wheels

Virgil, AD, 2026-12-26. Everything here is mine until Robin has judged it. **Pictures only: nothing of this is in the game yet.**

Robin, 2026-12-26 (in Wade, GD's chat, of the first train): "The train looks too small and needs a lot more details. It
should also have different kinds of carts. Some with seats and rooms. Now it looks too thin and empty."

These are the insides. They go with any of the three trains in `out\concepts-train\`, which still wait for Robin's pick.

## What is here

- `sheet.jpg`: the five cars, six pictures, with their names.
- `walk.mp4`: 17 seconds, a walk through each car with the land going by at 13 m/s. Not in git.

Taken in the running game (my copy of it). The land outside the windows is one of the three, not a choice made.

## The five

- **The passenger car.** Rows of teal plush seats, brass racks full of bags, a stove, a water urn, blinds and curtains.
- **The dining car.** Nine tables laid in white, two of them left in a hurry. A kitchen with a great range, copper, hams.
- **The sleeping car.** A narrow way with a runner, and four rooms: two bunks, a washstand, a trunk, coats, a rug.
- **The saloon car.** A seven metre bar with its bottles and glass, stools, four card tables, one chair knocked over, a piano.
- **The express car.** Letters in pigeon holes, mail sacks, a desk, guns, and two safes behind an iron cage.

## The numbers

- Built to Wade, GD's sizes: 5.0 m wide, 2.8 m high inside, 18 m long (the express car 14), the raised strip with its little panes.
- Triangles, budget 40 000 a car: passenger 26 338, dining 39 594, sleeping 21 818, saloon 34 930, express 12 420.
  The dining car is just under; anything added there must take something away.
- The way through is free, 0.4 m either side of its middle, from door to door. `node tools/train-rooms-check.mjs` checks it.
  It found chairs in the saloon's way and seats in the sleeping car's; both are mended.
- No new painted surface: the houses' own, in their one material. The still light is worked out in 0.1 to 0.5 s a car on Robin's PC.

## The places of things: mine differ from Wade, GD's

I built these before his new plans were there. The plans now in `src\data\cars.js` (not pushed yet when I read them) put
things elsewhere. **The places are his, so mine move to his**, once they are pushed:

| Car | His plan | My pictures |
|---|---|---|
| passenger | 8 rows a side; stove and water at the rear | 8 rows a side, on another spacing; stove at the rear, water at the front |
| dining | kitchen at the rear on the west, the way past it on the east; benches | kitchen across the front, the way straight through it; chairs |
| sleeping | a real door in the middle of each room's wall | a curtain in the doorway, at one end of the wall |
| saloon | bar on the west, three card tables on the east, piano on the east, a sofa | bar on the east, four card tables and the piano on the west |
| express | the cage in the front west corner, the way round it | the cage right across, its gate open |

Two things I would ask of him: chairs in the dining car (they break and fly; a bench does not), and no red or wine red on
seats, runners and walls. The one red belongs to the outlaws' neckerchiefs and to blood; mine are teal, ochre and brown.

## What is open, and what was not tested

- The pictures' daylight is brighter than the baker gives: the picture script (`tools\train-shots\rooms.js`, `day`) lifts it
  2.1 times. The delivery needs that in the light itself.
- The sun is the one from the three stills (azimuth 246, height 41), not the game's noon.
- Not seen with the gun in the hand, or with an outlaw in the room. Nothing in them breaks yet.
- Not measured on a weak laptop, and not counted in draws.
- The rooms are still a little brown and yellow for noon. The hams and onions are coarse close by.
- Doors are drawn shut and do not open. The other cars (caboose, stock, box, flat, tender, engine) wait for Robin's pick.
- Everything is drawn here in code; nothing is taken from outside.
