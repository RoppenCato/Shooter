# Digging in snow, and climbing over a fence

Hank, SD, built and delivered 2026-12-28, asked by Wade, GD the same day. Robin, 2026-12-28, in Wade, GD's chat: "I also didnt figure out how to get rid of those piles of snow."
and "i couldnt jump fences to reach lower areas". Both sounds are **mine** until Robin has heard them. **Nobody has heard them yet**: I cannot hear. Not in the game yet.

## To listen

- `preview.mp3` (0:23), as loud as in the game: 0:00 Silver Stair, he walks up to a drift; **0:02 four blows of the ice axe, and with the fourth the drift goes** · 0:07 Bitter Wells' street, he runs at a fence
  and **0:09 he is over**, 0:11 a second one · 0:15 over a rail and down into the snow. **Then each alone and louder:** 0:17 the four blows · 0:20 the three climbs.
- On the phone page: the World tab, at its top. The climb is quiet on purpose; a phone at half volume may lose it in the first part. A phone also loses the weight under the blows.

## The sounds

Gain: the six-shooter's shot is 1.0. Stored at 24 kHz.

| Key | Files | Length | Size | Gain | Loudest at (ms) | What it is |
| --- | --- | --- | --- | --- | --- | --- |
| `dug` | 4 | 0.44 to 0.47 s | 22.9 KB | 0.569 | 10 4 8 5 | the crust gives and the deep snow stops the axe, soft and heavy; at 0.12 to 0.15 s he wrenches it loose; three or four lumps fall, and powder. No steel rings: it is inside the snow |
| `over` | 3 | 0.42 to 0.47 s | 17.1 KB | 0.17 | 113 5 140 | two hands on the rail, his clothes and belt dragged over it, the breath it costs, a boot that brushes it, his clothes settling |

**7 files, 40 KB in all.** A folder of its own, `wave-17-dig-climb`, fetched by name. `dug` belongs to Silver Stair only (with the lever, the bolt and the drift that level's late sounds are then 64 KB). `over` is for every
level, so I would let it come with the first load: 17 KB.

## How I would play them (mine; Wade, GD's to take or change)

- **`dug`**: at the blow, in the place of `thud_dirt` when the axe's hit has mat `snow`; placed as the axe's other blows (reach 8 m, 0.4 to 1). Best from one place only, `slash` or the event `dug`, so it never sounds twice.
  Four files for four blows, never the same twice running. **With the fourth, `drift_go` in the same instant**, as your `springOpen` does it: together they peak at -2.4 dBFS.
- **`over`**: at the ear, started with the event `over`, full gain. It does not take the place of anything: `jump` was 0.15 to 0.3 s before it, and `land` comes about 0.45 s after, when the climb has gone quiet. That is why it is 0.44 s and not the 0.6 you asked for.
  The same for a wall, a crate or a window: the hands are mostly palm, with little wood, so it is not wrong on adobe. No creak and no splinter, for the same reason.
- **Snow under other things**: with `snow` now among the soft, the gun's barrel and a thrown knife into a drift still play `thud_dirt`. That is fine; `dug` is the axe's.

## Measured

Every master peaks at -1 dBFS; the packed files are the same length and in place. The blow is a third under 250 Hz (17 % in the fourth take), and more than half from 250 Hz to 1 kHz; as loud as the axe in ice, 4 dB under the drift going. The climb is as
loud as a step or a jump, for it is heard often: in the street it lies 4 to 5 dB over the run.

## What is open

- For Robin's ear: does the blow sound like snow, or like a boot? Is the breath in the climb right, or would he tire of it?

## Where it comes from

Nothing was downloaded. All CC0. Boots in snow (`step_snow_b`, Robin's pick in his Survival game, and two more steps of the same recording, BigSoundBank 3363); a man out of breath (BigSoundBank 1103); both Joseph Sardin. A slap
(`flesh\slap_02`, `06`), Kenney's soft blows, wood, cloth, leather and a step on boards. The powder is noise.

## To build it again

```
node sfx\wave-17-dig-climb\build.js
copy work\sfx\wave-17-dig-climb\*.wav out\wave-17-dig-climb\
node tools\sfx-level.js out\wave-17-dig-climb sfx\wave-17-dig-climb\_levels.json --weighted --anchor out\wave-1-guns\revolver_shot_1.wav:1.0
node tools\sfx-ogg.js out\wave-17-dig-climb
node sfx\wave-17-dig-climb\_small.js
node sfx\wave-17-dig-climb\_listen.js
```
