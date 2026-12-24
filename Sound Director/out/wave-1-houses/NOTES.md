# Wave 1, the houses with rooms: a ladder's rung, a cell's door, a roof hatch (Hank, SD, 2026-12-24)

**In the game** since Wade, GD's 26996ac (the first five sounds, twelve files). To try them, with the sound on:
`http://localhost:5180/?level=trial-houses`, a town of the seven houses. The jail is the stone house on the left of
the street: its ladder is at the back, and inside is a cell's door to open and shut with E. The adobe house beside
it has the hatch in its roof. `cell_locked` came later the same day and is in the game since his 84c3276, but no cell in the trial town or the
jail is locked today, so it is not heard there yet.

Robin ordered houses with rooms, a hotel four storeys high and a jail "with prisoners behind bars", with ways in like
"a hatch on the roof" (Robin, 2026-12-24, in Virgil, AD's chat; relayed by Wade, GD, and in the game's
`docs\sound-demands.md`, "Houses with rooms"). Wade, GD asked for the three things a player handles there. Six
sounds, fourteen files. Everything here is **mine**: Robin decided nothing about how they sound, and nobody has heard
them.

**Listen:** `preview.mp3` (26 s), **played about 10 dB louder than the game plays them**. 0:00 up a ladder, twelve
rungs. 0:02.5 the hatch lifted, 0:03.7 dropped; again at 0:05 and 0:06.2. 0:07.6 down the ladder. 0:09.8 a cell's
door opened, 0:11 shut; again at 0:12.6 and 0:13.8. From 0:16, to compare: the wooden door of `wave-1-world` opened
and shut, then the cell's door, then the hatch. At 0:23.6 a locked cell tried, twice; at 0:25.3 the locked wooden
door, to compare.

A phone shows the rung and the hinges fairly. It does not show the weight of the clang or the hollow under the lid:
those are for the computer's speakers or headphones.

## What they are

Plain recordings lead, all CC0 and already on this PC (`ref\README.md`); nothing was downloaded and nothing is made
from noise. The common library was looked at first: it has the creak Robin picked in the Survival game for a hull,
a chest's lid and a wooden door (`creak_b`, "pick"), and that is the hatch's hinge here.

| Sound | What is heard | Made from |
| --- | --- | --- |
| `ladder_rung` | a boot's knock on a round bar of wood, shorter and higher than a step on boards, the ladder giving a little under the weight. A ninth of a second, so seven a second do not pile up | a different wood knock in each of the four (rubberduck's `wood_misc_06`, `wood_hit_07`, `wood_misc_08`, `wood_hammer_01`), Kenney's wooden footstep low under it |
| `cell_open` | the latch lifted, the bars ringing a little as the door starts, the dry squeal of the hinges while it swings, the door coming to rest | rubberduck's `metal_open_01` played a fifth slower (heavier iron), Kenney's metal impact played at half speed for the bars, rubberduck's `metal_hit_01`; **the squeal is a recorded wooden squeak played a third slower with its low end cut** |
| `cell_close` | the hinges for the third of a second it swings, then iron on iron: the clang is the loudest moment, the door's weight under it, the bars ringing on, the latch dropping a tenth of a second later | rubberduck's `metal_close_01` and `metal_slam_01`, Kenney's metal impact and rubberduck's `metal_hit_03` played at about half speed (the ring), the bolt out of `lock_open_01`, the same squeak |
| `cell_locked` | the door jerked twice against its lock: iron against its iron frame, the lock rattling, the bars ringing a little after. The wooden door's two knocks, made of iron | Kenney's short metal impacts played a quarter slower, rubberduck's `metal_spring_02` (the lock, as in the wooden door), `metal_hit_03` (the bars), `metal_slam_01` low under it |
| `hatch_open` | the lid coming unstuck from its frame, its iron ring in the hand, the creak of the lid going up, the lid laid back on the roof | a wood knock, the library's `creak_b_3` and `4` (Robin's pick), rubberduck's `wood_close`, a small metal hit for the ring |
| `hatch_close` | a short creak as the lid comes over, the lid flat on its frame, the hollow of the room under it, one small bounce | the library's `creak_b`, rubberduck's `wood_slam_01` and `02`, Kenney's heavy wood impact, `wood_hit_08` |

**The blow comes 0.3 s after the press.** The game's picture swings a door or a lid nine tenths of the way in a third
of a second (`Game Developer\src\view\world.js`). So what shuts starts with its hinge and lands its clang or its slam
at 0.30 to 0.33 s into the file, when it is shut in the picture. That moment is `peak_ms` in the set's json.

## The files, the gains, the events

The game's files are in `game\`: OGG Vorbis quality 4, 48 kHz, mono, with `game\wave-1-houses.json`. **Play one of a
sound's files at random, multiplied by its gain.** The gains are set against the six-shooter's shot at 1.0
(`out\wave-1-guns\revolver_shot_1.wav`), by the hearing-weighted measure; a sound's files are equally loud.

| Sound | Files | Length | Gain | Against the shot | Loudest moment | The game's event |
| --- | --- | --- | --- | --- | --- | --- |
| `ladder_rung` | 4 | 0.10 to 0.12 s | 0.102 | -21 dB | the knock, at the start | `rung`, every 0.32 m climbed, up and down alike; at the ear. With the game's 0.6 on top it is 7 dB under a step on boards |
| `cell_open` | 2 | 0.64, 0.68 s | 0.214 | -15 dB | the latch, 0.09 s | `door` with kind `bars`, `open` true; placed at the door |
| `cell_close` | 2 | 0.83, 0.87 s | 0.295 | -11 dB | the clang, 0.32 and 0.31 s | `door` with kind `bars`, `open` false; started at the press |
| `cell_locked` | 2 | 0.34, 0.36 s | 0.197 | -14 dB | the first jerk, at the start | `locked` with kind `bars`: the player tries a locked cell; at the ear, as `door_locked` is. In the game since Wade, GD's 84c3276 |
| `hatch_open` | 2 | 0.60, 0.58 s | 0.257 | -17 dB | (none that matters) | `door` with kind `hatch`, `open` true; placed at the hatch |
| `hatch_close` | 2 | 0.54, 0.72 s | 0.355 | -13 dB | the lid landing, 0.31 and 0.33 s | `door` with kind `hatch`, `open` false; started at the press |

Fourteen OGG files, 109 KB together, the largest 11 KB (the budget is 60 KB a file). The twelve the game has are
as they were, to the byte. Rungs under 0.2 s, doors under
1.2 s, as asked. A wooden door is -16 dB open and -14 dB shut: the hatch sits beside it, the cell's clang 3 dB over
it, because iron on iron in a stone room is the loudest thing a hand does in the game.

The measures (the masters, share of the energy under 250 Hz / 250 to 1000 / 1 to 4 kHz / over 4 kHz): the rungs
7 to 13 / 65 to 85 / 7 to 23 / 0; the cell opened 11 to 14 / 14 to 15 / 44 to 50 / 24 to 27; the cell shut
18 to 19 / 30 to 32 / 31 to 32 / 18 to 20; the hatch lifted 55 / 12 / 31 / 1 and 21 / 22 / 51 / 6; the hatch dropped
46 / 21 / 27 / 6 and 21 / 43 / 29 / 7; the locked cell 7 / 55 / 24 / 13 (the locked wooden door: 28 to 31 / 47 / 14 / 8). No sound keeps all its energy under 250 Hz.

For Wade, GD:

- **A new set**: copy `out\wave-1-houses\` whole. `wave-1-world` is not touched.
- **The rung**: its gain with your 0.6 on top. The same four files up and down (mine): a hand and a boot land on a
  rung either way, and nobody tells them apart at seven a second. Never the same file twice running.
- **The two that shut** start at the press; nothing to line up. If a door of Virgil, AD's swings at another speed
  than the game's, tell me the time and I move the blow.
- **A locked cell tried**: `cell_locked`, made after Wade, GD said the form allows a locked cell (none is locked
  today, in the jail or in the trial town) and made the game ready: the `locked` event says the kind and the sound
  looks for `cell_locked` before `door_locked`. Copied again in his 84c3276.

## What is open

- **The cell's hinge is not an iron hinge.** There is no recording of an iron gate on this PC, so the squeal is a
  wooden squeak slowed and thinned. If Robin's ear says it is wrong, a CC0 recording of a gate is the cure, and that
  is a download for him to say yes to.
- A prisoner's voice, furniture breaking and a room's own tone were not asked (`sound-demands.md`).

## For Robin's ear

1. **The rung**: wood under a boot, or a knuckle on a table? Seven a second: a climb, or a rattle?
2. **The cell's door**: iron? The squeal: a jail's hinge, or a mouse? The clang: heavy enough, or too much? The
   locked one: a door that will not give, or a pan dropped?
3. **The hatch**: a lid on a roof, or the same as the door?

## Not tested

Nobody has heard any of it, and I cannot hear. Wade, GD checked the first five in the trial town at no volume
(eleven rungs up the jail's ladder, never the same file twice running; the hatch; a cell's door, the blow at
0.31 s). `cell_locked` he tried on a jail set down for the test with one cell locked: E at it plays `cell_locked`, the
other file the second time. Checked by measure: lengths, the blow's moment
in every file that shuts, the files of a sound equally loud, every file inside the budget.

## Made again

`node sfx\wave-1-houses\build.js`, the masters copied from `work\sfx\wave-1-houses\` into this folder, then
`node tools\sfx-level.js out\wave-1-houses sfx\wave-1-houses\_levels.json --weighted --anchor out\wave-1-guns\revolver_shot_1.wav:1.0`,
`node tools\sfx-ogg.js out\wave-1-houses`, and the preview from `sfx\wave-1-houses\_tour.json` with
`tools\sfx-preview.js`. `build.js` here is a copy of the source.
