# Level 5, the village by the lake: its sounds

Hank, SD, built and delivered 2026-12-27. Asked by Wade, GD the same day. Every choice here is **mine** until Robin has heard it.
**Nobody has heard any of it**: I cannot hear, and it was built and measured silent.
**In the game since 2026-12-27** (Wade, GD; "In the game" below says how, and where to try each sound).

Robin, 2026-12-27, in Wade, GD's chat: "After that, i want you to create a new map. And get creative! I want the
theme to be: cozy big village by a big lake. Connected over some small island in the lake, with bridges; some type
of working facility going on (theme of the place)". Wade, GD made the works a brewery (Brandt's Brewery on Amber
Lake), at first light in early autumn, with mist on the water; a man wades in the shallows and swims in the deep.

What the sound does for that: **water you can hear touching things, and a works you can hear working.** The lake is
still, so it is not a rush of noise: a lap on stones or a pile every second or so, a bird far off. The water answers
what a man does in it. The brewery has three machines, each with its own beat, so the ear finds it across the water.
Cozy: nothing here is sharp but a ball striking the water.

## To listen

- `preview.mp3` (84 s): **a morning in the village, as loud as the game would play it.** It is quiet: turn it up.
  0:00 the shore, the lake, a bird at 0:03 and 0:06 · 0:08 out onto a wooden bridge · 0:13 down into the shallows ·
  0:18 swimming · 0:25 an outlaw fires twice from a bridge and each ball strikes the water; your shot at 0:28 and he
  goes into the lake at 0:29 · 0:30 wading out, boards again · 0:36 past the water wheel, nearest at 0:41 · 0:47 into
  the brewery: the steam engine nearest at 0:53, steam let off at 0:54 and 1:03, a copper on the boil nearest at
  1:00, a barrel rolled at 1:06 and set down at 1:09 · 1:11 out again · 1:16 a jump into the lake, three strokes.
- `preview-each.mp3` (84 s): **every sound alone and loud.** 0:00 the lake · 0:11, 0:13, 0:16, 0:20 the four birds
  (lark, sparrow, dove, crow) · 0:24 five wading steps · 0:27 four strokes · 0:33, 0:35 a man into the water · 0:37
  three balls in the water · 0:40 the water wheel · 0:50 the steam engine · 0:59 the copper · 1:08, 1:10 steam ·
  1:12 four steps on a bridge · 1:15 a barrel set down, three · 1:18 a barrel rolling.
- On the phone page: the World tab, the fourteen rows that start with "The lake village".
- Headphones or the computer. A phone shows the water and the birds fairly; it will not show the engine's thump,
  the wheel's weight or the barrels.

## The sounds

| Name | Files | Length | What | Made from | Gain | Size |
| --- | --- | --- | --- | --- | --- | --- |
| `lake_bed` | 1 | a loop of 16 s, 16 kHz, played twice | the still lake at first light: water on stones and piles | real oar strokes, small splashes and a small stone into a pond (the library), softened; the Survival game's wave far under; a little air (made) | 0.102 | 55.5 KB |
| `lake_bird` | 4 | 0.98 to 3.35 s, 24 kHz | a bird far over the water: 1 a lark, 2 a sparrow, 3 a dove, 4 a crow | 1 to 3 **made**, no recording; 4 a real crow (Sonic Pi's sample), put far off | 0.032 | 27.2 KB |
| `step_water` | 5 | 0.33 to 0.40 s | a wading step | the library's real splash through a puddle, an oar's swirl under it, a step in wet sand far down | 0.24 | 35.6 KB |
| `swim_stroke` | 4 | 1.31 to 1.51 s | a swimmer's stroke | the library's real oar stroke ("Rowing slowly"), a hand going in, two drops | 0.202 | 76.3 KB |
| `splash_in` | 2 | 1.47 to 1.48 s | a man into deep water | real pond splashes slowed to a man's size, the crew's oars for the body, rain on water for what comes down again | 0.447 | 30.0 KB |
| `ball_water` | 3 | 0.31 to 0.31 s | a ball striking water | a real small stone into a pond, quicker, a flat slap on its front | 0.355 | 19.3 KB |
| `water_wheel` | 1 | a loop of 8 s, 16 kHz | the brewery's water wheel, one turn | real oar strokes slowed (the paddles), heavy rain slowed (the pour), a wooden cog, the hull's creak at half speed (the axle) | 0.164 | 31.4 KB |
| `steam_engine` | 1 | a loop of 4 s, 16 kHz | the steam engine's slow beat | **made**: noise for the breath, a low tone for the piston; the valve's tick is real iron | 0.214 | 16.6 KB |
| `copper_boil` | 1 | a loop of 8 s, 24 kHz | a copper on the boil | the bubbles, the seething and the steam **made**; the fire is the library's crackle | 0.082 | 35.8 KB |
| `steam_off` | 2 | 1.07 to 1.59 s | steam let off from a pipe | **made**, no recording | 0.219 | 30.6 KB |
| `step_bridge` | 4 | 0.20 to 0.23 s | a step on a wooden bridge | the recordings of the game's step on boards, with a deep deck and a loose board under it | 0.191 | 21.0 KB |
| `barrel_set` | 3 | 0.23 to 0.23 s | a barrel set down | heavy wooden blows lowered, a knock, the library's log, a hoop | 0.246 | 16.6 KB |
| `barrel_roll` | 1 | a loop of 2.4 s, 16 kHz | a barrel rolling | the wheelbarrow's real rolling (BigSoundBank, in the studio since the cart) with a cask's hollow, staves knocking | 0.174 | 11.1 KB |

**32 files, 407 KB in all** (the budget is 500 KB, and the set loads with the level, not with the game).
The gains are in `game\wave-5-lake.json`, set against the six-shooter's shot at 1.0, as every set.

## What I did differently from the request, and why (mine)

1. **The birds are not in the lake's loop.** They are four single sounds the game plays now and then from one side,
   as the hotel's gusts. A bird inside a loop of 16 s is heard coming round; this way no morning is the same.
2. **The lake is a bed with one side, 16 s, played twice at once**, as the hotel's winds, and the loops are stored
   at 16 kHz (the copper and the birds at 24). That is why 32 files weigh 407 KB.
3. **A step on a bridge is new** (`step_bridge`). The step on boards we have is a porch: short and dry. A bridge
   answers with its whole deck, lower and a little later.
4. **A barrel has two sounds**: rolling (a loop, as the cart's) and set down (three).
5. **One steam engine for both levels.** The hotel's engine room can play `steam_engine` as it is.

## How the game plays them

- **`lake_bed`**: two copies at once, one to the left at its own speed, one to the right started 8 s in and at 0.94
  of its speed (`"twice": true`). Times its gain: **1** within about 10 m of water and on a bridge, **0.6** further
  inland, **0.15** under a roof. Glide over about 1.5 s.
- **`lake_bird`**: out of doors one every 6 to 14 s, from the left or the right (two thirds to that side), at 0.5
  to 1.0 of its gain, never the same file twice running. Under a roof 0.3 of that.
- **`step_water`**: the step while he wades (his feet on the bottom, water to the shin or more), in place of the
  ground's step. An outlaw in the shallows plays it too, placed.
- **`swim_stroke`**: one about every 1.3 s while he swims and moves; none while he floats still. At the ear.
- **`splash_in`**: a man goes into deep water from a jump or a fall (not from wading in). At the ear for the
  player; placed for an outlaw's body that falls in (reach 30 m). Times 0.5 to 1 by his speed.
- **`ball_water`**: a ball strikes water, in place of the ground's hit, placed, a moment after the shot as the
  other hits are.
- **`water_wheel`**: placed at the wheel, reach 6 m (a seventh of its gain at 15 m). The loop is one turn of eight
  paddles in 8 s: if the wheel in the picture turns, one turn is one loop.
- **`steam_engine`**: placed at the engine, reach 6 m; a third of it through a wall. Six breaths and three turns of
  the flywheel in 4 s, so a flywheel in the picture turns once in 1.33 s.
- **`copper_boil`**: placed at each copper, reach 4 m.
- **`steam_off`**: placed at a pipe, reach 12 m, one every 9 to 20 s; a puff in the picture with it if there is one.
- **`step_bridge`**: the step on a wooden bridge or a landing stage, in place of `step_planks`.
- **`barrel_roll`** (a loop; gain and speed by the barrel's speed, as the cart's) and **`barrel_set`** (it is set
  down, or stops against something). Placed.
- **Indoors** nothing else is needed: the brewery's own loops fill it. A house in the village is the lake at 0.15.

## In the game (Wade, GD, 2026-12-27)

He copied the folder whole (I compared: the 33 files in his `assets\sound\wave-5-lake\game` are mine, byte for
byte). The level is `amber-lake`. **The set is the level's own**: the level names it and it is fetched when the
level starts, not with the game. It plays as the list above says, with these differences, all his and fine by me
but the one marked open:

- **The lake** is full within about nine metres of open water and in it, 0.6 further inland, 0.15 under a roof;
  the game looks twice a second and glides over about 1.5 s.
- **The birds**: as asked; picked as every other sound is (never the same one twice running).
- **A step on a bridge** plays on wood with nothing under it down to the lake: the long trestle, the covered
  bridge, the jetties, the pier. The stone bridge plays the ground's step, as stone should.
- **A stroke** is heard every 1.7 m swum. He swims at 2.3 m a second, so that is **one every 0.74 s**. I made
  them for one every 1.3 s. Open, below.
- **A man into the water**: a jump or a fall into the deep, 0.5 to 1 by his speed. No outlaw wades or falls in, so
  the placed step and splash for an outlaw are never asked for.
- **The water wheel** is at the wheel (30.9 east, 4.2 up, 6 north), reach 6 m. The wheel in the picture now turns
  once in 8 s, to fit the loop.
- **The steam engine** is at the engine house (80 east, 1 north), reach 6 m, a third of it with a wall between.
- **The copper**: one loop, at whichever of the brewhouse's three coppers is nearest to him, reach 4 m.
- **Steam** is let off above the brewhouse's roof, where the steam leaves it in the picture, every 9 to 20 s,
  reach 12 m.
- **Not used: `barrel_set` and `barrel_roll`.** Barrels do not roll in the game's rules.
- No street's air on this level.

**Where to try it** (on the PC, with the game running: `http://localhost:5180/?level=amber-lake`):

1. Stand still at the start, on the shore road: the lake, and a bird from one side every 6 to 14 s.
2. Walk out on a jetty: the boards answer under you. Jump off its end: the splash. Swim: the strokes.
3. Fire into the lake: the ball's small splash, where it strikes.
4. Cross the stone bridge (the ground's step), the fair's island, then the covered wooden bridge (hollow boards).
5. On the coopers' island, go down into the cattle ford beside the long trestle: wading.
6. Cross the long trestle to the brewery's island. The water wheel is at the wheel house: one slow turn in 8 s.
7. The engine house at the island's east end: the slow beat, and less of it with a wall between.
8. The brewhouse, by the three coppers: the boil. Outside it, steam is let off above the roof now and then.

**Checked** by Wade, GD with the sound running at no volume: the set is fetched at the level's start, the four
loops start, a bird and the steam come, and walking the trestle, wading the ford, jumping off a jetty, swimming
and a shot into the water each start the right file. **By me**, the same way (`?drive=1&vol=0`): the set is
fetched (all 32 files answer), the lake, the wheel, the engine and the copper start, a bird comes. Nobody has
heard it.

## What is open

- **The stroke's pace** (found 2026-12-27). The game plays a stroke every 0.74 s at full speed; each of mine is 1.3
  to 1.5 s long, and its loudest moment comes 0.1 to 0.5 s after it starts, so at that pace two overlap and the
  beat is uneven: 81 strokes a minute, where a swimmer makes 30 to 40. What I would do: Wade, GD's number
  `swimStroke` from 1.7 to 3.0 m (one every 1.3 s). Or I cut a shorter stroke. His to choose.
- **The barrels** are fetched with the level (28 KB) and never played. They may stay for the day a barrel rolls,
  or come out of the game's folder: Wade, GD's.
- **The hotel's engine room** has an engine and no sound: `steam_engine` is in this set, which the hotel does not
  fetch. Wade, GD's list has it "not asked yet", with the smoking lounge's fire and billiard balls.
- All of it is for Robin's ear. What I would ask him: is the lake water, or a tap dripping; the birds: birds, or a
  toy; the wheel: a wheel in water, or rowing; the engine: an engine at ease, or a train; the copper: a boil, or
  mud; the steam: steam, or a tyre.
- **The made ones are the ones to doubt**: the three small birds, the steam engine, the copper's bubbles, the
  steam. He picks the plain recording nearly every time (his rule). BigSoundBank (Joseph Sardin, CC0, no sign-in)
  has a recording for most of them. **Nothing is downloaded; these wait for Robin's yes:**

  | For | Its name there | Number | Length | Size |
  | --- | --- | --- | --- | --- |
  | the far birds | Birds Waking #3 | 0999 | 4:06 | 9.6 MB as MP3 (46 MB as WAV) |
  | water against wood, for the lake | Pontoon, marina | 1444 | 2:24 | 5.6 MB (40 MB) |
  | the water wheel | Watermill | 2768 | 2:48 | 3.9 MB (47 MB) |
  | the copper | Big broth in a pot | 0491 | 0:07 | 0.3 MB (0.6 MB) |
  | the steam | Pressure cooker | 0805 | 1:40 | 3.9 MB (9.3 MB) |

  About 23 MB as MP3. The site has no steam engine that stands still (only trains), no wading, no swimming and no
  barrel: those stay as they are.
- The lake's level: its loudest lap is 22 dB under the shot, the air between two laps far lower. If the lake should
  be more present, that one number moves.
- An outlaw does not swim (Wade, GD): if one falls in, `splash_in` is all that is heard of it.
- The song for the level: three versions, written, waiting for a playback device as the others.

## Not tested

- Not heard by anyone, in the game or out of it. The game's places are now known (above); the reaches were chosen
  before them, for a works about 30 m across, and nobody has walked it with the sound on.
- Measured: every loop closes (`tools\sfx-seam.js` on the game's files: the step across the join is no larger than
  the steps inside); no file clips; the shares of low and high in each sound (below 250 Hz: the lake 15 in 100, the
  wheel 11, the engine 34, the copper 44, the barrels 21 to 70, a step on the bridge 33 to 46).

## Where it comes from

Nothing was downloaded for this set. Fetched from Robin's common library with `tools\fetch-common-sounds.mjs`
(copies in `sfx\ref\library\`; all CC0; his verdict there in brackets): `oar_a` (BigSoundBank "Rowing slowly",
1514; pick), `splash_a` (BigSoundBank's small splashes, 1530 to 1533; plays), `fish_plop_a` and `fish_splash_a`
(BigSoundBank's small stones into a pond; not yet judged), `rain_water_a` ("Rain on puddle", 1290; plays),
`rain_heavy_v`, `wave_v` (pick), `oars_v`, `step_wetsand_v`, `fire_burn_man_a` (the Survival game's own, built
from CC0 recordings), `logthud_v` and `creak_b` (picks). From the studio's folders, all CC0: Kenney's impacts and
footsteps, rubberduck's wood and metal, BigSoundBank's "Squeaky wheelbarrow #1" (downloaded 2026-12-23 on Robin's
yes), Sonic Pi's crow. `ref\README.md` has a row per sound.

## To build it again

```
node sfx\wave-5-lake\build.js
copy work\sfx\wave-5-lake\*.wav out\wave-5-lake\
node tools\sfx-level.js out\wave-5-lake sfx\wave-5-lake\_levels.json --weighted --anchor out\wave-1-guns\revolver_shot_1.wav:1.0
node tools\sfx-ogg.js out\wave-5-lake
node sfx\wave-5-lake\_loops.js
node sfx\wave-5-lake\_listen.js
```
