# The outlaws' film, with sound (Hank, SD, 2026-12-24)

Virgil, AD's film is his (`Art Director\out\outlaws\outlaws.mp4`) and is untouched. `outlaws.mp4` here is a copy
with sound laid on it, so Robin can judge how a man going down sounds: the body, his gun, his hat. The picture is
copied, not encoded again. Not in git (15 MB; made again below).

| In the film | At | Sound |
| --- | --- | --- |
| the gang walks in | 0 to 3.6 s | `outlaw_step`, 54 of them: every boot of the seven men |
| the fight | 4.15, 4.35, 4.90, 5.37, 5.82, 6.22, 7.02 s | each man's own gun: `revolver_near`, the rifle at 4.90 (`rifle_near`), the sawn-off at 6.22 (`sawnoff_near`); 18 more steps |
| shot in the chest | 8.05 s | the six-shooter's shot, `outlaw_died`; `outlaw_fall` 0.485 s after, `outlaw_hat_land` 0.905, `outlaw_gun_land` 0.935 |
| shot low | 9.95 s | the same: down 0.565, gun 0.865, hat 0.985 |
| shot in the shoulder | 11.85 s | the same: down 0.555, gun 0.865, hat 0.985 |
| shot in the head, like a post | 13.75 s | the shot, `outlaw_died`, `outlaw_head_burst`, `outlaw_head_rain` from 0.42; down 0.69, gun 1.07, hat 1.47 |
| the same, four times slower | 15.9 to 21.1 s | silent: the sounds are not made to be slowed |
| shot in the head, his strings cut | 21.55 s | as the head above: down 0.79, gun 0.80, hat 1.54 |
| the wanted man, in the head, stays up | 24.15 s | the shot, `outlaw_hurt`, `outlaw_head_hurt`, the paint's landing at 0.6 of its gain from 0.40 |
| the wanted man, in the chest | 25.35 s | as the chest above |

Every moment is from Virgil, AD's own list of the film (`Art Director\out\outlaws\film-moments.json`: each step,
shot, hit and landing in the film's seconds, with the gun, the distance from the eye and a step's speed); the table
above gives the same moments as seconds after each shot. `_film-outlaws.js` turns his list into the timeline: every
sound at the game's gain, faded by its distance as the game fades a bullet's hit (half at 14 m); a landing's loudest
moment laid on its moment; the player's own shot at the ear. The whole is 7.9 dB down so the sum does not clip.
**The walk in is very quiet** (peak -23 dBFS): a step is 21 dB under a shot, as in the game. Heard by nobody;
checked by measure that the player's seven shots start where they were laid.

## The fall from a roof

`roof-fall.mp4` (11 s) is Virgil, AD's `Art Director\out\outlaws\roof-fall.mp4` with sound: two men shot on the
hotel's porch roof go over the edge into the street; then one four times slower, silent. Not in git (10 MB).

| In the film | At | Sound |
| --- | --- | --- |
| the first shot | 0.40 s | the six-shooter's shot, `outlaw_died` |
| he lands | 1.54 s | `outlaw_fall_hard`, its loudest moment on the landing |
| his rifle touches the street | 1.77 s | `outlaw_gun_land` |
| his hat lands, behind him | 2.02 s | `outlaw_hat_land` |
| the rifle comes down again after its bounce | about 2.2 s | `outlaw_gun_land`, at half |
| the second shot | 3.017 s | the shot, `outlaw_died` |
| he lands | 4.157 s | `outlaw_fall_hard` |
| his gun, his hat | 4.37 and 4.60 s | `outlaw_gun_land`, `outlaw_hat_land` |

The shots are found by the frames' brightness; the landing is 1.14 s after (Virgil, AD's number); the gun and the
hat have no list: Virgil, AD read them from the single frames, to about 0.05 s (my first reading by eye had the
rifle 0.28 s late in the first fall). The whole is 5.5 dB down. Made
again: `node tools\sfx-preview.js out\wave-1-hits work\film-roof\sound.wav sfx\wave-1-hits\_tour-roof.json`, then
the same ffmpeg line as below with `roof-fall.mp4`.

## Made again

`node sfx\wave-1-hits\_film-outlaws.js`, `node tools\sfx-preview.js out\wave-1-hits work\film-outlaws\sound.wav sfx\wave-1-hits\_tour-outlaws.json`,
then `ffmpeg -i "..\Art Director\out\outlaws\outlaws.mp4" -i work\film-outlaws\sound.wav -map 0:v -map 1:a -c:v copy
-af "volume=-3.5dB,apad" -c:a aac -b:a 192k -shortest -movflags +faststart out\outlaws-film\outlaws.mp4`.
