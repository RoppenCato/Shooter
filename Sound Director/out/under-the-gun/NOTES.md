# Under the player's own gun: which hits are heard (Hank, SD, 2026-12-24)

A question for Robin's ear, with a measure behind it. Nothing here is a new sound. Everything is mine.

**Listen:** `compare.mp3` (19 s). Your own ball striking 8 m away, in pairs: first as the game starts the hit now
(32 ms after the shot), then the same hit held back to 0.15 s after the shot.

| At | What |
| --- | --- |
| 0:00.5, then 0:02 | into a board wall: now, then held back |
| 0:03.5, then 0:05 | a board wall again (another file) |
| 0:07, then 0:08.5 | into stone |
| 0:10, then 0:11.5 | into the ground |
| 0:13, then 0:14.5 | a drinking glass |
| 0:16, then 0:17.5 | a window pane cracked |

**Best on headphones or the computer.** A phone has no thump, so the gun covers less there than it will in the game.

## What was found

Laying the sign's hit on Virgil, AD's film showed that the player's own shot covered it. So every sound the game
starts at the player's shot was laid beside the six-shooter as the game plays it and measured (`tools\under-shot.js`:
short windows, three bands; a window counts as heard when the sound is no more than 6 dB under the gun in one
band). At 8 m; a man at 12 m:

| Sound | Its length | Heard for | |
| --- | --- | --- | --- |
| a ball into wood, stone, the ground | 0.12 to 0.23 s | 0.025 s at most | **lost**, out to about 40 m |
| a ball into cloth | 0.13 s | nothing | **lost** |
| a window pane cracked | 0.16 s | 0.05 to 0.075 s | nearly lost |
| a drinking glass | 0.3 to 0.38 s | 0.05 to 0.275 s | two of its three files nearly lost |
| a ball to the head he lives through | 0.17 s | 0 to 0.075 s | nearly lost (it starts at the shot itself) |
| a bottle | 0.45 to 0.48 s | 0.375 to 0.45 s | heard |
| a pane, a crate, a barrel, a chair | 0.6 to 1 s | 0.4 to 0.9 s | heard: their pieces fall after the gun |
| a man hit; a man killed | 0.22 to 0.5 s | 0.2 to 0.45 s | heard (they are loud on purpose) |
| a head burst | 0.29 to 0.33 s | 0.2 to 0.225 s | heard |
| a hanging sign, as made again | 0.65 to 0.71 s | 0.35 to 0.425 s | heard |

The six-shooter at the ear, above 1 kHz: -18 dBFS in its first tenth of a second, -27, -36, -44 in the next
three. The other guns cover longer: the shotgun about as long, the rifle for 0.7 s, the buffalo rifle for 1.2 s.

## What I propose (mine, for Robin to judge by ear)

**Everything the player's own ball causes starts no sooner than 0.15 s after his shot.** Held back so, by the same
measure: a ball into wood is heard for 0.1 to 0.125 s of its 0.13 s, stone 0.125 to 0.175 s, the ground 0.175 s,
cloth 0.05 to 0.075 s, the cracked pane 0.1 to 0.125 s, the glass 0.225 to 0.325 s, the head he lives through
0.125 to 0.15 s. Holding back 0.2 s gains nothing more.

- Only the player's own shots. An outlaw's ball striking beside the player has no gun at the ear: as now.
- Far off, the ball's own flight is longer than 0.15 s and stays as it is.
- Under the rifle and the buffalo rifle a near hit stays lost; their balls strike far off.

**The other way**, if a hit 0.15 s late feels late: leave the start alone and give the hits something that lasts
(splinters dropping, chips skittering, dirt pattering down), as the sign's hit got its ring. More work, bigger files.

## For Robin's ear

1. In the first of each pair, do you hear the ball strike at all, or only the gun?
2. In the second, does the hit sound like your ball striking, or like something late?

## Not tested

Nobody has heard it, and I cannot hear. The measure is a rough one for what an ear separates; it is not an ear.

## Made again

`sfx\under-the-gun\_tour.json` with `node tools\sfx-preview.js out\wave-1-hits out\under-the-gun\compare.wav sfx\under-the-gun\_tour.json`,
then the MP3. The table: `node tools\under-shot.js out\<set> [names] --metres 8` (`--reach 16` for the things;
`--reach 30 --floor 0.45 --metres 12` for a man; `--wait S` to hold a sound back).
