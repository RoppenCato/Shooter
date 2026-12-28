# What sound the game needs, in what order, for Hank, SD

The Game Developer's list of what to make, in waves, each wave tagged with its chapter; the budgets at the top are the
Game Developer's to set and confirm (Robin, 2026-11-01 in Zite: "the GD needs to confirm what sizes sounds and music
can be"). How the game plays them is in `docs\state\sound.md`. The studio looks in the common library first
(`..\..\Sound Director\library\INDEX.md`) and makes new only what it lacks.

The game is a first-person western shooter on a computer, in the browser. Sounds have a place in the world: an
outlaw's shot comes from where he stands.

## The budgets (Wade, GD, 2026-12-22; mine until felt)

- **Format**: OGG Vorbis, 48 kHz. Effects mono (the game places them in the world), music and ambience stereo.
- **Effects**: one file a sound, under 60 KB each, two to four variations of anything heard often (shots, steps,
  hits). A far version of each gun for a shot heard across the town.
- **Music**: a loop of whole bars, seamless; a level's piece two to three minutes and under 2.5 MB; the title's
  under 2 MB. Ambience loops of 30 to 60 seconds under 600 KB.
- **The first load**: under 15 MB with the art; the music comes after the game has started.
- **Levels**: peak under -1 dBFS, the mix around -18 to -24 dBFS RMS; the guns are the loudest thing in the game.
- **The speaker**: a computer's speakers or headphones.

## Wave 1 (chapter 1): the six-shooter, the feet, the street

| Sound | Plays when (the game's event) | Kind | Three versions? |
| --- | --- | --- | --- |
| Six-shooter: shot | `shot` with weapon `revolver` | effect, 3 variations | no |
| Six-shooter: fanned shot | `shot` with `alt` (Mouse 2, fast and wild) | effect, 3 variations | no |
| Six-shooter: a round in, the gate shut, the hammer | `reloadRound`, `reloadEnd`, `weapon` | effects | no |
| The empty click | `dry` | effect | no |
| An outlaw's shot, near and far | `enemyShot` | effect, placed in the world | no |
| A bullet passing close, a bullet into wood, dirt, stone, a man | `enemyShot` that misses; `shot` hits | effects, 2 to 3 each | no |
| Steps on dirt and on planks, a jump, a landing | `footstep`, `jump`, `land` | effects, 4 each | no |
| The player hit, the player fallen | `playerHurt`, `died` | effects | no |
| An outlaw hit, fallen, and his shout when he sees the player | `enemyHurt`, `enemyDied`, `spotted`, `alert` | effects, 3 each | no |
| A door, a locked door, a key turning | `door`, `locked`, `unlocked` | effects | no |
| Rounds picked up, a tonic drunk, a key, a gun, a hidden place found | `pickup`, `secret` | effects | no |
| The street at golden hour | on the level, looped | ambience: wind, a sign creaking, far birds | no |
| The level cleared; fallen | `cleared`, `died` | stings | no |
| The music | the title, every level, the ranch | music | **in the game 2026-12-28**: nine songs (`docs/state/sound.md`, "The songs"). A new level needs its own |

What plays now, as stand-ins made in code: short synthesized noises for each of these. A drop replaces a stand-in;
the game never waits for one.

### The things that can be handled (Robin, 2026-12-23; asked the same day)

**Delivered 2026-12-23** by Hank, SD (`assets/sound/wave-1-things/`, 21 sounds) and wired the same day:
`docs\state\sound.md`. The glass and the cart's roll were rebuilt the same day from real recordings (BigSoundBank,
CC0; Robin's yes in Hank, SD's chat) and copied in.

His words are in the brief ("A place you can handle"); how each works is in `docs\state\rules.md`. Every one is
placed in the world where it happens. None needs three versions.

| Sound | Plays when (the game's event) | Kind |
| --- | --- | --- |
| A bottle breaking; a drinking glass breaking | `smash` with kind `bottle`, `glass` | effects, 3 each; up to six in a second when a shelf is shot along |
| A window's first ball: it cracks | `crack` | effect, 2 |
| A window breaking, the glass falling | `smash` with kind `pane` | effect, 2 to 3, about a second |
| A crate breaking; a barrel; a chair | `smash` with kind `crate`, `barrel`, `chair` | effects, 2 to 3 each, with the planks landing |
| A crate or barrel lifted; a bottle taken up | `lift` | effects, quiet, at the ear |
| A crate or barrel set down; a bottle set down | `putDown` | effects, at the ear |
| A thing thrown | `throw` | effect: the effort and the air, at the ear |
| A thing landing or striking | `thud`, with its speed (0 to about 16 m/s) and what it struck (`ground`, `wall`, a wooden floor, `outlaw`) | effects: wood on dirt, wood on boards, wood on a man |
| The hand cart rolling | while a cart's speed is above nothing (the game knows its speed, 0 to 2.6 m/s) | a loop that can be played louder and higher with speed, and the knock of a wheel now and then |
| The cart taking the weight; the cart stopping against something | `cartStart`; `thud` with kind `cart` | effects |
| No room to set a thing down | `noRoom` | effect, dull and short |

An outlaw hears glass and wood break and comes to look, so these should carry: a bottle is heard at 14 m, a window
at 16, a crate at 12.

## More guns (Robin, 2026-12-24)

**Landed 2026-12-24 as `wave-2-guns`** (Hank, SD made it ahead of the ask, from Robin's words as Virgil, AD
relayed them), and a second cut the same day on Virgil, AD's finished clips, with what was still wanted (the
knife's cut on wood and on stone, the knife into the dirt, the knife taken back, a quiet end for a man who never
saw the knife), then the two rifles' levers after an empty click: 53 sounds, 119 files, 918 KB, in the game the same day (`docs/state/sound.md` has every sound
and how it is played). Heard by nobody yet. Nothing is wanted for these guns now. What was asked, for the record:

Robin's words are in the brief. In the player's hand, flat at the ear, as the six-shooter is.

- **Sawn-off**: one barrel, both barrels (a sharper, harder bark than the coach gun's), broken open with the
  empties out (1 or 2), two shells in, snapped shut (the whole reload 1.20 s), the draw (0.30 s), the dry click.
- **Scoped rifle**: the shot (the biggest sound in the game: a deep boom and a long roll off the hills), the
  lever down and the case out, one round in, the lever up (the whole reload 1.50 s, starting 0.45 s after the
  shot), the draw (0.60 s), the dry click, the rifle coming to the eye (0.30 s, soft).
- **Bowie knife**: a cut through the air (forehand, backhand), the cut into a man (and a quiet end for a man who
  never saw it: not the cry of a man shot), the cut on wood and on stone, the throw (it leaves the hand at
  0.15 s), the knife into wood (the thunk and the handle's hum), off stone or iron (a ring), down in the dust, into
  a man, taken back (out of wood; off the ground), the draw (0.30 s).
- The repeater and the coach gun came with them.

## Houses with rooms (Robin, 2026-12-24)

Asked of Hank, SD on 2026-12-24 and **in the game the same day** (`assets/sound/wave-1-houses`, his commit
bb5c5a8; `docs/state/sound.md`). Robin has not heard them.

| What | The game says | Files the game looks for | Form |
| --- | --- | --- | --- |
| A hand and a boot on a ladder's rung | `rung`, every 0.32 m climbed (7 a second going up) | `ladder_rung` | effect, 4 variations, under 0.2 s, quiet |
| A cell's door of iron bars, opened and shut | `door` with `kind: 'bars'` | `cell_open`, `cell_close` | effects, 2 each |
| A hatch in a roof, lifted and dropped | `door` with `kind: 'hatch'` | `hatch_open`, `hatch_close` | effects, 2 each |
| A locked cell tried | `locked` with `kind: 'bars'` | `cell_locked` | effect, 2 (in the game 2026-12-24, his 7186a68) |

Not asked yet: furniture breaking (it breaks as a crate does), a prisoner's voice, a room's own tone.

## Horses (Robin, 2026-12-24)

Robin, 2026-12-24, in Virgil, AD's chat: "Make horses that can stand a little bit of everywhere it makes sense,
outside salons etc." Twelve stand in Bitter Wells. Asked of Hank, SD on 2026-12-24 and **a first try in the game
the same day** (`assets/sound/wave-1-horses`, his commit 13ce788; `docs/state/sound.md` says how each is
played). Robin has not heard them. Each sound comes from the horse's own place.

| What | The game says | Files the game looks for | Form |
| --- | --- | --- | --- |
| A forefoot put down hard on dirt; lighter when he paws | `stamp`, strength 1 or 0.5 | `horse_stamp`, and `horse_paw` when he paws | effects, 3 variations each; in the game |
| A hoof set down: shifting his feet, or dancing after a fright (17 in 6 s from one horse after a shot beside him) | `step`, strength 0.35 to 1 | `horse_step` | effect, 4 variations, under 0.2 s, quiet; in the game |
| He nods and blows; louder in a fright | `snort`, strength 0.4, or how near the shot was | `horse_snort` | effect, 4 variations, a real horse; in the game since 2026-12-28 |
| The rope and the rail take his weight as he pulls back | `pull`, how near the shot was | `horse_pull` | effect, 3 variations; in the game |

| He starts to chew at the hay, or to drink at the trough (Virgil, AD's two new moments, 2026-12-24) | `chew`, `drink` | `horse_chew`, `horse_drink` | effects, 3 variations each; in the game since 2026-12-28 |

His to say: whether a ball into a horse wants a sound of its own (now it sounds as cloth; whether a horse can be
hurt is Robin's, the brief's question 14), and whether a frightened horse wants a voice (a whinny).

## The hanging signs (Robin, 2026-12-24)

Robin, 2026-12-24, in Virgil, AD's chat: "Do some cool designs on the signs that are everywhere, like on the
houses etc." Twelve of Virgil, AD's signs hang from iron and swing. Asked of Hank, SD on 2026-12-24 and **in the
game the same day** (`assets/sound/wave-1-signs`, his commit 5c935fa; `docs/state/sound.md`). Robin has not
heard them in the game.

| What | The game says | Files the game looks for | Form |
| --- | --- | --- | --- |
| A board on its iron moving in the wind, or swinging after a hit | `creak`, strength 0 to 1, only within 9 m, at most once in 1.6 s a sign | `sign_creak` | effect, 4 variations (it is heard often), under 0.6 s, quiet |
| The player's ball strikes a hanging sign | `clang`, strength 0.1 to 1 | `sign_clang` | effect, 3 variations, under 0.8 s (0.65 to 0.71 s: it must outlast the gun) |

One clang serves every board: they are all painted wood on an iron strap (his call). One creak for the wind and
for the swing after a hit; the strength makes the difference (his call).

## The town's small things (Robin, 2026-12-24)

Robin, 2026-12-24, in Virgil, AD's chat: "Work on updating the surroundjng graphics that add to immersion. Like
decorations, plants, pots. Things that would exist during that era." Virgil, AD's things tell their moments
(`docs/state/sound.md`). Hank, SD made seven of the eight unasked the same day (`assets/sound/wave-1-land`, his
commits dd33524 and ac0d918). Robin has not heard them in the game.

| What | The game says | Files the game looks for | State |
| --- | --- | --- | --- |
| A clay pot breaks | `pot`, strength 0.5 to 1.4 by its size | `smash_pot` | in the game, 3 files |
| A pumpkin bursts | `pumpkin` | `smash_pumpkin` | in the game, 2 files |
| A sheet snaps in the wind | `flap`, strength 0 to 1 | `washing_flap` | in the game, 4 files |
| The water jar breaks | `jar` | `smash_jar` | in the game, 2 files |
| A ball or he goes through a bush | `bush`, strength 0 to 1 | `bush_shake` | in the game, 4 files, real leaves since 2026-12-28 |
| The windmill has turned once | `mill`, strength 0 to 1 | `mill_creak` | in the game, 3 files |
| A can of flowers goes over | `tin` | `tin_over` | in the game, 2 files; none stands in the town yet |
| The hens scatter | `hens`, strength by how many ran | `hens_scatter` | in the game since 2026-12-28, 3 files, real hens |

## The train (Robin, 2026-12-26; asked of Hank, SD the same day)

"Build a train level. A moving train that you are on." By key: `train_bed` (the rumble and the wheels, a loop,
everywhere), `train_wind` (a loop, by how open the place is: the game gives 0 inside a car to 1 on a roof),
`train_engine` (a loop placed at the engine), `train_whistle` (two or three), `fell_off` (a man coming down
on the land), and his call on `car_door` and `coupling`. A song for the level: three one-minute versions for
Robin to pick. Budget: the loops 30 to 60 s under 600 KB each, effects under 60 KB; the three loops play at once
with the music and must leave room for a shot and a step.

**Delivered the same day** (`wave-3-train`, a first try without a recording of a train; `docs/state/sound.md`
has how each is played): all five keys and `coupling`; no `car_door` (his call: the houses' door serves).
The song came on 2026-12-28 (`docs/state/sound.md`, "The songs"). Open: the
same keys again from real recordings of a steam train, which wait for Robin's yes to a download in Hank, SD's chat.

**For the train of eleven cars** (2026-12-26, after Robin's "different kinds of carts. Some with seats and
rooms"): told the new length; he set the engine's reach to 36 m and delivered `car_rattle`, `smash_plate`
and `piano_hit` unasked (his 4f4c166, 98 KB), all three in the game. Told: the stock car holds horses; he
delivered a hoof, a stamp and pawing on boards (`horse_step_wood`, `horse_stamp_wood`, `horse_paw_wood`,
his 93e50ac, 56 KB, in `wave-1-horses`), in the game the same day. The cage's door: the jail's cell sounds,
his call. Open, his: the piano from a real recording. He does nothing more on the train until Robin has heard
it.

## The village by the lake (Robin, 2026-12-27; asked of Hank, SD the same day)

**Delivered 2026-12-27** (`out\wave-5-lake`, 0.42 MB in 32 files, in the game; `docs/state/sound.md`): the lake's
air, four birds, the wading step, the stroke, the splash, a ball in the water, the water wheel, the steam
engine, a copper on the boil, steam let off, the step on a bridge's boards, and two for barrels that the rules
do not use yet. The level's song came on 2026-12-28. **Budget, mine: a new
place's sound comes as its own set, fetched when the level starts** (the first load is 15.36 of 16 MB since
the hotel's set and the train's long loops became their levels' own).

## The circus of paper (Robin, 2026-12-27; asked of Hank, SD the same day)

In the game since 2026-12-27 (`docs/state/sound.md`): a ball through card, a target falling, the gallery won, a card man snapping up,
the clockwork, the carousel, the big wheel, the canvas. The game already asks for each by its name
(`docs/state/sound.md`). Budget, mine: the level's own set, fetched when it starts, under 0.5 MB. The barrel organ's
song: The card parade, Robin's pick of three (2026-12-27), in the game the same day.

## A gold star found (Robin, 2026-12-27; asked of Hank, SD the same day, in the game since the same day)

"add three golden stars to be found on each level". `star`: short and bright, under 1.2 s, found three times in a level, so it
must not tire; kin to `secret` but gladder. The third may ring one step higher: a file `star_last` if he wants it. With it the
end of a level: `cleared` is still a stand-in. Budget: 60 KB for both, in the first load.

## The hotel in the mountains (Robin, 2026-12-26; asked of Hank, SD the same day)

**Delivered 2026-12-27** (`out\wave-4-hotel`, 402 KB, in the game; `docs/state/sound.md`): everything below but
the song. His three changes, taken as made: beds of one side played twice, loops stored at 16 and 24 kHz, the
clock as a sound with a place (and two sounds more: gusts, the player's own fall). What was asked:
nothing new was heard there: steps, doors, guns and the fall were the sounds the game had. Wanted, small
work unless marked: a bed of mountain wind for out of doors, quieter in the slot and gusty on the bridge; a
hush for indoors (a big wooden house at dusk: a clock, boards); a hidden door (stone dragged on stone; wood on
a hinge that is never oiled); a man's fall into the canyon, far and short; the fountain. The level's song
came on 2026-12-28.

**Asked of Hank, SD on 2026-12-27, for the hotel's own set** (decided: a level's sound is fetched when the
level starts): the steam engine's slow beat at hotel (10.5, 3.7) in the cellar, the pond in the winter garden
at (17, -19.9), the clock in the lobby at (8.7, 8.6), the fire in the hearths (lobby, smoking lounge, the
colonel's rooms), perhaps billiard balls. The places are Virgil, AD's.

**Asked the same day, for every level (the first load, under 0.15 MB in all):** what Virgil, AD's breaking
things want (`assets/models/train/NOTES.md`): a ball into cloth (a sofa, a bag), a ball into wood that stands,
a spittoon falling, a suitcase landing, a lamp going out. Stand-ins until then: a lamp, a picture's glass and
a pot use `smash_glass`; a picture, a hatbox and a shelf use `smash_chair`, quietly.

## Wave 2 (chapter 2): the night camp

The repeater and the coach gun are in (above). Still to come: the gulch at night (crickets, a fire, wind in rock);
the second level's piece.

## Rules for every piece

Delivered whole into `out\<name>\` with the OGG, the gains, the loop points, a NOTES.md and an MP3 into the chat; on
Robin's sound board page; inside the budgets or asked first; any song as three versions first. Western, of the time
and the place (the Southwest about 1880), and the game's own: no tune, theme or sound from a film or another game.

## The longer Bitter Wells (2026-12-28)

| What | When | Now |
| --- | --- | --- |
| A part of the level done | the line in the corner changes (six times in a level) | silent |
| A gold star knocked loose | a ball hits it on its string, up to 15 m away; then it lands | the star's own ring as he takes it, nothing before |
| The north gate | two heavy leaves of boards, once in a level | the houses' big door |
| The mission's air | a cool church, a covered court with a well | the houses' air |

## The other levels made longer (2026-12-28)

| What | When | Now |
| --- | --- | --- |
| Lantern Gulch: the mine's air | inside the hill, under its rock | **in**, wave-15-mine |
| Lantern Gulch: rock coming away (`rock_fall`) | the charge goes off, once in the level: 3 s after the blast itself, stones and dust | **in**, wave-15-mine |
| `lever_throw` | an iron lever thrown over (more levels will have one) | **in**, wave-15-mine |
| The Noon Train: the cab's iron doors | he unlocks them, once, in the wind of the train | **in**, wave-16-ways |
| The Canyon Queen: `page_turn` | a heavy book opened on a desk, once | **in**, wave-16-ways |
| Silver Stair: a drift goes | the slide takes the snow before a door: a soft heavy push, once | **in**, wave-16-ways |
| A bolt drawn | iron through iron, from the inside of a gate | **in**, wave-16-ways |
| Amber Lake: the engine starts | he throws its lever: steam lets go, the wheel takes hold, slow and then even, 5 s, once; then its own loop | **in**, wave-16-ways |
| Amber Lake: the loft's gate goes up on its chains | right after, heard from the yard | **in**, wave-16-ways |

## All Souls (2026-12-28)

| What | When | Now |
| --- | --- | --- |
| The four airs, the organ, the frights, the lantern, the coffins, the lamp oil, the men who get up, the lid | see `docs/state/sound.md` | **in**, wave-19-all-souls |
| The song | the whole level, silent under the organ | three to pick from (`out\music\all-souls-a`, `-b`, `-c`); then the one he picks at full length, and the organist plays its tune |

## Low Water (2026-12-28)

| What | When | Now |
| --- | --- | --- |
| The valley's air, the dam at work, its cracks, the break, the flood, the drowned bell, the sluice, the scow, the harpoon gun, Tarr in the water | see `docs/state/sound.md` | **in**, wave-18-low-water |
| The bridge that comes down (the flume's last piece, 12 m of planks on two ropes) | he turns the winch: 2 s of rope and drum, then it lands on stone | **in, 2026-12-28** (`bridge_rope`, `bridge_land`) |
| The song | from the start; it goes as the fuse burns and is back when the scow moves | three to pick from (`out\music\low-water-a`, `-b`, `-c`); then the one he picks at full length |

## Every level (2026-12-28)

| What | When | Now |
| --- | --- | --- |
| A boot on stone, his (`step_stone`) and an outlaw's (`outlaw_step_stone`) | crypts, dungeons, the cathedral, the hotel's cellar and forecourt, the caves | **in, 2026-12-29**, wave-20-stone, with a wet pair and what a vault gives back |
