# The Noon Train: being on a steam train under way (Hank, SD, 2026-12-26)

**The engine and the whistle are a real steam train since 2026-12-27** ("Real since", below; the game still plays the
made ones until Wade, GD copies this folder). The rest is a first try made without one. All of it is mine until Robin has heard it. **In the game** since Wade, GD's def6c50 (2026-12-26).

Robin, 2026-12-26, in Wade, GD's chat: "Build a train level. A moving train that you are on. You need to progress
all the way ti the front to take down the leader of the train." Wade, GD asked for the sound the same day: level 3,
seven wooden cars behind a wood burner of the 1870s, 13 m a second, the player inside the cars, on the platforms
between them and over their roofs.

**Listen:** `preview-ride.mp3` (48 s: a ride from the caboose to the engine, every sound at the gain the game would
play it, so the train is quiet beside the two shots) and `preview-each.mp3` (45 s: every sound on its own, loud).
A phone shows the wheels' clack, the engine and the whistle; **it does not show the rumble**, which is three quarters
below 250 Hz: that needs headphones or the computer's speakers.

`preview-ride.mp3`: 0:00.6 the whistle from the far end as the level starts · to 0:10 inside the caboose · 0:10 up
onto the roof, the wind comes in · 0:15 your shot, and an outlaw comes off the next roof · 0:20 down into a car ·
0:22 your own steps along it · 0:30 out onto the platform, 0:31 the coupling as you cross · 0:36 up on the tender,
the engine close · 0:39 the whistle, two short · 0:42.6 two shots, a man off the train.

`preview-each.mp3`: 0:00 the bed · 0:11 the wind · 0:20 the engine · 0:28, 0:31, 0:34 the whistle's three ·
0:37.6, 0:39.6 a man coming off · 0:41.6, 0:42.8, 0:44 the coupling.

## What there is

| Key | Files | Length | Size | Gain | What it is |
|---|---|---|---|---|---|
| `train_bed` | `game\train_bed.ogg`, two sides | 38.400 s, a loop | 434 KB | 0.18 | the car's rumble, the wheels over the rail joints, the wooden car working (a creak, a lamp's chain, a loose board, thirteen in the loop) |
| `train_wind` | `game\train_wind.ogg`, two sides | 36.000 s, a loop | 410 KB | 0.15 on a roof | the wind out in the open: beating on the ear, the push of the air, air past the ear; each ear its own |
| `train_engine` | `game\train_engine_1.ogg`, mono | 9.600 s, a loop | 81 KB | 0.15 at the cab | the engine working: a real steam locomotive under way, sixteen beats |
| `train_whistle` | `_1` to `_3`, mono | 2.8, 1.5, 2.2 s | 21, 13, 18 KB | 0.232 | a real engine's whistle, one note (612 Hz): 1 one long blast, 2 two short, 3 a short and a long |
| `fell_off` | `_1`, `_2`, mono | 1.25, 1.31 s | 14 KB each | 0.427 | a man onto the ground beside the rail: the hit, two rolls in the gravel, left behind (it darkens and dies). No voice in it |
| `coupling` | `_1` to `_3`, mono | 0.40, 0.30, 0.29 s | 6 to 7 KB | 0.313 | the link and pin knocking as the slack runs in, the iron plate shifting, the chain |

Eleven files, 1.0 MB together; with the seven for the new cars (below) eighteen files, 1.1 MB. The two beds are
inside a loop's 600 KB, the rest inside an effect's 60 KB.
`game\wave-3-train.json` has the files, the gains, the lengths and where each file's loudest moment is.

**Not made: `car_door`** (my call, as Wade, GD left it to me). A car's end door is a wooden door with an iron latch,
and the houses' `door_open` and `door_close` are that; on a train half of it is under the wheels anyway. Use them as
they are. If Robin misses the difference, a door of its own is half an hour.

## One clock for the whole train

Everything on the train keeps the time of the level's music, 100 beats a minute (a beat 0.6 s, the small step of the
beat switch 0.15 s), and every number is one a train of the 1870s could have at 13 m a second:

- a rail is 7.8 m: **a joint every 0.6 s, one beat** (iron rails then were 7.3 to 9.1 m)
- a truck's two axles are 1.95 m apart: **clack-clack, 0.15 s, one small step**; the car's other truck follows soft and
  dark on the next two steps
- the driving wheels are 1.66 m: a turn every 0.4 s, **ten chuffs a second**, three turns to two beats

So the wheels are the level's drum. `train_bed` is 16 bars, `train_engine` 2 bars. **Start `train_bed`,
`train_engine` and the music at the same moment and they stay in step**, and a gun laid on the beat lands with the
wheels. Started apart, nothing breaks: they are only not in step. The first clack is at the very start of the bed.

## How the game plays it (my suggestion; the numbers are Wade, GD's to change)

| Key | When | How loud |
|---|---|---|
| `train_bed` | the whole level, looped, not placed | its gain, everywhere |
| `train_wind` | the whole level, looped, not placed | its gain × (0.08 + 0.92 × open), where open is 0 inside a car and 1 on a roof, a platform or the flat car |
| `train_engine` | the whole level, looped, placed at the engine's stack | its gain × k × (0.6 + 0.4 × open), k = 1 / (1 + (d / 18)²): a twentieth at the caboose, a sixth at 40 m, half at 18 m |
| `train_whistle` | file 1 once as the level starts; files 2 and 3 now and then, every 40 to 70 s | placed at the engine with a reach of 60 m, never under 0.3 of its gain |
| `fell_off` | the moment a man comes down on the ground | the player: at the ear. An outlaw: placed where he came down, as a thing that breaks is (reach 16, 0.25 + 0.75 k) |
| `coupling` | his boot on the iron plate between two cars, once a crossing, not again within 1.5 s | at the ear |

By measure (the loudest 50 ms, weighted as the ear hears, as played): your shot −10.7 dB; your own step on boards
−29; **a clack of the bed −32.5, the rumble between clacks about −40; the wind on a roof −32; the engine at the cab −28**;
the whistle at the engine −20, from the caboose −25. So a step near him is over the wheels by 3 dB and a shot by
more than 20. All three loops and the music still leave a shot the loudest thing by far.

## In the game (Wade, GD, def6c50, 2026-12-26)

**To try it:** on the computer, `http://localhost:5180/?level=noon-train` (or Play, then The Noon Train). Stand in
the caboose, climb a ladder to the roof for the wind, walk forward for the engine, cross a plate between two cars
for the coupling. The long whistle blows 1.5 s into the level, then one of the other two every 40 to 70 s.

Played with the numbers above, as given. What is his:

- "Open" goes softly from 0 to 1: a ray straight up from the eye finds a roof or does not.
- The engine is heard a little to the side it is on. The coupling plays within 0.3 m of the middle of a gap, on the
  deck, once in 1.5 s.
- **The clock.** His beat is the game's clock, not the sound's. The bed and the engine are started at the place in
  the file where the game's clock says they should be (the same zero as the drum of the beat test), so the clack
  falls on the drum's beats 1, 2, 3 and 4. He changed the level's rail from 11.9 m to 7.8 m, so the small dip the
  picture gives at a joint is on the same beat. When the game holds a moment at a kill, its clock slips against
  the sound's; the two loops then run up to 3 in 100 slower or faster until they are in step (after a pause they
  start again in step).
- No outlaw is shot off a roof yet (a shot does not push a man), so `fell_off` for an outlaw is heard only when
  one steps off by himself, which is rare. For the player it plays whenever he comes down on the ground.

**3 in 100 on the two loops** is half a semitone. Nothing in the bed or the engine holds a note (noise, knocks,
a creak), so I do not expect it to be heard; not judged by ear. **A song must not be moved that much**: a held
trumpet or fiddle note half a semitone off is heard by anyone. **Wade, GD chose (2026-12-26, his 55d124f): the
music never bends, and the wheels and the engine follow the music's place.** Until a song is in, the 3 in 100
stays. How the game's own beat keeps with a song through a hold at a kill is his to solve.

Checked by him with the sound running silent: the three loops start once with the level, the long whistle, the
plate, a fall, no error. Nobody has heard it.

## The longer train and the new cars (2026-12-26, later the same day)

Robin, 2026-12-26, in Wade, GD's chat, relayed by him: "The train looks too small and needs a lot more details. It
should also have different kinds of carts. Some with seats and rooms. Now it looks too thin and empty." Wade, GD's
train is now eleven cars and 163 m (it was seven and 80), each 5 m wide, with a stock car, a dining car with a
kitchen, a sleeping car with rooms and a saloon car with a bar and a piano. The speed, the rail of 7.8 m and all
the keys above stay.

**The engine's reach: 36 m, it was 18 (mine, by numbers, told to Wade, GD; his to set).** The train is twice as
long, so twice the reach keeps the engine as it was along the walk. By my measure the engine is lost under the bed
when it is about 14 dB down: with reach 18 that is 36 m from the stack, half of the old train but only a quarter
of the new one. With reach 36 it is heard from about 72 m, the front 45 %, as before. The whistle stays (reach
60, never under 0.3): from the new caboose −28.3 dB, it was −24.8, still over the bed. `preview-ride.mp3` stays
true: twice the way at twice the reach is the same ride.

| The engine as played | 20 m | 40 m | 80 m | 160 m |
|---|---|---|---|---|
| reach 18 | −35.0 | −43.5 | −54.3 | −66.1 dB |
| reach 36 | −30.3 | −35.0 | −43.5 | −54.3 dB |

**Three sounds for the new cars (mine; Wade, GD left it to me), so that a car with glass in it is told from a box
car with the eyes closed. Made from what is on disk; nothing downloaded. In the game since Wade, GD's 3050e5b (2026-12-26).**

| Key | Files | Length | Size | Gain | What it is |
|---|---|---|---|---|---|
| `car_rattle` | `game\car_rattle_1.ogg`, mono | 4.800 s, a loop | 38 KB | 0.056 at the table | the glasses and bottles on a laid table or behind a bar, jumping at every rail joint: the two wheels of the near truck, then the far truck, weaker; a bottle's foot on the wood now and then |
| `smash_plate` | `_1` to `_3`, mono | 0.45, 0.44, 0.43 s | 8 KB each | 0.479 | a plate shot off a table: thin china, a hard bright crack, a few pieces on the wood |
| `piano_hit` | `_1` to `_3`, mono | 1.15, 1.10, 1.08 s | 12 KB each | 0.335 | a bullet into the saloon car's piano: the case knocks and splinters, and the wires in the ball's way ring on, neighbours a half step apart, each pair a little out of tune as an old upright's are |

Seven files, 98 KB together.

**How the game plays them (my suggestion; Wade, GD's to change):**

| Key | When | How loud, where |
|---|---|---|
| `car_rattle` | the whole level, looped, started with `train_bed` and `train_engine` (it is on their clock: its first clink is on a rail joint) and bent with them | placed at the dining car's tables and at the saloon car's bar (one loop that sits at the nearest of those places is enough), its gain × k with a reach of 4 m: half at 4 m, a fifth at 8 m. Nothing in a car without glass |
| `smash_plate` | `smash` with a kind `plate`, if the plates break | placed, as the bottle and the glass are (reach 16), after the player's own shot as his other hits |
| `piano_hit` | a bullet meets the piano | placed at the piano, reach 16, after the player's own shot as his other hits; not again within 0.2 s, so a fanned gun does not stack six |

**In the game (Wade, GD, 3050e5b, 2026-12-26), counted silent by him, heard by nobody.** The engine's reach is
36 m. `car_rattle` is one loop on the train's clock, started and bent with the bed and the engine; it sits at the
nearest of the dining car's nine laid tables and three places along the saloon car's bar, its gain × k (reach
4 m) × (1 − open): **only under a roof** (his; right, mine too: a man on the roof above the tables hears no
glasses). A plate is a thing of kind `plate`, brittle, one hit: two on each laid table and some in the kitchen;
`smash_plate` plays from the plate's place. A ball that ends in the piano's box plays `piano_hit` from the piano
(reach 16, once in 0.2 s) in place of the ball's knock on wood. The first load is 15.3 MB of 16 (his limit,
moved the same day; the 14.5 before was added up by hand and low).

**To try them:** on the computer, `http://localhost:5180/?level=noon-train` (or Play, then The Noon Train). The train from the
back: caboose, stock car, box car, flat car, passenger car, dining car, sleeping car, saloon car, express car,
tender, engine. In the dining car stand by a laid table and listen for the glasses with the wheels; shoot a
plate. In the saloon car stand at the bar; shoot the piano.

**The express car's cage (an iron door of bars, the safe behind it): no new sound (mine).** The jail's
`cell_open`, `cell_close` and `cell_locked` (`out\wave-1-houses`) are an iron door of bars on its hinges with its
lock: the same thing. Told to Wade, GD.

**The horses in the stock car** (two of the town's horses in stalls, a bay and a grey): the hooves on a wooden
floor are three keys more in `out\wave-1-horses\` (`horse_step_wood`, `horse_stamp_wood`, `horse_paw_wood`; its
`NOTES.md` and `preview-car.mp3`), in the game since Wade, GD's ff6d196. The rope and the rail (`horse_pull`) stay as
they are. The cage's door is a door of kind "bars" in the game and plays the cell's sounds already (he opened it and
got `cell_open`).

**Listen:** `preview-cars.mp3` (24 s, every sound at the gain the game would play it, so turn it up): 0:00 to 0:12
in the dining car, 1.5 m from a laid table, the glasses ticking with the wheels · 0:04, 0:06, 0:07.2 your shot and a
plate · 0:12 to 0:24 in the saloon car, 3 m from the bar · 0:15, 0:17.5, 0:20 your shot and the piano. The
glasses are high and thin: a phone shows them and the plates fairly; the piano's low wire needs more than a phone.

**What they are made of.** The rattle: BigSoundBank's "Bottle clink" (its thirty clinks, each played at its own
speed so no two glasses are alike) and "Bottle on a table", both downloaded 2026-12-23 on Robin's "Yeah". The
plate: BigSoundBank's thin glass balls breaking played a little slow, the Survival game's stone breaking (Robin's
pick there) played fast for the crack, a drinking glass's pieces, Kenney's wood for the table. The piano: **no
recording of a piano is in the studio**, and Sonic Pi's piano cannot be rendered without a sound device, so the
wires are sums of sines, as the whistle is (each wire's partials a little sharp, as a stiff wire's are, the high
ones dying first); the wood is Kenney's heavy wood, a wood crack and the low tom. All CC0 (`ref\README.md`).

By measure, as played: the rattle at the table −33.7 dB (the bed's clack is −32.5), but all of it over 1 kHz,
where the bed has almost nothing, so it stands clear; a plate −22.7; the piano −20.7 (a clay pot −20.7, a
bottle −20.7). Band shares (under 250 Hz / to 1 kHz / to 4 kHz / over): the rattle 1/1/66/32 %, a plate about
6/15/58/21, the piano about 20/47/28/5. The rattle's loop is 4.8000 s with no jump at its join.

**Open:** nobody has heard them. The piano is the one to doubt: sines for wires may sound like a toy keyboard and
not like an upright; a real recording of a piano would settle it (none found yet, none asked for). A loop of 4.8 s
of glasses may be heard coming round; a longer one would be over an effect's 60 KB. The stock car has no sound of
its own yet: horses the studio has, a cow needs a recording and Robin's yes. The kitchen and the sleeping car
have none and need none that I can see.

## What it is made of

Shaped noise and sines: the rumble, the wind, the chuff, the fire's draught, the whistle. No recording of a steam
engine, a whistle or a rail is in the studio. Plain recordings, all CC0 (`ref\README.md` has the origins): the
clack is Kenney's iron and heavy wood knocks played slow with Sonic Pi's low tom under them; the car's creaks are
the Survival game's hull creaking (Robin's pick there) and Kenney's creaks; the chain is BigSoundBank's small chain;
the fall is BigSoundBank's body falls with the grit of a hand truck on a path; the coupling is the Rubberduck pack's
iron slam and hits and a sheet of metal.

## Real since 2026-12-27: the engine and the whistle

Robin, 2026-12-27, in my chat: "Download sounds you need". BigSoundBank's steam train, recorded in Martel, France, by Joseph Sardin
(CC0). The names stay; the files, the lengths and the gains change:

| Sound | Was (made) | Is (real) |
| --- | --- | --- |
| `train_engine` | a loop of 4.8 s, gain 0.168, ten chuffs a second | a loop of **9.6 s**, gain **0.15**: "Steam Locomotive #2" (3018) a sixth faster. Its own beat, 705 ms, then comes every 600 ms, a beat of the train's clock (100 to the minute): it keeps time with the wheels, the rattle and the song |
| `train_whistle` | gain 0.276, sines and a breath of noise | gain **0.232**: that engine's whistle (3011, 3013, 3017, 3019) at half its speed, so the small French whistle becomes a big plain bell on the same note as before; the land's echo is made |

The code needs nothing: the game takes a loop's length from the file. The made ones are in `out\_archive\made-before-the-recordings-2026-12-27\`.

Measured and left: 3016 and 3020 (the engine from other places) are steady rumble that the bed already is; the stop (3015),
the steam (0227, 0228), the wind (0152) and the gravel (0085, 0510) are on disk for a day they are wanted. **The bed, the wind and the fall stay as
they were**: the bed is laid out on Wade, GD's clock and the cars' lengths, which no recording is, and I would hear from Robin about
the wind before I change it.

## Open, and not tested

- **Nobody has heard any of it**, and I cannot hear. Every level is by measure.
- **The whistle** was the weakest and is real now. At half its speed it may sound tired; the other way is its own speed, an
  octave higher and thinner.
- The real engine is a steady working roar with a soft beat, not a clear "chuff chuff": that is what one is at speed. If Robin
  wants the slow chuff of a train pulling away, that is a choice of feeling over the true thing.
- Whether the wheels in step with the music is felt as a drum or as a fight with it: not heard, and the music is not
  rendered yet.
- The first load is settled (Wade, GD, 2026-12-26): 14.5 of 15 MB, the lengths stay as they are.
- For Robin's ear: is it a train? Is the clack wood and iron, or a drum? Does the wind on the roof tire? Is the
  engine too far away at the caboose to be heard at all (a twentieth of its gain)?

## Made by

`node sfx\wave-3-train\build.js` (the sounds), `tools\sfx-level.js` with `sfx\wave-3-train\_levels.json` and
`tools\sfx-ogg.js` (the mono files), `node sfx\wave-3-train\_stereo.js` (the two beds, after `sfx-ogg.js`),
`node sfx\wave-3-train\_scene.js` (the two listening files), `node sfx\wave-3-train\_cars.js` (the new cars' listening
file). Copies of the five files are in this folder.
