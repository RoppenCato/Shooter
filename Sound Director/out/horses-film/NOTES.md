# The horses' film, with sound (Hank, SD, 2026-12-24)

`horses.mp4` (13.5 s, not in git: 3.6 MB) is Virgil, AD's `Art Director\out\horses\horses.mp4` with my sounds laid on
it from his list of moments (`film-moments.json`: 99 moments, each with its horse and how far he is from the ear).
The picture is his, untouched. Everything about the sound is mine. Nobody has heard it.

**It is at the game's own loudness**, so the calm part is quiet: a horse's stamp ten metres off is 12 dB under the
shot's peak, and between the stamps there is nothing. Turn it up for the first seven seconds.

| In the film | At | Sound |
| --- | --- | --- |
| a horse stamps across the street (10 m) | 1.07 s | `horse_stamp` |
| a horse nods and blows (12 m); one drinks (4 m) | 2.47 s; 2.6 s | silent: not made |
| stamps (11 m, 20 m), pawing (14 m), a stamp beside you (4 m) | 6.87, 7.1, 7.3, 7.47 s | `horse_stamp`, `horse_paw` |
| the shot | 7.733 s | the six-shooter's shot, at the ear |
| nine horses snort | 7.93 to 8.07 s | silent: not made |
| the two nearest (5 m and 4 m) pull at their ropes | 8.0 and 8.07 s | `horse_pull`, at its moment |
| their feet, and the third nearest's | 8.07 to 10.27 s | `horse_step`, 30 of the 76 the list has |
| pawing at the hotel (6 to 8 m) | 10.7, 11.03, 11.83, 12.83 s | `horse_paw` |

**Played as the game plays them** (Wade, GD's 5b247a9): faded as an outlaw's step, a hoof and pawing to nothing at
25 m, a stamp and the rope at 35 m, the rope for the nearest two horses only. Two things differ from the game today,
and both are asked of Wade, GD:

- **The feet of the nearest three horses only.** The list has 76 hooves in 2.2 s; 46 of them are left out here.
- **No wait before the rope.** Virgil, AD now tells the fright when the head is up and the weight is on the rope
  (0.25 to 0.4 s after the shot), so my wait of 0.3 s is gone.

The hooves are stand-ins made without a horse (`out\wave-1-horses\NOTES.md`). When the real ones and the snort are
made, the film is laid again.

## Made again

`node sfx\wave-1-horses\_film-horses.js` (writes `_tour-film.json` from his list), then
`node tools\sfx-preview.js out\wave-1-horses work\film-horses\sound.wav sfx\wave-1-horses\_tour-film.json` and

    ffmpeg -i "..\Art Director\out\horses\horses.mp4" -i work\film-horses\sound.wav -map 0:v -map 1:a -c:v copy
      -af "volume=-3.5dB,apad" -c:a aac -b:a 192k -shortest -movflags +faststart out\horses-film\horses.mp4

Checked by measure: the shot's peak is at 7.736 s, -1.7 dBFS; the rope 8.0 to 8.7 s peaks at -9 dBFS, the stamp
beside you at -11, the far stamp at -13, the pawing at -15.

**Put right, 2026-12-24:** every dBFS number in "Checked by measure" above is 3 dB too high. My check had read the
film's two sides as one. The shot's true peak is -4.7 dBFS; the film is as it was, and as loud as the other films.
