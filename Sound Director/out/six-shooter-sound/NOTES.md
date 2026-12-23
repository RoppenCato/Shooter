# The sound under Virgil, AD's film of the six-shooter in the hands (Hank, SD, 2026-12-22; made again 2026-12-23)

Virgil, AD's film is his (`Art Director\out\six-shooter\six-shooter.mp4`) and is untouched. This is a copy with
sound, so Robin can judge the hands and the sound together. Everything here is **mine**.

Robin, 2026-12-22: "The reloading and gun handling needs to feel satisfying also."

- `six-shooter.mp4` (17.6 s): his film of 2026-12-23 (the hands made anew) with sound. Not in git (14 MB); made again below.
- `sound.mp3`: the sound alone.
- `reload-ends.mp3` (15 s, 2026-12-23): the reload's two endings, to choose by ear. At 0:00 and 0:04 the quick
  ending, as the game is today: three rounds, the gate 0.12 s after the last seat, the hammer's click at 0.28 s, a
  shot. At 0:07.5 and 0:11 the same with the cylinder spun: at rest 0.176 s after the last seat, the gate at 0.252 s,
  the click at 0.412 s. So the spin makes a reload 0.13 s longer (0.15 s on the beat). Virgil, AD has the same two
  as a silent film, `Art Director\out\six-shooter\reload-ends.mp4`. His film here shows the spin, with 0.16 s
  more at the end of the reload than the game has today.

## What you hear, on his times

Every sound is one the game plays or can play, at the game's own gains. The loudest moment of each is laid on the
picture's moment, and measured there.

| In the film | Sound | Where |
| --- | --- | --- |
| the draw | `revolver_hammer` | its click at 0.20 s |
| six shots, the hammer back after each | `revolver_shot`, `revolver_cock` | 0.6 to 3.6 s; the click 0.30 s after each shot |
| the bullets landing, the men, the body | `bullet_ground`, `bullet_wood`, `outlaw_hurt`, `outlaw_died`, `outlaw_fall` | 0.07 s after the shot near, 0.15 s far; the body at 2.42 |
| an empty pull; the hammer back | `revolver_dry`; `revolver_cock` | 4.10; 4.40 |
| the gun rolled over, the gate opened, six empties knocked out | `revolver_open`, the file for six | the gate at 4.80; five cases from 4.83; the one that sticks at 4.97 |
| six rounds | `revolver_round` 1 to 6, each a little higher | each SEAT on 5.4, 5.7, 6.0, 6.3, 6.6, 6.9; the cylinder's click 0.057 s after each |
| **new:** the thumb spins the cylinder | `revolver_spin` | five quick clicks from 6.99, at rest at 7.076 |
| the gate shut; the hammer back | `revolver_gate`; `revolver_cock` | 7.20; 7.36 |
| three fanned shots, **new:** the hand on the hammer between them | `revolver_fan`, `revolver_slap` | 7.8, 7.95, 8.1; the fingers land 0.07 s after each, the hammer is back 0.126 s after |
| the far man; his body | `outlaw_died`, `outlaw_fall`, far | 8.25; 8.72 |
| the reload again, four times slower (10.2 to 14.8 s) | the same stretch of this soundtrack at a quarter of its speed, two octaves down | with the picture |
| the fanning again, four times slower (14.8 to 17.6 s) | the same | with the picture |

Twelve stills of his film at these moments were looked at (the cases in the air at 4.90 and 4.98, the thumb on the
cylinder from 6.98 to 7.08, the hand over the hammer at 7.87 and 7.93): the picture is where the sound is.

## What is for Robin's ear, with the picture

1. Do the clicks land with the hands: the hammer under the thumb, each round under the fingers, the gate?
2. Is the reload a pleasure to hear: the brass, the six rounds climbing, the spin, the gate, the click?
3. The spin: a flourish, or one sound too many before the gate? It makes every reload 0.13 s longer; hear both in
   `reload-ends.mp3`.
4. The fanning hand: a small tick between the shots. Wanted, or in the way?
5. The slow parts with sound (the shots become long low booms), or silent?

## Not tested

Not heard by anyone in the studio. A phone's speaker loses the shot's boom and most of the slow parts.

## Made again

`node tools\sfx-preview.js out\wave-1-guns work\film\reload-ends.wav sfx\wave-1-guns\_tour-ends.json` makes the two
endings. `node sfx\concepts-fx\film.js hands` writes `work\film\six-shooter.wav`. Then `ffmpeg -i "..\Art Director\out\six-shooter\six-shooter.mp4"
-i work\film\six-shooter.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart
out\six-shooter-sound\six-shooter.mp4` (the picture is copied, not encoded again).
