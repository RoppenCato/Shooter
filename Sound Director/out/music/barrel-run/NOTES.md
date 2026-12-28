# Level 5, Amber Lake: Barrel Run

Hank, SD, 2026-12-28. For `amber-lake`. Robin, 2026-12-28, having heard Quick Hands, Ten Paces and Rail Gang: "Yeah this is the kind of music I want. Make
fitting songs for all the levels, the ranch and the main menu (main theme)". Then: "Use the new songs, and archive the six older ones. Add them to the game". **I cannot hear it**: it is measured only.

A working song for people who roll barrels, with a skip in every beat. In the middle a whistle, wide, for the lake.

B minor, up to C sharp minor; 112 beats a minute; 64 bars; 2:17; goes round without a seam. Leads: a fiddle, a clarinet, a whistle for the lake; barrels answer.

| Time | What |
| --- | --- |
| 0:00 | barrels rolling |
| 0:04 | the tune, a fiddle |
| 0:21 | the clarinet has it, the fiddle answers |
| 0:39 | the lake, a whistle, wide |
| 0:56 | only barrels, boots and hands |
| 1:04 | the tune a step up, everybody |
| 1:21 | the brewery at work: trumpet, low strings |
| 1:39 | the lake again, the fiddle |
| 1:56 | the tune, everybody |
| 2:13 | round again |

**For Robin's ear:** does it sound like people at work, and not like the polka you turned down?

## For the game (Wade, GD)

How all nine are played: `out\songs\NOTES.md`.

`out\songs\game\barrel-run.ogg`: stereo, 48 kHz, 2077 KB (the budget is 2.5 MB), 6,582,857 samples, whole bars: loop it end to start, no fade. Bar one is at the first
sample. A beat is 0.5357 s. A start for its gain: **0.26**, mine, the same for all nine songs: as loud as The whistler at 0.28, so the guns stay the loudest.
It is counted in twelve eighths: a beat is 0.5357 s, and each beat has three parts, not four.

## Measured

-18.1 LUFS or within 0.1 of it, true peak under -1.5 dBFS. Quietest to loudest ten seconds 5 dB; 3.7 to 4.0 strikes a second; left against right 0.15 to 0.21 (his four
example songs: 4 to 9 dB, 5 to 8, 0.25 to 0.40). The file has exactly its whole bars, and the step over the loop point is no larger than the steps round it; no dropouts.
No seven notes in a row of its tunes stand in any of his four example songs, at any pitch, at 0.8 to 1.25 of the speed; no six in a row in another of the nine.

Who plays: real players, one note at a time (VSCO 2 Community Edition, CC0); the guitars and the whistle are made in code; the men are six shouts by HaelDB (CC0).
Source: `music\ride\amber-lake.js`. To build it again: `node music\_ride.js amber-lake`.
