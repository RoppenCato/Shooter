# The ways that open in the four other longer levels

Hank, SD, built and delivered 2026-12-28, asked by Wade, GD the same day. Robin, 2026-12-28, in Wade, GD's chat: "Make the other levels longer. THis was
a great change." Everything here is **mine** until Robin has heard it. **Nobody has heard any of it**: I cannot hear. In the game since the same day (Wade, GD).

## To listen

- `preview.mp3` (0:56), as loud as in the game: **0:01 Amber Lake with its song, he throws the lever and the steam engine starts**, 0:06 it runs and the loft's gate goes up · 0:13 Silver Stair, the slide;
  **0:18 it takes the drift beside him**, 0:20 one far below · 0:24 a bolt, and the gate behind it · 0:28 the hotel's guest book · 0:31 the train, 0:32 the cab's iron doors.
  **Then each alone and louder:** 0:36 the engine · 0:42 the gate · 0:46 the drift · 0:49 the bolt, twice · 0:51 the book · 0:54 the cab doors.
- On the phone page: the World tab, at its top. A phone loses the weight under the engine and most of the drift; headphones are fair.

## The sounds

Gain: the six-shooter's shot is 1.0. All are stored at 24 kHz.

| Key | Level | Files | Length | Size | Gain | Loudest at (ms) | What it is |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `engine_start` | Amber Lake | 1 | **5.000 s** | 25.4 KB | 0.485 | 1890 | at 0.33 s the steam lets go, the wheel groans, five strokes, slow and hard, then lighter and closer |
| `gate_chains` | Amber Lake | 1 | 3.97 s | 17.3 KB | 0.576 | 3346 | five hauls in the engine's own beat, chain and iron; home at the top at 3.34 s; the chain swings |
| `bolt_draw` | Silver Stair, Amber Lake | 2 | 0.52 s | 12.2 KB | 0.544 | 368 381 | it rattles, runs through its staples, iron on iron, and is stopped at 0.36 s |
| `drift_go` | Silver Stair | 1 | 2.00 s | 12.3 KB | 0.823 | 101 | one deep soft blow, the mass going over itself, boards let go of, lumps, powder. No roar: that is the slide's own |
| `page_turn` | The Canyon Queen | 1 | 1.92 s | 12.1 KB | 0.237 | 412 | a big cover laid over on the desk (0.36 s), two broad leaves, a hand smooths the second |
| `cab_doors` | The Noon Train | 1 | 2.14 s | 12.8 KB | 0.617 | 1813 | the latch springs, two leaves of iron grind round and strike the cab's sides (1.45 and 1.79 s) |

**7 files, 92 KB in all.** A folder of its own, `wave-16-ways`, fetched by name, none of it with the first load: Amber Lake 55 KB (`engine_start`, `gate_chains`, `bolt_draw`), Silver Stair 25 KB (`drift_go`,
`bolt_draw`), the Canyon Queen 12 KB (`page_turn`), the Noon Train 13 KB (`cab_doors`).

## How I would play them (mine; Wade, GD's to take or change)

- **`engine_start`**: in the same instant as `lever_throw`, placed as the loop (at the engine, reach 6 m, a third through a wall). **It is 5.000 s long to the sample, and there `steam_engine` begins from its start**: the
  first stroke of the loop is the next stroke of the start (`hand_ms` in the json). `airLoop('steam_engine', now + 5, false)` with the same `now` does it. The gain is not a matter of taste: at 0.485 it is as loud as the loop at its
  0.214. Change one, change both by the same. No engine before the lever; if he comes back to a level where it already runs, the loop alone.
- **`gate_chains`**: 5 s after the lever, with the loop's first stroke: then every haul falls on a stroke. At the gate, reach 25 m, in the place of `gate_open`.
- **`bolt_draw`**: at his hand, for the two bolts (`hoist-bolt`, `bolt`), in the place of `lever_throw`. The gate's own sound 0.34 s after it, as it waits 0.5 s after a key.
- **`drift_go`**: when a gate with `fall: 'snow'` opens. At the drift, reach 25 m, never under 0.35, as the rock. The upper drift goes in the end of the roar, the lower one just after it, when it is quiet.
- **`page_turn`**: it plays by itself under your name for it.
- **`cab_doors`**: in the place of `gate_open` for `cab-gate`. The leaves strike at 1.45 and 1.79 s, as `gate_open`'s do.
- **A small thing I saw:** after a key the gate's sound waits 0.5 s, but a gate's two heavy leaves begin at once, so they stand open half a second before they are heard to strike. If the leaves wait the 0.5 s too, both
  agree, here and at the north gate.

## Measured

Every file peaks at -1 dBFS. The engine and its loop were joined as the game would (packed files, their gains): the bend at the join is a quarter of what lies beside it, and the strokes go
-9, -8, -13, -11, -19 dBFS and then the loop's -15, -19, -14, -20. The cab doors are 8 dB over the train by him. The drift is two thirds under 250 Hz: on a small laptop it is a soft push, not a blow.

## What is open

- For Robin's ear: does the engine sound as if it gets going? Is the drift snow, or a mattress?

## Where it comes from

Nothing new was downloaded for these. All CC0. From BigSoundBank, downloaded on 27 and 28 December: by DenisChardonnet an iron gate grinding (0303, 0304) and a heavy chain (0359); by Joseph Sardin a trailer's
handbrake (1231), a barn's lock (1540), a barn door (0539), a chain hoist (1133), a pressure cooker (0805). Robin's picks from his Survival game: `book_open_b`, `book_page_b`; from there too `step_snow_b`. Kenney and rubberduck: metal, wood, soft blows, pages.
The engine's strokes are cut from my own loop (`wave-5-lake`). The snow's weight, the powder and the yard's echo are noise.

## To build it again

```
node sfx\wave-16-ways\build.js
copy work\sfx\wave-16-ways\*.wav out\wave-16-ways\
node tools\sfx-level.js out\wave-16-ways sfx\wave-16-ways\_levels.json --weighted --anchor out\wave-1-guns\revolver_shot_1.wav:1.0
node tools\sfx-ogg.js out\wave-16-ways
node sfx\wave-16-ways\_small.js
node sfx\wave-16-ways\_listen.js
```
