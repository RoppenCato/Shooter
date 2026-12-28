# The main menu: Long Gone

Hank, SD, 2026-12-28. For the title screen. Robin, 2026-12-28, having heard Quick Hands, Ten Paces and Rail Gang: "Yeah this is the kind of music I want. Make
fitting songs for all the levels, the ranch and the main menu (main theme)". Then: "Use the new songs, and archive the six older ones. Add them to the game". **I cannot hear it**: it is measured only.

The game's own theme. The tune is The whistler's, the one Robin picked for the title, with shorter notes and over two fast guitars. New: a broad refrain for trumpet and horns.
The whistler as he heard it is in `out\_archive\the-whistler-2026-12-28\`.

D, the Dorian way, up to E; 112 beats a minute; 58 bars; 2:04; goes round without a seam. Leads: a whistle, then a trumpet and horns.

| Time | What |
| --- | --- |
| 0:00 | the guitars |
| 0:04 | the tune, whistled |
| 0:21 | the trumpet has it |
| 0:39 | the refrain, broad |
| 0:56 | one guitar, boots and hands |
| 1:04 | the tune a step up, everybody |
| 1:21 | the refrain, everybody |
| 1:39 | back home, the guitar and a far whistle |
| 1:56 | up again |

**For Robin's ear:** is it still your whistler, and is the refrain at 0:39 big enough for the first thing a player hears?

## For the game (Wade, GD)

How all nine are played: `out\songs\NOTES.md`.

`out\songs\game\long-gone.ogg`: stereo, 48 kHz, 1764 KB (the budget is 2 MB), 5,965,714 samples, whole bars: loop it end to start, no fade. Bar one is at the first
sample. A beat is 0.5357 s. A start for its gain: **0.26**, mine, the same for all nine songs: as loud as The whistler at 0.28, so the guns stay the loudest.

## Measured

-18.1 LUFS or within 0.1 of it, true peak under -1.5 dBFS. Quietest to loudest ten seconds 5 dB; 4.2 to 5.2 strikes a second; left against right 0.16 to 0.21 (his four
example songs: 4 to 9 dB, 5 to 8, 0.25 to 0.40). The file has exactly its whole bars, and the step over the loop point is no larger than the steps round it; no dropouts.
No seven notes in a row of its tunes stand in any of his four example songs, at any pitch, at 0.8 to 1.25 of the speed; no six in a row in another of the nine.

Who plays: real players, one note at a time (VSCO 2 Community Edition, CC0); the guitars and the whistle are made in code; the men are six shouts by HaelDB (CC0).
Source: `music\ride\main-theme.js`. To build it again: `node music\_ride.js main-theme`.
