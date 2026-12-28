# How a change is checked

Robin, 2026-11-04: automatic tests that catch errors, from the first commit. What exists is listed here; a change that
adds a test adds a line. The tests print numbers a person can read; a green run with a broken game is the mistake both
earlier games made, so the pane and Robin's device are part of the check.

## The levels

1. **The rules, headless** (`npm test`): every action and its events; the same seed gives the same result; every
   rejection with its reason; a save at an old version migrates, a broken one gives nothing. The purity test keeps the
   rules away from the screen, the clock and the network.
2. **The code** (`npm run build`: plain JavaScript, so the build is the parse check): after every change to the
   screen, before every commit.
3. **The bot** (`test/bot.test.js`, `npm run bot`): a sensible player through every level on several seeds and the
   three difficulties; prints where it stood and the numbers; every balance change runs it. Its 132 games are
   shared out to up to twelve workers (`tools/bot-worker.mjs`), the biggest levels first: one after the other they
   took over ten minutes, now two and a half minutes. When the bot shows a
   wall, check the bot before the game. **To tune a level, `npm run bot:many -- <level|all>
   [easy|normal|hard|all] [seeds]`**: a level, or all of them, on 16 seeds (or more), shared out to all the
   processor's cores: the biggest level in under a minute, all six on all three difficulties in about five. Six seeds are too few to tune by (`docs/lessons.md`, 18). Both tools read the game through Vite
   (`tools/load.mjs`), because `src/data` uses Vite's own `import.meta.glob`; `npm run bot` had been broken
   under plain node since the houses' plans came, and is mended.
4. **The pane at 1280 × 720** (`docs\platform.md`) with `?mute=1`: a screenshot, the console and the page's own
   error box read, a scripted playthrough with `?drive=1` for what Node cannot see (`docs\state\pages.md`). The pane
   cannot take the mouse and a hidden pane draws no frames by itself: `dev.frames(n)`.
5. **Robin's device**: the link, what to tap, the frame log and error log he can download. His numbered playtest notes
   are the real test; each goes into a fix, a test, or the idea bank.

## What exists

| Test or check | Command | Covers |
| --- | --- | --- |
| `test/collide.test.js` | `npm test` | bodies against boxes: walls, steps up, ceilings, rays, lines of sight |
| `test/player.test.js` | `npm test` | run, sprint, crouch (and no standing up under a roof), jump, the forgiving edge, the hurt of a fall |
| `test/weapons.test.js` | `npm test` | each gun's Mouse 1 and Mouse 2, spread, reloads and breaking one off, the count of empties a reload starts with, switching, dry fire; the beat test: every time a whole count of steps and nothing else changed, the paces in time, a press remembered, locked shots and reload rounds on the music's step |
| `test/more-guns.test.js` | `npm test` | the sawn-off (the coach gun's shells, the quicker second barrel, both barrels, no use past ten metres), the buffalo rifle (one round, the reload by itself, through the glass the ball where the wires cross, one ball an outlaw), the knife (the cut a moment after the press, the end of a man who has not noticed but not of the wanted man, forehand and backhand, out of reach; thrown: in a man and with him, by him when he is down, in wood, in the dirt, off stone, taken back; the last one thrown; a spare one; quiet) |
| `test/enemies.test.js` | `npm test` | seeing, hearing, the shout, aiming before a shot, the leash, night sight |
| `test/horses.test.js` | `npm test` | the horses: one is read from a level (place, the way it looks, the ground found, its rope) and refused in plain words without a place; a ball stops along its whole length at five angles and flies on past its ends and over its back; the player is stopped by it and his ball says "horse" and which one; an outlaw on patrol walks round one that stands across a lane |
| `test/dressing.test.js` | `npm test` | the town's small things that stop a man: three are read from a level (place, the way each looks, a porch's height, wood or iron) and a kind nobody knows or a thing with no place is refused in plain words; a bread oven's mouth lies south, east, north and west of it as it is turned, and a washing line's posts with it; a hen house stops a ball and the player, a ball flies on over it, and he walks through under a washing line; every kind has a shape and every one placed in a level is a known kind |
| `test/houses.test.js` | `npm test` | the houses with rooms: every plan of `houses.json` is read with no error turned all four ways, the trial town is read with no error, and every post of it is walked to from the street (but the roofs, which a ladder reaches); a ladder is climbed by walking into it, left by backing off the roof's edge without a fall, let go with Space, and not climbed with a crate in the arms; a hatch stops a head, opens with E from under it and is stood on when shut; bars stop a body and let a ball through; a prisoner is not counted and never fights; an outlaw walks from the hotel's lobby to its fourth floor; one fighting from a balcony never steps off it |
| `test/things.test.js` | `npm test` | the place handled: a window cracks then breaks and the ball flies on, an outlaw sees through glass, a bottle at one ball; a crate at three, what it holds, what stood on it; pick up, no shot meanwhile, set down squared on another, two crates as a step; a thrown crate hurts, a thrown bottle is heard and looked for, a bottle set down whole; the cart rolls, rolls on, stops at a wall, is not pushed from its side, stops a ball; rounds from a step away and from every dead outlaw; every window of the first town has glass and nothing in it starts inside anything |
| `test/game.test.js` | `npm test` | same seed same game, heads and ambushes, doors and keys, pickups, secrets, the goal, the bounty, the save round trip and a broken save |
| `test/level.test.js` | `npm test` | every level reads clean; a broken level is refused with plain words |
| `test/stars.test.js` | `npm test` | every level has a named boss far in and three stars far from one another, each reached on foot by a walker; the level ends only with the boss down and all three found, in either order; the numbers of the last page; a level without a boss or with a star nobody can reach is refused |
| `test/bosses.test.js` | `npm test` | the six fights: no two the same, and no single hit takes a man past what he has to show; Crane's draw and his loading; dynamite at his own feet, shot, and behind a wall; the lamps out; the steam hides and burns; one step aside from the sabre, the guards called; the barrel shot, the mallet jumped; the clown runs to the crooked house, on to another room when struck, and is never stuck outside |
| `test/input.test.js` | `npm test` | the mouse and the keys on a pretended page: R and both side buttons load while held, Shift sprints, the browser does not go back |
| `test/settings.test.js` | `npm test` | a stored setting out of its range goes back; a key taken from another job; what may not be a key; every row of every page is a setting that exists |
| `test/music.test.js` | `npm test` | every level, the ranch and the title has a song, whole bars long, and the train's at the speed of its wheels; played on a sound card of paper: only the place's own is fetched, one goes before the next begins, lower in a pause and a death, gone as the level is won, the slider |
| one boss alone | `node tools/fight.mjs [who\|all] [difficulty] [seeds] [--tell] [--men]` | how long a fight lasts, what it costs, what he did in it |
| `test/doors.test.js` | `npm test` | a man walks through every door of every level, both ways (222 doors) |
| wandering | `npm run roam [-- <level> <walks>]` | a player who runs, jumps, crouches and presses E as luck has it from 160 places in each level, without outlaws: a hole in the edge, a floor he falls through, a corner he cannot leave, a place with no way back, an error. About a minute and a half for the lake with 400 walks, less for the others |
| `test/bot.test.js` | `npm test` | a bot that cannot fall clears every level on 4 seeds (there is a way through); the honest balance on 6 seeds and 3 difficulties, printed |
| `test/train.test.js` | `npm test` | the train: eleven cars read with half a metre between them, sixteen outlaws, two horses, the leader in the engine; the way from the caboose to the cab walked without a jump and never touching the land, and to every outlaw (the kitchen, the room, behind the bar), with every thing in its place; a man who jumps off the flat car is left behind and carried off at the train's speed; nobody walks off the flat car, a load on it, the tender or its firewood, a platform, out of the box car's door or through a hand rail; a ladder to a roof and a running jump to the next roof; a crate over the side is gone, the leader's own bounty counts; a run seven metres off is heard in a street and not over the wheels |
| `test/hotel.test.js` | `npm test` | the hotel level: it reads whole; everything set on the ground has ground under it; no line of sight from the start or the first corner to the hotel, a clear one from the ledge; the houses stand 20 m up with the cellar under; a way from the start to the suite's door and to the key; a hidden door found only at arm's length, then the tunnels are ways; every tunnel joins the cellar to a ladder under its house; the fall. Since 2026-12-27 the rooms: the places Robin listed are there by name; the ballroom is two floors high and its own stair is the short way to the band's balcony; from the lobby's gallery into the ballroom and the games room, games room to lounge, lounge to corridor, one family room to the other; the kitchen's and the saloon's doors are ways in; the coal chute lets a crouched man through, no man standing, and is no way for the outlaws; a door under each back stair into a wing, the court between and out to the pavilion, a ladder up each wing's wall; the library's bookcase is a hidden door and no way before it is found; the hole in the winter garden lets a crouched man into the passage behind the office and no man standing |
| `test/water.test.js` | `npm test` | water: wading slows a man from the shin up and more from the waist; deep water is swum, slowly, with no shot, no jump and nothing carried; a swimmer lies low (his eyes a hand over the water, his head under a jetty); a ball ends at the surface; a level without water is as it was |
| `test/lake.test.js` | `npm test` | the lake level: it reads whole; there is a way on foot from the start to the fair, the coopers' island, the yard, the hill, the south shore and the wanted man; every walking outlaw and every open pickup can be reached and the hidden ones cannot; nobody stands in the water; a swimmer walks out at every beach and climbs out by every jetty's ladder; the ford is waded; the hoist's ladder and the bottle rack are there; the outlaws stay dry through four minutes of fighting and the bot is never long in the water |
| `test/circus.test.js` | `npm test` | the paper circus: every piece of every figure is cut whole and turns about a pin; the level reads whole; every outlaw and open pickup can be walked to; card and canvas hide a man and stop no ball, and nobody walks through them; a man of card snaps up, hurts nobody and falls to a ball; all the gallery's targets down open the prize door, and an outlaw's ball does not count; a sliding card hides what is behind it and then does not; where the cards are is the clock's doing alone; in the mirror house nobody looks through a mirror until a ball breaks it, one ball does, and plain glass is looked through |
| `test/purity.test.js` | `npm test` | no Math.random, Date, timers, DOM, network or three.js in `src/sim` and `src/data` |
| the build | `npm run build` | every file parses and links; the size of the page |
| the pane | `?mute=1&drive=1` | title, level list, a shot, a door, the boss, the cleared card, the save (done 2026-12-22) |
| the sound's timing | in the pane, by script | `makeSound` run against a silent sound clock of the test's own, every start time read: the drum on every step, a small sound moved onto the step, a shot never moved; Hank, SD's files unpacked and each laid where its row in `docs/state/sound.md` says (done by hand 2026-12-22; no file yet) |

A level won in the pane is written into that browser's save (`shooter.save` in `localStorage`), where Robin may play too: look at it before a test, and put it back after.

392 tests on 2026-12-28, with the songs. 299 tests on 2026-12-27, with the six fights and the settings. 276 tests on 2026-12-27, with the mirrors of Virgil, AD's circus. 275 tests on 2026-12-27, with the bosses, the stars and the doors. 253 tests on 2026-12-27, with the circus (8 for the level, 2 of the bot's; the rest are the older tests asked of one level more). 230 tests on 2026-12-27, with Virgil, AD's rooms in (2 more for the things: one that takes a ball and stands says `worn`, and Mouse 2 puts a carried thing down; two older ones follow the new wish: a crate takes eight balls). All five levels were looked at in the pane after it, and lifting, putting down with Mouse 2 and with E, and throwing were done by the driving hooks. 228 tests on 2026-12-27, with the lake (10 for the level, 8 for the water, 2 of the bot's for the new level; the rest are small ones that came with the hotel's last parts). The lake was also walked by hand in the pane and every one of its sounds started by name with the sound running silent. 203 tests on 2026-12-27, later (4 more for the wings, the shut rooms, the second crawl and the tower room); the ladders, the hatches, the bookcase and both crawls were also walked by hand in the pane with the driving hooks. 199 tests on 2026-12-27 (5 for the hotel's new rooms). 194 tests on 2026-12-26, later the same day (8 for the hotel in the mountains, 2 as the bot plays it, the rest as the level and purity checks read its files); the whole run takes about 13 minutes, nearly all of it the bot. 177 tests on 2026-12-26 (7 for the train, 2 as the bot plays it, the rest as the level and purity checks read its files). 131 tests on 2026-12-24 (13 for the new guns, 2 for "no swarm", 4 more as the purity check reads the two new data files). 110 on 2026-12-23 (the newest then: the place handled, 15 of them, two of which now also check that a bottle
shot where it stood says so and one broken in flight does not; and the count of empties a reload starts with). Not covered by any test: the picture itself, the mouse lock, the sound.

## Before a commit

Tests green, the check green, the pane looked at when the screen changed, `docs\state\` updated for the system
touched, the commit message says what and why.

## Before a chapter closes

Every item of the plan Checked by Robin; the bots run on the chapter's levels; the frame log on the weakest device;
the alpha link opened cold on a device that never saw the game.
