# The mine under Lantern Gulch, and an iron lever (level 2; the lever for any level)

Hank, SD, built and delivered 2026-12-28, asked by Wade, GD the same day. Robin, 2026-12-28, in Wade, GD's chat: "Make the other levels longer. THis was
a great change." Everything here is **mine** until Robin has heard it. **Nobody has heard any of it**: I cannot hear. In the game since the same day (Wade, GD).

## To listen

- `preview.mp3` (0:51): 0:00 into the mine, with the level's song at half · 0:11 a match, the fuse, and he runs · **0:17 the charge goes off 14 m behind him
  and the rock comes down** · 0:23 and 0:25 the lever. As loud against the song as in the game. **Then each alone and louder:** 0:28 the mine's air ·
  0:43 the rock · 0:47 the lever, three throws.
- On the phone page: the World tab, at its top. A phone loses the rumble and most of the mine's air; headphones are fair.

## The sounds

Gain: the six-shooter's shot is 1.0.

| Key | Files | Length | Size | Gain | Loudest at (ms) | What it is |
| --- | --- | --- | --- | --- | --- | --- |
| `mine_air` | 1 | a loop of 28 s, 16 kHz, **played twice** | 73.9 KB | 0.071 | | a draught long and low through the tunnels; the timber ticks twice and groans once; grit and a pebble run down a wall; three drops of water far off |
| `rock_fall` | 1 | 3.74 s | 33.0 KB | 0.832 | 874 | the props break, great blocks go over one another for a second and a half, it thins out, the last stones land one by one (2.6 to 3.0 s), dust |
| `lever_throw` | 2 | 0.56, 0.65 s | 16.5 KB | 0.468 | 331 333 | the catch lets go, a short dry groan, **iron on iron at 0.33 s** with the rods' weight behind it, the catch falls in |

**4 files, 123 KB in all.** A folder of its own: `wave-15-mine`. None of it for the first load: the three with level 2, `wave-15-mine/lever_throw` alone with every other level that
has a lever.

## How I would play them (mine; Wade, GD's to take or change)

- **`mine_air`**: as `church_air`, a bed with one side: two copies at once (`"twice": true` is in the json). In the place of the houses' air and of the night
  outside. From nothing at the mouth to all of it 8 m in, and the night the other way; the same at the back way out. Not placed.
- **The song steps back to half in the hill**, if you can do it as you do beside the carousel's organ. The air is made quiet, and with the song at its full
  height only the groan and the drops come through.
- **`rock_fall`**: start it **in the same instant as `boss_blast`**, on top of it, at the buried way, with the blast's own reach (25 m) and its place. Not after it: it begins softly
  under the blast and is the loudest thing from 0.3 s on, when the blast is dying. Both together stay under full level.
- **`lever_throw`**: at the pull. If a picture of the bar going over comes, it should be home at 0.33 s; what the lever opens begins there too. At his hand at full gain.

## Measured

The rock: 57 % of it between 250 Hz and 1 kHz and a fifth over that, so a laptop has it too; 4 dB under the shot, 6 under the blast. The lever is 8 dB under the shot. The mine's air is
at about -43 dBFS, 3 dB over the church's. Every file peaks at -1 dBFS. **The loop's join in the packed file is no larger than what lies beside it.**

## Two older loops mended: please copy these two files again

While checking the mine's loop I read the joins of all 51 loops the game has. Two had a small step that the packing had left, in quiet places, where it could be a tick:

- `out\wave-13-wells\game\church_air_1.ogg` (Bitter Wells, the church, every 24 s)
- `out\wave-11-snow\game\hall_bed.ogg` (Silver Stair, the great hall, every 32 s), and `wave-11-snow.json`, where only its `quality` changed

The same names, gains and lengths, 3 and 2 KB smaller. `node tools\loop-joins.js` checks them all.

## What is open

- For Robin's ear: does the rock sound like rock, or like gravel off a cart (it is a barrow of limestone tipped out, at half its speed)? Is the mine's groan good, or too much of a ghost?
- Not made: his steps and shots coming back from the rock. If the hill feels too dry with a gun in it, ask.

## Where it comes from

All CC0. BigSoundBank, Joseph Sardin: a barrow of limestone tipped out (1634) and filled (1635), both downloaded 2026-12-28 under Robin's "Download sounds you need" (2026-12-27); from before: a
trailer's iron handbrake (1231), stones let fall (1022), drops (1385, 1387), the wind from inside a house (1714), a barn door (0539). Kenney and rubberduck: metal and wood. The dust, the rumble and the rock's echo are noise.

## To build it again

```
node sfx\wave-15-mine\build.js
copy work\sfx\wave-15-mine\*.wav out\wave-15-mine\
node tools\sfx-level.js out\wave-15-mine sfx\wave-15-mine\_levels.json --weighted --anchor out\wave-1-guns\revolver_shot_1.wav:1.0
node tools\sfx-ogg.js out\wave-15-mine
node sfx\wave-15-mine\_loops.js
node sfx\wave-15-mine\_listen.js
```
