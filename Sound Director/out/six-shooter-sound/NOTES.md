# The sound under Virgil, AD's film of the six-shooter in the hands (Hank, SD, 2026-12-22)

Virgil, AD's film is his (`Art Director\out\six-shooter\six-shooter.mp4`) and is untouched. This is a copy with
sound, so Robin can judge the hands and the sound together. Everything here is **mine**.

Robin, 2026-12-22: "The reloading and gun handling needs to feel satisfying also."

- `six-shooter.mp4` (17.6 s): the film with sound. Not in git (9 MB); made again below.
- `sound.mp3`: the sound alone.

## What you hear, on his times

Every sound is one the game plays, at the game's own gains. The loudest moment of each is laid on the picture's
moment, and measured there.

| In the film | Sound | Where |
| --- | --- | --- |
| the draw | `revolver_hammer` | its click at 0.20 s |
| six shots, the hammer back after each | `revolver_shot`, `revolver_cock` | 0.6 to 3.6 s; the click 0.30 s after each shot |
| the bullets landing, the men, the body | `bullet_ground`, `bullet_wood`, `outlaw_hurt`, `outlaw_died`, `outlaw_fall` | 0.07 s after the shot near, 0.15 s far; the body at 2.42 |
| an empty pull; the hammer back | `revolver_dry`; `revolver_cock` | 4.10; 4.40 |
| the gate opens, the three empties knocked out | `revolver_open`, whole, with its own three cases | the gate's click at 4.80, the cases ringing from 4.88 |
| six rounds | `revolver_round` 1 to 6, each a little higher | each SEAT on 5.4, 5.7, 6.0, 6.3, 6.6, 6.9 |
| the gate shuts; the hammer back | `revolver_gate`; `revolver_cock` | 7.20; 7.36 |
| three fanned shots; the far man; his body | `revolver_fan`; `outlaw_died`, `outlaw_fall`, far | 7.8, 7.95, 8.1; 8.25; 8.72 |
| the reload again, four times slower (10.2 to 14.8 s) | the same stretch of this soundtrack at a quarter of its speed, two octaves down | with the picture |
| the fanning again, four times slower (14.8 to 17.6 s) | the same | with the picture |

Changed from the three takes: the empties no longer ring one after each round (they leave the gun together now), so
`revolver_shell` is not used; `revolver_open` plays whole.

## What is for Robin's ear, with the picture

1. Do the clicks land with the hands: the hammer under the thumb, each round under the fingers, the gate?
2. Is the reload a pleasure to hear, the six rounds climbing?
3. The slow parts with sound (the shots become long low booms), or silent?
4. Fanning: the game has no sound of the hand's edge on the hammer. Is it missed?

## Not tested

Not heard by anyone in the studio. A phone's speaker loses the shot's boom and most of the slow parts.

## Made again

`node sfx\concepts-fx\film.js hands` writes `work\film\six-shooter.wav`. Then `ffmpeg -i "..\Art Director\out\six-shooter\six-shooter.mp4"
-i work\film\six-shooter.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart
out\six-shooter-sound\six-shooter.mp4` (the picture is copied, not encoded again).
