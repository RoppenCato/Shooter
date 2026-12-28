# Level 3, The Noon Train: Rail Gang

Hank, SD, 2026-12-28. For `noon-train`. Robin, 2026-12-28, having heard Quick Hands, Ten Paces and Rail Gang: "Yeah this is the kind of music I want. Make
fitting songs for all the levels, the ranch and the main menu (main theme)". Then: "Use the new songs, and archive the six older ones. Add them to the game". **I cannot hear it**: it is measured only.

The song Robin heard on 2026-12-28, written out. The first 1:12 is as he heard it; after that it is new.
The version he heard is in `out\_archive\quick-songs-one-minute-2026-12-28\`. The first 1:12 is the same song played again: the same notes and players, checked bar by bar by measurement.

D minor, up to E minor; 100 beats a minute; 56 bars; 2:14; goes round without a seam. Leads: a low guitar riff, six men and a hammer; a fiddle, a whistle, a trumpet.

| Time | What |
| --- | --- |
| 0:00 | the riff and the men |
| 0:05 | the snare comes in |
| 0:10 | a fiddle on top |
| 0:29 | the whistle, broad |
| 0:48 | only the hammer and the men |
| 0:53 | the hook a step up |
| 1:12 | over the roofs: a trumpet, the engine running |
| 1:31 | the hook, whistled, over the riff |
| 1:50 | the broad tune, everybody |
| 2:10 | the hammer and the men, and round again |

**For Robin's ear:** do the six men sound like men at work, or like men being hurt?

## For the game (Wade, GD)

How all nine are played: `out\songs\NOTES.md`.

`out\songs\game\rail-gang.ogg`: stereo, 48 kHz, 2062 KB (the budget is 2.5 MB), 6,451,200 samples, whole bars: loop it end to start, no fade. Bar one is at the first
sample. A beat is 0.6000 s. A start for its gain: **0.26**, mine, the same for all nine songs: as loud as The whistler at 0.28, so the guns stay the loudest.
It runs at 100, the time of the train's wheels and engine: a rail joint every 0.6 s, the song's beat. The loop is 224 beats, so the wheels come round with it.

## Measured

-18.1 LUFS or within 0.1 of it, true peak under -1.5 dBFS. Quietest to loudest ten seconds 8 dB; 1.8 to 5.6 strikes a second; left against right 0.17 to 0.23 (his four
example songs: 4 to 9 dB, 5 to 8, 0.25 to 0.40). The file has exactly its whole bars, and the step over the loop point is no larger than the steps round it; no dropouts.
No seven notes in a row of its tunes stand in any of his four example songs, at any pitch, at 0.8 to 1.25 of the speed; no six in a row in another of the nine.

Who plays: real players, one note at a time (VSCO 2 Community Edition, CC0); the guitars and the whistle are made in code; the men are six shouts by HaelDB (CC0).
Source: `music\ride\noon-train.js`. To build it again: `node music\_ride.js noon-train`.
