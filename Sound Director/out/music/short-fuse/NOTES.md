# Level 2, Lantern Gulch: Short Fuse

Hank, SD, 2026-12-28. For `lantern-gulch`. Robin, 2026-12-28, having heard Quick Hands, Ten Paces and Rail Gang: "Yeah this is the kind of music I want. Make
fitting songs for all the levels, the ranch and the main menu (main theme)". Then: "Use the new songs, and archive the six older ones. Add them to the game". **I cannot hear it**: it is measured only.

Night, and he creeps up on a camp. A brush hisses like a burning fuse under a plucked bass. At 0:42 it goes off, and it is a chase.

G minor, up a half-step; 104 beats a minute; 64 bars; 2:28; goes round without a seam. Leads: a sly clarinet, a low guitar, then a fiddle for the chase.

| Time | What |
| --- | --- |
| 0:00 | the fuse is lit |
| 0:05 | on tiptoe: a clarinet, a walking bass |
| 0:23 | the guitar has it, low; nearer |
| 0:42 | it goes off: the chase, a fiddle |
| 1:00 | the horn, broad, over the gallop |
| 1:18 | quiet again, only the fuse |
| 1:28 | a half-step up, clarinet and fiddle |
| 1:46 | the chase again, a trumpet on top |
| 2:05 | far off, a whistle over the camp |
| 2:23 | he strikes another match |

**For Robin's ear:** is the start quiet enough for sneaking, and does 0:42 come as a bang?

## For the game (Wade, GD)

How all nine are played: `out\songs\NOTES.md`.

`out\songs\game\short-fuse.ogg`: stereo, 48 kHz, 2151 KB (the budget is 2.5 MB), 7,089,231 samples, whole bars: loop it end to start, no fade. Bar one is at the first
sample. A beat is 0.5769 s. A start for its gain: **0.26**, mine, the same for all nine songs: as loud as The whistler at 0.28, so the guns stay the loudest.

## Measured

-18.1 LUFS or within 0.1 of it, true peak under -1.5 dBFS. Quietest to loudest ten seconds 5 dB; 4.3 to 5.8 strikes a second; left against right 0.09 to 0.21 (his four
example songs: 4 to 9 dB, 5 to 8, 0.25 to 0.40). The file has exactly its whole bars, and the step over the loop point is no larger than the steps round it; no dropouts.
No seven notes in a row of its tunes stand in any of his four example songs, at any pitch, at 0.8 to 1.25 of the speed; no six in a row in another of the nine.

Who plays: real players, one note at a time (VSCO 2 Community Edition, CC0); the guitars and the whistle are made in code; the men are six shouts by HaelDB (CC0).
Source: `music\ride\lantern-gulch.js`. To build it again: `node music\_ride.js lantern-gulch`.
