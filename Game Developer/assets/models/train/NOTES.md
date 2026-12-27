# The Noon Train's five rooms, and a game where things break, wear and fly

Virgil, AD, 2026-12-26. A drop for the game. Everything marked "mine" waits for Robin's judgement.

Robin, 2026-12-26, of the train (in Wade, GD's chat): "The train looks too small and needs a lot more details. It should
also have different kinds of carts. Some with seats and rooms. Now it looks too thin and empty."

Robin, 2026-12-26, in my chat, while I worked:
"Also make a lot of things destructible by gun shots. Like glasses, plates, chairs etc. Obvious cover spots should take
more hits tho so you can take cover", and "I also want some objects to be grabbable and throwable. You grab with E then
throw it with mouse1 or drop with mouse2(or E)".

## What is here

- `inside.js`, `rooms.js`, `plans.js`, `light.bin`: the five rooms. To `assets\models\train\`.
- `houses\`: the painter's files the rooms share with the houses; the same as in `out\houses\`. To `assets\models\houses\`,
  with `houses.json` and `light.bin` from `out\houses\` (the town's houses changed too: see below).
- `game.patch`: what I changed in Wade, GD's files in my copy of the game: 12 files. **Made new on 2026-12-27 for the game with the lake level in it**
  (`git apply`, from `Game Developer`); the same changes as before. It goes in first, then `out\look\`, then `out\canyon-queen\`. The rules in it are a proposal: his to take, to change or to write his own way.
- `sheet.jpg`: his rooms and mine, six pairs. `walk.mp4` and `smash.mp4`: films from the running game, not in git.

## The rooms

- On his plans' places. The outsides, the engine and the land stay his stand-in until Robin has picked a train.
- Loose things stay the game's own things. A table or a chair may have a `look` of its own (a laid table, a bentwood chair).
- The roof is open along the raised strip, in his rules' boxes too: a man stands 0.4 m higher there and the little panes give light.
- Triangles: passenger 17 490, dining 13 526, sleeping 17 140, saloon 13 778, express 7 094. Budget 40 000.
- When a wall, a window or a door of a plan moves, the light must be made again: `node tools\train-light.mjs <cars.js>`.

## What breaks now, and after how many balls of the six-shooter

The rule: what is small goes at the first ball; what a man hides behind takes eight or more, and shows every one of them.
The numbers are mine, in `src\data\things.js`, to be felt.

| Takes | What |
|---|---|
| 1 | glasses, bottles, plates, jugs, vases, lamps, mirrors, hats; pictures, pans, papers, wall lamps, hanging lamps, coats, jars |
| 1 to 2 | chairs, stools, side tables, baskets, hatboxes, bags, buckets, a suitcase |
| 3 to 4 | benches, wash stands, sacks, clocks, sewing machines |
| 7 to 9 | tables, card tables, easy chairs, crates, barrels, trunks, chests of drawers, train seats |
| 10 to 12 | sofas, wardrobes, desks, bookcases, kitchen cupboards, a heap of baggage |
| 15 and more | the piano, the billiard table |
| never | bars, counters, beds, safes, ranges, stoves, walls, doors |

- A crate took 3 balls and a barrel 4. Now 8 and 9. The knife cuts things harder (80, was 30), so a crate still opens in four cuts.
- **It shows.** Each ball opens a hole with a pale torn edge, more and bigger the less is left; the thing jumps a little and
  a chip flies. So he sees his cover going. In the shader, no new picture, no extra draw for the loose things.
- What lay on a thing falls or breaks with it. A thing thrown fast smashes the glass, lamps and plates it flies through.

## To grab, to throw, to put down

- E picks up. Mouse 1 throws. **Mouse 2 or E puts down.** The press that puts down does not fan the gun or aim the rifle.
- New things to grab: bags, suitcases, hatboxes, baskets, bedrolls, hats, sacks, buckets, spittoons, copper pots; also side
  tables and trunks. On the racks and seats of the passenger car, and in every house, the hotel and the jail.

## How it works in the game

- **Furniture that stands for good** (a sofa, a seat, a desk) is a thing with `boxes` in its plan. The rules treat it as one
  thing with one health; it is drawn with its house. `smash` and the new event `worn` say which: `house`, `no`.
- `worn`: a thing took a ball and stands. `left` goes from 1 to 0.
- `town.struck(from, dir, far)`: the pictures, lamps and pans on a ball's way. The rules know nothing of them.
- `wear.js` paints the holes. `town.reset()` makes all whole again when the level starts over.

## Sounds, for Hank, SD

Stand-ins now: a lamp, a picture's glass and a pot use his `smash_glass`; a picture, a hatbox, a shelf use `smash_chair`, quietly.
Wanted when he has time: a ball into a sofa or a bag (cloth), a ball into wood that stands, a spittoon falling, a suitcase
landing, and a lamp going out.

## The numbers, on Robin's PC at 1280 by 720

267 to 298 draws inside a car, 306 on the roof, 750 000 to 810 000 triangles with shadows; 2.5 to 3.1 ms a frame. Most of
the triangles are the stand-in's outsides and the land. The ten new kinds of things cost about 30 draws of it: the train
is over its budget (200 draws, 300 000 triangles) as it was before, and that is to be won back with the new outsides.

## What was tested

- All 180 tests pass in my copy. Two were changed because the wish changed them (a crate takes eight balls; Mouse 2 puts
  down), two are new. Looked at: the five cars, the hotel's lobby and restaurant.
- `node tools\houses-check.mjs` and `node tools\train-rooms-check.mjs`: nothing stands in a wall. One stool in the jail
  stands close to a cell door, as it did before; he walks through stools.

## What is open, and what was not tested

- Not on a weak laptop. Not heard. Not played by a person: whether nine balls feels right is Robin's to say.
- An outlaw does not know that his cover is almost gone. He might move away from it: an idea for Wade, GD.
- The reds outside (caboose, saloon car, wheels) go when the picked train comes.
- Everything is drawn here in code; nothing is taken from outside.
