# The Noon Train: being on a steam train under way (Hank, SD, 2026-12-26)

**A first try, made without a recording of a train.** All of it is mine until Robin has heard it. **In the game** since Wade, GD's def6c50 (2026-12-26).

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
| `train_engine` | `game\train_engine_1.ogg`, mono | 4.800 s, a loop | 46 KB | 0.168 at the cab | the engine working: ten chuffs a second, four to a turn of the wheels and no two alike, the fire's draught, the rods, steam |
| `train_whistle` | `_1` to `_3`, mono | 2.5, 1.7, 2.4 s | 22, 16, 21 KB | 0.276 | one plain bell, one note (612 Hz): 1 one long blast, 2 two short, 3 a short and a long |
| `fell_off` | `_1`, `_2`, mono | 1.25, 1.31 s | 14 KB each | 0.427 | a man onto the ground beside the rail: the hit, two rolls in the gravel, left behind (it darkens and dies). No voice in it |
| `coupling` | `_1` to `_3`, mono | 0.40, 0.30, 0.29 s | 6 to 7 KB | 0.313 | the link and pin knocking as the slack runs in, the iron plate shifting, the chain |

Eleven files, 1.0 MB together. The two beds are inside a loop's 600 KB, the rest inside an effect's 60 KB.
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

## What it is made of

Shaped noise and sines: the rumble, the wind, the chuff, the fire's draught, the whistle. No recording of a steam
engine, a whistle or a rail is in the studio. Plain recordings, all CC0 (`ref\README.md` has the origins): the
clack is Kenney's iron and heavy wood knocks played slow with Sonic Pi's low tom under them; the car's creaks are
the Survival game's hull creaking (Robin's pick there) and Kenney's creaks; the chain is BigSoundBank's small chain;
the fall is BigSoundBank's body falls with the grit of a hand truck on a path; the coupling is the Rubberduck pack's
iron slam and hits and a sheet of metal.

## Real recordings found, waiting for Robin's yes

BigSoundBank has a steam train recorded in Martel, France, by Joseph Sardin: free for any use (CC0), no sign-in.
Fourteen recordings, 7.0 MB together. On his yes the same keys are made again from them, and nothing in the game has
to change.

| What for | Recording | Length | Size |
|---|---|---|---|
| the engine, the bed | "Steam Locomotive #2" (3018), running, from the first car | 3:45 | 3.2 MB |
| | "Steam locomotive #1" (3016), the same | 1:04 | 0.9 MB |
| the engine, the coupling | "Steam locomotive, between 2 wagons" (3020) | 0:35 | 0.3 MB |
| the whistle | "Hiss of steam train #3" to "#7" (3011, 3013, 3014, 3017, 3019): the whistle of that train | 2 to 4 s | 15 to 32 KB each |
| | "Steam locomotive, stop" (3015): stopping and whistling | 0:06 | 55 KB |
| the steam | "Hiss of steam train #1", "#2" (0227, 0228) | 5 s, 8 s | 87, 186 KB |
| the wind | "Strong wind #2" (0152) | 0:50 | 1.5 MB |
| the roll in the gravel | "Step on gravels" (0085), "Footsteps on gravels #1" (0510) | 8 s, 10 s | 246, 361 KB |

## Open, and not tested

- **Nobody has heard any of it**, and I cannot hear. Every level is by measure.
- **The whistle is the weakest**: a note made of sines with a breath of noise. It may sound like a machine's tone and
  not like steam. The real one is in the list above.
- The engine's chuff at ten a second is the true rate at this speed; it may read as a flutter and not as "chuff
  chuff". If Robin wants the slow chuff of a train pulling away, that is a choice of feeling over the true number.
- Whether the wheels in step with the music is felt as a drum or as a fight with it: not heard, and the music is not
  rendered yet.
- The first load is settled (Wade, GD, 2026-12-26): 14.5 of 15 MB, the lengths stay as they are.
- For Robin's ear: is it a train? Is the clack wood and iron, or a drum? Does the wind on the roof tire? Is the
  engine too far away at the caboose to be heard at all (a twentieth of its gain)?

## Made by

`node sfx\wave-3-train\build.js` (the sounds), `tools\sfx-level.js` with `sfx\wave-3-train\_levels.json` and
`tools\sfx-ogg.js` (the mono files), `node sfx\wave-3-train\_stereo.js` (the two beds, after `sfx-ogg.js`),
`node sfx\wave-3-train\_scene.js` (the two listening files). Copies of the four files are in this folder.
