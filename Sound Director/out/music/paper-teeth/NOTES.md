# Level 6, The Paper Circus: Paper Teeth

Hank, SD, 2026-12-28. For `paper-circus`. Robin, 2026-12-28, having heard Quick Hands, Ten Paces and Rail Gang: "Yeah this is the kind of music I want. Make
fitting songs for all the levels, the ranch and the main menu (main theme)". Then: "Use the new songs, and archive the six older ones. Add them to the game". **I cannot hear it**: it is measured only.

Sly, crooked, a little too quick: a clarinet that sneaks in half-steps, wooden bars like bones, a trombone, and at 0:36 the whole tent, very grand.

C minor, up to D minor; 120 beats a minute; 64 bars; 2:08; goes round without a seam. Leads: a clarinet, wooden bars (a xylophone), a trombone.

| Time | What |
| --- | --- |
| 0:00 | it winds itself up |
| 0:04 | the tune sneaks in, a clarinet |
| 0:20 | wooden bars have it, a trombone answers |
| 0:36 | very grand: the trumpet, the whole tent |
| 0:52 | tiptoe |
| 1:00 | a step up, trumpet and wooden bars |
| 1:16 | the crooked house: three, three, two |
| 1:32 | a whistle in the hall of mirrors |
| 1:48 | the tune, everybody |
| 2:04 | and it winds up again |

**For Robin's ear:** is it creepy and funny at once, like the clown?

## For the game (Wade, GD)

How all nine are played: `out\songs\NOTES.md`.

`out\songs\game\paper-teeth.ogg`: stereo, 48 kHz, 1921 KB (the budget is 2.5 MB), 6,144,000 samples, whole bars: loop it end to start, no fade. Bar one is at the first
sample. A beat is 0.5000 s. A start for its gain: **0.26**, mine, the same for all nine songs: as loud as The whistler at 0.28, so the guns stay the loudest.
**The carousel plays The card parade from its place in the world** (D minor, 100), and this is C minor at 120: the two must not be heard together at full.
Mine: the organ has the carousel and this song has the rest: the organ is gone from 20 m, the song begins at 17 m and is whole from 29 m (`out\songs\NOTES.md`). The tune at the carousel stays
the one Robin picked.

## Measured

-18.1 LUFS or within 0.1 of it, true peak under -1.5 dBFS. Quietest to loudest ten seconds 5 dB; 4.2 to 6.0 strikes a second; left against right 0.16 to 0.21 (his four
example songs: 4 to 9 dB, 5 to 8, 0.25 to 0.40). The file has exactly its whole bars, and the step over the loop point is no larger than the steps round it; no dropouts.
No seven notes in a row of its tunes stand in any of his four example songs, at any pitch, at 0.8 to 1.25 of the speed; no six in a row in another of the nine.

Who plays: real players, one note at a time (VSCO 2 Community Edition, CC0); the guitars and the whistle are made in code; the men are six shouts by HaelDB (CC0).
Source: `music\ride\paper-circus.js`. To build it again: `node music\_ride.js paper-circus`.
