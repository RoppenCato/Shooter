# The rules, as they stand

`src/sim` (the rules) and `src/data` (the numbers). Pure: no screen, no clock, no luck of its own. The same level,
seed and inputs always play the same game, so the tests and a bot play it in Node. `test/purity.test.js` keeps it so
(the one thing `src/data` may read from outside is a `.json` in `assets/`: Virgil, AD's look file).

## The step

`createGame(level, { seed, difficulty })` gives the state `g`. `stepGame(g, input, 1/60)` moves everything one step
and returns the events of that step. The screen and the sound read `g` and the events and write nothing back.

- **Input** is what the player means, never a result: `fwd, strafe, yaw, pitch` (where he looks, radians), held
  `crouch, sprint, fire, alt, reload`, and pressed-this-step `jump, use, firePressed, altPressed, weapon, cycle`.
- **Events**: `shot` (with every ball's hit: none, world, enemy, head), `dry`, `reloadStart` (with `empties`: how
  many fired cases leave the gun, the shots since its last reload began), `reloadRound`,
  `reloadEnd`, `weapon`, `jump`, `land`, `footstep`, `pickup`, `secret`, `alert`, `spotted`, `aim`, `enemyShot`,
  `enemyHurt`, `enemyDied`, `playerHurt` (with the angle it came from), `died`, `door`, `locked`, `unlocked`,
  `cleared` (with the stats); and from the things that can be handled: `lift`, `putDown`, `throw`, `noRoom`,
  `thud` (with its speed and what it struck), `crack` (a window's first ball), `smash` (a thing broke: its kind,
  what it is made of, its box, who did it: shot, outlaw, throw, fall, and `stood`: it stood still on something
  that does not move, so the picture may leave its foot there), `cartStart`, `cartStop`.
- **Axes**: x east, y up, z south, metres. Yaw 0 looks north; in a level file `face` and `yaw` are degrees
  (0 north, 90 west, 180 south, 270 east).

## The files

| File | What it holds |
| --- | --- |
| `sim/game.js` | the state, the step, shooting (a ray against walls, bodies, heads), pickups, secrets, doors, the goal, the bounty |
| `sim/player.js` | the body: run, sprint, crouch, jump (with a little forgiveness before and after an edge), fall |
| `sim/weapons.js` | fire, each gun's Mouse 2, spread and bloom, reloading (a shot breaks off a round-by-round reload), switching |
| `sim/enemies.js` | an outlaw: idle at his post, alert (goes to look), combat (keeps his distance, aims, shoots), his leash |
| `sim/hands.js` | what is no gun: the stick of dynamite in his hand, the lasso's rope (`g.rope`) |
| `sim/knife.js` | the bowie knife: the cut at arm's length; the thrown knife that flies, sticks, falls and is taken back |
| `sim/things.js` | the things that can be handled: breaking, glass a ball goes through, carrying, stacking, throwing, the cart |
| `sim/collide.js` | the world as boxes: moving a body with steps up, rays, lines of sight; what opens or moves is in `world.dyn` |
| `sim/nav.js` | a grid of where a man can walk, and the path through it (doors that are locked block it) |
| `sim/level.js` | reads a level file, builds its boxes, and says in plain words what is wrong with it |
| `sim/bot.js` | a player made of rules, for the tests: only presses what a player can press |
| `sim/progress.js` | the save: version 4, levels cleared with best time and bounty, the weapons found and the nine places he last took along; a broken save gives a new one. Every level can be picked from the start (Robin, 2026-12-27) |
| `data/*.js` | the numbers: `player`, `weapons`, `enemies` (and the three difficulties), `pickups`, `props`, `things`, `skies` |
| `data/levels/*.js` | the levels, as plain data; `index.js` is their order |

## The end of a level (Robin, 2026-12-27)

His words, in Virgil, AD's chat: "add a boss to each level that you can find deep in the level somewhere", "add three
golden stars to be found on each level. They should be spread out", "once you kill the boss and find the golden stars,
the level is finished. Showing some statistics", "for now we can just have that you choose level, no order", "Make
sure stars are reachable". Which man, which places and which numbers: mine.

- **Finished** when the boss is down and all three stars are found, in any order (`goalDown` and `starsLeft` in
  `sim/game.js`). **The hints turn up when the boss falls** (Robin, 2026-12-28: "the stars placement should be more varied,
  and have hints to them. The hints should turn up when the boss is killed"): a note from his pocket on the screen, one line
  for each star, until the last is found (`hints` in `sim/stars.js`). What the lines say: mine.
- **A star** is a pickup of the kind `star`, written in the level under `stars`, three of them, each with its `hint`. Four
  ways to hide one (`sim/stars.js`, mine): it **lies** there (`at | in | post`); it **hangs** (`hangs: true`, 3 m up at the
  least) until a bullet passes within 0.36 m of its middle, and falls to the floor under it; it is **in a thing** (`box:
  'trunk'`, 'crate', 'barrel'): its light comes out under the lid, E opens it from within 1.9 m, or two balls break it (60
  health; until 2026-12-28 it looked like any other and took nine balls, and Robin "Couldnt find the star in "the trunk in the
  hotel". I Searched all over in the hotel"); an **outlaw has it in his pocket** (`with: 'id'`) and it lies where he
  falls. Walking over it takes it (`star` event). `sim/level.js` refuses a level whose star cannot be walked to, that hangs
  too low, or that has no hint.
- **The bosses**: Bitter Wells: Josiah Crane, $250 · Lantern Gulch: Silas Varn, $400 · The Noon Train: Slim Hollis, $500 ·
  The Canyon Queen: Colonel Rook, $750 · Amber Lake: Ezra Shrike, $900 · The Paper Circus: Ambrose Quill, $1000. What each
  does in his fight: the next section.
- **The stars** (hangs = shoot it down): Bitter Wells: hangs before the mission's bell, a trunk in the hotel's front room to the east, two stairs up, on
  the man in the last house to the east · Lantern Gulch: hangs by the rock near the start, a barrel at the end of the mine's drift, on the
  man by the rocks in the hollow · the train: hangs over the open car, a trunk in the sleeping car, on the cook in the
  dining car · the Canyon Queen: on the man in the bath house, a barrel in the wine cellar, hangs over the great hall's lamp ·
  the lake: on the man in the school, a barrel in the coopers' shop, hangs over the brewhouse's yard · the circus: behind the
  theatre's paper sky, under the big wheel, the blue-green caravan · Silver Stair: a trunk by the altar, over the frozen fall,
  hangs under the beams over the lowest street.
- **Counted for the last page** (`g.stats`): time, shots, hits, kills, headshots, health lost, hidden places, stars, when
  the boss fell, the longest shot that felled a man, the gun that felled the most, things broken, the bounty.

## A long level: parts, gates, and getting up again (2026-12-28)

Robin: "It felt like the levels were too small. It only takes like 5 min to clear a level". Until then the only thing a level
asked for was its wanted man, 100 to 250 m from the start. The form and every number are mine; Bitter Wells is the first
built so, and the others follow when Robin says the length is right.

- **Parts** (`sim/parts.js`): a level's `parts: [{ said, done }]`, `done` one of `{ key }`, `{ down: 'an outlaw' }`, `{ open:
  'a door' }`, `{ at: [west, north, east, south] }`. The corner of the screen says one part at a time; after the last one, the
  wanted man. A part that is done before its turn is passed over.
  Since 2026-12-28 also `{ has: 'axe' }` (a weapon he owns) and `way: [...]` (where the gold mark sends him, when that is not the end itself).
  `done` may be a list of these: any one ends the part (the front door's key, or a way in he found himself). A part done before its turn is passed over.
- **Keys**: brass, iron, gate, silver, gold (`src/data/pickups.js`). A door the house's plan leaves standing open is shut where a level locks it.
- **He gets up where the last part ended**: 1.5 s after a part is done with nobody shooting at him, his feet on the ground and
  his hands free (`rest`), the whole game is kept (`keepPlace`) and the screen says so. When he falls, "Get up" goes on from
  there: who is down stays down, what is found stays found, 60 health and 18 spare rounds at the least. "From the start" is
  there too. It is kept while the page is open, **not in the save**: closing the page loses it. The last page says how often he got up.
- **A gate** (`gates: [{ id, at, width, height, along, locked }]`) is a door outside, between two posts. **A house's locks**: `locks:
  { door1: 'brass' }` on the house; one turn of a key opens all its doors that have the same lock. **When a gate moves** (2026-12-28, `begins` in
  `sim/doors.js`): 0.5 s after a key, `after` seconds after a lever or bolt; until then it stands in the way. The `door` event carries it as `wait`; the sound and the picture follow it.
- **A bolt** (`bolt: 'n'` on a gate that is locked: the side it is on, n, s, e or w; 2026-12-30, mine): from that side it needs no key, E says "Draw the bolt". For who came in by
  another way, over a roof or a fence: he is ahead of his time and not shut in. On the cab of the noon train and the show gate of the circus.
- **A ladder of the level's own** (`ladders`, the form of `ice`): four in the town in the snow, from balconies under a gable that have no door.
- **Pulls that do something** (`pulls`, `sim/lifts.js`; 2026-12-28): a lever `opens: [door ids]`; `needs: <another pull>` with what it says
  until then (`without`); `stick: [x, y, z]` lights a charge that lies there and burns 6 s. A part can ask for one (`done: { pull }`). A door only a lever opens needs no key.
- **Rock that has come down** (a gate with `fall: true`; `charge`: the box of dynamite drawn before it): no key opens it, any blast of the player's or an outlaw's
  within 2.6 m does. It never comes back.
- **Snow that has drifted together** (a gate with `fall: 'snow'`): soft mounds before a door or over a track. A slide that runs over it takes it along (`src/sim/snow.js`), and so does a blast.
  **The ice axe digs it away** (2026-12-28; Robin: "I also didnt figure out how to get rid of those piles of snow"; the way is mine): four blows (`DRIFT.blows`, `dig` in `src/sim/snow.js`), either
  button, and the heap sinks with each. Before one, E takes the axe into his hand, and then the prompt shows the key that fires. Without the axe it says what is needed. Event `dug { left }`.
- **The gold mark** (`src/sim/way.js`, drawn by `src/ui/waymark.js`; 2026-12-28; Robin: "hard to know where to go"; mine): reads the part's own `done` (the man with the key, the
  key, the door, the rope) and the way there from a table of distances made a slice at a time. Nothing in the rules reads it. Once the wanted man fights, it is on him alone.
- **What one pulls** (`pulls`) is had from 2.5 m, looking at it, and since 2026-12-28 never through a wall or a shut door (`test/pulls.test.js` stands beside every one in every level).
  `stand: [w, n, e, s]`: a bolt, had only from its own side. `look: 'lever'`: an iron lever with a red grip that swings over. `needs`: another pull first, and `without` says why.
- **A part's place** (`at` in `parts`) may have heights too: `[w, n, e, s, from, to]`, for floors over one another.
- **Rooms dug out of rock** (a plan's `dug`: open rooms, pillars, heaps, fronts; `view/diggings.js`): flat for the rules, rough in the picture, up to 17 cm off.
- **He keeps to his room** (`keeps: true` on an outlaw): he hears no farther than 6 m past his leash, a floor counting three
  times its height, turns to it, and never leaves his room to look. Without it the first shot in the street brought ten men to the
  hotel's windows at once (traced with the bot); with it five at the most.
- **What a step costs** (measured with the bot, 40 s of play): 0.7 ms in Bitter Wells, 0.5 ms at the lake. It was 2.9 with the new men, with
  hitches: every man was moved sixty times a second though he stood still. Now one who stands on firm ground, and one who lies, is asked eight
  times a second whether the floor still holds him (`rests` in `sim/enemies.js`).

## Nine fights, each his own (Robin, 2026-12-27)

His words: "Make the bosses have something special to them that makes them feel different. Like the one in the circus can be
a clown qnd mid fight he runs into "crazy house" and you fight him there." The clown and his flight are Robin's; the other
five, and every number, are mine. The numbers: `src/data/bosses.js` (`FIGHTS`); the rules: `src/sim/bosses.js`; a level
names the fight on its man. Every blow is told before it falls, by a line, a sound and something to see. **All of them have 30% more
health since 2026-12-28** (Robin: "The bosses needs qbout 30% more hp"): Crane 520, Varn 470, Hollis 520, Rook 650, Shrike 730, Quill 650, Marten 570.

| Who | What he does | How to beat it |
| --- | --- | --- |
| Josiah Crane, a duel | Lets the other man draw first. Fires three and three, and then he must load. From half his health all six at once | Shoot while he loads: half as much harm again |
| Silas Varn, dynamite | Throws sticks with a burning fuse, also through a window. At half his health he puts the cabin's lamps out, and only the candle on his hat is left | A ball as he throws: it lands at his own feet. A stick in the air can be shot. Look for the candle |
| Slim Hollis, steam | Twice, when he is losing, he opens a valve and runs along the boiler | Out of the steam, and after him |
| Colonel Rook, the sabre | Calls his guards. Raises the sabre, then runs in a straight line | One step to the side; he stands spent and is hurt more |
| Ezra Shrike, casks | Lifts a full cask and throws it; close by, a mallet on the floor | Shoot the cask in his hands or in the air; jump the mallet |
| Ambrose Quill, the clown | At half his health he runs for the crooked house, and laughs from the room he hides in. Struck there, he runs on to another | Follow the laugh: an arc on the screen points to it. He cannot fall on the way, only in the house |
| Lazarus Pell, the coffins (2026-12-28) | Eight coffins stand along the walls of his vault. He steps into one, the lid shuts, and a way behind them all brings him to another. A lid creaks for 1.25 s with light round it: there he comes out, one shot or two, then he loads. At half his health all the candles go out, and his guest's lantern for 2.6 s | Stand where one sees many lids; shoot as he steps out or while he loads: 1.6 times the harm. Health 620 |
| Enoch Tarr, the diver (2026-12-28) | Stands on the roofs of a drowned town with a harpoon gun: two irons, each told by a crouch, then he leaps into the water. Only his bubbles and a white wake show where he swims, and he comes up on another roof (the bar says so). At two thirds and at one third of his health he whistles to the dam, a sluice opens and the water climbs: the low roofs go. Too much harm in one go (110) and he is off into the water at once; more than 170 nobody does him before that | Watch the bubbles, be there as he climbs out: his gun drips for 1.4 s and he can do nothing. The harpoon gun reaches him under water. Health 780 |

`node tools/fight.mjs all normal 12` plays each fight alone. 2026-12-27: Gunslinger 72 of 72 won; Greenhorn 48 of 48;
Desperado 47 of 48 (Crane won one). They last 8 to 40 seconds for the bot, which aims better than a person at rest and
moves worse. Quill with all his men about: 5 of 8, so his men are the danger, not he.

## Every door can be walked through (2026-12-27)

Found in the playtest: six bedroom doors of the hotel, two back doors of Bitter Wells and one of the lake's could not be
walked through by an outlaw, and the jail's barred door by nobody. Since then:

- `sim/level.js` refuses a level with a door (hatches aside) whose two sides are not joined by a way of five metres or
  less: `The door "…" cannot be walked through.`
- `sim/nav.js` finds a way out of a narrow doorway with an L: ahead first, then to the side (the map is of half metres,
  and the straight line caught the door's post). The corner is kept in `nav.bend` and put into the way.
- `data/houses.js` leaves out thin bars that lie across a doorway in a house's plan (the jail's three window bars).
- The way-finder still goes to the nearest place it can when there is no way at all, and does not say so. To know whether
  a place can be reached compare `nav.piece` (or run `test/doors.test.js`).

## The numbers that are felt (all "mine" until Robin has played them)

- **The player** (`data/player.js`): runs 5.4 m/s, sprints 7.4 (forward only, not with the sights up or something heavy in his arms, never tired), crouched 2.6; jumps about 1.05 m, and since
  2026-12-28 **heaves himself over anything up to 1.45 m** in one jump (Robin: "i couldnt jump fences to reach lower areas"; every fence was 5 cm higher than the jump; `overReach` and the rest in
  `data/player.js`, `edgeBefore` in `sim/player.js`; event `over`), also in through a broken window; never over an `edge` or glass.
  The unseen `air` over a rail is taken away where there is ground to land on within 4.3 m all along it (`openRails` in `sim/level.js`; not on the train); over a chasm, deep water or a deadly drop it stays, in every level alike. A fall
  hurts from about 4 m, less than half as much in a level with snow (`fallSoft` 0.45); heard at 10 m running (13 until 2026-12-24), 15 m sprinting, not at all crouched (the quiet way since Shift is the sprint); reaches 2.4 m with
  E; 100 health.
- **The guns** (`data/weapons.js`): six-shooter 34 a shot, 6 rounds, fan = three times as fast and six times as wild;
  repeater 62 (58 till 2026-12-28: a gunman has 60), 12 rounds, sights = a tenth of the spread and half the speed on foot; coach gun 9 balls of 11, both
  barrels on Mouse 2 (5.4° wide; it was 6.8, and at 12 m two barrels did less than one). A head is worth 2.5 / 2.2 / 1.5 times. An outlaw who has not noticed takes half as much again.
  The sawn-off, the scoped rifle and the knife: the next section.
- **The outlaws** (`data/enemies.js`): gunman 60 health, rifleman 50, shotgunner 85, the wanted man 310 (his own in `data/bosses.js`). Each looks
  for a moment before he knows what he sees, and stands and aims before each shot (the player's warning).
- **Difficulty**: Greenhorn (half the damage, 0.7 of the aim, one outlaw aims at a time), Gunslinger (two),
  Desperado (1.5 and 1.2, three).
- **Night**: an outlaw sees half as far (`sightScale` in `data/skies.js`, the game's own rule).

## Loading, round by round (Robin, 2026-12-27)

"Mouse4 should also be reload. Reloading should be while holding, reloading one by one." `reload` is held: round after round
goes in while it is; let go, the one in his fingers goes in and the gun is shut. All below is mine.

- `w.load` 0 / 1 / 2: nothing, he loads, he goes on after the shot that broke it off (the key is still held). `w.due`: that shot.
- A quick press is one round; pressed again meanwhile, one more. A press on an empty gun does the same, the trigger held goes on.
- A gun that breaks open says when each round goes in: `reload.in`, parts of `reload.time`; `late`: it takes the last ones
  only while the key is held. `test/weapons.test.js` holds these against the moments in Virgil, AD's clips (`src/data/arms.js`).
- `reloadRound` of such a gun with `cut` or `skip` tells the picture and the ear that it is shut early.
- Full, and one round, in seconds: six-shooter 2.92 / 1.25, repeater 5.45 / 1.23, heavy revolver 2.80 / 1.33, coach gun 1.57 / 1.42,
  sawn-off 1.20 / 1.05, two six-shooters 3.22 / 1.65, lady's pistol 1.10 / 1.10. The scoped rifle loads itself, as before.

## More guns (Robin, 2026-12-24)

Robin, in Virgil, AD's chat: "add more guns, like shotgun, sawn off shotgun, rifle, sniper (aim with right click),
knife (throw with right click)". The coach gun is his shotgun and the repeater his rifle. Three are new. That they
are these three is the studios' reading of his words; **every number and where they lie are mine**.

| | Sawn-off | Scoped rifle | Bowie knife |
| --- | --- | --- | --- |
| Holds | 2 shells, the coach gun's own (one stock for both guns) | 1 heavy round, 24 spare at most | 3 knives, from the start of every level |
| Mouse 1 | one barrel: 12 balls of 11 (9 till 2026-12-28), 8.5° wide; the second 0.20 s after (coach gun 0.30) | one ball of 150: any outlaw but the wanted man (two, or one to the head) | a cut: 55, lands 0.12 s after the press, reaches 1.9 m, one every 0.40 s, forehand then backhand |
| Mouse 2 | both barrels, 11° wide; whom they hit within 5.5 m and do not kill is thrown two metres back and lies for 2 s (`knock` in `sim/game.js`; not the wanted men) | held: the eye to the glass in 0.30 s, 4.5 times bigger, the ball where the wires cross; walks at 1.6 m/s | throws it: leaves the hand 0.15 s after the press, the next knife is up 0.75 s after |
| Reload | 1.20 s (coach gun 1.55) | 1.50 s, begins by itself 0.45 s after every shot; the eye is off the glass meanwhile | none: a thrown knife is walked over to take it back |
| Far off | full to 4 m, a tenth at 12 m: 100 damage a barrel at 3 m, 36 at 6 m, nothing at 12 (coach gun 99, 66, 24) | from the hip 3.5° wide (1 of 12 at 38 m); full to 150 m | flies at 24 m/s, to the crosshair out to 10 m, 0.35 m low at 15 m; level, it comes down 23 m off |
| Heard | to 55 m | to 80 m | not at all |

- **The knife from behind.** A cut on a man who has not noticed does four times as much (220): the end of any
  outlaw but the wanted man (240). Thrown at such a man it does half as much again (105), as a ball does. A cut is
  never a head shot. A man feels somebody within 2.2 m in about a second even with his back turned: the cut has to
  come soon. Only the friends who can see him fall come to look; a wall between, and they stay as they were.
- **The thrown knife** (`g.knives`) stays in a man until he is down, then lies by him. It sticks in wood, dirt, hay
  and cloth; stone, adobe and iron throw it back and it falls, and that is heard 9 m off (in wood 5 m). It breaks
  glass on its way and flies on. If what it stands in moves, opens or breaks, it falls. It is taken back by walking
  over it (1.4 m, up to 2.3 m over his feet). With the last one thrown the gun he held before comes back by itself,
  and its key and the wheel pass the knife by until he has one again. Thrown at the sky it comes down inside the town.
- **The keys** (Robin, 2026-12-27: "Each weapon should be assigned to a key 1-9."; "Q should make you switch between last selected"): a weapon's key is its
  place in the belt (the next section). **Q** brings up the last one used that he can take (`w.past`, newest first; `gunBefore`): at a level's start the
  knife; with no knives left, the gun before that. Pressed again while the hand is still changing, it takes the change back at once, and so does
  the number of the gun he is leaving.
- **Spare rounds are kept by their kind**, not by the gun (`w.reserve[W.ammo]`): the two shotguns share one stock.
- New events: `swing { throw, back }`, `slash { hit }`, `knifeThrown`, `knifeHit { kind, point, dir, normal, mat,
  stuck, enemy, killed }`, `knifeFell`. `enemyDied` carries `unseen`: true when the knife, cut or thrown, ended a
  man who had not noticed the player (he goes down without a cry: Hank, SD's sound). New pickups: `weapon-sawnoff`, `weapon-longrifle`, `ammo-longrifle` (5),
  `knife` (one more, left lying when he has three).
- On the beat test: the sawn-off 0.15 / 0.45 / 1.20, the scoped rifle 0.45 / 0.30 / 1.50, the knife 0.45 / 0.75.

## What he takes along, and nine weapons more (Robin, 2026-12-30)

"I think we skip the loadout idea. Instead, when you pick a level, you should pick which weapons you want to bring ... a big bar at the bottom with numbers 1-9 ... It would remember what you used
last time. Also it should have the normal pistol as base on 2, and knife on 1." and "We need more pistols and guns that handle a little different but similiar. Right now i end up just using the normal
pistol as it feels most efficient." Which ones, every number and where they lie: mine.

- **Nine places** (`CARRY`): `belt` in the save is nine ids or null, a place is its key; at first the knife on 1 and the six-shooter on 2. He may put anything he has found on any key, those two
  as well. What he finds in a level goes on the next free key; the tenth, 0, is only for that. Older saves are read and brought up (version 4).
- **The kinds** (`WEAPON_KINDS`, `WEAPON_ORDER`): hand to hand, pistols, rifles, shotguns, odd ones: the columns of the page, the order of `?guns=1`.
- **The rounds**: 120 spare at most (96 before). The new pistols and the thirty-shot share them with the six-shooter; the nine-shooter's lower barrel takes the shotguns' shells.

| | Mouse 1 | Mouse 2 | Holds, loads | Lies in |
| --- | --- | --- | --- | --- |
| Quick revolver | 24, one every 0.18 s while held | to the eye | 7, all in with one push, 1.3 s | Lantern Gulch |
| Long revolver | 52, one every 0.55 s, full to 42 m | to the eye, dead on | 6, one by one (0.34 s) | the Canyon Queen |
| Nine-shooter | 27, one every 0.30 s | a barrel of shot under it, a shell at a time, again after 1.9 s | 9, one by one (0.26 s) | Silver Stair |
| Thirty-shot | 34, one every 0.30 s | to the eye | 30, three at a time (0.48 s) | the Noon Train |
| Broom | 26, a wide sweep that shoves everybody back | at their legs: they lie for 2.6 s | | Bitter Wells |
| Hayfork | 64, straight, 3 m | he runs at them with it: 110 | | Amber Lake |
| Meat hook | 40, as quick as the knife | catches a man 3 m off and pulls him down before his feet | | All Souls |
| Anchor | 170, all round him, slow; digs a drift | over his head and into the ground: everybody within 3.8 m lies | he walks slower with it | Low Water |
| Fireworks | flies and bursts: 120 in the middle, 3.6 m | stood in the ground it goes up after 2 s: everybody hears that, not him | 3 at a level's start, 5 at most | the Paper Circus |

Against a man of 60 (`node tools/guns.mjs`): at 5 m the quick revolver is a hair before the six-shooter, at 34 m the long one takes a third of its time; the six-shooter stays the all-round one.

- **An outlaw loads** (mine, 2026-12-30; `loads` in `data/enemies.js`): after 6 shots (7 with a rifle, 2 with a shotgun) 1.6 seconds more go by (0.8), and he says so. Event `enemyLoad`.
- `sim/rockets.js` has the fireworks; `blast` carries `kind: 'rocket'` and `up`. `slash` carries `extra` for each further man of one stroke.

## The belt, five weapons more, and the rounds (Robin, 2026-12-27; what goes along was changed on 2026-12-30, above)

Robin: "Do dynamite, lasso, six-shooters and a small pistol (like a lady would use). I also want a heavy revolver. Maybe instead, you would start with
knife on 1, six shooter on 2. Then before each level you would choose a loadout. And 1-2 new weapons on each map." and "there needs to be different
ammo, but also some sharing ammo so its not bothersome to use weapons." **Every number and rule below is mine.**

- **What he carries** is `w.slots`, one place a key. The wheel goes through all of it.
- **Found is his**: the moment he picks a weapon up it is kept in the save (`recordFound`), also if the try ends badly, and it lies ready on the page before the
  next level, on a key when one is free. A weapon he owns already gives its rounds.
- **The rounds** (`AMMO`): `rounds` (120 spare at most) for the six-shooter, the pair, the lady's pistol and the repeater; `shells` (30) for both
  shotguns; `big` (24) for the scoped rifle and the heavy revolver. A box he has no gun for becomes rounds.
- **Where they lie**: Bitter Wells repeater and coach gun; Lantern Gulch lasso and dynamite; the Noon Train sawn-off and lady's pistol; the Canyon Queen
  heavy revolver; Amber Lake scoped rifle; the Paper Circus the pair; All Souls the lamp oil; Low Water the harpoon gun. Every level can be done with the knife and the six-shooter alone (the bot, below).

| | Mouse 1 | Mouse 2 | Holds, loads | Heard |
| --- | --- | --- | --- | --- |
| Heavy revolver | 92, one every 0.72 s; goes through a man at 0.7 of its strength; full to 18 m, half at 55 (2026-12-28: before, one ball from the hip felled a man at 50 m) | a blow with the barrel: 30, no noise, he is off his feet for 2.2 s | 5, round by round (0.36 s each) | 60 m |
| Two six-shooters | the right hand: 34, one every 0.30 s, wider than one gun | the left hand, on its own time: both at once is twice as fast | 12, all in one move of 3.2 s | 48 m |
| Lady's pistol | 48 close, a quarter of it past 16 m; up in 0.12 s | held: behind his back. A man who has not made up his mind takes 3.5 times as long over it, and the first ball from there does three times as much to one who has noticed nothing | 2, in 1.1 s | 14 m |
| Dynamite | pressed it is lit, let go it is thrown; 2.6 s of fuse in all, in his hand too | lays a stick down, not lit: a ball or another blast sets it off | 3 at a level's start, 5 at most | the blast |
| Lamp oil (2026-12-28, All Souls) | pressed the rag is lit, let go it is thrown; it breaks where it lands and burns 7 s | stands a bottle on the ground, not lit: a ball breaks it | 3 at a level's start, 5 at most | the bottle, 16 m |
| Harpoon gun (2026-12-28, Low Water) | an iron: 180, goes on through a man, the only shot that goes on under water, his gun also while he swims | the iron with a line on it, 21 m: where it sticks (wood or stone) it pulls him there, out of the water too | 1, in 1.5 s, loads itself, once the line has let him go; 14 irons at most | 24 m |
| Lasso | the loop, 13 m: a man is off his feet for 2.4 s and dragged to 2.2 m before him, or falls off his roof; a thing or a box of rounds comes to his hand | a rope to a wall, a post or a roof's edge, 14 m: it pulls him up; rock and iron let it slide off (`ROPE_SLIDES`) | | not at all |

- **What the rope would do** (mine, 2026-12-28): `ropeSees` in `sim/hands.js` answers for the ring round the crosshair: `catches` (Mouse 1 would bring something back), `holds` (Mouse 2
  would hold). It asks the same `caught` as the throw, so the ring cannot say another thing than the rope does (`test/new-weapons.test.js`).
- **All the guns side by side**: `node tools/guns.mjs [health]` prints how long each takes to fell a man at 2, 6, 12, 25 and 50 m. Each should be the best at something.
- **A man off his feet** (`e.down`, `tripEnemy` in `sim/enemies.js`) lies, does nothing, and what strikes him does half as much again (`DOWN_HURT`); a cut there is
  as good as one from behind. A wanted man stands: the rope burns him and that is all.
- `sim/shape.js` is the one place that says how tall a man is as he stands, crouches or lies, for the balls, the knife and the rope.
- New events: `lit`, `thrown { kind: 'stick' }`, `stickLaid`, `rope { what }` (throw, man, thing, load, post, miss), `enemyDown { rope }`, `enemyUp`; `swing` and `slash`
  carry `blow`; `pickup` carries `weapon` and `key` when it is new to him.

## His ranch (Robin, 2026-12-27)

"I think in between levels we could have that you are on your ranch (and your house). Then you go to a board outside to pick a level or something."

**Nothing is used up there** (Robin, 2026-12-27: "When you are your ranch, shooting shouldnt consume ammo"): the goal `home` sets
`w.free`, and the gun stays full, the knife stays in his belt and the dynamite too (those two mine); of the knives he has thrown the
last twelve stay where they stuck.

`src/data/ranch.js`, id `ranch-home`: a level like any other with the goal `home`: nobody to fight, it never ends, and it is in no list of levels. What a place does
when he presses E there is `places: [{ at, y, text, opens }]`; the event is `opens { page }`: the board by the gate opens the levels, the rack in the house what
goes along. North of the yard is a range to try weapons on: bottles, crates, a barrel. Leaving the belt's page gives every weapon loaded again.

## No swarm (Robin, 2026-12-24)

His words after his first round: "Enemies are too many and attack you too fast. You get swarmed immiedetly." What
the rules do about it, every number Wade, GD's ("mine"), his to feel:

| What | Now | Before |
| --- | --- | --- |
| Outlaws in Bitter Wells | 10 in the town, standing apart, the first one alone, the store by the start empty; since 2026-12-28 also 19 in the hotel (each keeps to his room), 3 in the homes and 17 north of the gate | 15 |
| A shot (heard at 45 m) | the men within 14 m come to look; the others turn to it and stay at their posts, wary | within 20 m, and every man who saw the flash, from any distance |
| A man who starts a fight | his friends within 9 m come | within 16 m |
| A friend falls | the men within 7 m come | within 10 m |
| How many aim at once | one on Greenhorn, two on Gunslinger, three on Desperado; the others in the fight wait their turn | all of them |
| From "he has seen me" to his first aim | 0.6 to 1.1 s | 0.15 to 0.5 s |
| Gunman: to notice, to aim, between shots, his walk, how far he follows | 1.0 s, 0.85 s, 1.6 to 2.6 s, 3.0 m/s, 16 m | 0.7, 0.6, 1.1 to 1.8, 3.3, 28 |
| Rifleman: the same, and how far he sees | 1.2 s, 1.3 s, 2.8 to 3.8 s, 2.8 m/s, 12 m; sees 55 m | 0.85, 1.0, 2.2 to 3.0, 3.0, 12; 70 m |
| Shotgunner | 0.8 s, 0.7 s, 1.8 to 2.6 s, 3.4 m/s, 18 m | 0.5, 0.45, 1.3 to 1.9, 4.0, 30 |
| How far he follows, over floors (2026-12-27) | a floor up or down counts three times its height: a man posted upstairs stays upstairs | only the flat distance counted, so he came down into the room under his post |
| The wanted man | 0.5 s, 0.5 s, 0.7 to 1.2 s, 3.4 m/s | 0.35, 0.35, 0.45 to 0.8, 3.6 |
| The player's run is heard | at 10 m | 13 m |

A gunman 12 m away who faces the player fires his first shot after about 3 s (it was under 2). How hard a ball hits
and how often it hits are unchanged. Two tests hold the two new rules (`test/enemies.test.js`).

## A place you can handle (Robin, 2026-12-23)

His words: "I want the enviroment to feel interactable, thinga like: pushing on a cart to have it rolling to use as
cover; windows to shoot/crack/break; objects to break; bottles/glasses to shoot on tables/bars etc; objects you can
pick up and throw; barrels/boxes etc you can pick up and place to jump on to reach places like roofs/balconies etc.;
ammo around you can pick up (automatically when nearby) and also from dead enemies; shooting at things and walls
should leave marks". How each works, and every number, is Wade, GD's ("mine") until he has played it. The numbers
are in `data/things.js`; the rules in `sim/things.js`; 17 tests in `test/things.test.js`.

| His wish | How it works now |
| --- | --- |
| A cart to push as cover | A hand cart (2.4 m long, 1.25 high: over a crouched man's head, under a standing man's eye). Walk into either end and it rolls along its length at 2.6 m/s; let go and it rolls on about 2.6 m. It stops at a wall, a thing, an outlaw. It cannot be pushed from its side or broken, and it stops every ball. What stands on it rides along |
| Windows | Every window has glass. A man cannot go through it; a ball and a look can. The first ball makes a hole and cracks round it, the second blows it out with some pieces left in the frame (Robin, 2026-12-29); two balls at once, a thrown thing or a blast close by (`HANDLE.blowsOut`: 60, mine) take it out in one. A thrown knife is one ball. An outlaw's ball does the same. The events `crack` and `smash` say where the ball went through (`hit`) and which way it flew (`way`) |
| Things that break | Robin, 2026-12-26, in Virgil, AD's chat: "Also make a lot of things destructible by gun shots. Like glasses, plates, chairs etc. Obvious cover spots should take more hits tho so you can take cover". The numbers are Virgil, AD's, to be felt (`data/things.js`; his table is in `assets/models/train/NOTES.md`): what is small goes at the first ball; a chair or a stool takes 1 to 2; a table, a crate (270, eight balls of the six-shooter; it was 90), a barrel (300; it was 130), a trunk or a train seat 7 to 9; a sofa, a desk or a wardrobe 10 to 12; the piano and the billiard table 15 and more; bars, counters, beds, safes and stoves never. A thing that took a ball and stands says so (the event `worn`, with what is left of it from 1 to 0), and the picture shows the hole. Furniture that stands for good (a sofa, a seat, a desk) is one thing with one health, drawn with its house. A thing thrown fast breaks the glass, lamps and plates it flies through. The knife cuts things harder (80, was 30), so a crate still opens in four cuts. The outlaws' misses wear things down too, so cover does not last for ever. What stood on a broken thing falls. A crate may hold rounds (the level says which) |
| Bottles and glasses | Every table, bar and shelf is set with real ones, by luck from the level's own seed. One ball breaks one; the ball flies on. A shelf is its back and its boards, so a ball goes between the boards |
| Pick up and throw | E on the thing looked at, within 2.4 m: a crate or a barrel in both arms (30% slower), a chair, a bottle or a glass in one hand. The gun is put away meanwhile. Mouse 1 throws it where he looks; **Mouse 2 or E puts it down** (Robin, 2026-12-26, in Virgil, AD's chat: "You grab with E then throw it with mouse1 or drop with mouse2(or E)"), and the press that puts it down does not fan the gun or aim the rifle. To grab since then also: bags, suitcases, hatboxes, baskets, bedrolls, hats, sacks, buckets, spittoons, copper pots, side tables and trunks. A thrown crate does 40 to an outlaw it strikes, a barrel 45, a chair 22, a bottle 14. Glass breaks where it lands, and an outlaw who hears it goes there to look (a bottle is heard at 14 m) |
| Stack to reach a roof | E again sets it down where it is held: look up to hold it high, down to hold it low. Set down half onto another crate or barrel, it is squared up on it. A crate is 0.9 m and the jump 1.05 m: one crate and a pile of two beside it reach a porch roof |
| Rounds by walking, and from the dead | Everything that can be picked up is taken from 1.4 m (it was 0.95). Every dead outlaw leaves rounds for his own gun: 6 for a six-shooter, 4 for a repeater, 2 shells. The wanted man leaves his tonic as well |
| Marks | Every ball into the world leaves one, the player's and the outlaws'; the picture keeps the newest 640 (`docs/state/client.md`) |

Things an outlaw does with all this today: he walks round what stands in his way, is stopped by a cart, is hurt by
what is thrown at him, hears glass and wood break and comes to look. He does not push, carry, throw or hide behind
anything on purpose.

## Houses with rooms (Robin, 2026-12-24)

Robin, 2026-12-24, in Virgil, AD's chat: houses of at least three rooms with furniture of the time, "a massive hotel
in the middle of the town, thats 4 stores high", "a prison with prisoners behind bars... connected to the sheriffs
office", and many ways in: a back door, a window, "a hatch on the roof", "a balcony with connected stairs and door".
His words are in the brief. The plans are Virgil, AD's; the rules below are mine.

- **A house is built to a plan** (`src/data/houses.js` says the form; the plans are his `houses.json` in
  `assets/models/houses/`: casa, cabin, family, balcony, ranch, jail, hotel). A level says
  `"houses": [{ "id", "plan", "at": [x, z], "front": "s" | "w" | "n" | "e" }]` and the door every level comes
  through (`src/sim/level.js`) turns the plan in quarter turns and sets it down: its boxes, doors at any height,
  hatches, ladders, windows, lamps, furniture, posts and rooms. An outlaw may say `"post": "<house id>/<post name>"`;
  an outlaw, a thing or a pickup may say `"in": "<house id>"` with its place in the house's own metres. **Bitter
  Wells is built of them since 2026-12-24** ("The levels", below).
- **A chair drawn in under a table**: Virgil, AD's plans set chairs a hand's width in under their tables. In the
  rules a chair stands free, or it would jump back the first time something touched it, so the door every level
  comes through slides each one straight out until it touches nothing (0.1 m; 52 in Bitter Wells). One with no
  room behind it is left out, and the level lists it in `tucked` (one in the hotel's restaurant, by the west wall).
- **The trial town** (`src/data/levels/trial-houses.js`, mine): all seven plans round a street, six outlaws at
  posts in them, three prisoners in the jail. It is no level of the game and on no card of the menu; its own link
  opens it: `http://localhost:5180/?level=trial-houses`. 1 547 boxes, 554 things, 91 doors, 6 ladders, read in
  0.23 s. The bot clears it in 17 to 37 s: the six come down their stairs and out of their doors to him.
- **A ladder**: walk into it to climb (2.4 m a second), back off it or hold Ctrl to go down (so does pushing into
  it while looking well down), Space lets go. At its top he walks off onto the floor ahead. Not with a crate or a
  barrel in both arms. A plan's ladder with no floor ahead of it or beside it at its top is refused in plain words.
  Outlaws do not use ladders.
- **A hatch** is a door that lies flat: E from on top of it and from under it (from the ladder), it stops a head
  and a foot when shut, and is not shut on anybody. **A cell's door** ("bars") stops a body and lets a look and a
  ball through, shut or open.
- **Furniture** (`THINGS`): table, round table, small table, dresser, wardrobe, washstand, bench, trunk: cover
  that breaks, too heavy to carry (50 to 170 of the guns' damage; a six-shooter's ball is 34). A cloth screen hides
  a man and falls to the first ball. A stool is carried and thrown like a chair. Lamp, jug and plate break at a
  touch and are carried in one hand; a mirror hangs and breaks. Sizes Virgil, AD's, the rest mine.
- **A prisoner** is a kind of man with no gun: he stands in his cell, looks at who comes near, never fights, and is
  not counted in "outlaws left" nor in the goal. **Stand-in rule, mine, until Robin says** (the brief's open
  question 13): he can be shot, and nothing is gained or lost by it.
- **The outlaws walk stairs.** The way-finding (`src/sim/nav.js`) knows every height a man can stand at in each
  half-metre square (the ground, a porch, a stair's step, a floor upstairs) and joins two of them when a body can
  walk from one to the other, so a stair joins the floors with nothing said. A way as narrow as 0.8 m is found
  (a stair between its rails, the gap between a bed and a wall). A man upstairs with a stair down is no longer
  rooted to his post; one with no stair (a roof, a porch roof) holds it as before. **Off his path** (backing
  away, a step to the side) **no outlaw steps over an edge** with no floor within 0.7 m under it.
- **The numbers** (the trial town in the pane: the hotel, the jail and three houses): 1 394 boxes, 495 things,
  82 doors, 68 839 standing places, read in 0.34 s. An outlaw walks from the hotel's lobby to its fourth floor in
  19 s. A level may hold 6 000 boxes (it was 2 500).
- **Not tested:** nobody has played it; the weak laptop; a fight through several floors with many outlaws; the
  outlaws and cell doors (they open any door that is not locked); a hatch in a level played by the bot; what a
  man upstairs does when the stair is blocked by a crate.

## Horses (Robin, 2026-12-24)

Robin, 2026-12-24, in Virgil, AD's chat: "Make horses that can stand a little bit of everywhere it makes sense,
outside salons etc." How they look and where they stand is Virgil, AD's; the rules are mine.

- A level says `"horses": [{ "id", "at": [x, z], "deg", "y"?, "tied"?: [x, y, z] }]` (`src/data/horses.js` has
  the form). `deg` as an outlaw's `face`: 0 north, 90 west, any angle. Left out, `y` is the ground there.
- **A horse never walks.** It is a body that stops men and balls: three square boxes of 0.7 m along its spine,
  1.55 m high, since the world's boxes are not turned. From the side a ball stops 0.35 to 0.49 m from the spine
  at any angle; past its ends and over its back a ball flies on. The outlaws' way-finding goes round it.
- A ball that strikes one says the material `horse` and `on` the horse's id, the player's ball and an outlaw's
  alike. **Stand-in rule, mine, until Robin says** (the brief's open question 14): the ball stops with a puff of
  dust, no blood, no mark, and the horse stands. A thrown knife drops off it.
- A level where a horse shuts off a place that must be walked to is refused, as for any other wall.
- **Bitter Wells has twelve** (Virgil, AD's places, taken as made): two at the saloon's rail and one at its
  trough, two at the store, one at the bank, two before the hotel, one in the livery, two loose in the corral,
  one at a new rail by the freight office. With them in, every test passes and the bot clears the town on all
  three difficulties as before. Lantern Gulch has none.
- How a horse looks and moves is Virgil, AD's (`docs/state/art.md`). In a hard fright his picture leans up to
  0.2 m out of the body the rules know; left so (his call, and mine).

## The small things that stop a man (Robin, 2026-12-24)

Robin, 2026-12-24, in Virgil, AD's chat: "Work on updating the surroundjng graphics that add to immersion. Like
decorations, plants, pots. Things that would exist during that era." What they are and where they stand is
Virgil, AD's, and so is the reading of them (his lines in `src/sim/level.js`, taken as made, tested by me).

- A level says `"dressing": [{ "kind", "at": [x, z], "deg", "y"?, "seed"? }]` (`src/data/dressing.js` has the
  form and each kind's boxes). `deg` is the art's own: 0 looks south, 90 east. The world's boxes are not
  turned, so a thing stands by quarter turns. `y` left out is 0: a thing on a porch says its `y`. `seed` is
  for the picture alone.
- Fifteen kinds have a shape: a half barrel of flowers, a washing line (its two posts: a man walks under the
  line), a hen house, a pump, a chopping block, a barrow, an anvil, a bread oven, a stick fence, a rocking
  chair, a telegraph pole, a wrecked wagon, a dead tree, a grave's cross, a headboard. To a ball each is wood,
  but the oven (adobe) and the pump and the anvil (iron).
- A kind nobody knows, or a thing with no place, is refused in plain words.
- **Bitter Wells has 40**: nine rocking chairs on the porches, nine lengths of stick fence round the ranch's
  garden, five washing lines, four telegraph poles, three pumps, three chopping blocks, two half barrels before
  the hotel, an anvil, a bread oven, a barrow, a hen house, a wrecked wagon. With them in, every test passes
  and the bot clears the town on all three difficulties as before (in the real picture too: 72 s, no outlaw
  held up by one). Lantern Gulch has none.
- **Everything else of his stops nobody, and the rules do not know it**: 358 pots, benches, lanterns and the
  like, the hens, the plants. A pot breaks in the picture only (`docs/state/art.md`).

## A train (Robin, 2026-12-26)

"Build a train level. A moving train that you are on. You need to progress all the way ti the front to take down
the leader of the train." And of its first build, the same day: "The train looks too small and needs a lot more
details. It should also have different kinds of carts. Some with seats and rooms. Now it looks too thin and
empty." Everything below is mine.

- **The train stands still and the land runs past.** In the rules a train's level is its cars, standing where the
  level puts them; nothing in it moves but the people. The picture moves the land (`docs/state/client.md`). A
  level says so with `train: { speed (metres a second), rail (the length of a rail: 7.8 m, so a joint passes every 0.6 s, one beat of the music, Hank, SD's number), floor }` and how well its
  outlaws hear with `hear` (1 a quiet street; the train 0.6: over the wheels they hear a step and a shot less far).
- **The cars are plans** in the houses' own form, in `src/data/cars.js`, set down in a row by `coupled()`: so
  their doors, ladders, window glass, lamps, posts and things are the houses' rules, with nothing new. Four more
  words on a plan's box: `rail` stops a body and lets a ball and a look through (a hand rail), `bars` the same,
  drawn as iron bars (the express car's cage; a door may be of `kind: 'bars'` too), `air` stops a body and
  nothing else and nobody draws it, `hid` is felt and not drawn (the boiler). A box may carry its own paint
  (a ninth place, three numbers). A plan also carries what is for the eye alone (`trim`, `paint`) and for
  the ear (`rattle`: where glasses stand; `piano`).
- **The sizes.** Every car is 5 m wide (the tender 4.6, the engine 4.4), its deck 1.2 m up, 2.8 m high inside,
  the roof's top at 4.15; the passenger cars have a raised strip along the roof, a step of 0.4. An open platform
  0.8 m deep at each end of a closed car, a door 1.2 × 2.15 in each end wall. Cars stand 0.5 m apart with an
  iron plate over the gap. Eleven plans: caboose 10 m, stock car 13, box car 13, flat car 13, passenger car 18,
  dining car 18, sleeping car 18, saloon car 18, express car 14, tender 9, engine 14.
- **Sixteen cars and 240 m since 2026-12-28** (Robin: "Make the other levels longer. THis was a great change."; the rest mine): two stock cars, two box
  cars (the gang plays cards in one), two flat cars, two passenger cars, two sleeping cars. Six parts: the brakeman Ike Tolliver in a box car has the key
  (brass) to the express car · the passenger cars · Faro Ned Ames in a bedroom has the cage's key (iron) · the express car · the clerk in the cage has the cab's
  key · Hollis has shut the cab (`cab-gate`). The keys lie inside the cars: the roofs lead round a fight, not round the level. 29 outlaws, par 11 minutes.
  A car may stand in the train twice: same plan, its own name. 580 000 to 710 000 triangles, 235 to 314 draws. Pictures: `docs/shots/204`, `205`.
- **There is a way through every car**, not always down its middle: the dining car's kitchen, the sleeping
  car's four rooms and the express car's cage are walked round. A test walks it from the caboose to the cab and
  to every outlaw, with every thing standing in its place.
- **Who comes down on the land is left behind.** The player on the ground beside the train (lower than `floor`,
  0.6 m): the try is over at once (`fell`, then `died` with `fell: true`), and the land carries him away to
  the rear at the train's speed, so he watches the train leave. An outlaw the same: he is down, counted, and
  carried off. A crate or a bottle that comes to rest there is gone (`lost`); a knife that would lie or stick
  there is gone; a dead man's rounds are not dropped there.
- **Nobody walks off by mistake.** Hand rails round every platform, with `air` over them to 1.55 m: a jump is
  1.05 m and a rail 0.95, and without it a man who jumped at a rail landed on it and walked off (the bot did).
  Boards 0.45 m high round the flat car and a bar on stakes beside each of its loads; boards 0.95 m over the
  tender's top, with no stack of firewood within a step of them; a bar across the box car's open door. He can
  still leave by his own doing: a jump over the flat car's low boards, or a step off any roof (a roof has no
  rail).
- **Two ways forward.** Through the cars: the end doors (E) and the plates between. Over the roofs: a ladder in a
  corner of each platform of a closed car, 2.95 m up; from roof to roof is a 2.1 m gap, which a running jump
  clears (a jump from standing does not). The outlaws and the test's bot know only the way through.
- **An outlaw's own bounty**: a level may give one (`bounty`), as it may give him a name.

## Land that climbs (Robin, 2026-12-26: "a massive hotel in the mountains")

A level may carry `land` (`src/data/land.js`, mine): the ground as rects, each at its own height.

- **Flats** `{ rect, y, under? }`: level ground, solid from `under` (or 0) up to `y`. **Ramps**
  `{ rect, dir, y0, y1 }`: a slope, built as steps 5 cm high that a man walks up without a jolt. **Rock**
  `{ rect, top }`: stands that high wherever no walked ground is cut into it; nobody stands on it. **Holes**:
  where a house stands, because it has its own floor and what is under it.
- **`low`**: who comes lower has fallen into the canyon. It ends the try for the player (the event `fell`) and
  kills an outlaw; a thing or a knife that falls so far is gone. The level's `gone` holds the height.
- Everything set down without a height (props, outlaws, pickups, horses, the start) stands on the land's own
  height at its place. The edge of the level is a wall 140 m high.
- **A house may be lifted**: `{ plan, at, y }` sets the whole plan that much higher. The plans of this level are
  `src/data/grand.js` (mine): the hotel and five small houses.
- **Set pieces for thin places** (mine, 2026-12-28): `src/data/camps.js`, plans in the same words as the houses: the watch walk, the burnt cabin, the sluice, hay stooks, beehives, the coach, the packed
  wagon of those who leave, the hop loft, the rows of casks. A level sets them down under `houses`; their rails are bare timber (`rough`). In a level on a hill they stand in the level's own list, not in
  the plans the land is cut for.
- **A hidden door** (a door of kind `secret`, with a `name` and a `look`): shut, it is offered to Use only
  within 1.5 m ("Push the wine rack"). Until the player has opened it once the outlaws' way-finding does not know
  it; after that it is a door like any other. Nobody else opens one first.
- Picture only, read by nothing in the rules: `deep`, `drives`, `bridges`, `mouths`, `cuts`, `sheer`,
  `stones`, `tunnels`, and the level's `haze` (how thick the haze is against its sky's own).
- The bot (`src/sim/bot.js`): on such a level it looks further for a way (250 000 places, 60 000 elsewhere).
  Everywhere, since 2026-12-27: it counts a man or a thing on another floor as far off; it puts a man it found
  no way to behind the others for 25 s and does not drop him; it gives up on a thing only after 20 s of coming
  no nearer (a long walk that gets shorter is kept up: in a big house the key is three floors away); and with
  the key in his pocket it stands a step before the locked door, on the side a house's door looks out of or on
  either side of its leaf, trying the other side when no way is found to the first (the door's own square is
  shut to way-finding while it is locked: aiming at it left the bot standing in Bitter Wells).

## Water (Robin, 2026-12-27: "cozy big village by a big lake"; the rule and every number are mine)

A level may have water: `water: { y }`, a flat surface over the land's low places (`src/sim/player.js`,
numbers in `src/data/player.js`). The level says so on its card.

- **Wading.** From the shin up the water slows him, more the deeper: at the deepest he can still stand in
  (1.3 m) he walks at half his speed. He cannot crouch in water deeper than 0.6 m. His step is the water's own
  (`footstep` with `mat: 'water'`). A `land` says what he came down on the same way.
- **Swimming.** Where the water is deeper than 1.3 m he swims: 2.3 m a second (he runs at 5.4), no jump, no shot,
  no knife, nothing carried (what he held he lets go of). He floats with his eyes a hand over the water, and
  **lies low** (1.5 m long in the water, not 1.8 tall), so he goes under a jetty or a low bridge. `stroke` every
  stroke while he moves; `splash` when he goes in from a jump or a fall, with his speed.
- **Out again**: up any beach (the land's ramps run down under the water), or up a ladder that stands in the
  water (every jetty and the pier have one).
- **A ball ends at the surface** (a hit with `mat: 'water'`): nothing under water is struck.
- **The outlaws do not go in.** No standing place of the way-finder is deeper than a boot (0.3 m), and by water a
  standing place needs ground under its middle, not only under its rim (`src/sim/nav.js`; only on levels with
  water). An outlaw off his way does not step where the ground ahead is under water. Nobody shoots a swimmer
  less: he is slow and cannot answer, so the water is a way round, not a shelter.
- **The bot** (`src/sim/bot.js`) keeps to dry ground in a fight, trusts a way the way-finder gave it, and when it
  is in the water swims to the nearest beach or ladder.

## Card and canvas (Robin, 2026-12-27: "lots of those "papercut figures" style... With moving parts and layers"; every rule and number is mine)

- **Card and canvas hide a man and stop no ball.** A box with `paper` stops a body and a look (`clearLine`), and a
  ball flies through it (`raycast` in `src/sim/collide.js`). In a level or a plan: `how: 'paper'` (drawn) or
  `'veil'` (felt, not drawn: a figure or a tent draws it). So he can shoot through a tent's wall or a paper
  elephant, and so can they. The outlaws do not aim at a man they cannot see.
- **A figure** (`src/data/paper.js`, 54 kinds) is cut from flat card in layers; a part may swing or turn on a pin,
  or slide. Its `hide` rectangles are what stands in the way; a high or hanging one has none.
- **Cards that move by the rules** (`src/sim/cards.js`): `run` (to and fro, or round), `pop` (lies flat until he is
  near, then snaps up in 0.16 s) and `set` (a row of targets). Where a card is comes from the game's clock alone.
  A card hides what is behind it while it is there. A card hurts nobody. A ball through it lays it flat. A
  gallery's targets fall only to the player's own ball.
- **A set** (`sets` in a level: `{ id, opens, hint, text }`): when all its cards lie, its door springs open and the
  text is shown. Until then the door says the hint.
- Events: `cardUp`, `cardDown` (with how many are `left`), `setDone`; `door` with `by: 'clockwork'`.
- **Tents** (`src/data/tents.js`): a ring of canvas walls and a roof on one or more peaks, with openings.

## The show in the great tent (Robin, 2026-12-28: "massive tents with audience seats etc and swings comjng down feom the roof, flaming rings etc"; every rule and number is mine)

`src/sim/show.js`, the numbers in `src/data/show.js`, the tent's plan in `src/data/bigshow.js`; the level says `show: { with, opens, signs }` and a house's
plan holds the swings and the rings (`plan.show`). Checked by `test/show.test.js`.

- **The rope hangs beside the curtain** since 2026-12-30, on its right as one looks at the stage, under a lit board "PULL" (Robin: "I couldnt figure out how to open the curtains. I went on
  the side and jumped in and then i got softlocked"; until then it hung on the band's balcony, 60 m away). The stage has walls and a roof to 8.4 m (`BIG.house`): nobody climbs in over the
  side, and nobody has a shot at Quill, before the curtain is up. **Whoever gets behind it all the same** (`show.behind`: the room as five numbers) or hurts the wanted man **begins the show**
  (`tooSoon` in `sim/show.js`), and its doors open; so does a game that was kept while he sat there.
- **It begins with a rope** (a pull, `show.with`). The rings catch fire one after another, the doors in `show.opens` open for good (the stage's curtain and the
  back door), the swings come down from the roof in 3.4 s, the house lamps dim and the audience cheers. Until then nobody gets to the stage.
- **A swing**: E within 2.3 m of its bar, or fly past it within 1.25 m and he takes it by himself. It swings by its own weight; he looks round and cannot shoot.
  **Space lets go**, with the speed the swing has then, a small hop, and a lighter fall. Over a platform he steps off by himself. Four swings: two with a leap
  between them, one from each great pole out to its tower. A leap let go between 22 and 34 degrees gets across (the test flies three).
- **A net** under them throws him up a little and then holds him: no fall hurts there.
- **A burning ring** hurts 8 for every 0.45 s he touches the hoop itself, never in its middle. The one between the two swings has a gold star in it; he may also shoot it down.
- **The audience** is card: it hides a man, stops no ball, and nobody is hurt there.
- What happens is told as `show`, `hoop`, `trapeze` (what: take, low, off, bump, step) and `burn`. Never `swing` or `lit`: those are the knife's and the dynamite's.

## Snow, carts and ice (Robin, 2026-12-27: "enter by going in on a cable cart up the mountain", "caves going in the mountain", "a cart that goes into the mountain also"; every number is mine)

- **What carries men** (`src/sim/lifts.js`, a level's `lifts`): a cart on a cable goes by itself and takes whoever stands in it, the player and outlaws alike; `twin` hangs on
  the same rope and comes down as the other goes up. A cart on `rail` waits for its rider: E gets in, he sits, looks and shoots, and it runs by the slope. It turns with its
  track (`src/data/rail.js`) and lets him out at the end. Events: `ride` with `what`: `in`, `go`, `tower`, `fast`, `stop`.
  The unseen walls of a station are open where a cart passes (2026-12-28: one struck everybody out of the cart). `test/snow.test.js` rides up and lets nothing jolt him.
- **What one pulls** (`pulls`): E on a brake (the cable cart runs at 6 instead of 2.8 m a second), on a bell's rope. Event `pulled`.
- **The slide** (`src/sim/snow.js`, numbers in `src/data/snow.js`): the bell or a blast lets the snow go high up. After 3.2 s it comes down over the streets at 13 m a second.
  Until then a line in the corner says so and stays as long as the danger. Who stands under a roof is safe. In it: 55 off the player's health, a third off a wanted man's, every other man is gone. Once a level.
- **Bear traps** (`traps`): hold him 1.6 s and take 14; a ball beside one sets it off; they catch only the player.
- **Ice to climb** (`ice`): with the ice axe, Mouse 2 held before it, he climbs. The axe chops with Mouse 1 (82, slow) and hooks a man off his feet with Mouse 2 where there is no ice.
- **A fall into the cloud** is a fall into the canyon. The cloud itself hurts nobody.

## The night in the graveyard (Robin, 2026-12-28: "Very dark and creepy"; "should be dark and scary. Good crypts and big dungeon."; every rule and number is mine)

- **His lantern** (`lantern: true` in a level; F; `src/sim/night.js`, numbers in `src/data/night.js`): he comes with it lit. With it the outlaws see him 1.75 times as far off. It never burns out.
  Event `lantern { on }`; a line at the side tells it once, some nine seconds into the level.
- **Men who lie among the dead** (`lies: metres` on an enemy): they look like the bones beside them, and get up in 1.6 s when he is that near, on their own floor, or when they are shot. `wakes: <id>`: a
  fright or a lever stirs him instead. Event `rises`.
- **The frights** (`frights`): each once, none hurts, nine seconds apart at the least and never in a fight: `slam` (a gate falls shut), `crows`, `candles` (they go out one after another towards him),
  `ghost`, `lid`, `knock`, `breath` (his lantern goes out for 2.6 s), `bell`. The angels on the graves turn while nobody looks (picture only). Event `fright`.
- **The lid** (a gate with `deep`, `look: 'lid'`): lies over a stair and slides off when it is pushed (a pull); anybody at its foot who turns to it may push. **`look: 'grate'`** goes up and down; `'iron'` swings, bars.
- **`muffle: 5`** (a level): a shot is heard through a floor as if it were so many metres farther off for each metre of height.
- **Lamp oil** (`src/sim/oil.js`, `FIRE` in `src/data/weapons.js`): Mouse 1 held lights the rag, let go throws the bottle; it breaks where it lands. Mouse 2 stands one on the ground: a ball breaks it.
  The fire is 1.9 m round, burns 7 s, takes 40 of a man as it breaks out and 14 every quarter of a second in it, 3 of the player, and **it lights the dark**. Water puts it out. `g.fires`; events `spill`, `burntOut`, `burnt`.

## A town that is flooded (Wade, GD, 2026-12-28; `src/sim/flood.js`, `src/view/flood.js`)

- **`flood`** (a level): `pull` which pull lets it go, `after` how many seconds later, `lag` till the wave is there, `time` to rise, `y` the heights (dry, dry, first, later). `ashore`: the places
  on the dry side where whoever is swept away is set down. `g.water.y` is the water now, for everybody: the man, the outlaws, the things, the oil, the way-finding, the sound.
- **`changes`** on a box: it goes, or it comes, with a pull or with the flood (`tide`): the middle of the dam, the bridge to the church. The picture reads the same boxes.
- **`comes: 'flood'`** on a man: he is not there before. `comes: 'then'`: not before the pull named in `then` (the winch). Everybody still in the street as the wave comes is taken by it, and that counts as beaten.
- **He in deep water** swims, can hold no gun but the harpoon gun, and climbs out over an edge up to 0.55 m over the surface. In the wave itself he is taken off his feet and set down at the nearest place of `ashore`.
- **A boat** is a lift with `look: 'scow'` and `moored`: it lies still until its pull (`go`), then floats along its `way`.

## The levels

- **Low Water** (a late sun under a thunder cloud), since 2026-12-28 (Robin: "Your Town under the dam"; the rest mine). A town in a red valley under a wall of logs 16 m high. **He comes back down the street he went up, and
  it is under water.** In eleven short parts: up the main street · the clerk Horace Dill, upstairs in the water company's house, has the key · the stair up the dam · along its top to the gate house, where Silas Crow
  has lit two fuses · he stamps one out; the other goes, the middle of the dam bursts and the wave takes the town · down to the landing, the harpoon gun, and a scow on dry land that now floats · down between
  the upper windows to the hotel's balcony · the winch's handle in the sawyer's room · over the hotel's roof and a rope bridge, through the store to the saw mill · the winch under its roof lets the last piece
  of the flume down · over it to the church's roof and **Enoch Tarr** ($1500). 49 outlaws, 17 of them only after the flood. Eight big houses one can walk through from cellar floor to roof, 2050 boxes. Par 25 minutes. New to find: the
  harpoon gun. Stars: the valve house out in the lake, a trunk upstairs in the boarding house, one on the bell's beam on the church (shoot it down). **It has no song until Robin has picked one of Hank, SD's
  three** (mine). The plan and the map: `docs/plan-two-levels.md`.

- **All Souls** (after dark), since 2026-12-28 (Robin: "A massive cemetary with catacombs. A massive cathedral and some smaller houses. Very dark and creepy", then "Good crypts and big dungeon."). Three
  storeys over one another: **the graveyard** (76 by 70 m, hundreds of graves, the keeper's lodge, the gravedigger's cottage, the coffin maker's, the stonecutter's), **six crypts** in the face of a hill, each its
  own (the soldiers', the bride's, the founders', the miser's, the empty one, the drowned one), **the dungeon** on two floors under it (the monks' gallery with the dead in the walls, the bone cellar, the chapel of bones,
  the undertaker's store, the well, ten cells, the great hall with the moon through a hole in its roof, the black water), and **the cathedral** on top (60 m long, 20 m high, an organ loft, a tower).
  **In fourteen short parts**: the gates fall shut behind him · Jonah Creel, the gravedigger, has the founders' key · the lid off the middle tomb · west and north to the lever in the chapel of bones ·
  back east through the bars · down the well · Micah Grole, the turnkey, has the last gate's · the great hall, the black water · up the long stair into the nave · Edwin Thorne, the organist, has the altar's key
  up in the loft, and the organ stops when he falls · down behind the altar to **Lazarus Pell**, the undertaker ($1400). 47 outlaws, 12 of them lying. Par 25 minutes. Two ways into the dungeon more: the soldiers'
  ladder and the drowned one's hole. New to find: lamp oil in the gravedigger's cottage. Stars: the miser's trunk (his gate falls shut; a lever inside lifts it), the shut cell, up the bell tower. **It has no song until
  Robin has picked one of Hank, SD's three** (mine). The plan: `docs/plan-two-levels.md`.

- **Silver Stair** (sunrise in the snow), since 2026-12-27 (Robin: "I like town on a cliff", and with Virgil, AD's picture of it: "It should be more like this look"): a silver
  town on tall legs over a sea of cloud. He starts in the cloud, rides the cable cart out of it (48 s, about half of it with the brake off) and gets out on top, in the wheel house. The square has the church
  and its bell, the mine's mouth, and a pit with a rail round it, through which the day falls into the great hall in the mountain. Three streets hang one under the other,
  their houses on the rock's side and out over the edge on legs of their own, joined by open stairs and by tunnels through the rock. **The ore cart** goes from the square out
  over the roofs, in a wide bend over the cloud, into the rock and down to the hall (33 s, up to 7 m a second). The boss, **Abel Marten**, a trapper ($1200), lives in a den
  behind the lowest street: one shot, then he must load; when the snow flies he is at another of his six places, and a trap lies where he stood. **Since 2026-12-28 those places lie in a ring
  round his den** (Robin: "the boss was fleeing away too far ... it was kinda hard to track him down"): before, up to 54 m apart, now the next one is never far (`REACHED` in `sim/bosses.js`), his own gates fly
  open before him, and a red mark shows where he is once he has been out of sight for a second. Hunted for three minutes in the test he is 14 m off at the most. 30 outlaws. Par 19 minutes. Hidden: the ledge over the
  frozen fall. **In thirteen short parts since 2026-12-28** (Robin: "It was confusing and hard to know where to go."; the way is mine): up in the cart · the shift boss Owen Creed (the bunkhouse on the
  square) has the mine's key · the ice axe hangs in the same house · a drift lies before the mine's mouth: here he learns to dig · down to the hall · a lever there lifts the gate to the streets · the
  storekeeper Cole Vance on the top street has the assay office's key · in there Nat Grimes has the church's · **the church on the square**: Jory Flint stands at its altar with the den's key, and the star's
  trunk is beside him · ring the bell: the slide frees the ore cart · down in that · the den. **Five signposts** (`snow.posts`: `{ at, y, boards: [[words, [x, z]]] }`; each board points at its place)
  stand where ways part. Who goes over a rail to the streets without the first key comes up through the mine and draws the bolt, which clears the drift too.
- **The Paper Circus** (night), since 2026-12-27 (Robin: "Oh do the circus. I want it to have lots of those
  "papercut figures" style"), and all in engraved paper since the same day (Virgil, AD). 116 by 121 m inside a fence. He
  walks in **through a jester's mouth** as high as a house. North from there: **the midway** (a ticket booth, stalls for
  sweets, bottles and masks, flags and lamps on masts, two balloons), **the shooting range** to the west (four ducks, a
  hare, a buffalo, two bullseyes; all eight down open the prize door behind it), **the paper theatre** to the east (a
  ship and a whale on a sea that slides; men behind the sky), **the carousel** in the middle, **the menagerie** (a lion,
  a bear and a peacock in wagons) and **the big wheel** to the west, **a small street** of three town houses in the far
  west, **the crooked house** to the east (Robin: "scale is weird. Optical illusions. Uneven. Walking inside feels weird
  and crooked"; seven rooms: a hall that looks longer than it is, a leaning parlour, a drum that turns, a giant's room,
  a room upside down, a room of wrong sizes, a hall of doors), **the mirror house** by the east fence (Robin: "mirror
  house"; a maze of 9 by 8 arches: open, mirror or plain glass), and **the big top** at the north end: the ring, benches
  one can go under, two poles with a perch each, and the stage where Ambrose Quill ($1000) stands among card men in his
  own coat who slide to and fro before him (until 2026-12-28; now the stage manager's place, below). Behind it the back lot with three
  caravans, a dressing tent and a store tent. **Hidden**: the range's prizes, the other side of the paper sky, the rope walker's perch (a ladder), the
  ringmaster's caravan. **37 outlaws** (24 with revolvers, 8 with shotguns, 4 with rifles, Quill); five men of card snap up in the grounds. Par 10
  minutes. He brings his guns.
  **Since 2026-12-28 twice as deep, with the Grand Tent** (Robin: "needs to be bigger and also have those massive tents with audience seats"; the rest mine),
  in five parts: the stage manager **Cornelius Flood** in the big top has the gate key · the show gate behind it · a street of lamps with stalls and
  cages, and the yard before the tent · **the Grand Tent**, 88 by 64 m and 32 m high: three rings, seats in steps on all sides with more than 500 people of card, two great
  poles and two towers with platforms at 13.5 m, a band's balcony over the way in · the rope beside the curtain begins the show · Ambrose Quill on the stage behind the
  curtain, who flees as before to the crooked house, far to the south; the way back stands open. The star over the poles hangs in the burning ring. More
  hidden places: under the audience, the top of the west tower. 63 outlaws, 2 539 boxes, 41 doors, 72 pickups, par 18 minutes. The small big top has an audience too.

- **Amber Lake** (first light), since 2026-12-27 (Robin: "create a new map. And get creative!... cozy big village
  by a big lake. Connected over some small island in the lake, with bridges... some type of working facility
  going on (theme of the place)"). The works is a brewery (mine): Brandt's Brewery, on the hop harvest fair's
  morning. The level is 216 by 162 m, most of it water. He comes down the shore road into **the village on the
  west shore** (six homes, the bakery, the inn on the green, the school, a jetty), crosses **the stone bridge**
  to **the fair island** (the bandstand, stalls, two beer tents), **the covered bridge** to **the coopers'
  island** (the cooperage, the cask yard, a jetty), and **the trestle bridge** with the works' rails to **the
  brewery island**: the yard with the wheel house (its great wheel turns in the race), the engine house with
  its chimney, the cask yard, the pier with a barge, the beer garden; behind them the hill (3 m up, by the cart
  road or the steps) with the malt house and its kiln, three rows of hops and the brewer's house; and an islet
  behind the hill with the ice house. The south shore (the church, three homes, a jetty) is reached round the
  lake's west end. **The brewhouse** is five floors: the cellar set into the hill (the fermenting floor and the
  cold cellars), the copper hall (three coppers on the boil), the mash floor, the malt loft, where Ezra Shrike
  sits ($900). Up by the stairs; the hoist's ladder on the yard side (9 m) ends at the loft's door, bolted on the inside since 2026-12-28. **Other
  ways**: wade the cattle ford between the coopers' island and the yard; swim anywhere. **Hidden**: the brewer's
  vault behind the bottle rack in the cold cellar (E), the ice house (swim to its islet), the bell
  loft (the ladder in the church), the rock off the fair island (stepping stones). **40 outlaws** since the doors were mended (44 before: 29 with
  revolvers, 8 with shotguns, 6 with rifles, Shrike); three hold their places (the inn's balcony, the barge, the
  bell loft), and since 2026-12-28 those in the houses keep to them, Shrike to his loft too. Par 21 minutes. **Since 2026-12-28 in seven parts** (Robin: "Make the other
  levels longer. THis was a great change."; the way is mine): the bridge off the green is locked, and Gil Sadler has the key, upstairs in the inn · the covered bridge's is with
  the sexton Amos Rudd, in the church on the south shore · to the coopers' island · on to the brewery by the trestle or the ford · the brewhouse is locked, and the foreman Dell
  Crane has the key, in the brewer's house on the hill · the steam engine in the yard lifts the gate before the malt loft's stair · up to Shrike. Who swims past a bridge is let
  (the swim is slow, and nobody shoots while he swims). 2 071 boxes, 50 doors, 6 ladders, 476 things, 126 lamps. All 34 plans are
  in `src/data/lake.js`, built with the hotel's plan tool; the level's `wheels`, `stacks` (smoke and steam),
  `ear` and `sounds` are for the picture and the ear alone.

- **The Canyon Queen** (dusk), since 2026-12-26 (Robin: "a massive hotel in the mountains... a great reveal as
  you come up around the path further up"). He starts at the foot of a mountain path (a turnout with his horse),
  climbs north along the mountain's west face, past a lookout's camp at the first corner, east through a cleft,
  north again up a slot 5 m wide and 46 m long, and comes out on a ledge: the hotel stands across a bridge of
  22 m, on a mesa with canyon all round. From the start and the first corner no line of sight reaches the hotel
  (a test holds it). On the mesa: the gatehouse, the stable, the bath house, the chapel with its bell tower, the
  pavilion on the north headland, a fountain, trees. The hotel is 46 by 26 m on four floors and a roof. The
  basement: storage, the wine cellar, the engine room (the boiler and a steam engine), the vault behind bars
  with the ballroom's key. The ground floor: a veranda with tables, the lobby open through three floors with
  galleries, the reception desk, the grand stairs, the restaurant, the kitchen (its door in the west wall), the
  saloon (a side door east), the office. The first floor (since 2026-12-27, after Robin's list of places and
  Virgil, AD's map): west a ballroom two floors high with a bar, a buffet and its own stair up to the band's
  balcony; east a room for cards and billiards and a smoking lounge with a fire; north of the corridors a small
  bedroom and a big one (west) and a family's two rooms joined by a door (east). The second floor: the band's
  balcony, four bedrooms, the colonel's suite behind a locked door; the roof by a ladder. Doors lead from the
  ballroom and the lounge onto the balcony over the veranda, and from the lobby's gallery into the ballroom and
  the games room, so one walks in rings. A coal chute 1.2 m high runs from behind the coal in the engine room
  to a shaft under a hatch in the east yard: only a crouched man gets through (Ctrl), and the outlaws know no
  way through it. Behind the house (the same day, after Virgil, AD's map): two wings one floor high, each
  entered by a door under a back stair, and the court between them, open to the north, with a sundial, benches
  and tables. West the library (tall cases of books, two standing free), and behind one case that is a door
  the shut rooms (what an owner left under sheets); a ladder under a hatch goes from them up to the wing's
  roof. East the winter garden, glass on three sides, and low in its wall behind the leaves a second crawl,
  into the passage behind the office's bookcases and so to the ladder down to the vault. Each wing's roof is a
  place to sit, reached by a ladder from the court. On the main roof the south-east tower is a room: a door, a
  glass on its legs, and a hatch with a ladder down beside the colonel's bed, so his rooms can be reached
  without the key by a man who finds it. Not built: an attic and a crawl behind gables (the roof is flat; it
  waits for Virgil, AD's roof). Six hidden doors: four in the cellar, each to a tunnel that comes up by a ladder
  under one of the small houses (the north one also opens as a window in the cliff, and branches to the
  chapel), the office bookcase, to a ladder down into the vault, and the library's tall bookcase. 44 outlaws (46 until the doors were mended)
  (Robin, 2026-12-27: "fill it with enemies"), the last of them Colonel Rook: every part of the house has its
  man or two, and a man of a room is on a short leash (5 to 10 m) so that he keeps to his room and its door;
  34 pickups; 8 hidden places; par 780 s. Every number and name in it is mine.
  **Longer since 2026-12-28** (Robin: "Make the other levels longer. THis was a great change."; how is mine): four keys, nine parts. The house is locked, and the gatekeeper
  Lyle Fenn has its key (brass; it fits all seven doors; a shutter, the coal chute or a tunnel lead in as well, and then that part is passed over) · the guest book on the
  desk (E) says who has the vault's key · Deacon Sloane, in the chapel (silver) · the vault, where the ballroom's key lies (gold) · Captain Lorne, locked in the ballroom,
  has the colonel's (iron) · the colonel. 47 outlaws, par 18 minutes. A test holds the order of the keys. Picture: `docs/shots/206`.
- **The Noon Train** (noon), since 2026-12-26: eleven cars, 163 m, running north. From the rear: the caboose
  (he starts in it), the stock car (two horses in its stalls, a gunman), the box car (two gunmen, one at its
  open door), the flat car of sawn timber (a shotgunner), the passenger car with its seats (two gunmen, and a
  rifleman on its roof who never leaves it), the dining car (a gunman at the tables, a shotgunner in the
  kitchen), the sleeping car (a gunman in the corridor, one in the room whose door stands open; four rooms),
  the saloon car (a shotgunner behind the bar, a gunman at the cards; a piano), the express car (a gunman by
  the cage that holds the safe), the tender (a rifleman on the firewood) and the engine: Slim Hollis in the
  cab, $500. Sixteen outlaws; bring Hollis down. Par 7 minutes. Starts with every gun found before. 23 pickups
  (rounds, five tonics, two canteens, a spare knife), some only on the roofs, in the rooms or in the cage. 717
  boxes, 22 doors, 16 ladders, 308 things (36 of them the dining car's chairs, which break and can be thrown). The first train (seven cars 3.6 m wide, ten outlaws) is in the
  history of `src/data/cars.js`.
- **Bitter Wells** (golden hour), **built round the new houses since 2026-12-24** (Robin, 2026-12-24, in Virgil,
  AD's chat: "a massive hotel in the middle of the town"). The layout is Virgil, AD's draft, taken as made; the
  outlaws' count and places are mine. The hotel of four storeys stands in the middle at the head of the street
  from the start, its big door to the south, the well before it; the street goes round it on both sides to the
  freight office. The jail with the sheriff's office stands where the sheriff's was. The five homes stand round
  them: the family's house east of the hotel, the balcony house west of it, the cabin and the adobe house on the
  cross road to the west, the ranch house last to the east. The store, the saloon, the bank, the livery and the
  freight office stand where they stood; the assay office moved west. The town is 8 m wider on both sides.
  **10 outlaws, the same ten** (one walks the street, two in the saloon, one in the bank, one in the hotel's lobby,
  a rifleman on the hotel's west balcony who does not see the start, two in the yard, two in the freight office),
  and four prisoners in the jail's cells, who are not counted. The wanted man Josiah Crane is behind an
  iron-locked door, Big Lem in the saloon carries the key. Par 6 minutes. The player starts with the six-shooter
  and three knives. The repeater is in the sheriff's office, the coach gun on the west side; the jail's roof (up the ladder
  at the back, or up the one between the cells and out of the hatch) has rounds; a tonic in its kitchen; rifle rounds in its suite; buffalo rounds on its roof for those who
  climb all the way; two spare knives (the saloon, the freight yard). 1 745 boxes, 99 doors, 784 things to
  handle: 155 windows, 34 crates, 24 barrels, 80 chairs, 163 bottles, 55 glasses, 2 hand carts and the furniture.
  It was, until that day: a street of eight plain buildings, 282 things, the hotel a box of two storeys.
  **Since 2026-12-28 about four times as long** (Robin: "the levels were too small"; "The hotell in the first level needs to have
  more bad guys, even in some bed rooms"; the rest mine), in six parts: Big Lem in the saloon has the hotel's key (brass) · the
  paymaster Cass Pruitt on its top floor has the freight office's key (iron) · the freight office · the gate key there, on Hob
  Kettle · the north gate, a gully through the rock with a camp in it, and up to the old mission by the wells · Josiah Crane before the
  altar. The plan `mission` (`src/data/mission.js`): a church of mud brick with a loft, a court with a covered walk, three cells, a hall,
  a kitchen, a roof to walk on. 48 outlaws, 2 387 boxes, bounds 108 by 260 m, par 15 minutes. The assay office's star moved.
- **Lantern Gulch** (night): a camp in a gulch, and since 2026-12-27 a cleft in the rock behind it, three metres wide, to
  a hollow nobody sees from the gulch: a cabin with **Silas Varn** in its kitchen. 11 outlaws then, par 6 minutes.
  **Since 2026-12-28 four times as long** (Robin: "Make the other levels longer. THis was a great change."; the rest mine), in eight parts:
  Dutch Weller in the camp has the key (brass) to a gate in the cleft · a crooked wash with lanterns up through the rocks, a digger's claim
  in a pocket off it · the diggings, where the foreman Abel Stroud has the mine's key (iron) in his office · the mine, whose way on is buried: the fuse
  lies in the powder store, the charge before the rock · a hall under the hill · the hollow and Varn, 156 m farther north than they were. The mine is the plan
  `mine` (`src/data/mine.js`). 30 outlaws, 507 boxes, bounds 80 by 278 m, par 12 minutes. Pictures: `docs/shots/202`, `203`.

## The balance, as the bot plays it (2026-12-24, after "no swarm")

**All nine levels, seven of them after they were made longer** (2026-12-28, `test/bot.test.js`, the knife and the six-shooter only, 6 seeds a difficulty; the mean time and the mean lowest
health on Gunslinger; the bot fetches the stars too, and a person needs two to three times as long):

| Level | Greenhorn / Gunslinger / Desperado, of 6 | Time | Lowest health | Par |
| --- | --- | --- | --- | --- |
| Bitter Wells | 6 / 6 / 5 | 6:42 | 51 | 15:00 |
| Lantern Gulch | 6 / 6 / 6 | 5:15 | 66 | 12:00 |
| The Noon Train | 6 / 6 / 6 | 2:08 | 75 | 11:00 |
| The Canyon Queen | 6 / 5 / 6 | 5:29 | 68 | 18:00 |
| Amber Lake | 6 / 5 / 4 | 7:41 | 37 | 21:00 |
| The Paper Circus | 6 / 5 / 1 | 10:43 | 45 | 18:00 |
| Silver Stair | 6 / 6 / 6 | 6:17 | 64 | 19:00 |
| All Souls | 6 / 6 / 4 | 11:01 | 52 | 25:00 |
| Low Water | 5 / 5 / 2 | 9:16 | 32 | 25:00 |

The train is still the shortest by far. The lake and the circus are the hard ones; on Desperado the bot clears the circus on 0 to 2 seeds
of 6, from run to run. What follows is older.

**With only the knife and the six-shooter** (2026-12-27, the belt; `test/bot.test.js`, cleared of 6 seeds on Greenhorn / Gunslinger / Desperado): Bitter Wells
6, 6, 5, Lantern Gulch 6, 6, 6, the Noon Train 6, 6, 6, the Canyon Queen 6, 5, 4, Amber Lake 6, 6, 1, the Paper Circus 6, 4, 1. The bot uses no dynamite and no rope. On
Desperado the lake and the circus want more than a six-shooter, and that is meant: they can be played last, with what the others gave him.

**Before the belt, with bosses, stars and every door open to the outlaws** (`npm run bot:many -- all all 16`, 2026-12-27; games
cleared of 16 on Greenhorn / Gunslinger / Desperado, and the mean time on Gunslinger). The bot fetches the three stars too.

| Level | G / G / D | Time | Par |
| --- | --- | --- | --- |
| Bitter Wells, before 2026-12-28 | 16 / 16 / 16 | 1:47 | 6:00 |
| Bitter Wells, the long one (12 seeds on Gunslinger, 9 on Desperado) | - / 12 / 7 | 6:20 | 15:00 |
| Lantern Gulch, before 2026-12-28 | 16 / 16 / 16 | 1:12 | 6:00 |
| Lantern Gulch, the long one (6 seeds on Gunslinger, one each on the others; the belt only) | 1 of 1 / 6 of 6 / 1 of 1 | 5:31 | 12:00 |
| The Noon Train, before 2026-12-28 | 16 / 16 / 16 | 1:00 | 7:00 |
| The Noon Train, sixteen cars (6 seeds on Gunslinger, one each on the others; the belt only) | 1 of 1 / 6 of 6 / 1 of 1 | 2:58 | 11:00 |
| The Canyon Queen, before 2026-12-28 | 16 / 16 / 14 | 4:11 | 13:00 |
| The Canyon Queen with its keys (6 seeds on Gunslinger, one on Desperado; the belt only) | – / 6 of 6 / 1 of 1 | 5:23 | 18:00 |
| Silver Stair, before 2026-12-28 (6 seeds) | – / 6 of 6 / – | 4:05 | 12:00 |
| Silver Stair in ten parts (8 seeds on Gunslinger, 4 of 5 on Desperado; the belt only) | – / 8 of 8 / 4 of 5 | 6:00 | 19:00 |
| Amber Lake, before 2026-12-28 | 16 / 14 / 7 | 8:36 (much of it lost rounds across the water) | 15:00 |
| Amber Lake in seven parts (6 seeds on Gunslinger, to the boss's fall; 3 on Desperado; the belt only) | – / 5 of 6 / 2 of 3 | 6:50 | 21:00 |
| The Paper Circus, before 2026-12-28 | 16 / 15 / 16 | 5:59 | 10:00 |
| The Paper Circus with the Grand Tent (6 seeds, only the knife and what is on the belt) | 6 / 6 / 2 of 6 | 14:18 | 18:00 |

**The Canyon Queen was hard for the bot** (10 of 16 on Gunslinger on 2026-12-28: it fell on the drive and in the lobby in the first three minutes). Since the same day
the men of the rooms keep to their rooms (`keeps`), the bridge's man has a six-shooter for a rifle, and rounds and tonic lie by the bridge and in the gatehouse: 7 of 7.

With the doors mended the outlaws came from more sides, and the hotel read 16 / 15 / 10 and the lake 16 / 12 / 6. Eased
the same day (mine): the lake lost four men (the fair's east, two in the yard, one in the vats) and the coopers' rifle
became a six-shooter; the hotel lost the porter and one man on the second floor, and two men of the lobby got shorter
leashes. What follows is older.

With Virgil, AD's rooms in and his tougher cover (2026-12-27, later: a crate takes eight balls where it took
three): Bitter Wells, Lantern Gulch, the Noon Train and the Canyon Queen are cleared 6 of 6 on all three
difficulties. The Canyon Queen, with the lobby's furniture felt: Greenhorn in 241 to 386 seconds (81 to 100
health left), Gunslinger in 256 to 288 (46 to 100 left, its lowest moment 34), Desperado in 252 to 311 (43 to
100 left, its lowest moment 18).

The first Paper Circus, before Virgil, AD's houses, on 16 seeds a difficulty (`npm run bot:many`, 2026-12-27; nothing had to be
tuned): Greenhorn 16 of 16 (144 to 293 seconds, its lowest moment 66 to 100, 90 as a mean), Gunslinger 15 of 16
(127 to 336 seconds, lowest 21 to 100, mean 71), Desperado 13 of 16 (206 to 379 seconds, lowest 13 to 91, mean
52). It falls in the big top and by the carousel. The bot goes straight for Quill and leaves about seven of the 34.

Amber Lake with the tougher cover, on 16 seeds a difficulty (`npm run bot:many`, 2026-12-27): Greenhorn 16 of
16, Gunslinger 15 of 16 (375 to 578 seconds, its lowest moment 9 to 70; the one fall at the trestle's head),
Desperado 8 of 16 (it falls on the fair island and in the brewery's yard). On the test's own six seeds that
reads 6, 5 and 3 of 6. A tonic at the trestle's head and a revolver for the rifle at the bridge's far end were
tried the same day and made it worse on 16 seeds (12 of 16, two runs not through in 600 seconds): both were
taken out again. A bot that cannot fall clears the lake in 437 to 546 seconds, as before.

Amber Lake (2026-12-27, 44 outlaws): cleared 6 of 6 on Greenhorn (399 to 476 seconds, 36 to 41 of the 44 down,
69 to 100 health left), 6 of 6 on Gunslinger (397 to 578 seconds, 52 to 84 health left, its lowest moment 9 to
47), **3 of 6 on Desperado** (it fell twice on the fair island with 14 and 15 down, and once in the brewery's
yard with 33 down). The par is 900 seconds. A bot that cannot fall clears it on all four seeds in 437 to 546
seconds, so there is a way through. The other four levels the same day: 6 of 6 on all three, as before.
The first honest run, with 49 outlaws as first placed: 6 of 6 on Greenhorn, 0 of 6 on Gunslinger and Desperado.
It died on the stone bridge and in the brewery's yard: riflemen shot across the open water at up to 68 m. Done:
the rifles on the bridge, the barge and the garden became revolvers, five men went, the yard's and the
brewhouse's men got leashes of 5 to 7 m, four tonics more, two beer tents between the fair and the shore,
shutters on the bell loft's east side. The bot swims only when it has fallen in, takes no hidden way and never
uses the ford or the hoist's ladder, so a person has more ways than it does. Whether 44 is too many, and how
hard Desperado should be here, is Robin's to feel.

The Canyon Queen (2026-12-27, with the ballroom and the other new rooms, 31 outlaws): cleared 6 of 6 on all
three, in 315 to 382 seconds (the par is 780), with 21 to 23 of the 31 down and 70 to 100 health left. Before
the bot learnt three things that day it stuck on half its tries: it weighed two boxes anew at every step and
walked between them at the veranda's steps (now it keeps to the one it set out for), it hung on a ladder right
under the place it wanted (now it climbs on), and it wanted a dropped box no man can reach (now it leaves a
thing longer each time it gives it up). All four levels 6 of 6 on all three after that.
The same day, the whole house built and filled (46 outlaws): the first try with the usual leash killed the bot
on Desperado in the lobby in 92 s, with the men of two floors round it (the lobby is open through three floors
and the leash counted no height). With height counted and the room men on short leashes: 6 of 6 on all three,
in 217 to 365 seconds, 31 to 38 of the 46 down, 62 to 100 health left. Three more things the bot learnt on
the way: before a locked door with the key it turns to the door (it stood beside it looking down the
corridor); a thing whose way ends somewhere else (up a ladder, behind a hidden door) it leaves alone; hanging
on a ladder with no way to what it wants, it climbs down. The bot does not
find hidden doors, climbs no ladder for a man on the roof, and walks the long way for the key, so the men in
the tunnels and on the roof are never met. A person who finds a tunnel may be faster. The outlaws were placed
once and not tuned; whether 29 is too many is Robin's to feel. Bitter Wells the same day, after the bot's
changes: 6 of 6 on all three, in 64 to 89 seconds, as before.

The Noon Train (2026-12-26, the train of eleven cars): cleared 6 of 6 on all three, in 54 to 83 seconds, hurt 0
to 37 on Gunslinger and 0 to 48 on Desperado. The bot never misses a head for long and takes only the way
through the cars, so a person will be a good deal slower; whether sixteen men are too many or too few is
Robin's to feel. The outlaws were placed once and not tuned.

Bitter Wells, **the new town of 2026-12-24**: cleared 6 of 6 on Greenhorn, Gunslinger and Desperado, in 61 to 78
seconds, with 61 to 100 health left, 8 to 10 of the ten down. That is easier than the old town for the bot (it was
6, 6 and 3 of 6 in about two minutes): the hotel stands between the men, so fewer see him at once, and the way to
the wanted man is shorter. Whether it is too easy for a person is Robin's to feel; nothing was changed to make it
harder. (The bot stands in the open, a person uses cover, and it handles nothing.) Lantern Gulch: 6 of 6 on all
three in under half a minute: **too easy**, and the bot is not blinded by the dark; not touched, Robin has not
played it.

An outlaw's `enemyShot` carries `mat`: what his miss struck (null for a hit, or a ball that flew on into the open),
with `normal` (which way the face it struck looks) and `on` (the door or thing it struck, if any), so the sound and
the picture can treat it as they treat the player's own balls. A ball of the player's that ends in the world
carries `on` and `broke` the same way.

`landsOn(w, tick, t, dt)` in `src/sim/weapons.js` tells the picture and the sound on which step a count with `t`
seconds left runs out (with the beat test on: the music's small step nearest to it). They use it to start a move of
the hand and its sound a moment early, so that a round is seen and heard to seat on the step it is counted.

## The beat test (a switch, not a decision)

Robin, 2026-12-22, asked how the guns on the music's beat would play, and then: "yes build it as a switch so i can
feel it". The switch is `input.beat`, handed to the rules every step, so it can be flipped in the middle of a fight
(the B key, Settings, `?beat=`). Every number is Wade, GD's ("mine"), in `BEAT` in `data/weapons.js`.

| Setting | What the rules do |
| --- | --- |
| 0 off | the guns as they were |
| 1 in time | every time of the guns is a whole count of the music's small step (0.15 s at 100 beats a minute); a press up to 0.2 s too early is remembered and fires when the gun is ready |
| 2 locked | the same, and every time of the gun ends on the music's small step nearest to its own end, never more than 0.07 s sooner or later. The first shot leaves the moment the trigger is pulled; the shots after it while the trigger is held, each round of a reload, its end, and the gun coming up all land on a step |

| Time | Off | On the beat | Small steps |
| --- | --- | --- | --- |
| six-shooter, a careful shot | 0.40 (0.417 as played) | 0.45 | 3 |
| six-shooter, fanned | 0.13 | 0.15 | 1 |
| six-shooter reload: open, a round, the end (the cylinder spun, the gate, the hammer: Robin, 2026-12-24, in Virgil, AD's chat, "2 like you said"; it was 0.28 and 0.30 without the spin) | 0.45, 0.32, 0.44 | 0.45, 0.30, 0.45 | 3, 2, 3 |
| repeater, a shot and the lever | 0.62 | 0.60 | 4 (one beat) |
| repeater to the shoulder | 0.16 | 0.15 | 1 |
| repeater reload: open, a round, shut | 0.50, 0.38, 0.32 | 0.45, 0.30, 0.30 | 3, 2, 2 |
| coach gun, the second barrel | 0.30 (0.317 as played) | 0.30 | 2 |
| coach gun, after both barrels | 0.55 | 0.60 | 4 |
| coach gun reload | 1.55 | 1.50 | 10 |
| a gun coming up | 0.30, 0.42, 0.40 | 0.30, 0.45, 0.45 | 2, 3, 3 |

The music's clock for setting 2 is the count of the game's steps (`g.step`; nine of them to a small step), so the
rules stay free of the real clock; the drum that stands in for the music follows the same count
(`docs/state/sound.md`). Nothing but times differs between the settings: damage, spread and kick are the same
(a test holds it so). Not built, and not to be without Robin's word: any reward for shooting on the beat.

## Known and open

- **Low Water** (2026-12-28): Tarr swims in a straight line, also under the church, where nobody sees his bubbles for two or three seconds. The lit windows go on shining under water (kept: it looks good, mine). The harpoon's
  line holds in stone as in wood (mine).

- **All Souls** (2026-12-28): on Desperado the bot walked for ever between Pell below and one man on the terrace above (seed 3). That was the bot, not the place: `bot.turns` in `sim/bot.js` makes it keep to one of them.

- **Bitter Wells** (2026-12-28): behind the rocks along the edges lie four pockets with no way out (near (-53, -88), (-40, -209), (-40, -81)). Nobody can get
  up on those rocks from the ground or the roofs; the walker finds them only because it is set down up there.

- **The train** (2026-12-26): no outlaw climbs a ladder or jumps a gap, so a player on the roofs is fought only
  by those who can see him from where they stand. A shot does not push a man, so nobody is shot off a roof: he
  falls where he stood. Things pushed into a doorway or the sleeping car's corridor can shut the way for the
  outlaws (they then hold where they are). The horses in the stock car are the town's horses: they shy and
  stamp, and stay in their stalls. No tunnel, no bridge, no end of the line: the train runs for ever.

- Off the beat, a time that divides evenly into the game's steps runs one step (0.017 s) longer than its number,
  from the rounding of the sums: the six-shooter's 0.40 plays as 0.417, the coach gun's 0.30 as 0.317. Left as it
  is, so "off" is exactly the game Robin played. On the beat every time is exact.
- With the beat test on (1 or 2) a press up to 0.2 s too early is remembered; off, it is still lost (next line).

- A click during a gun's cool-down is lost (no memory of the press). Idea 2 in `idea-bank.md`.
- A thing rests on whatever its foot touches, however little: a crate can hang most of the way off another. It
  does not tip, roll or slide off, and a pile does not fall when it is struck, only when what is under it breaks.
- A carried crate goes through a wall it is walked into (it cannot be set down there); it does not block the way.
- A cart rolls only along its length and never turns. Nothing rolls downhill: the levels are flat.
- What a broken crate held lies where the crate stood; it does not fall again if what is under it goes.
- Outlaws do not jump, climb or open locked doors.
- A knife thrown out of the level is gone for that level. The bot does not use the three new guns, so the
  balance it prints is without them. Lantern Gulch, too easy before, is easier still with the scoped rifle.
