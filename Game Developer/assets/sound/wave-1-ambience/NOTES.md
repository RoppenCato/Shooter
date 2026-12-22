# Wave 1, the street at golden hour: the bed (Hank, SD, 2026-12-22)

One loop, 40 s, stereo. **Mine** until Robin has heard it. Wade, GD's list asked for it ("wind, a sign creaking, far
birds"); Robin's rule from the earlier games is to ask before making beds, so this is one bed only, and it comes out
if he does not want it.

The direction: "Quiet. A dry wind that comes and goes, a sign creaking on its chains, a bird far off now and then.
The bed is so low that a step on a board is clearly heard, and so a shot is a shock."

**Listen:** `preview.mp3` (80 s: the loop twice, so the join at 0:40 can be heard; **played about 30 dB louder than
the game should play it**). The sign creaks at 0:06, 0:18 and 0:29, a little to the left. The crow calls at 0:12 and
twice at 0:33, far off to the right. The wind rises and dies; it is at its lowest just before the loop comes round.

## What it is made from

- **The wind is shaped noise.** There is no recording of wind in the studio, and none in the common library. A low
  push, a dry hiss and a little sand, each coming and going, different in each ear, all under one gust. A real
  recording of a dry wind would be better; it is on the list to ask Robin for.
- **The sign:** Kenney's creaks (CC0), slowed, out and back, with the top taken off for the distance.
- **The bird:** Sonic Pi's recorded crow (`misc_crow`, CC0), far off.

## The file, the gain, how the game plays it

| File | Length | Size | Gain | What |
| --- | --- | --- | --- | --- |
| `game\street_golden.ogg` | 40.000 s, stereo, 48 kHz | 450 KB (the budget: 30 to 60 s, under 600 KB) | 0.048 | the first level's bed, looped |

`game\wave-1-ambience.json` holds it with `"loop": true` and `"stereo": true`. For Wade, GD:

- **Loop it end to start, no fade.** The wind's last four seconds are folded under its first four, so the end runs
  into the start. Play it flat (it is not a thing in the world), from the level's start, under everything.
- **The gain 0.048 puts its loudest moment 32 dB under the shot** and about 12 dB under a step. That is the
  direction's "so low that a step on a board is clearly heard". It is the number I am least sure of: for Robin's ear.
- The file's peak is -6 dBFS, its level about -24 dBFS RMS, and between -23 and -33 as the wind comes and goes.
- Vorbis at quality 2 (wind is costly to encode): 450 KB. If it sounds watery, quality 3 is about 520 KB.

## What is for Robin's ear

Nobody in the studio can hear. Is it wind, or a hiss like a radio between stations? Is the sign a sign, and is it too
often (three times in 40 s)? Is the crow right for a town in the Southwest? And the level: in the game it should be
nearly nothing until you stop and listen.

## Not tested

Not heard by anyone; not in the game. The loop's join is right by construction and was not measured by ear.

## How it is made again

`node sfx\wave-1-ambience\build.js` writes the two sides to `work\sfx\wave-1-ambience\`. Then, with ffmpeg: join
them (`-filter_complex "[0:a][1:a]join=inputs=2:channel_layout=stereo"`) to `street_golden.wav`, and encode
`-c:a libvorbis -q:a 2` to `game\street_golden.ogg`.
