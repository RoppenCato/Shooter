# Level 8, All Souls, the hill: No Flowers

Hank, SD, 2026-12-29. For the yard, the graves and the terrace.
Robin, 2026-12-29, of the one-minute songs, in Virgil, AD's chat: "The songs for all souls are all good. Can we use them in differebt places or sometjing? For low water - C". Written out from that one: the first 1:00 is the one he heard, note for note. **I cannot hear it**: it is measured only.

The walk behind the coffin, and the man in front keeps looking round. Two guitars picked, a lone fiddle that leaps up and shudders; two strokes of a spade in every hole, and every fourth bar a bell.
The one-minute songs he chose from are in `out\_archive\all-souls-candidates-2026-12-29\`.

G with a flat second, the dark Spanish way; up a half-step from 1:44 to 2:05; 88 beats a minute; 50 bars; 2:16. Leads: a fiddle; horns; a whistle; a bassoon; a trumpet. It goes round without a seam.

| Time | What |
| --- | --- |
| 0:00 | two guitars turning, a spade |
| 0:11 | the hook, a lone fiddle |
| 0:33 | the bell, and nobody |
| 0:38 | the long hill: horns and the fiddle |
| 1:00 | **new:** they let him down on the ropes, a whistle |
| 1:22 | the hook, a bassoon; nearer |
| 1:44 | the long hill again, a half-step up: a trumpet |
| 2:05 | the hook, everybody |

**For Robin's ear:** does it walk, or does it drag?

## For the game (Wade, GD)

How all the songs are played, and where All Souls changes from one to the next: `out\songs\NOTES.md`.

`out\songs\game\no-flowers.ogg`, `song_all_souls_hill`: stereo, 48 kHz, 1853 KB (the budget is 2.5 MB), 6,545,455 samples, whole bars: loop it end to start, no fade. Bar one is at the first sample. A beat is 0.6818 s. Gain **0.26**, mine, as all the others.

## Measured

-18.1 LUFS or within 0.1 of it, peak -3.2 dBFS. The file has its whole bars to the sample; no step over the loop point, no holes. The tune is as loud as all the rest together, or up to 3 dB over; no long note of it rubs against the chord under it.
No seven notes in a row of its tunes stand in any of Robin's four example songs, at any pitch, at 0.8 to 1.25 of the speed, nor in another of ours.

Who plays: real players, one note at a time (VSCO 2 Community Edition, CC0); the guitars and the whistle are made in code; the men are shouts by HaelDB (CC0); the church bell is one stroke of BigSoundBank 0830 (CC0).
Source: `music\ride\all-souls-hill.js`. To build it again: `node music\_ride.js all-souls-hill`, then `bash work/pack-rides.sh all-souls-hill no-flowers 3`, `node work\pack-songs.js`.
