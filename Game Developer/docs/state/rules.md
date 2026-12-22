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

An outlaw's `enemyShot` carries `mat`: what his miss struck (null for a hit, or a ball that flew on into the open),
so the sound and the picture can treat it as they treat the player's own balls.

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
| six-shooter reload: open, a round, shut | 0.45, 0.32, 0.28 | 0.45, 0.30, 0.30 | 3, 2, 2 |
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

- Off the beat, a time that divides evenly into the game's steps runs one step (0.017 s) longer than its number,
  from the rounding of the sums: the six-shooter's 0.40 plays as 0.417, the coach gun's 0.30 as 0.317. Left as it
  is, so "off" is exactly the game Robin played. On the beat every time is exact.
- With the beat test on (1 or 2) a press up to 0.2 s too early is remembered; off, it is still lost (next line).

- A click during a gun's cool-down is lost (no memory of the press). Idea 2 in `idea-bank.md`.
- Outlaws do not jump, climb or open locked doors.
