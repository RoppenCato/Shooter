# Wave 1, the signs that hang from iron: a creak, and a ball through the board (Hank, SD, 2026-12-24)

Robin, 2026-12-24, in Virgil, AD's chat: "Do some cool designs on the signs that are everywhere, like on the houses
etc." Virgil, AD's hanging signs (a mug, a boot, a key, a coffin ...) move in the wind, and a ball sets them
swinging. They tell two moments (`Art Director\out\signs\NOTES.md`, his 051713c):
`view.onSign(what, [x, y, z], strength)` with `creak` and `clang`. Two sounds, seven files. Everything here is
**mine**; nobody has heard it.

**In the game** since Wade, GD's 0442580. To try it, with the sound on: in Bitter Wells stand under the saloon's
hanging mug and wait for the wind (about two creaks in half a minute), then put a ball through it: the hit, and
the sign creaking as it swings on.

**Listen:** `preview.mp3` (23 s), played about 10 dB louder than the game would. 0:00.6 the wind moves a sign beside
you: four creaks, as far as the wind swings it. 0:08 a shot through a sign: the ball through the board and its iron
ringing, then the sign swings on, five creaks at 0:08.8, 0:10.4, 0:12, 0:13.6 and 0:15.2, each weaker (his test's
strengths: 1, 1, 0.75, 0.3, 0.23). From 0:16.6 each alone: four creaks, then the three hits (0:20.1).

A phone shows both fairly: neither has anything to speak of under 250 Hz.

## What they are

Plain recordings, all CC0 and already on this PC (`ref\README.md`); nothing was downloaded, nothing is made from noise.

| Sound | What is heard | Made from |
| --- | --- | --- |
| `sign_creak` | the board's wood on its iron as it turns back at the end of a swing: one slow creak of under half a second, the strap's small squeak in it, the eye ticking in its hook | **the same creak the street's bed plays for its far sign** (Kenney's `creak1`, `2`, `3`, played about a third slower), so the sign beside you and the one down the street are one kind of sign; rubberduck's wooden squeak above 1.4 kHz for the strap; a small metal hit for the eye |
| `sign_clang` | "a knock with a ring after it" (Virgil, AD: the boards are wood on iron, truer than a bell): the ball through a thin board, the board's knock, splinters, then the strap and the bracket ringing and the hooks rattling. No tail: the sign's own creaks follow | rubberduck's bright wood hits (`wood_hit_01`, `06`, `02`; `07`, `03`), its wood cracking, Kenney's light metal impact, rubberduck's `metal_hit_03` and metal sheet (the ring), a small chain (`bsb\bsb_0358`) |

## The files, the gains, the moments

The game's files are in `game\`: OGG Vorbis quality 4, 48 kHz, mono, with `game\wave-1-signs.json`. **Play one of a
sound's files at random, multiplied by its gain.** The gains are set against the six-shooter's shot at 1.0, by the
hearing-weighted measure; a sound's files are equally loud.

| Sound | Files | Length | Gain | Against the shot | Virgil, AD's moment |
| --- | --- | --- | --- | --- | --- |
| `sign_creak` | 4 | 0.39 to 0.45 s | 0.101 | -17 dB | `creak`: the wind or the swing after a hit; only within 9 m, each sign at most once in 1.6 s; strength 0 to 1 by how far it swings (the wind: 0.2 to 0.7) |
| `sign_clang` | 3 | 0.34 to 0.38 s | 0.282 | -12 dB | `clang`: the player's ball through the board; strength 0.1 to 1 by how low it struck |

Seven OGG files, 49 KB together, the largest 7 KB (the budget is 60 KB a file).

The measures (the masters, share of the energy under 250 Hz / 250 to 1000 / 1 to 4 kHz / over 4 kHz): the creak
0 to 2 / 51 to 96 / 3 to 49 / 0; the hit 1 to 2 / 20 to 48 / 40 to 70 / 8 to 9 (a bullet in wood: 2 / 77 / 17 / 4).
The hit is as loud as a bullet in wood (-12 dB) and brighter, because of the iron.

## How the game plays them

Wade, GD's request of 2026-12-24 (three variations each, the creak under 0.6 s and quiet, the clang under 0.8 s)
came as these were built. In the game since his 0442580 (`sign(g, what, at, strength)` in his `sound.js`; the
distances are his, the two gains by strength and the wait are what I asked for). The names are the game's.

- **`creak`**: `sign_creak`, placed at the sign, its gain times (0.3 + 0.7 × strength), faded as an outlaw's small
  sounds to nothing at 14 m (Virgil, AD tells it only within 9 m, where that is from all of it down to about three
  quarters). The floor of 0.3 is there because the wind swings a sign at 0.2 to 0.7: by the strength alone the
  weakest creak would be 31 dB under the shot and lost in the wind's bed.
- **`clang`**: `sign_clang`, placed at the sign, its gain times (0.4 + 0.6 × strength), to nothing at 45 m,
  started a moment after the shot as a bullet's hit is (his `hitDelay`: the distance over 250 m/s). At the shot
  itself the gun would cover its knock.
- **The creaks after a hit** come from the sign itself (about five in seven seconds, each weaker); nothing to add.
- The game never plays the file it played last, so no creak comes twice running.
- The ball goes on through the board (nothing of a sign stops it), so what it strikes behind has its own sound.

**One clang serves every board** (mine): they are all painted wood on an iron strap, whatever is painted on them.
**One creak serves the wind and the swing after a hit** (mine): the strength makes the difference.

His count at no volume: one ball into the saloon's mug from 7 m gives the clang, then five creaks in the next 10 s
(files 4, 3, 2, 3, 2). The wind alone, beside the mug for 30 s: two creaks. No error.

## What is open

- **The street's bed has a sign creaking in it** (three times in its 40 s, a little to the left, far). Now real signs
  creak near the player. I keep the bed's as the sign down the street; if Robin hears a creak where no sign moves,
  the bed's goes.
- **The film** (`Art Director\out\signs\signs.mp4`, three signs shot at 2.50, 4.77 and 6.90 s) has no sound on it
  yet: the creaks have no list of moments. Asked of Virgil, AD.
- An outlaw's ball does not move a sign yet (his note), so `clang` is the player's only.

## For Robin's ear

1. **The creak**: a sign on iron in the wind, or a door? Too often, when you stand under one?
2. **The hit**: a board on iron, or a tin can? Does the sign seem to swing on by its creaks?

## Not tested

Nobody has heard any of it, and I cannot hear. Checked by measure: lengths, the files of a sound
equally loud, every file inside the budget.

## Made again

`node sfx\wave-1-signs\build.js`, the masters copied from `work\sfx\wave-1-signs\` into this folder, then
`node tools\sfx-level.js out\wave-1-signs sfx\wave-1-signs\_levels.json --weighted --anchor out\wave-1-guns\revolver_shot_1.wav:1.0`,
`node tools\sfx-ogg.js out\wave-1-signs`, and the preview from `sfx\wave-1-signs\_tour.json` with
`tools\sfx-preview.js`. `build.js` here is a copy of the source.
