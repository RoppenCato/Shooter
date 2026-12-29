# Level 9, Low Water: High Ground

Hank, SD, 2026-12-29. For the whole level; when it comes back with the scow it begins at **46.45 s** (`flood_from`), where everybody plays the hook a step up.
Robin, 2026-12-29, of the one-minute songs, in Virgil, AD's chat: "The songs for all souls are all good. Can we use them in differebt places or sometjing? For low water - C". Written out from that one: the first 1:02 is the one he heard, note for note. **I cannot hear it**: it is measured only.

It is coming: run. Guitars at a gallop that never rest, a trumpet that climbs in short words, kettle drums that answer from up the valley.
The one-minute songs he chose from are in `out\_archive\low-water-candidates-2026-12-29\`.

G sharp minor, up a step from 0:46 to 1:33; 124 beats a minute; 64 bars; 2:04. Leads: a trumpet; a fiddle; a whistle; low brass; a clarinet. It goes round without a seam.

| Time | What |
| --- | --- |
| 0:00 | guitars at a gallop, kettle drums |
| 0:08 | the hook, a trumpet |
| 0:23 | over the roofs, a fiddle, broad |
| 0:39 | only the drums and a whistle |
| 0:46 | the hook a step up, everybody (the scow's start) |
| 1:02 | **new:** the water climbs the street, low brass |
| 1:17 | over the roofs again, a trumpet |
| 1:33 | water on every side: a clarinet, one guitar |
| 1:41 | the hook, a trumpet; a fiddle answers |
| 1:56 | up, up: the drums alone |

**For Robin's ear:** does it chase you, or does it only hurry?

## For the game (Wade, GD)

How all the songs are played, and where All Souls changes from one to the next: `out\songs\NOTES.md`.

`out\songs\game\high-ground.ogg`, `song_low_water`: stereo, 48 kHz, 1886 KB (the budget is 2.5 MB), 5,945,806 samples, whole bars: loop it end to start, no fade. Bar one is at the first sample. A beat is 0.4839 s. Gain **0.26**, mine, as all the others.

`game\songs.json` has `flood_from: 46.4516` for it: start there (`start(0, 46.4516)`), and loop the whole file as ever.

## Measured

-18.1 LUFS or within 0.1 of it, peak -1.6 dBFS. The file has its whole bars to the sample; no step over the loop point, no holes. The tune is as loud as all the rest together, or up to 3 dB over; no long note of it rubs against the chord under it.
No seven notes in a row of its tunes stand in any of Robin's four example songs, at any pitch, at 0.8 to 1.25 of the speed, nor in another of ours.

Who plays: real players, one note at a time (VSCO 2 Community Edition, CC0); the guitars and the whistle are made in code; the men are shouts by HaelDB (CC0); the church bell is one stroke of BigSoundBank 0830 (CC0).
Source: `music\ride\low-water.js`. To build it again: `node music\_ride.js low-water`, then `bash work/pack-rides.sh low-water high-ground 3.5`, `node work\pack-songs.js`.
