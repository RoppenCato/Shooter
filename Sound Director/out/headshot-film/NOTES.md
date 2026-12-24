# The headshot's film, with sound (Hank, SD, 2026-12-24)

Virgil, AD's film is his (`Art Director\out\effects\headshot.mp4`) and is untouched. `headshot.mp4` here is a copy
with sound laid on it, so Robin can judge the headshot where it happens. The picture is copied, not encoded again.
Not in git (4.8 MB; made again below).

Robin, 2026-12-24, in Virgil, AD's chat: "Also add more blood if its a headshot, and give an extra effect that you
can really see and feel the impact".

| In the film | At | Sound |
| --- | --- | --- |
| a hit in the body | 0.69 s | the six-shooter's shot, `outlaw_hurt` |
| a kill in the body | 1.59 s | the shot, `outlaw_died`, `outlaw_fall` 0.45 s after |
| a headshot | 3.04 s | the shot, `outlaw_died`, `outlaw_head_burst`; `outlaw_head_rain` from 0.42 s after (most of it lands at 0.85); `outlaw_fall` 0.52 s after |
| a headshot, a wall behind him | 4.81 s | the same, and `outlaw_head_wall` 0.11 s after the hit |
| the two headshots four times slower, from 6.8 s | | silent: the sounds are not made to be slowed |

The headshots' times are Virgil, AD's (3.04, 4.81); the two before them I found from the frames' brightness. Every
sound is at the game's gain as if the man stood close; the whole is 7.8 dB down so the sum does not clip. No hammer
after the shots. No hat's landing: the film shows the hat fly up, and cuts before it comes down (the first headshot's
scene ends at 4.10 s, 1.06 s after the hit, so the paint's last drops fall on the cut; the second runs to 6.8 s and
the hat is not seen on the ground). The wall's slap is laid 0.11 s after the hit: my guess for a wall a metre and a
half behind him, by Virgil, AD's rule (0.02 s and a little more by distance); under the burst the eye cannot tell. Heard by nobody; checked by measure that the four shots start
where they were laid.

Made again: `node tools\sfx-preview.js out\wave-1-hits work\film-head\sound.wav sfx\wave-1-hits\_tour-film.json`,
then `ffmpeg -i "..\Art Director\out\effects\headshot.mp4" -i work\film-head\sound.wav -map 0:v -map 1:a -c:v copy
-af "volume=-3.5dB,apad" -c:a aac -b:a 192k -shortest -movflags +faststart out\headshot-film\headshot.mp4`.
