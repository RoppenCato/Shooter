# The rules, as they stand

`src/sim` (the rules) and `src/data` (the numbers). Pure: no screen, no clock, no luck of its own. The same level,
seed and inputs always play the same game, so the tests and a bot play it in Node. `test/purity.test.js` keeps it so
(the one thing `src/data` may read from outside is a `.json` in `assets/`: Virgil, AD's look file).

## The step

`createGame(level, { seed, difficulty })` gives the state `g`. `stepGame(g, input, 1/60)` moves everything one step
and returns the events of that step. The screen and the sound read `g` and the events and write nothing back.

- **Input** is what the player means, never a result: `fwd, strafe, yaw, pitch` (where he looks, radians), held
  `crouch, sneak, fire, alt`, and pressed-this-step `jump, reload, use, firePressed, altPressed, weapon, cycle`.
- **Events**: `shot` (with every ball's hit: none, world, enemy, head), `dry`, `reloadStart`, `reloadRound`,
  `reloadEnd`, `weapon`, `jump`, `land`, `footstep`, `pickup`, `secret`, `alert`, `spotted`, `aim`, `enemyShot`,
  `enemyHurt`, `enemyDied`, `playerHurt` (with the angle it came from), `died`, `door`, `locked`, `unlocked`,
  `cleared` (with the stats).
- **Axes**: x east, y up, z south, metres. Yaw 0 looks north; in a level file `face` and `yaw` are degrees
  (0 north, 90 west, 180 south, 270 east).

## The files

| File | What it holds |
| --- | --- |
| `sim/game.js` | the state, the step, shooting (a ray against walls, bodies, heads), pickups, secrets, doors, the goal, the bounty |
| `sim/player.js` | the body: walk, sneak, crouch, jump (with a little forgiveness before and after an edge), fall |
| `sim/weapons.js` | fire, each gun's Mouse 2, spread and bloom, reloading (a shot breaks off a round-by-round reload), switching |
| `sim/enemies.js` | an outlaw: idle at his post, alert (goes to look), combat (keeps his distance, aims, shoots), his leash |
| `sim/collide.js` | the world as boxes: moving a body with steps up, rays, lines of sight |
| `sim/nav.js` | a grid of where a man can walk, and the path through it (doors that are locked block it) |
| `sim/level.js` | reads a level file, builds its boxes, and says in plain words what is wrong with it |
| `sim/bot.js` | a player made of rules, for the tests: only presses what a player can press |
| `sim/progress.js` | the save: version 1, levels cleared with best time and bounty; a broken save gives a new one |
| `data/*.js` | the numbers: `player`, `weapons`, `enemies` (and the three difficulties), `pickups`, `props`, `skies` |
| `data/levels/*.js` | the levels, as plain data; `index.js` is their order |

## The numbers that are felt (all "mine" until Robin has played them)

- **The player** (`data/player.js`): runs 5.4 m/s, sneaks 2.2 (silent), crouched 2.6; jumps about 1.05 m; a fall
  hurts from about 4 m; heard at 13 m running, 4 m crouched, 0 sneaking; reaches 2.4 m with E; 100 health.
- **The guns** (`data/weapons.js`): six-shooter 34 a shot, 6 rounds, fan = three times as fast and six times as wild;
  repeater 58, 12 rounds, sights = a tenth of the spread and half the speed on foot; coach gun 9 balls of 11, both
  barrels on Mouse 2. A head is worth 2.5 / 2.2 / 1.5 times. An outlaw who has not noticed takes half as much again.
- **The outlaws** (`data/enemies.js`): gunman 60 health, rifleman 50, shotgunner 85, the wanted man 240. Each looks
  for a moment before he knows what he sees, and stands and aims before each shot (the player's warning).
- **Difficulty**: Greenhorn (half the damage, 0.7 of the aim), Gunslinger, Desperado (1.5 and 1.2).
- **Night**: an outlaw sees half as far (`sightScale` in `data/skies.js`, the game's own rule).

## The levels

- **Bitter Wells** (golden hour): a street of eight buildings, 15 outlaws, the wanted man Josiah Crane behind an
  iron-locked door, Big Lem in the saloon carries the key. Par 6 minutes. The player starts with the six-shooter;
  the repeater and the coach gun lie in the level.
- **Lantern Gulch** (night): a camp in a gulch, 7 outlaws, clear them all. Par 4 minutes. Starts with all three guns.

## The balance, as the bot plays it (2026-12-22)

Bitter Wells: cleared 6 of 6 on Greenhorn, 2 of 6 on Gunslinger, 1 of 6 on Desperado (the bot stands in the open; a
person uses cover). Lantern Gulch: 6 of 6 on all three in under half a minute: **too easy**, and the bot is not
blinded by the dark. To be tuned after Robin's first round, not before.

## Known and open

- A click during a gun's cool-down is lost (no memory of the press). Idea 2 in `idea-bank.md`.
- Outlaws do not jump, climb or open locked doors.
