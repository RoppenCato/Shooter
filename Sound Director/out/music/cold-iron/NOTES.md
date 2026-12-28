# Level 7, Silver Stair: Cold Iron

Hank, SD, 2026-12-28. For `silver-stair`. Robin, 2026-12-28, having heard Quick Hands, Ten Paces and Rail Gang: "Yeah this is the kind of music I want. Make
fitting songs for all the levels, the ranch and the main menu (main theme)". Then: "Use the new songs, and archive the six older ones. Add them to the game". **I cannot hear it**: it is measured only.

The cart comes out of the cloud, a horn calls and the rock answers with hammers, and the sun comes over the edge on a fiddle.
The three older songs for the town on the cliff are in `out\_archive\silver-stair-candidates-2026-12-28\`.

F minor, up to G minor; 108 beats a minute; 60 bars; 2:13; goes round without a seam. Leads: a horn; hammers on iron answer; a fiddle, a trumpet.

| Time | What |
| --- | --- |
| 0:00 | the cart climbs out of the cloud |
| 0:09 | the call, a horn; hammers answer |
| 0:27 | the sun comes over the edge, a fiddle |
| 0:44 | the call, everybody, a trumpet answers |
| 1:02 | one guitar and the hammers |
| 1:11 | the sun again, a step up: trumpet and fiddles |
| 1:29 | down in the mine: a riff, a cold whistle |
| 1:47 | the call, horn and trumpet |
| 2:04 | back up to the cloud |

**For Robin's ear:** is it cold and high, or only dark?

## For the game (Wade, GD)

How all nine are played: `out\songs\NOTES.md`.

`out\songs\game\cold-iron.ogg`: stereo, 48 kHz, 2056 KB (the budget is 2.5 MB), 6,400,000 samples, whole bars: loop it end to start, no fade. Bar one is at the first
sample. A beat is 0.5556 s. A start for its gain: **0.26**, mine, the same for all nine songs: as loud as The whistler at 0.28, so the guns stay the loudest.

## Measured

-18.1 LUFS or within 0.1 of it, true peak under -1.5 dBFS. Quietest to loudest ten seconds 5 dB; 3.2 to 5.4 strikes a second; left against right 0.17 to 0.30 (his four
example songs: 4 to 9 dB, 5 to 8, 0.25 to 0.40). The file has exactly its whole bars, and the step over the loop point is no larger than the steps round it; no dropouts.
No seven notes in a row of its tunes stand in any of his four example songs, at any pitch, at 0.8 to 1.25 of the speed; no six in a row in another of the nine.

Who plays: real players, one note at a time (VSCO 2 Community Edition, CC0); the guitars and the whistle are made in code; the men are six shouts by HaelDB (CC0).
Source: `music\ride\silver-stair.js`. To build it again: `node music\_ride.js silver-stair`.
