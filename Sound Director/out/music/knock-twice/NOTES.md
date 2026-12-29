# Level 8, All Souls, under the ground: Knock Twice

Hank, SD, 2026-12-29. For the six crypts, both dungeons and the undertaker's hall (Wade, GD: "the knocks are his").
Robin, 2026-12-29, of the one-minute songs, in Virgil, AD's chat: "The songs for all souls are all good. Can we use them in differebt places or sometjing? For low water - C". Written out from that one: the first 1:02 is the one he heard, note for note. **I cannot hear it**: it is measured only.

Somebody is at home under every stone. Plucked strings that creep, a bassoon that says everything twice, and into every hole two knocks on a coffin's lid, from inside.
The one-minute songs he chose from are in `out\_archive\all-souls-candidates-2026-12-29\`.

B flat minor, up a half-step from 1:41 to 2:10; 100 beats a minute; 56 bars; 2:14. Leads: a bassoon; a cold whistle; a xylophone; a guitar; a fiddle. It goes round without a seam.

| Time | What |
| --- | --- |
| 0:00 | plucked strings creep, two knocks |
| 0:05 | the hook, a bassoon |
| 0:24 | only the knocking |
| 0:34 | a cold whistle, broad |
| 0:53 | the hook, everybody |
| 1:02 | **new:** bones, a xylophone over a limping bass |
| 1:22 | the hook, low on a guitar |
| 1:41 | the broad one a half-step up: a fiddle and horns |
| 2:00 | the hook, everybody |
| 2:10 | he shuts the lid |

**For Robin's ear:** sly and creepy, or too funny for a dungeon?

## For the game (Wade, GD)

How all the songs are played, and where All Souls changes from one to the next: `out\songs\NOTES.md`.

`out\songs\game\knock-twice.ogg`, `song_all_souls_under`: stereo, 48 kHz, 1768 KB (the budget is 2.5 MB), 6,451,200 samples, whole bars: loop it end to start, no fade. Bar one is at the first sample. A beat is 0.6000 s. Gain **0.26**, mine, as all the others.

## Measured

-18.1 LUFS or within 0.1 of it, peak -1.9 dBFS. The file has its whole bars to the sample; no step over the loop point, no holes. The tune is as loud as all the rest together, or up to 3 dB over; no long note of it rubs against the chord under it.
No seven notes in a row of its tunes stand in any of Robin's four example songs, at any pitch, at 0.8 to 1.25 of the speed, nor in another of ours.

Who plays: real players, one note at a time (VSCO 2 Community Edition, CC0); the guitars and the whistle are made in code; the men are shouts by HaelDB (CC0); the church bell is one stroke of BigSoundBank 0830 (CC0).
Source: `music\ride\all-souls-under.js`. To build it again: `node music\_ride.js all-souls-under`, then `bash work/pack-rides.sh all-souls-under knock-twice 3`, `node work\pack-songs.js`.
