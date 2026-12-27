# The Canyon Queen, look 4: the old mansion, for the game

Virgil, AD, 2026-12-27. For Wade, GD to put in the game. Everything marked "mine" waits for Robin's judgement.

Robin, 2026-12-27, of the four looks: **"Yeah do 4.** Also, i like the lobby, but it also feels like maybe it needs more
sections in the hotel so it feels worth exploring and walking through? But maybe you didnt show all also". And the same day:
"There should also be places like: a restaurant, a kitchen, bars, a cards/games rooms of the time, stables, storage, vault,
connected hallways and multiple entrances. Hidden places you crawl through, basement + engine room, different size bedrooms
(although some can be same size ofc), lounges, Outdoor areas to sit".

This is the hotel as it stands in commit 35fa9fb, dressed from cellar to roof, with its land, bridge and hour of the day.
Wade, GD's parts 1 to 3 (the new rooms) are dressed when each part's `grand.js` can be read.

## What is here

- `models\`: 14 files of code, `light.bin` (the still light, 340 KB) and `sky.json` (the hour, plain data). To `assets\models\queen\`.
- `game.patch`: 7 of Wade, GD's files, 49 lines in, 10 out.
- `rooms.jpg`: fourteen rooms in the running game. `reveal.jpg`: the view from the bridge. `sections.jpg`: the map with Robin's list on it.

## How it goes in

It stands on two earlier drops that are not in the game yet. All three patches are made new for commit 35fa9fb and go in
one after the other (tried). From `Game Developer`:

1. `out\houses\` to `assets\models\houses\` (the painter; its light and its paint are the same files as before).
2. `out\train-rooms\` (`inside.js`, `rooms.js`, `plans.js`, `light.bin`) to `assets\models\train\`; `git apply` its `game.patch`.
3. `out\look\` to `assets\look\`; `git apply` its `game.patch`.
4. `out\canyon-queen\models\` to `assets\models\queen\`; `git apply` `game.patch`.

Your part 1 changes `grand.js` while I write this. My lines there are few: `plan()` and its helpers note down what they
make (walls, slabs, flights, beds, pictures, rugs, hanging lamps), the round tables get a `look`, and two fires sit in
their hearths instead of before them. Tried on a copy of your folder as it stood
at 01:15 on 2026-12-27, part 1 half in: the train rooms and the look go in whole; mine misses in three places, to put in by hand (`git apply --reject`
puts in the rest): the lists in `plan()` (`walls: [], slabs: []` and so on), the first line of `picture()`, and `sky: 'mansion', queen: true` in place of
`sky: 'dusk'` and `haze` in `canyon-queen.js`. **My list of rooms (`plan4.js`, `ROOMS`)
is of the hotel before part 1:** with part 1 in, the new rooms have no walls of mine until I have dressed them. So keep part 1 and this
drop apart until then, or lay this in first.

After any change to a wall, a door or a lamp: `node tools\queen-light.mjs <path to grand.js>` in my folder, two seconds. A
plan whose corners no longer match says so in the console and is drawn in plain light.

## What it is

- **Outside.** Two floors of brown brick, weathered boards over them, steep shingle roofs, a square tower with a lit room, a
  round turret, dormers, ivy, a shutter hanging. From far the windows are painted; from 9 m they are real and one sees in.
- **The hour**, `mansion`: the last sun, lamps lit. An outlaw sees as at dusk (0.8), as you had it.
- **The lobby.** Walnut, green damask, a hearth, the desk, the galleries, the great wheel of candles, your clock for Hank, SD.
- **The rooms.** Every room its own paper, floor and ceiling, from good to poor: gold and green below, old newspapers on the
  walls of the poor rooms above, where paper has come off and the laths show. The restaurant is laid in white, the
  saloon's tables have cards on green cloth. The kitchen has a range under a brick hood, the engine room a boiler with fire
  in it, the wine cellar racks and great casks, the vault gold behind bars.
- **Doors that hide** look like what they stand in: books, a wine rack, shelves, stones of the wall.
- **No red** in it. Copper pans, brick and bottle glass are kept to brown and orange.

## What it costs

Measured in 1 512 pictures: every room from three places, nine places outside, six ways to look, once with every door open
and once with every door shut.

| | |
|---|---|
| triangles, the middle picture | 731 000 |
| over your 900 000 | 50 of 1 512; the worst 948 000, behind the hotel on the north side, and in rooms with every door open |
| from the bridge, where the hotel first shows | 772 000 |
| inside the front door | 760 000 (about 900 000 with outlaws about) |
| draws | 270 to 470 (budget 1 000) |
| the land | ground and rocks 185 000 (budget 200 000), of which 150 000 are yours. **Trees and shrubs are 37 000 more**, the bridge's lamps and the small houses' coats 7 000. Never all in one picture: about 150 000 of land from the bridge, its shade counted |
| the hotel whole | 287 000, never all at once |
| the first load | 15.95 MB, counted as you do, without the three light files. Each of those is read when its level opens. With them the folder is 16.9 MB |

- The hotel is drawn in 15 parts, and only those the eye can reach: through open doors, glass doors, hatches and stairs. The
  same 1 512 pictures were compared with the whole hotel drawn: nothing is missing in any of them.
- The land is cut into pieces, so what is behind the player is not drawn. Indoors the land throws no shade; in the cellar it is not drawn.
- Not measured: the frame rate. That is yours, on the weak laptop.

## For you to decide or to change (walls and boxes are yours)

1. **A sofa stands across the saloon's door in the lobby**: the box x 7.9 to 8.75, z 5.4 to 7.4, before the door at z 5 to 7.
   I draw no sofa there, so it is felt and not seen. It should go.
2. The other sofa (z 0.6 to 2.6) stands where my hearth is. The hearth's box: `[8.3, 0.6, 0.05, 8.9, 2.6, 3.15]`.
3. **Drawn and not solid in the lobby**, y from 0.6: easy chairs about 0.9 square and 1.0 high at (5.9, 0.3), (5.8, 2.9), (-4.6, 11.2);
   chairs under sheets, 1.0 square and 1.2 high, at (4.7, 10.4), (7.7, 10.9); trunks `[-6.0, 0.6, 0.9, -5.0, 1.3, 1.5]` and
   `[-5.9, 0.6, 2.1, -5.3, 1.2, 2.5]`; a globe 0.8 wide, 1.4 high at (-4.9, -0.3); a small table at (6.9, 0.1); bookcases 0.4 deep, 1.9 wide,
   on both side walls at z -6.7. In the colonel's rooms the hearth: `[9.0, 8.6, 5.1, 9.65, 10.6, 7.7]`.
4. **On the roof, now:** a man who climbs out can walk into my steep roofs. Boxes that are felt and not drawn (`hid`):
   `[-23, 12.2, -13, -15.2, 19, 13]`, `[15.2, 12.2, -13, 23, 20, 13]`, `[-15.6, 12.2, 8, -7.8, 16.6, 13]`, `[7.8, 12.2, 8, 15.6, 16.6, 13]`,
   `[-4.9, 12.2, 8.1, 4.9, 19, 13.3]`. My four inner chimneys stand on your four boxes. Your low wall is drawn where the roof is open.
5. Your four corner towers are not mine: mine is one tower, south west.

## The roof's section, for part 3

Plan metres. The roof's flat floor is at y 12.2. "Upright" is where a man of 1.9 m stands under the slope.

| Roof | Covers | Top | Upright on 12.2 | Upright on a floor at 15.2 |
|---|---|---|---|---|
| west | x -23 to -15.2, z -13 to 5.6 | 18.6 | x -22.1 to -16.1, z -12.0 to 4.6 (6.0 by 16.6 m) | x -20.9 to -17.3, z -10.7 to 3.3 |
| east | x 15.2 to 23, z -13 to 13 | 19.8 | x 16.1 to 22.1, z -12.0 to 12.0 (6.1 by 24 m) | x 17.2 to 21.0, z -10.7 to 10.7 |
| front, both sides | x 7.8 to 15.6 and the same west, z 8 to 13 | 16.6 | z 9.2 to 11.8, the whole length (7.8 by 2.5 m) | none |
| middle gable | x -4.6 to 4.6, z 5.3 to 13.3 | 19.0 | x -4.1 to 4.1 | x -2.7 to 2.7 |

- **The tower**, centre (-18.6, 10.6), 6.0 m square inside: brick from 12.2 to 18.8, then the wooden room with the light, floor at 18.8, ceiling
  at 22.4, three windows a side with their sills at 19.8. This is the lit room one sees from the bridge: make it a place one can reach (mine).
- **The crawl way behind the gables:** the front roofs' low side, z 8 to 9.2, is 1.2 m high about 0.7 m in from the edge. It joins the
  middle gable at x 4.6 to 7.8 only if you put a passage there; I draw it.
- Best rooms for an attic (mine): the east roof, long and whole, and the west one with the tower at its end.

**The winter garden**, before you fill it, my guess, not measured: iron and glass 4 000 triangles, plants and pots 8 000, seen only from its own
part and the court. The library about 15 000 with its books as pictures on boards. Both wings and the court: I aim at 45 000, and want to
see the north side again first, for it is the dearest place now.

## What was tried

- On your newest commit with the three drops laid in: all 196 tests pass, and the build works. The bot gets through the hotel on
  every seed but one: Desperado, seed 5, still had five outlaws left after ten minutes. The rules of the level are not touched by this drop.
- Looked at in the running game: every room, the lobby, the roof, the reveal, the porches; doors open and shut; outlaws standing in the restaurant,
  the hall, the corridor and the engine room: they read against the walls. Darkest for them: before the saloon's back bar. Bitter Wells and the train
  were looked at again with the new painter: as before.

## Not tried

- A fight in there, by hand. The frame rate. The menu's picture of the level. The poor rooms and the south rooms that your parts change
  have their papers and lamps, no care beyond that.
- Some rooms are still empty in the middle. Loose things there are yours to place; tell me where you want cover and I give it a shape.

Everything is made here, in code. Nothing from outside.
