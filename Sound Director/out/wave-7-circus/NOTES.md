# Level 6, the papercut circus by night: its sounds

Hank, SD, built and delivered 2026-12-27. Asked by Wade, GD the same day. Robin, 2026-12-27, in Wade, GD's chat: "Oh do
the circus. I want it to have lots of those "papercut figures" style if you know what i mean. With moving parts and
layers". Every choice here is **mine** until Robin has heard it. **Nobody has heard any of it**: I cannot hear. The
level is wired for it (below).

The idea: **everything is card, wood and clockwork, and nobody is there.** So nothing is big: small dry sounds near by,
slow creaks further off, wind in a tent, and one organ playing to no one. Built from real recordings (Robin, 2026-12-27,
in my chat: "Download sounds you need"); only the big wheel's low grumble is made.

## To listen

- `preview.mp3` (1:53). **First as loud as the game would play it: it is quiet, turn it up.** 0:00 past a machine ·
  0:10 the carousel · 0:22 the big wheel · 0:34 inside the big tent · 0:49 three shots through card · 0:54 the shooting
  gallery, three targets and then all down (0:58) · 1:02 a card man snaps up, on the left, then on the right.
  **From 1:06 every sound alone and far louder:** the clockwork · 1:13 the carousel · 1:22 the big wheel · 1:35 the
  canvas · 1:44 card, three · 1:46 targets, three · 1:49 the prize · 1:51 the card man, two.
- On the phone page: the World tab, the nine rows at its top. The organ: the Music tab, three rows at its top.
- Headphones or the computer for the tent and the wheel. A phone shows the card, the targets and the organ fairly.

## The sounds

Gain: the six-shooter's shot is 1.0.

| Key | Files | Length | Size | Gain | Reach | What it is |
| --- | --- | --- | --- | --- | --- | --- |
| `paper_hit` | 3 | 0.12, 0.115, 0.096 s | 13.7 KB | 0.463 | as the other hits | a ball through stiff card: dry, short, soft. A real arrow into a straw target, a book's cover, a little paper torn |
| `target_down` | 3 | 0.34, 0.35, 0.34 s | 18.7 KB | 0.485 | as the other hits | a tin-and-card target knocked flat, a small bell in it (1 E, 2 G, 3 A), and it strikes its stop |
| `gallery_won` | 1 | 2.08 s | 19.0 KB | 0.631 | 20 m | all of them down: a ratchet trips, a bell is hammered five times, three notes rise |
| `card_up` | 2 | 0.28, 0.29 s | 12.7 KB | 0.569 | as the other hits | a card man snapping up: a catch, a spring, card through the air, his stop, and he shivers |
| `clockwork` | 1 | a loop of 6 s, 24 kHz | 34.9 KB | 0.137 | 5 m | cogs and a chain: four ticks a second |
| `carousel` | 1 | a loop of 8 s, 16 kHz | 29.4 KB | 0.224 | 7 m | the carousel turning: a creak up and a creak down over a platform rolling |
| `wheel_creak` | 1 | a loop of 12 s, 16 kHz | 44.1 KB | 0.18 | 9 m | the big wheel: a long creak every two seconds, a pawl now and then |
| `canvas` | 1 | a loop of 14 s, 16 kHz, played twice | 48.8 KB | 0.157 | everywhere in the tent | the tent breathing in the night wind |

**13 files, 221 KB in all** (the budget is 600 KB; the set is fetched with this level only). The gains are in
`game\wave-7-circus.json`.

## How I would play them (mine; Wade, GD's to take or change)

- **`paper_hit`**: a ball meets anything of card (a beast, a card man, a flat, the paper sea), in place of the ground's
  hit; placed, a moment after the shot as the other hits are.
- **`target_down`**: a target goes down. By chance, or one note for each row of the gallery.
- **`gallery_won`**: once, about 0.4 s after the last target. Placed at the gallery.
- **`card_up`**: start it **as he starts to rise**. Its loudest moment, the card against its stop, comes 0.19 and 0.20 s
  in (`peak_ms` 188 and 202). It has no hard front on purpose: it should make Robin look round, not jump.
- **`clockwork`**: placed at each machine, the nearest one or two only. k = 1 / (1 + (d / 5)²): a seventh at 12 m.
- **`carousel`**, **`wheel_creak`**: placed at their axles, k the same way with 7 and 9 m. If the picture can follow:
  a horse on the carousel rises and falls in 4 s, and the wheel's creaks come every 2 s.
- **`canvas`**: only inside the big tent. Two copies at once, as the lake's bed: one to the left, one to the right
  started 7 s in and at 0.94 of its speed (`"twice": true`).
- **Out of doors** no bed is asked for and none is made. If the flat is too silent: the hotel's `gust_a` wind is real
  and can be borrowed; say so and I cut one for this set.
- **The organ** plays at the carousel's place: The card parade, Robin's pick of three (2026-12-27), `out\music\circus-organ-b`.

## In the game (Wade, GD, 2026-12-27)

The level is `paper-circus` (`http://localhost:5180/?level=paper-circus`). It asks for every sound here by its name; the files
play as soon as this folder is copied. Read in his `sound.js`, not heard:

- `paper_hit`: a ball through card, to nothing at 30 m; the same file at half for a ball through canvas; at most one in
  0.03 s, since one ball goes through three layers.
- `target_down`: at a target of the gallery only, at 0.35 to 1 of its gain by the distance. A man of card falls with the ball's own sound.
- `card_up`: as he starts to rise, at 0.4 to 1 of its gain. `gallery_won`: 0.35 s after the last target.
- `carousel`, `wheel_creak`, `clockwork`: placed, with the reaches above; the clockwork at the nearest of four machines.
- `canvas`: two copies, in the big tent only, in and out over about half a second.
- His budget for the set is 0.5 MB; it is 0.22.

## Measured

Where the energy is, in per cent under 250 Hz / to 1 kHz / to 4 kHz / over: `paper_hit` 32/37/24/7, 25/41/28/5,
21/25/34/20; `target_down` 1/49/37/13, 1/45/32/22, 1/54/36/9; `gallery_won` 1/27/69/3; `card_up` 4/81/13/2, 3/78/17/3;
`clockwork` 0/9/85/6; `carousel` 13/46/40/1; `wheel_creak` 5/94/2/0; `canvas` 42/52/6/0. Every loop closes: the step across the
join is no larger than the steps inside (`tools\sfx-seam.js` on the game's files). Beside the machine, the carousel, the wheel
and in the tent the level is -42, -42, -41 and -43 dBFS, about the lake's.

## What is open

- All of it is for Robin's ear. What I would ask him: the card: card, or a slap; the target: a gallery's target, or a
  tin can; the prize: a prize, or a hotel desk; the card man: does he look round, or jump; the clockwork: cogs, or a kitchen
  clock; the carousel: a carousel, or a garden swing; the wheel: a big wheel, or a ship; the tent: canvas, or washing.
- The two I doubt: the carousel and the wheel are both a real swing slowed down. No recording of either was found
  without somebody's music and voices in it.
- Not asked, small if wanted: a paper sea's rustle, a card beast nodding (a hinge), a lantern's flame.

## Not tested

Not heard by anyone. The reaches are chosen without having seen the level.

## Where it comes from

BigSoundBank, CC0, downloaded 2026-12-27 on Robin's word; the common library; the studio's folders (Kenney,
rubberduck). All CC0. `ref\README.md` has a row per sound, `ref\DOWNLOADS-2026-12-27.md` every file downloaded.

## To build it again

```
node sfx\wave-7-circus\build.js
copy work\sfx\wave-7-circus\*.wav out\wave-7-circus\
node tools\sfx-level.js out\wave-7-circus sfx\wave-7-circus\_levels.json --weighted --anchor out\wave-1-guns\revolver_shot_1.wav:1.0
node tools\sfx-ogg.js out\wave-7-circus
node sfx\wave-7-circus\_loops.js
node sfx\wave-7-circus\_walk.js
```
