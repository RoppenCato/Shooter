# The sound under Virgil, AD's three takes on blood and gunfire (Hank, SD, 2026-12-22)

Virgil, AD's films are his (`Art Director\out\concepts-fx\`) and are untouched. These are copies with sound laid
under them, so Robin can judge the pictures and the sound together. Everything here is **mine**; the pick between
the takes is Robin's.

Robin, 2026-12-22: "I want the blood and shooting effects to be expressive, impactful and artistic." "The reloading
and gun handling needs to feel satisfying also. Running around shooting should almost feel like an 'artistic dance of
music and violence'."

## What is here

- `three-takes.mp4` (46 s): the three takes one after the other, with sound.
- `1.mp4`, `2.mp4`, `3.mp4` (15 s each): each take alone. The films are not in git (4 MB each; made again below).
- `sound-takes-1-2.mp3`, `sound-take-3.mp3`: the two soundtracks alone.

## What you hear

Every sound is one the game has or gets (`out\wave-1-guns`, `out\wave-1-hits`), at the game's own gains, laid on
Virgil, AD's times. The beat is 100 to the minute.

| In the film | Sound | Where |
| --- | --- | --- |
| six shots, one a beat (0.6 to 3.6 s) | `revolver_shot` | on the beat |
| the hammer back | `revolver_cock` | on the half beat, its full click 0.3 s after the shot |
| into dirt; a man hit; the man killed | `bullet_ground`; `outlaw_hurt`; `outlaw_died` | 0.07 s after the shot (a man at about 15 m) |
| his body lands | `outlaw_fall` | 2.42 s |
| the wagon, the dirt and the man across the street | `bullet_wood`, `bullet_ground`, `outlaw_hurt`, duller and 8 dB lower | 0.15 s after the shot |
| the gate opens (4.8 s) | the first quarter second of `revolver_open` (without its own three cases) | its click on 4.8 |
| six rounds (5.4 to 6.9 s) | `revolver_round` 1 to 6, each a little higher | each SEAT on its beat |
| six empty cases | `revolver_shell` 1 to 6, each a little lower | between the rounds, 0.15 s after each |
| the gate shuts; the hammer back | `revolver_gate`; `revolver_cock` | 7.2; 7.5 |
| three fanned shots; the far man killed; his body | `revolver_fan`; `outlaw_died`; `outlaw_fall`, far | 7.8, 7.95, 8.1; 8.25; 8.72 |
| the slow part (10.2 to 15.2 s) | the same stretch of this soundtrack (1.1 to 2.35 s) at a quarter of its speed, two octaves down, 5 dB lower | with the picture |

**The slow part is mine, against Virgil, AD's advice** (he would leave it silent). The picture slows, so the sound
slows with it: the shot becomes a long low boom. If it is wrong, it comes out.

**Take 3 has its own hit.** In takes 1 and 2 a hit is one sharp moment, and so is the sound. In take 3 the red mist
swells for about a second, so its hit has a long wet splat and a breath of mist added (film only, not in the game).

## What is for Robin's ear, with the pictures

1. Does the sound land with the picture: the hit with the flat shape, the round with the hand?
2. Is the reload (5.4 to 7.5 s) a pleasure? Rounds climbing, cases falling, the gate, the hammer.
3. The hit that hangs (take 3) against the sharp one (takes 1 and 2): which belongs to the game?
4. The slow part with sound, or silent?
5. No music is under it. The beat is there only in the guns. Music at 100 to the minute would sit on the same grid.

## Not tested

Not heard by anyone in the studio. The times were checked by measuring where the loudest moments fall (the shot at
0.600 s, the hammer at 0.900, a round's seat at 5.400, its case at 5.550, the gate at 7.200). A phone's speaker will
lose the shot's boom and most of the slow part.

## Made again

`node sfx\concepts-fx\film.js` writes `work\film\sharp.wav` (takes 1 and 2) and `work\film\wet.wav` (take 3). Then,
for each take: `ffmpeg -i "..\Art Director\out\concepts-fx\1.mp4" -i work\film\sharp.wav -map 0:v -map 1:a -c:v copy
-c:a aac -b:a 192k -movflags +faststart out\concepts-fx-sound\1.mp4` (the picture is copied, not encoded again).
