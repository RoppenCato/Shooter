# The longer Bitter Wells: a part done, a star shot loose, the gate, the mission

Hank, SD, built and delivered 2026-12-28. Asked by Wade, GD the same day (`docs\sound-demands.md`, last part). Robin, 2026-12-28,
in Wade, GD's chat: "It felt like the levels were too small. It only takes like 5 min to clear a level", and "the stars placement
should be more varied, and have hints to them." Every choice here is **mine** until Robin has heard it. **Nobody has heard any of
it**: I cannot hear. In the game the same day, whole (Wade, GD, 6874bcb); the gate's leaves take 1.8 s and 1.0 s there, to match, and every wide gate has the two sounds.

## To listen

- `preview.mp3` (0:42): 0:00 a key is picked up and a part is done · 0:04 a shot, the star rings and falls, he takes it · 0:09 the
  gate is opened · 0:13 and shut · 0:16 in the church · 0:28 in the court, three drops in the well. The church and the court are
  far louder than in the game.
- On the phone page: the World tab, under the show's rows. The church and the gate want headphones or the computer.

## The sounds

Gain: the six-shooter's shot is 1.0.

| Key | Files | Length | Size | Gain | Loudest at (ms) | What it is |
| --- | --- | --- | --- | --- | --- | --- |
| `part_done` | 1 | 0.92 s | 10.8 KB | 0.191 | 172 | a part of the level done: two low strings, A and D, and a boot. The stars' guitar, but the shortest and plainest of the family: it comes six times in a level |
| `star_shot` | 2 | 0.73, 0.76 s | 16.2 KB | 0.389 | 17 22 | a ball hits the star: gold struck hard, the string snaps, it rings as it turns over in the air |
| `star_land` | 2 | 0.47, 0.43 s | 16.0 KB | 0.229 | 2 1 | it lands, three small bounces, and settles |
| `gate_open` | 1 | 1.99 s | 17.2 KB | 0.447 | 1789 | the bar is thrown, two heavy leaves groan and drag, each meets its post (at 1.45 and 1.79 s) |
| `gate_close` | 1 | 1.39 s | 13.1 KB | 0.525 | 1002 | they swing to and meet (0.84 and 1.0 s), the bar falls |
| `church_air` | 1 | a loop of 24 s, 16 kHz, played twice | 64.1 KB | 0.05 | | thick walls, the wind outside, a beam ticks, once a pigeon in the roof |
| `court_air` | 1 | a loop of 24 s, 24 kHz, played twice | 99.1 KB | 0.083 | | the evening air over the walls, two swallows that nest under the walk's roof |
| `well_drop` | 3 | 0.55, 0.58, 0.51 s | 21.1 KB | 0.15 | 3 14 3 | a drop falls in the well and the shaft answers |

**12 files, 261 KB in all.** `part_done`, `star_shot` and `star_land` (43 KB) are for every level; the other five are this level's. A level can
name them one by one (`wave-13-wells/part_done`), so none need be in the first load.

## How I would play them (mine; Wade, GD's to take or change)

- **`part_done`**: at the ear, on `part`, 0.4 s after what ended it, so the key or the lock is heard first. At the song's `star_rate`
  as the stars are: it is written in D as they are.
- **`star_shot`**: on `starOut` when `how` is `hangs`, placed at the star, reach 20 m, as the ball arrives; at the `star_rate` too. The other
  three ways (a trunk, a pocket) need nothing: the wood or the man is heard. **`star_land`** on `starDown`, placed, reach 12 m,
  at the `star_rate` too (a small bell on D lies in it).
- **The gate:** placed in its middle, reach 20 m. It is written for leaves that take **1.8 s to open and 1.0 s to shut**. If they move as
  fast as a house's door the sound comes too late: slow the leaves, or say how fast they are and I cut it to that. The key and the
  bolt before it are the houses' (`door_unlocked`), 0.5 s ahead, as for a door.
- **`church_air`**: in the church and the room behind it, in the place of the houses' air. (Packed again later on 2026-12-28: the first file had a small step at its join, every 24 s; same name, gain and length.) **`court_air`**: in the court and under its walk.
  Both `"twice": true`, as the other beds. In the padres' rooms: the houses' air, as now.
- **`well_drop`**: placed at the well, reach 4 m, every 5 to 12 s by chance, never the same file twice.

## Measured

At the game's gains, on each side: the church -46 dBFS, the court -45, about as the great tent's air. The part done is 14 dB
under a shot, 2 under a star; the star struck 8 under; the gate 6 under. Every file peaks at -1 dBFS; the masters' loops have
no step at the join, and in the packed files the join is smaller than what the loop has inside it.

## What is open

- For Robin's ear: does the part done say "go on", or does it want to be gladder? Is the star, shot down, clear enough from 15 m away? Two
  gate leaves, or a barn door? Is the church cool? The swallows: a pleasure, or a nuisance?
- Not made: a bell for the mission. One stroke when Crane is down would be fine; say so and I make it.

## Where it comes from

BigSoundBank (CC0), today and before; the studio's folders. `sfx\ref\DOWNLOADS-2026-12-28.md`, `sfx\ref\README.md`. The strings and the bell are
the same as the stars' (`sfx\wave-8-stings`).

## To build it again

```
node sfx\wave-13-wells\build.js
copy work\sfx\wave-13-wells\*.wav out\wave-13-wells\
node tools\sfx-level.js out\wave-13-wells sfx\wave-13-wells\_levels.json --weighted --anchor out\wave-1-guns\revolver_shot_1.wav:1.0
node tools\sfx-ogg.js out\wave-13-wells
node sfx\wave-13-wells\_loops.js
```
(The listening file is made by `sfx\wave-12-show\_walk.js`.)
