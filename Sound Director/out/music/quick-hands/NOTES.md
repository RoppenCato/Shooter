# Level 1, Bitter Wells: Quick Hands

Hank, SD, 2026-12-28. For `bitter-wells`. Robin, 2026-12-28, having heard Quick Hands, Ten Paces and Rail Gang: "Yeah this is the kind of music I want. Make
fitting songs for all the levels, the ranch and the main menu (main theme)". Then: "Use the new songs, and archive the six older ones. Add them to the game". **I cannot hear it**: it is measured only.

The song Robin heard on 2026-12-28, written out. The first minute is as he heard it; after 1:04 it is new.
The one-minute version he heard is in `out\_archive\quick-songs-one-minute-2026-12-28\`. The first minute is the same song played again: the same notes and players, checked bar by bar by measurement.

A minor, up to B minor; 112 beats a minute; 64 bars; 2:17; goes round without a seam. Leads: a whistle; two claps answer.

| Time | What |
| --- | --- |
| 0:00 | the guitars |
| 0:04 | the hook, whistled |
| 0:21 | the trumpet, broad |
| 0:39 | boots and hands |
| 0:47 | the hook a step up |
| 1:04 | a fiddle has a tune of its own |
| 1:21 | the hook low, on one guitar |
| 1:39 | the broad tune, whistled |
| 1:56 | the hook, everybody |
| 2:13 | round again |

**For Robin's ear:** does what is new after 1:04 belong to it?

## For the game (Wade, GD)

How all nine are played: `out\songs\NOTES.md`.

`out\songs\game\quick-hands.ogg`: stereo, 48 kHz, 2119 KB (the budget is 2.5 MB), 6,582,857 samples, whole bars: loop it end to start, no fade. Bar one is at the first
sample. A beat is 0.5357 s. A start for its gain: **0.26**, mine, the same for all nine songs: as loud as The whistler at 0.28, so the guns stay the loudest.
It runs at 112, not 100: a sixteenth is 0.134 s, for the test of the gun's clicks on the beat.

## Measured

-18.1 LUFS or within 0.1 of it, true peak under -1.5 dBFS. Quietest to loudest ten seconds 5 dB; 3.7 to 5.6 strikes a second; left against right 0.14 to 0.24 (his four
example songs: 4 to 9 dB, 5 to 8, 0.25 to 0.40). The file has exactly its whole bars, and the step over the loop point is no larger than the steps round it; no dropouts.
No seven notes in a row of its tunes stand in any of his four example songs, at any pitch, at 0.8 to 1.25 of the speed; no six in a row in another of the nine.

Who plays: real players, one note at a time (VSCO 2 Community Edition, CC0); the guitars and the whistle are made in code; the men are six shouts by HaelDB (CC0).
Source: `music\ride\bitter-wells.js`. To build it again: `node music\_ride.js bitter-wells`.
