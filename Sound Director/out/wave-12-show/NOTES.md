# The show in the great tent (level 6, The Paper Circus): its sounds

Hank, SD, built and delivered 2026-12-28. Asked by Wade, GD the same day. Robin, 2026-12-28, in Wade, GD's chat: "The circus
level needs to be bigger and also have those massive tents with audience seats etc and swings comjng down feom the roof,
flaming rings etc. Right now it looks more like the backstage of a circus." Every choice here is **mine** until Robin has heard
it. **Nobody has heard any of it**: I cannot hear. In the game the same day, whole (Wade, GD, 6874bcb): The Paper Circus, the great tent behind the show gate
at the north end; the rope hangs on the band's balcony, over the way in.

**The idea: the audience is people cut out of paper.** Real crowds, and with every sound they make, the paper they are made
of: their words rustle, they clap with paper hands. The show itself is rope, wood and fire. The fire is real: a ring of petrol a
metre and a half across, set alight.

## To listen

- `preview.mp3` (2:06). **The first 40 seconds are the whole show as the game would play it, with the level's song, only louder:**
  0:00 the tent before the show · 0:03 the rope · 0:04 the rings, left, middle, right · 0:05 the cheer · 0:06 Quill laughs ·
  0:07 the swings come down · 0:15 he takes a swing, "oooh" · 0:22 he lands, the drum · 0:24 they clap · 0:29 the second swing ·
  0:32 the fire takes him, they gasp · 0:33 the net.
  **Then each alone and far louder:** 0:42 the murmur · 0:51 the cheer · 0:56 "oooh", three · 1:02 the gasp, two · 1:04 clapping,
  two · 1:13 the rope · 1:14 a ring catches, three · 1:21 a ring burns · 1:27 burnt, two · 1:29 the winch and its end · 1:34 hands on
  the bar, two · 1:37 the ropes, four · 1:42 the air on a swing · 1:48 letting go, two · 1:50 the net, two · 1:53 the drum ·
  1:57 the tent's air.
- On the phone page: the World tab, at its top.
- Headphones or the computer for the tent's air, the rings catching and the net. The audience is fair on a phone.

## The sounds

Gain: the six-shooter's shot is 1.0.

| Key | Files | Length | Size | Gain | Loudest at (ms) | What it is |
| --- | --- | --- | --- | --- | --- | --- |
| `crowd_bed` | 1 | a loop of 16 s, 16 kHz, played twice | 62.4 KB | 0.06 | | the audience talking: a theatre's interval and a crowd after a concert, at two speeds, dull, so that no word can be made out; a newspaper rustles with their voices |
| `crowd_cheer` | 1 | 4.16 s | 38.4 KB | 0.351 | 1264 | the show begins: they shout, clap and wave papers; from 2.4 s it sinks |
| `crowd_ooh` | 3 | 1.31, 1.18, 1.50 s | 42.9 KB | 0.26 | 475 431 616 | "oooh", up and down with him; no hard front |
| `crowd_gasp` | 2 | 0.57, 0.56 s | 16.7 KB | 0.246 | 181 162 | they draw breath at once, a small "oh" in it |
| `crowd_clap` | 2 | 3.34, 3.35 s | 66.2 KB | 0.289 | 1183 924 | clapping, stiff card among the hands; dies away one by one |
| `show_rope` | 1 | 0.94 s | 11.9 KB | 0.324 | 631 | his hand on the rope, a block turns, and up there a heavy catch falls |
| `ring_light` | 3 | 1.50, 1.49, 1.44 s | 52.6 KB | 0.452 | 213 357 321 | a big soft whoomp; each file a little higher |
| `ring_fire` | 1 | a loop of 8 s, 24 kHz | 36.6 KB | 0.182 | | a ring burning |
| `ring_burn` | 2 | 0.45, 0.44 s | 15.0 KB | 0.412 | 79 81 | a lick of flame, cloth singes |
| `winch` | 1 | a loop of 3 s, 24 kHz | 16.6 KB | 0.38 | | a hand winch letting out rope, eight clicks a second |
| `winch_stop` | 1 | 0.52 s | 7.6 KB | 0.398 | 5 | the pawl drops, the ropes take the weight, the bars knock |
| `swing_take` | 2 | 0.49, 0.46 s | 15.7 KB | 0.227 | 214 210 | two hands on the bar, the ropes stretch |
| `swing_creak` | 4 | 0.89, 0.93, 0.95, 0.81 s | 47.0 KB | 0.193 | 228 377 455 554 | the ropes under him, one creak a pass |
| `swing_air` | 1 | a loop of 6 s, 16 kHz | 22.7 KB | 0.112 | | the air going by, held still: only his speed moves it |
| `swing_let` | 2 | 0.32, 0.33 s | 12.7 KB | 0.184 | 127 194 | hands off, the ropes go slack, the bar knocks |
| `net_catch` | 2 | 1.02, 0.94 s | 30.3 KB | 0.603 | 27 54 | the net gives, all its ropes creak, it throws him up and takes him again |
| `tent_air` | 1 | a loop of 20 s, 16 kHz, played twice | 66.3 KB | 0.043 | | the great tent's own air: larger and slower than `canvas`, a pole takes the weight twice |
| `act_drum` | 1 | 2.68 s | 24.1 KB | 0.513 | 1203 | **not asked, mine:** a side drum rolls for 1.2 s, then the big drum and a cymbal |

**31 files, 586 KB in all** (the budget is 700 KB, fetched with this level only). The gains are in `game\wave-12-show.json`.

## How I would play them (mine; Wade, GD's to take or change)

**The two beds.** `tent_air` and `crowd_bed` as `canvas`: only inside the great tent, `"twice": true` (one copy to each side, the
second half a loop in and at 0.94). While the audience cheers, `crowd_bed` goes to a third of its gain, and comes back over
3 s. If the tent should be found by ear: the bed alone, one side, at a fifth of its gain through a low-pass of 900 Hz, from 20 m
outside it.

**The show begins**, seconds after he pulls the rope:

| At | What | Where |
| --- | --- | --- |
| 0 | `show_rope` (the catch falls at 0.63) | at the rope |
| 1.1, 1.9, 2.7 ... | `ring_light` 1, 2, 3 and round again, 0.8 s apart, and `ring_fire` with each, in over 0.6 s | at each ring |
| 2.2 | `crowd_cheer` | at the ear |
| 3.6 | Quill's laugh | at him |
| 4.0 | `winch`, for as long as the swings move; then at once `winch_stop` | high in the middle |

**A ring:** k = 1 / (1 + (d / 6)²), the nearest two. At 12 m it is a fifth. `ring_burn` at the ear, with his own grunt.

**On a swing**, all at the ear. **I give two sounds for the one loop you asked for**: a creak inside a loop that is bent would drift
away from the movement, and it has to come where he weighs most.

- `swing_take` as his hands close. `swing_air` from then on: v is his speed as a part of the most he reaches; gain v², playbackRate
  0.75 + 0.5 v, eased over 0.1 s.
- `swing_creak`, one each time he goes through the lowest point, its loudest moment there (start it `peak_ms` before). Files 1 and 3 on
  the way out, 2 and 4 on the way back. Its gain at 0.6 to 1 with v.
- `crowd_ooh` on the way out, at most once in 4 s. `swing_let` as he lets go; `swing_air` out over 0.8 s.
- Landed on the next platform: `act_drum` at once, `crowd_clap` 1.2 s later, on the drum. Once for each platform; a second time over
  the same way, only the clapping at half.
- Falling: `crowd_gasp` as the fall begins, `net_catch` as he touches the net.

**The audience and a fight.** With outlaws shooting in the tent I would keep the bed and leave out the "ooh" and the clapping
while anybody has him in sight: they are heard best when it is a show.

**The music.** In the request the tent has The card parade. That is the carousel's organ, which is heard no farther than 20 m from the
carousel now; the level's song is **Paper Teeth**, and that is what plays in the tent by today's rule. The bed is about 12 dB under
it (measured with both at their gains). If the organ should play in the tent, say so and I work out where the two meet.

## Measured

At the game's gains, RMS on each side: the murmur -45 dBFS (the level's song -33), the tent's air -43, nearly
all of it low, a ring at arm's length -29, the air on a swing at full speed -33. The cheer's loudest 50 ms are 9 dB under a shot,
the clapping's and the "oooh" 12, a ring catching 7, the net 8. Every file peaks at -1 dBFS; the masters' loops have
no step at the join, and in the packed files the join is smaller than what the loop has inside it.

## In the game, against these notes (read in the code 2026-12-28, not heard)

As written here. Three things I asked of Wade, GD the same day are in too (his 09930c1): `swing_creak` lands on the lowest point, `ring_light` goes 1, 2, 3 and the first ring
lights 0.65 s after the rope, behind the catch. The rings are 0.3 s apart, not 0.8, and
the swings come down from the start, in 3.4 s: his numbers, with the picture.

**The clown's laugh after the rope** (`boss_laugh`, `wave-9-bosses`, at 0.7) never played until his 08dbb3b, so it has not been measured over the cheer before. At 3.6 s it lies in the middle
of the cheer, 3 to 6 dB over it in its best octave: half drowned. **At 5.2 s the crowd has fallen by 10 dB and more, and the laugh stands 10 to 13 dB clear**: they cheer, they fall quiet, and one man laughs. **Robin,
2026-12-28: "let him laugh after the cheer".** Nothing else lies on it: no "oooh" before 7.6 s, no lion before 8 s. Only the clapping for a landing and the gasp at a fall may, for they answer what he does. `opening.mp3` (0:09) is the show's first seconds with it, the rope at 0:01; the file that had
both moments is in `out\_archive\clown-laugh-two-moments-2026-12-28\`.

## What is open

- For Robin's ear: are they people, and are they paper? Can a word be made out in the murmur? The cheer: a circus, or a school (they
  are teenagers, slowed)? The rings: a big soft whoomp, or a gust of wind? Is the drum welcome?
- **The two I doubt most: the "oooh" and the gasp.** No free recording of a crowd doing either was found that needs no sign-in, so
  the "oooh" is one man's voice twenty-two times at twenty-two pitches over a real crowd's shout with the edge taken off, and the gasp is
  a few people's breath sixteen times. If the "oooh" sounds like ghosts, it goes, and the clapping does its work.
- Not made: a song or a fanfare for the show; the paper people falling, if they can be shot (`paper_hit` fits).

## Where it comes from

BigSoundBank (CC0), downloaded today and before; one voice from OpenGameArt (CC0); the common library; the studio's folders and
two drums and a cymbal from VSCO 2 (CC0). Robin's word for downloads: "Download sounds you need" (2026-12-27).
`sfx\ref\DOWNLOADS-2026-12-28.md` lists every file with its size; `sfx\ref\README.md` has a row per sound.

## To build it again

```
node sfx\wave-12-show\build.js
copy work\sfx\wave-12-show\*.wav out\wave-12-show\
node tools\sfx-level.js out\wave-12-show sfx\wave-12-show\_levels.json --weighted --anchor out\wave-1-guns\revolver_shot_1.wav:1.0
node tools\sfx-ogg.js out\wave-12-show
node sfx\wave-12-show\_loops.js
node sfx\wave-12-show\_walk.js
```
