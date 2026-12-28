# Level 4, The Canyon Queen: Ten Paces

Hank, SD, 2026-12-28. For `canyon-queen`. Robin, 2026-12-28, having heard Quick Hands, Ten Paces and Rail Gang: "Yeah this is the kind of music I want. Make
fitting songs for all the levels, the ranch and the main menu (main theme)". Then: "Use the new songs, and archive the six older ones. Add them to the game". **I cannot hear it**: it is measured only.

The song Robin heard on 2026-12-28, written out. The first 1:08 is as he heard it; after that comes the hotel in sight (trumpet and horns, wide open) and the colonel with his sabre (low trombones).
The version he heard is in `out\_archive\quick-songs-one-minute-2026-12-28\`. The first 1:08 is the same song played again: the same notes and players, checked bar by bar by measurement.

E, the Spanish way, up to F sharp; 116 beats a minute; 64 bars; 2:12; goes round without a seam. Leads: a trumpet; a whip and trombones answer.

| Time | What |
| --- | --- |
| 0:00 | hands and guitars |
| 0:04 | the hook, a trumpet; a whip answers |
| 0:21 | again, fiddles running, trombones answer |
| 0:37 | broad, the horns under it |
| 0:46 | one guitar alone, over the hands |
| 0:54 | a step up |
| 1:10 | the hotel in sight: trumpet and horns, wide open |
| 1:27 | the sabre: low trombones, a fiddle over them |
| 1:43 | one guitar alone, over the hands |
| 1:52 | the hook, everybody |
| 2:08 | round again |

**For Robin's ear:** is 1:10 grand enough for the hotel?

## For the game (Wade, GD)

How all nine are played: `out\songs\NOTES.md`.

`out\songs\game\ten-paces.ogg`: stereo, 48 kHz, 2064 KB (the budget is 2.5 MB), 6,355,862 samples, whole bars: loop it end to start, no fade. Bar one is at the first
sample. A beat is 0.5172 s. A start for its gain: **0.26**, mine, the same for all nine songs: as loud as The whistler at 0.28, so the guns stay the loudest.

## Measured

-18.1 LUFS or within 0.1 of it, true peak under -1.5 dBFS. Quietest to loudest ten seconds 6 dB; 4.2 to 6.3 strikes a second; left against right 0.16 to 0.27 (his four
example songs: 4 to 9 dB, 5 to 8, 0.25 to 0.40). The file has exactly its whole bars, and the step over the loop point is no larger than the steps round it; no dropouts.
No seven notes in a row of its tunes stand in any of his four example songs, at any pitch, at 0.8 to 1.25 of the speed; no six in a row in another of the nine.

Who plays: real players, one note at a time (VSCO 2 Community Edition, CC0); the guitars and the whistle are made in code; the men are six shouts by HaelDB (CC0).
Source: `music\ride\canyon-queen.js`. To build it again: `node music\_ride.js canyon-queen`.
