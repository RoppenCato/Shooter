# The signs' film, with sound (Hank, SD, 2026-12-24)

`signs.mp4` (8.6 s, not in git: 3.2 MB) is Virgil, AD's `Art Director\out\signs\signs.mp4` with my sounds laid on it
from his list of moments (`film-moments.json`: the three shots, five creaks and three hits, each with its second,
its strength and its metres from the ear). The picture is his, untouched. Everything about the sound is mine.
Nobody has heard it.

**It is at the game's own loudness**, so the creaks are quiet (25 to 29 dB under the shot's peak). Turn it up.

| In the film | At | Sound |
| --- | --- | --- |
| a sign creaks in the wind (8 m) | 1.7 s | `sign_creak` |
| the first shot; the sign's creak at the same moment (7 m) | 2.467 s | the six-shooter's shot, at the ear; `sign_creak` under it |
| the ball through the board (7 m) | 2.5 s, heard 28 ms later | `sign_clang` |
| a weak creak (6 m) | 4.37 s | `sign_creak` |
| the second shot and its hit (6 m) | 4.733 and 4.77 s | the shot; `sign_clang` |
| the third shot and its hit (4 m); a far sign's creak (2 m) | 6.867 and 6.9 s | the shot; `sign_clang`; `sign_creak` |
| the struck sign turns back (4 m) | 7.23 s | `sign_creak`, at full strength |

**Played as the game plays them** (Wade, GD's 0442580): the creak's gain times (0.3 + 0.7 × strength), faded as a
small sound to nothing at 14 m; the hit's times (0.4 + 0.6 × strength), started a moment after it is told (the
distance over 250 m/s), to nothing at 45 m; never the file played last.

**What the film taught me.** The player's own shot covers the hit: the first `sign_clang` was 15 to 30 dB under
the gun's body and gone after a third of a second, so only the gun was heard. The hit was made again with a ring
that goes on for two thirds of a second (`out\wave-1-signs\NOTES.md`). Measured above 1 kHz against the shot: 5 dB
under it at 0.2 to 0.3 s, level with it at 0.3 to 0.4 s, over it from 0.4 s on. So the iron should be heard as the
gun dies away. That is by measure; whether the ear hears it so is Robin's to say.

Not in the film's sound: the street's wind, the shots' own echo off the buildings, and the horses in the picture
(Virgil, AD: they may have pulled at their ropes; his list does not hold them).

## Made again

`node sfx\wave-1-signs\_film-signs.js` (writes `_tour-film.json` from his list), then
`node tools\sfx-preview.js out\wave-1-signs work\film-signs\sound.wav sfx\wave-1-signs\_tour-film.json` and

    ffmpeg -i "..\Art Director\out\signs\signs.mp4" -i work\film-signs\sound.wav -map 0:v -map 1:a -c:v copy
      -af "volume=-3.5dB,apad" -c:a aac -b:a 192k -shortest -movflags +faststart out\signs-film\signs.mp4

Checked by measure: the first shot's peak is at 2.470 s, -1.5 dBFS; the creaks peak at -26, -29 and -23 dBFS.

**Put right, 2026-12-24:** every dBFS number in "Checked by measure" above is 3 dB too high. My check had read the
film's two sides as one. The first shot's true peak is -4.5 dBFS; the film is as it was, and as loud as the other films.
