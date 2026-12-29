# Level 8, All Souls, the church: Evensong

Hank, SD, 2026-12-29. For the crooked church, once the organist is down: the organ goes on, and nobody sits at it.
Robin, 2026-12-29, of the one-minute songs, in Virgil, AD's chat: "The songs for all souls are all good. Can we use them in differebt places or sometjing? For low water - C". Written out from that one: the first 1:00 is the one he heard, note for note. **I cannot hear it**: it is measured only.

Somebody is playing the organ, and there is no service tonight. A real church organ has the hook, over two guitars at full strum; a bell answers, then the organ's own feet.
The one-minute songs he chose from are in `out\_archive\all-souls-candidates-2026-12-29\`.

E flat minor, up a half-step from 1:17 to 1:34; 112 beats a minute; 60 bars; 2:09. Leads: a church organ; a fiddle; a trumpet; a clarinet. It goes round without a seam.

| Time | What |
| --- | --- |
| 0:00 | the organ, alone but for boots |
| 0:09 | the hook, organ and guitars |
| 0:26 | only the bell and low strings |
| 0:34 | under the vault, a fiddle, broad |
| 0:51 | the hook, everybody |
| 1:00 | **new:** the organ runs up the tower |
| 1:17 | under the vault a half-step up, a trumpet |
| 1:34 | the candles: a clarinet, the bell |
| 1:43 | the hook, organ and trumpet, everybody |
| 2:00 | the last hymn |

**For Robin's ear:** big and frightening, or too much church?

## For the game (Wade, GD)

How all the songs are played, and where All Souls changes from one to the next: `out\songs\NOTES.md`.

`out\songs\game\evensong.ogg`, `song_all_souls_church`: stereo, 48 kHz, 1737 KB (the budget is 2.5 MB), 6,171,429 samples, whole bars: loop it end to start, no fade. Bar one is at the first sample. A beat is 0.5357 s. Gain **0.26**, mine, as all the others.

The organist's own piece, `organ_loft` in `wave-19-all-souls`, is this tune, broad and an octave down, at another speed: never the two at once.

## Measured

-18.1 LUFS or within 0.1 of it, peak -4.4 dBFS. The file has its whole bars to the sample; no step over the loop point, no holes. The tune is as loud as all the rest together, or up to 3 dB over; no long note of it rubs against the chord under it.
No seven notes in a row of its tunes stand in any of Robin's four example songs, at any pitch, at 0.8 to 1.25 of the speed, nor in another of ours.

Who plays: real players, one note at a time (VSCO 2 Community Edition, CC0); the guitars and the whistle are made in code; the men are shouts by HaelDB (CC0); the church bell is one stroke of BigSoundBank 0830 (CC0).
Source: `music\ride\all-souls-church.js`. To build it again: `node music\_ride.js all-souls-church`, then `bash work/pack-rides.sh all-souls-church evensong 3`, `node work\pack-songs.js`.
