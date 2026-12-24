# The outlaws' film, with sound (Hank, SD, 2026-12-24)

Virgil, AD's film is his (`Art Director\out\outlaws\outlaws.mp4`) and is untouched. `outlaws.mp4` here is a copy
with sound laid on it, so Robin can judge how a man going down sounds: the body, his gun, his hat. The picture is
copied, not encoded again. Not in git (15 MB; made again below).

| In the film | At | Sound |
| --- | --- | --- |
| the gang walks in | 0 to 3.6 s | silent: the outlaws have no steps of their own yet |
| the fight | 4.15, 4.35, 4.90, 5.37, 5.82, 6.22, 7.02 s | `revolver_near`, one a flash (found by counting the very bright pixels of each frame) |
| shot in the chest | 8.05 s | the six-shooter's shot, `outlaw_died`; `outlaw_fall` 0.485 s after, `outlaw_hat_land` 0.905, `outlaw_gun_land` 0.935 |
| shot low | 9.95 s | the same: down 0.565, gun 0.865, hat 0.985 |
| shot in the shoulder | 11.85 s | the same: down 0.555, gun 0.865, hat 0.985 |
| shot in the head, like a post | 13.75 s | the shot, `outlaw_died`, `outlaw_head_burst`, `outlaw_head_rain` from 0.42; down 0.69, gun 1.07, hat 1.47 |
| the same, four times slower | 15.9 to 21.1 s | silent: the sounds are not made to be slowed |
| shot in the head, his strings cut | 21.55 s | as the head above: down 0.79, gun 0.80, hat 1.54 |
| the wanted man, in the head, stays up | 24.15 s | the shot, `outlaw_hurt`, `outlaw_head_hurt`, the paint's landing at 0.6 of its gain from 0.40 |
| the wanted man, in the chest | 25.35 s | as the chest above |

The moments after each shot are Virgil, AD's table (`Art Director\out\outlaws\NOTES.md`) with the hold counted in
(0.07 s for a headshot that kills, 0.035 s for a kill in the body). Every sound is at the game's gain as if the man
stood close; the whole is 7.6 dB down so the sum does not clip. All of the gang's shots sound as the six-shooter,
though some hold a rifle or a sawn-off. Heard by nobody; checked by measure that the player's seven shots start
where they were laid.

Made again: `node tools\sfx-preview.js out\wave-1-hits work\film-outlaws\sound.wav sfx\wave-1-hits\_tour-outlaws.json`,
then `ffmpeg -i "..\Art Director\out\outlaws\outlaws.mp4" -i work\film-outlaws\sound.wav -map 0:v -map 1:a -c:v copy
-af "volume=-3.5dB,apad" -c:a aac -b:a 192k -shortest -movflags +faststart out\outlaws-film\outlaws.mp4`.
