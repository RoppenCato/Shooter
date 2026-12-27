# The Canyon Queen, look 4: the old mansion, all of it, for the game

Virgil, AD, 2026-12-27. For Wade, GD to put in the game. Everything marked "mine" waits for Robin's judgement.

Robin, 2026-12-27, of the four looks: **"Yeah do 4.** Also, i like the lobby, but it also feels like maybe it needs more
sections in the hotel so it feels worth exploring and walking through? But maybe you didnt show all also". And the same day:
"There should also be places like: a restaurant, a kitchen, bars, a cards/games rooms of the time, stables, storage, vault,
connected hallways and multiple entrances. Hidden places you crawl through, basement + engine room, different size bedrooms
(although some can be same size ofc), lounges, Outdoor areas to sit".

This is the hotel as it stands in commit **d3d70fc**, with Wade, GD's parts 1, 2 and 3 dressed: ballroom, band's balcony, cards and
billiards, smoking lounge, bedrooms, engine room, coal chute, library, shut rooms, winter garden, court, both roof terraces, the
lookout, and a loft of my own. It takes the place of the drop of last night, whole.

## What is here

- `models\`: 16 files of code, `light.bin` (the still light, 556 KB) and `sky.json` (the hour, plain data). To `assets\models\queen\`.
- `game.patch`: 8 of Wade, GD's files. `roof.patch`: nine boxes, felt and not drawn, so nobody walks into my steep roofs. Wanted, but yours to say.
- `rooms.jpg`: the fourteen new places in the running game. `sections.jpg`: the map as it is built. `reveal.jpg`: from the bridge.
  `corner.jpg`: the corner that changed, before and after.

## How it goes in

**Made new again on 2026-12-27 for the game with the lake level in it** (commit da3998d, tried on it). All four patches go in
clean, one after the other, with plain `git apply`; no `--3way` and nothing to settle by hand. The ones for d3d70fc are in commit 6e88a5c. From `Game Developer`:

1. `out\houses\` to `assets\models\houses\`. **`houses.js` and `shell.js` are changed** since you last looked.
2. `out\train-rooms\` (`inside.js`, `rooms.js`, `plans.js`, `light.bin`) to `assets\models\train\`; `git apply` its `game.patch`.
3. `out\look\` to `assets\look\`; `git apply` its `game.patch`.
4. `out\outlaws\figures.js` and `gang-dress.js` to `assets\models\outlaws\`. **Both changed** (the second for look 1.3).
5. `out\canyon-queen\models\` to `assets\models\queen\`; `git apply` `game.patch`, then `roof.patch`.

Where your lines and mine met, both stay: a swimmer's empty hands with my knife rule (`game.js`), your `ear` and `sounds` with my `queen` (`level.js`),
your stand-in skies with mine (`skies.js`), `OWN` with "not a house I draw" (`mountain.js`).
**One line of mine in your dawn:** `much: 0`. My great clouds stand right before that sun and hid it. So the lake has none until it gets its own sky.

After any change to a wall, a door or a lamp: `node tools\queen-light.mjs <path to grand.js>` in my folder, three seconds. A
plan whose corners no longer match says so in the console and is drawn in plain light.

## What it costs

Measured in 1 644 pictures at your quality "high": every room from three places, seventeen places outside, six ways to look, once with
every door open and once with every door shut, all 46 outlaws at their posts.

| | |
|---|---|
| triangles, the middle picture | 620 000, the shadows' pass counted |
| over your 900 000 | 3 of 1 644, the worst 918 000: an upstairs hallway with every door in the house open |
| from the bridge / before the front door | 574 000 / 673 000, no outlaws in view |
| draws, as `stats().calls` counts them | 423 to 514 |
| the hotel whole | 402 000, never all at once; drawn in 20 parts, only those the eye can reach |
| **the winter garden** | **27 600, plants, pond, glass and seats. My guess was 12 000: it is more than twice that.** Drawn only from inside it, from its doors, and from behind the house |
| the library / the shut rooms / the lookout and loft | 11 000 / 7 500 / 4 600 |
| both wings outside, their terraces and the court | 22 400 |
| **the first load** | **my 16.06 was not counted as you count.** Your 15.99 has the houses' light file in it, my figure had left it out. Your way, with the lake: **17.28 MB**. The three light files (1.15 MB) are now fetched when their level opens; without them 16.13. Like for like I add 0.62 MB: 0.42 of code, 0.20 for the clouds' picture |
| to get under 16 | the hotel's code fetched with its level takes 0.18 MB out, the train's 0.05: then it is 15.90 |

**What I had to do in your code to get there.** Before it, some rooms were at 1.1 million. Four things in the game were drawn where nobody could see them:

- Your stand-in hand rails and bars were drawn inside mine: about 63 000 triangles in a view. `mountain.js` leaves them out for a house I draw.
- Chairs, tables, plates and lamps of the whole house were drawn all the time. `loose.js` now draws those that stand in a room that is
  drawn, or out of doors; only those under the open sky throw a shadow of the sun.
- Outlaws behind walls, in rooms that are not drawn, were drawn too. `figures.js` leaves them out; a man within 6 m, or by a door, always
  shows. Indoors he throws no shadow of the sun. The rules see no difference: he walks, hears and shoots as before.
- Two meshes that are there for their shadow alone were counted in the picture as well.

It helps the town and the train a little too: 47 000 and 37 000 a picture.

## What it is

- **Outside.** Two floors of brown brick, weathered boards over them, steep shingle roofs, a square tower with a lit room, dormers, ivy.
- **The hour**, `mansion`: the last sun, lamps lit. An outlaw sees as at dusk (0.8), as you had it.
- **The ballroom.** White pillars, green damask, a painted sky in the ceiling, two great chandeliers, a star laid in the floor, a buffet, a bar.
- **Cards and billiards**: a wheel of fortune, faro, poker, chess. **The smoking lounge**: a hearth, a stag, a ship. **The library**: books to the
  ceiling, a globe, a bust. **The shut rooms**: dust sheets, boards over the windows, paper off the wall.
- **The winter garden**: palms, creepers up the posts, a pond with a bowl of water, coloured glass overhead. **The court**: paper lanterns on lines,
  a sundial, beds of flowers, an iron fence to the canyon.
- **The engine room**: a boiler with fire in it, a steam engine with a wheel and a belt, coal. The wheel stands still.
- **Doors that hide** look like what they stand in: books, a wine rack, shelves, stones of the wall.
- **No red** in it. Brick, copper and bottle glass are kept to brown and orange.

## Where I changed the picture Robin picked (mine, he judges)

- **The south east corner** (`corner.jpg`). Your lookout needed a room where the round turret had its tall hat. The turret ends a floor lower now, and on it
  stands a small room of boards with a hat a little crooked.
- **The great timbered gable** beside it stands 1.7 m further west, or its roof would have gone through the room.
- **A loft** under the east roof: a doorway from the roof walk at x 15.3, z 2.4 to 3.6, and your lookout's door at the other end. Nobody asked
  for it. The roof was hollow there anyway. It is bare in the middle: a place for a man, or for something worth finding.

## For you to decide or to change (walls, boxes and places are yours)

1. **A tree stands on the paved path before the winter garden's door**: hotel (7.6, -18.6). It should move two metres.
2. **A sofa stands across the saloon's door in the lobby**: the box x 7.9 to 8.75, z 5.4 to 7.4. I draw no sofa there, so it is felt and not seen.
3. The other sofa (z 0.6 to 2.6) stands where my hearth is. The hearth's box: `[8.3, 0.6, 0.05, 8.9, 2.6, 3.15]`.
4. **Drawn and not solid**, hotel metres:
   - lobby, y from 0.6: easy chairs 0.9 square, 1.0 high at (5.9, 0.3), (5.8, 2.9), (-4.6, 11.2); chairs under sheets 1.0 square, 1.2 high at (4.7, 10.4), (7.7, 10.9);
     trunks `[-6.0, 0.6, 0.9, -5.0, 1.3, 1.5]`, `[-5.9, 0.6, 2.1, -5.3, 1.2, 2.5]`; a globe 0.8 wide, 1.4 high at (-4.9, -0.3); a small table at (6.9, 0.1);
     bookcases 0.4 deep, 1.9 wide on both side walls at z -6.7
   - the colonel's hearth `[9.0, 8.6, 5.1, 9.65, 10.6, 7.7]`; the smoking lounge's `[18.3, 5.0, 5.4, 18.95, 7.0, 7.6]`
   - the band's balcony: four music stands, a bass and two instrument cases along the wall. Light things; I would leave them
   - loft: a trunk `[21.96, 12.2, 1.27, 22.34, 12.9, 2.42]`, a heap under a sheet `[21.77, 12.2, -2.14, 22.64, 13.05, -0.65]`
   `node tools\queen-shots\solid.mjs <path to grand.js>` lists them all again after a change.
5. **For Hank, SD, if you like:** the pond in the winter garden (17, -19.9), the steam engine (10.5, 3.7), the clock in the lobby (8.7, 8.6).

## What was tried

- On a clean copy of d3d70fc with everything above laid in, `roof.patch` too: it builds, and all 205 tests pass. The bot clears the hotel on
  all eighteen of its tries, six on each difficulty.
- On the lake version, all four patches in: all 230 tests pass (run before the one line `much: 0`, which only the picture reads). The lake with my
  drops, 1 284 pictures: no chair and no outlaw missing. It costs up to 94 000 triangles and 80 draws more there than before. The hotel
  looked at again in four places: as before.
- Every part was compared with the whole house drawn, in the same 1 644 pictures. Missing, all of them thin: the bars in the stair windows and an
  open garden door seen from 25 m. From inside the coal chute standing up one could see past it; a man can only crawl there.
- Chairs and outlaws, drawn against all of them drawn, in 1 176 pictures. Bitter Wells and the train: no difference. The hotel: 8 of 456
  differ. Three were taken from inside the rock, where no man stands. Five differ by 57 to 88 points of 130 000; I looked at one such place
  and saw nothing missing, and did not trace the rest. A chair and a barrel moved out of their rooms into the court are seen there at once.
- Looked at in the running game: every room, both terraces, the roof walk, the court from three sides, the hatches open and shut.

## Not tried

- **A fight in there, by hand. The frame rate, on any machine.** The menu's picture of the level.
- Noticed on the way: **Bitter Wells is over your 900 000 today**, in your running game as it is: 1 120 000 to 1 320 000 in the three views I took.
  With these drops the same three are 1 010 000 to 1 200 000. Tell me if you want me to look for the rest.

Everything is made here, in code. Nothing from outside.
