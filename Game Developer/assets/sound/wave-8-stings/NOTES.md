# A gold star found, the end of a level, and a hidden place found

Hank, SD, built and delivered 2026-12-27. Asked by Wade, GD the same day, on Robin's words in Virgil, AD's chat: "add
three golden stars to be found on each level... once you kill the boss and find the golden stars, the level is
finished. Showing some statistics". Every choice here is **mine** until Robin has heard it. **Nobody has heard any of
it**: I cannot hear.

The stars and the end are in the game since the same day (Wade, GD, a479855). **`secret` came after** (he said yes to it on
2026-12-27): it is new in this folder, and every other file is the same byte for byte.

## To listen

- `preview.mp3` (42 s, one side). **First as loud as the game would play them**, so they are soft beside the gun:
  0:00 the six-shooter, for the measure · 0:02 the first star · 0:05 the second · 0:08 the third, and the level is
  finished with it · 0:14 the other way round: the shot that drops the boss, and the level is finished · 0:19 what the
  game played before, a star and then the level's end (Wade, GD's tones, redrawn from his code). **Then the new ones
  alone and louder:** 0:27 star 1 · 0:29 star 2 · 0:31 the third · 0:33 the end · 0:37 the third and the end together.
- `preview-secret.mp3` (18 s): **a hidden place found.** As loud as the game: 0:00 the hidden stone door opens, 0:02 he
  steps in, the new sound · 0:06 the door again, 0:08 what the game plays today (tones). Louder: 0:11 and 0:13 the new
  one · 0:15 the first star after it, to hear that they are kin.
- On the phone page: the Things tab, the four rows at its top. A phone shows them fairly, but for the low strings at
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
| `secret` | 1 | D, A, E on the low strings: what is in here? Then the place answers, the last string an octave up, twice, the second time softer | 1.31 s | 11.6 KB | 0.155 | -23.7 |

**5 files, 70.2 KB in all**, first load: 58.6 for the stars and the end (the budget: 60 KB), 11.6 for `secret` (about 11
agreed). Gain: the six-shooter's shot is 1.0. "As played" is the
loudest moment at that gain by the hearing-weighted measure; the shot is -10.7. So a star is 12 dB under a shot, the
last star 11, the end 10, a hidden place 13.

**`secret` is kin to a star but not glad** (Wade, GD: "lower and more curious"). Three strings going up like a star, but
more than an octave lower and twice as slow, each a fifth over the last: with no third in it the ear cannot say glad or
sad, and it does not come home.

Everything is in D, the open strings of a guitar and a fiddle: it sits with most tunes a level may get.

## How the game plays them

All at the ear, not placed.

- **`star`**: file 1 for the first star, file 2 for the second. **`star_last`**: the third. One line does it, since
  `sample` keeps an index inside the files there are:
  `if (sample(ev.n >= ev.of ? 'star_last' : 'star', { index: ev.n - 1 })) return;`
  Played by chance instead of in order they still belong together, but they no longer count.
- **`secret`**: as he steps into the place, at once: `if (sample('secret')) return;` before the tones. One file: a level has
  one to eight (the hotel has eight, the lake and the circus four, Bitter Wells one), each found once. If eight times tires
  in the hotel, say so and I make a second.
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
- A hidden place: curious, or a warning?
- The end of a level: a small tune and a chord. Is it enough for a boss killed, or should it be a bigger thing?

## What is open

- When the levels have their songs, a level in a key far from D may want its own end.

## Not tested

Not heard by anyone. `secret` is not in the game yet; the others started in it with the sound silent (Wade, GD). Measured: each string of the tune is the loudest note where it should be; no file
starts late (each first string at 2 ms); in per cent under 250 Hz / to 1 kHz / to 4 kHz / over: star 1 0/30/65/5, star 2
0/41/51/7, the last 20/15/56/9, the end 26/36/32/5, a hidden place 21/68/11/0
(low on purpose; a phone will show the answer better than the first two strings).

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
node sfx\wave-8-stings\_listen.js      (preview.mp3 from work\stings-listen.wav, preview-secret.mp3 from work\stings-secret.wav)
```
