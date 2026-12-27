# Five weapons more, a man pulled off his feet, and a weapon found

Hank, SD, built and delivered 2026-12-27. Asked by Wade, GD the same day. Robin, 2026-12-27, in Wade, GD's chat: "Do dynamite,
lasso, six-shooters and a small pistol (like a lady would use). I also want a heavy revolver." Every choice here is **mine**
until Robin has heard it. **Nobody has heard any of it**: I cannot hear. **Wired in the game the same day** (Wade, GD; every sound
on its event), but for the three added after: `heavy_stone`, `dynamite_draw`, `lasso_draw`.

## To listen

- `preview.mp3` (0:50), as loud as the game would play it, with the game's own times: 0:00 the six-shooter, for the measure ·
  **0:02 the heavy revolver**, three shots, the hammer after each · 0:08 loaded, five rounds · 0:12 the blow with the
  barrel: a miss, then a man · **0:16 two six-shooters**, right and left in turn · 0:20 both loaded in one move · **0:25
  the lady's pistol** · **0:30 dynamite**: his cigar on the fuse, it burns in his hand, thrown, it goes off · 0:35 a stick laid down,
  twice · **0:37 the lasso** and nothing in it · 0:40 the lasso and a man: dragged, and he gets up · 0:45 the lasso on a
  post · 0:48 a weapon found, his for good.
- On the phone page: the Guns tab, the rows at its top.
- Headphones or the computer for the heavy revolver and the blast: a phone loses their weight. The rest is fair on a phone.

## The sounds, and where the game plays them

Gain: the six-shooter's shot is 1.0. At the ear unless a reach is given. The events are those I read in `src\sim\hands.js`,
`enemies.js` and `weapons.js` while Wade, GD was writing them, so they may have moved.

| Key | Files | Length | Gain | When |
| --- | --- | --- | --- | --- |
| **The heavy revolver** (136 KB) | | | | |
| `heavy_shot` | 3 | 1.9 s | 0.902 | the shot |
| `heavy_draw` | 1 | 0.38 s | 0.468 | it comes up |
| `heavy_dry` | 2 | 0.09 s | 0.302 | empty |
| `heavy_open` | 1 | 0.39 s | 0.299 | the reload begins: half cock, the gate, the empties out. In time for 0.45 s |
| `heavy_round` | 6, **in order** | 0.20 s | 0.363 | a round in; it seats at 0.12 s. The gun holds five: the sixth is spare |
| `heavy_gate` | 1 | 0.12 s | 0.437 | the reload ends; `heavy_cock` 0.2 s after it |
| `heavy_cock` | 3 | 0.20 s | 0.408 | the hammer back, 0.35 s after a shot; its loudest click is at 0.14 s |
| `heavy_swing` | 2 | 0.35 s | 0.219 | the blow, **from the press**: the iron passes at 0.11 s, the blow lands at 0.15 |
| `heavy_hit` | 3 | 0.17 s | 0.563 | the blow meets a man. At him, reach 8 m |
| `heavy_stone` | 2 | 0.15 s | 0.368 | **added**: the blow meets stone, adobe or iron, in place of `thud_boards`. Where it lands, reach 8 m. Wood and ground stay as Wade, GD has them |
| **Two six-shooters** (62 KB) | | | | |
| (`revolver_shot`) | | | 1 | the right hand (Mouse 1): your own file as it is |
| `pair_left` | 3 | 0.96 s | 0.94 | the left hand (Mouse 2): the same gun 7 % lower. If it is cheap, the right a little to the right and the left a little to the left (0.25) |
| `pair_draw` | 1 | 0.43 s | **0.376** | both come up, from the start of the draw: out of the leather 0.03, spun into the palms 0.27, the hammers 0.34 and 0.38 |
| `pair_reload` | 1 | 3.20 s | **0.355** | the whole reload in one file, started with it. Laid on Virgil, AD's moments: gates 0.20 and 0.24, empties 0.30, the right gun 1.03 to 1.53, its gate 1.63, the left gun 2.09 to 2.59, its gate 2.69, spun 2.98, hammers 3.10. If it is broken off, stop it in 0.05 s |
| **The lady's pistol** (43 KB) | | | | |
| `derringer_shot` | 3 | 0.26 s | 0.496 | the shot |
| `derringer_draw` | 1 | 0.14 s | 0.155 | it comes up |
| `derringer_dry` | 2 | 0.03 s | 0.263 | empty |
| `derringer_open` | 1 | 0.26 s | 0.216 | the barrels tipped up, two small cases out. Loudest at 0.04 s |
| `derringer_round` | 2, in order | 0.06 s | 0.2 | a round in, loudest at 0.04 s. Leave the second out for one round |
| `derringer_shut` | 1 | 0.07 s | 0.468 | shut |
| **Dynamite** (48 KB) | | | | |
| `dynamite_draw` | 1 | 0.27 s | 0.207 | **added**: a stick comes up (0.35 s): a coat, waxed paper |
| `dynamite_match` | 2 | 0.62 s | **0.355** | `lit`, from the press: the cigar in his left hand touches the fuse at 0.10 s, a small spit, and the wick burns. No match, for all the name |
| `dynamite_fuse` | 1 | 2.0 s, a loop | 0.151 | from 0.25 s after `lit` until he lets go or it goes off |
| `dynamite_throw` | 2 | 0.26 s | 0.295 | `stickThrown`. On the flying stick, `boss_fuse`; then `boss_blast` |
| `dynamite_lay` | 2 | 0.21 s | 0.328 | `stickLaid`. A stick that is not lit makes no sound after it |
| **The lasso** (82 KB) | | | | |
| `lasso_draw` | 1 | 0.36 s | 0.12 | **added**: the lasso comes up (0.35 s): leather, and the coil in his hand |
| `lasso_whirl` | 2 | 0.17 s | 0.151 | `swing`, at the press |
| `lasso_throw` | 2 | 0.26 s | 0.145 | `rope` `throw` |
| `lasso_run` | 2 | 0.54 s | 0.07 | with `throw`; stop it in 0.05 s when the loop lands |
| `lasso_man` | 2 | 0.42 s | 0.412 | `rope` `man`. At the loop, reach 14 m |
| `lasso_wood` | 2 | 0.44 s | 0.463 | `rope` `post`. At the loop, reach 14 m. Half its gain for `thing` and `load` |
| `lasso_pull` | 2 | 0.53 s | 0.385 | 0.05 s after `man`, and at `post`: the rope snaps straight and creaks |
| `lasso_miss` | 2 | 0.34 s | 0.248 | `rope` `miss`. At the loop, reach 10 m |
| **A man off his feet** (47 KB) | | | | |
| `outlaw_pulled` | 3 | 0.35 s | 0.38 | the rope or the barrel takes him. At him, reach 10 m. Then your `outlaw_fall` (or `_wood`, `_hard`) when he meets the ground |
| `outlaw_dragged` | 2 | 1.46 s | 0.18 | **new, not asked for**: while the rope drags him over the ground (`e.drag` over 0). It goes with him, reach 8 m; stop it in 0.1 s |
| `outlaw_rise` | 2 | 0.98 s | 0.221 | he gets up: **started when 0.95 s is left of `e.down`**, not at `enemyUp`, so his last boot comes down as he stands. Reach 8 m |
| **His for good** (11 KB) | | | | |
| `weapon_found` | 1 | 2.3 s | 0.219 | a weapon found for the first time, instead of the pickup's own sound |

**431 KB in all.** Every file is far under 60 KB. Nothing belongs in the first load: a level names what it holds, a weapon's
sounds go with the weapon he takes along ("wave-10-weapons/heavy_shot").

## What each one is, and why

- **The heavy revolver.** Deeper than the six-shooter and slow to die: the street answers for two seconds. A real black powder
  cannon lies small under it. In its loudest moment it is 1.3 dB over the six-shooter, a hair over one barrel of the
  shotgun and under the buffalo rifle: it is the biggest thing in one hand, and not a rifle. The hammer, the rounds and the
  gate are the six-shooter's work, lower and slower.
- **Two six-shooters.** The left gun is the same gun a shade lower. Loading both: twelve empties over the ground, six rounds into
  the right gun, climbing, and its gate; the same for the left, lower; both spun round the finger, and the two hammers.
- **The lady's pistol.** A dry snap with a toy cap gun's bang as its front, no thump, and only the nearest wall answers.
  6 dB under the six-shooter.
- **Dynamite.** A real wick, and a spit of powder where it catches. In his hand it is another wick than the one on Varn's stick, nearer and quieter.
- **The lasso.** Real ropes: one swung, one sliding, six creaking. The loop leaves his hand 0.18 s after the press, so
  "whirled once" is one quick turn past his ear; a longer whirl would need a longer `at`.
- **The man.** The breath knocked out of him, cut short. No cry, as asked.
- **A weapon found.** Leather and iron coming into his hand, then three low strings of the gold stars' guitar, D, A and F
  sharp. The stars ring high and quick; this one is low and stays.

## Second cut, the same day

Virgil, AD's clips came after the first cut, and three sounds did not meet them (Wade, GD): `pair_reload` had both guns loaded
at once, `dynamite_match` was a match and he has a cigar, and `pair_draw` (found here) had its hammers 0.1 s before the picture.
All three are made again under the same names, on the moments in `assets\models\<gun>\<gun>.json`. **Their gains moved**: take the json
too. The first cuts are in `out\_archive\wave-10-weapons-before-the-clips-2026-12-27\`.

## Not tested, and open

- Not heard by anybody. In the game Wade, GD has checked that each one starts at its event, with the sound at nought.
- For Robin: is the heavy revolver heavy enough? Do two guns sound like two? Is the lasso a rope or only air?
- One recording in the heavy shot asks for its maker to be named: **the cannon, US National Park Service**. It is already
  in `boss_blast`. The rest is CC0 or the studio's own; the list is in `sfx\ref\README.md` and
  `sfx\ref\DOWNLOADS-2026-12-27.md`.

To build it again: `node sfx\wave-10-weapons\build.js`, then `tools\sfx-level.js`, `tools\sfx-ogg.js` and
`sfx\wave-10-weapons\_small.js` (`docs\pipeline.md`).
