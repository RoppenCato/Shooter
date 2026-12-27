# A gold star found, and the end of a level

Hank, SD, built and delivered 2026-12-27. Asked by Wade, GD the same day, on Robin's words in Virgil, AD's chat: "add
three golden stars to be found on each level... once you kill the boss and find the golden stars, the level is
finished. Showing some statistics". Every choice here is **mine** until Robin has heard it. **Nobody has heard any of
it**: I cannot hear. Not in the game yet.

## To listen

- `preview.mp3` (42 s, one side). **First as loud as the game would play them**, so they are soft beside the gun:
  0:00 the six-shooter, for the measure · 0:02 the first star · 0:05 the second · 0:08 the third, and the level is
  finished with it · 0:14 the other way round: the shot that drops the boss, and the level is finished · 0:19 what the
  game plays today, a star and then the level's end (Wade, GD's tones, redrawn from his code). **Then the new ones
  alone and louder:** 0:27 star 1 · 0:29 star 2 · 0:31 the third · 0:33 the end · 0:37 the third and the end together.
- On the phone page: the Things tab, the three rows at its top. A phone shows them fairly, but for the low strings at
  the end.

## What they are

**A real guitar's strings, struck up quickly as a mandolin player shows off, and a small brass bell touched on the last
one: gold.** Strings and a bell are what a town of 1880 has. No synthesizer and nothing from an arcade.

**They count.** Each star is the same quick climb of three strings, one step of the chord higher than the last, and only
the third one lands home. So nothing is heard twice in a level, which is how it does not tire:

| Key | File | The strings | Length | Size | Gain | As played |
| --- | --- | --- | --- | --- | --- | --- |
| `star` | 1 | A, D, F sharp: it asks | 1.15 s | 10.9 KB | 0.243 | -22.7 |
| `star` | 2 | D, F sharp, A: it asks again, higher | 1.15 s | 10.8 KB | 0.243 | -22.7 |
| `star_last` | 1 | F sharp, A, D: it is answered, with the guitar's low strings under it and the bell twice | 1.17 s | 11.6 KB | 0.216 | -21.7 |
| `cleared` | 1 | a short tune on the same strings (D, D F sharp, A, B A) over the guitar's real chords and a boot on boards, home to a whole chord on D at 1.2 s, left ringing | 3.22 s | 25.3 KB | 0.292 | -20.7 |

**4 files, 58.6 KB in all** (the budget: 60 KB, first load). Gain: the six-shooter's shot is 1.0. "As played" is the
loudest moment at that gain by the hearing-weighted measure; the shot is -10.7. So a star is 12 dB under a shot, the
last star 11, the end 10.

Everything is in D, the open strings of a guitar and a fiddle: it sits with most tunes a level may get.

## How the game plays them

All at the ear, not placed.

- **`star`**: file 1 for the first star, file 2 for the second. **`star_last`**: the third. One line does it, since
  `sample` keeps an index inside the files there are:
  `if (sample(ev.n >= ev.of ? 'star_last' : 'star', { index: ev.n - 1 })) return;`
  Played by chance instead of in order they still belong together, but they no longer count.
- **`cleared`**: once, **0.75 s after the event** (`sample('cleared', { at: 0.75 })`; the stand-in waits 0.5). The game's
  beat is 100 to the minute, and the last star's last string falls at 0.15 s: with 0.75 the tune starts one beat after
  it, so the star that finishes a level and the level's end are one piece of music (0:08 and 0:37 in the preview). After
  a boss's fall the wait lets him go down first.
- The page with the numbers comes 2.4 s after the event: the tune is home at 1.95 s, and the chord rings on under the
  page until 4 s. Let it ring.
- The two together peak at -12 dBFS: they never reach the guard.

## What is for Robin's ear

- A find, or a jingle? Glad enough, or too sweet for the West?
- Can you hear that the third is the last one?
- The end of a level: a small tune and a chord. Is it enough for a boss killed, or should it be a bigger thing?

## What is open

- **`secret`** (a hidden place found) is still Wade, GD's stand-in of tones. It could come from the same strings, lower
  and more curious. Not asked; one small file, about 11 KB.
- When the levels have their songs, a level in a key far from D may want its own end.

## Not tested

Not heard by anyone. Not in the game. Measured: each string of the tune is the loudest note where it should be; no file
starts late (each first string at 2 ms); in per cent under 250 Hz / to 1 kHz / to 4 kHz / over: star 1 0/30/65/5, star 2
0/41/51/7, the last 20/15/56/9, the end 26/36/32/5.

## Where it comes from

Nothing was downloaded for this. All CC0 (no credit needed):

- **The strings**: four single strikes, one string and three chords, cut from Lucas Gonze's "Ghost Solos" (solo guitar;
  CC0 1.0 on the album's page at the Free Music Archive and on the files' pages at Wikimedia Commons, whose own check
  of the licence was still open), downloaded 2026-12-24 with Robin's "Yeah download both". **No tune of his is in
  it**: every melody here is mine. `sfx\ref\strings\`.
- **The bell**: BigSoundBank 2531, "Counter Bell #3" (Joseph Sardin), tuned; the circus's gallery uses it too.
- **The boot and the clap** at the end: the studio's own (`music\samples\README.md`).

The common library first (Robin, 2026-11-01): Zite's sets have a chest's ding, a shimmer and a level up, made in
Sonic Pi for a phone board game; not of this place (by their list and notes; not listened to).

## To build it again

```
node sfx\wave-8-stings\build.js
copy work\sfx\wave-8-stings\*.wav into out\wave-8-stings\
node tools\sfx-level.js out\wave-8-stings sfx\wave-8-stings\_levels.json --weighted --anchor out\wave-1-guns\revolver_shot_1.wav:1.0
node tools\sfx-ogg.js out\wave-8-stings
node sfx\wave-8-stings\_small.js
node sfx\wave-8-stings\_listen.js      (preview.mp3 from work\stings-listen.wav)
```
