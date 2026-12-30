# Nine weapons more

Hank, SD, built and delivered 2026-12-30. Asked by Wade, GD the same day. Robin, 2026-12-30, in Wade, GD's chat: "We need more pistols and guns that handle a little different but similiar", "Different melee weapon, knife, broom,
haythingie, hook, anchor", "Cool with some unusual weapons." Every sound here is **mine** until Robin has heard it. **Nobody has heard any of it**: I cannot hear. **Wired in the game the same day** (Wade, GD, by these names).

**122 files, 858 KB**, each under 60 KB. Fetch each weapon's by the front of its name (`quick_`, `marshal_` ...), when he carries it.

## To listen

`preview.mp3` (1:15), as loud as in the game and on the game's own times: 0:00 the six-shooter, for the measure · 0:01 the quick revolver, emptied and loaded · 0:06 the long revolver · 0:14 the nine-shooter, its barrel of shot at 0:16 · 0:23 the thirty-shot rifle · 0:32 the broom ·
0:37 the hayfork · 0:44 the meat hook · 0:49 the anchor, 0:57 into the ground · 1:01 two rockets from the hand · 1:08 one stood in the ground. On the phone page: the Guns tab. The long revolver, the anchor and the big rocket need headphones or the computer; a phone has no weight.

## The sounds, and where the game plays them

Gain: the six-shooter's shot is 1.0. At the ear unless a reach is given. The times are those in `src\data\weapons.js` on 30 December. A swing's file starts **with the press**; the hit's file starts at the blow.

### The quick revolver (49 KB)

Little powder in a short barrel: a bright, dry snap that is over before the next one. The seven cases it throws are real ones, of a real revolver, and ring on each other.

| Key | Files | Length | Gain | Loudest at (ms) | When |
| --- | --- | --- | --- | --- | --- |
| `quick_shot` | 3 | 0.35 to 0.37 s | 0.804 | 3, 2, 4 | the quick revolver fired (0.18 s between shots). At the ear, on the shot. Never the same file twice running |
| `quick_draw` | 1 | 0.20 s | 0.389 | 140 | the quick revolver comes up (0.2 s): out of the leather, the hammer at 0.14 s |
| `quick_dry` | 2 | 0.04 s | 0.463 | 3, 3 | the quick revolver, empty |
| `quick_open` | 1 | 0.52 s | 0.422 | 74 | its reload begins (1.3 s in all): the latch, the barrel tipped down 0.07 s in, seven cases thrown at once and falling |
| `quick_ring` | 1 | 0.19 s | 0.335 | 112 | all seven in with one push. Loudest 0.11 s in: land that on the moment the seven are in: 0.544 of the reload (the picture's, Wade, GD) |
| `quick_shut` | 1 | 0.10 s | 0.417 | 26 | shut again. Loudest 0.03 s in: land that at about 1.15 s |

### The long revolver (115 KB)

A full load behind a long barrel: lower than the six-shooter, with a harder edge, and it rolls out over the town and comes back. The deepest of the pistols but the heavy one. Its hammer and gate are a real Colt's.

| Key | Files | Length | Gain | Loudest at (ms) | When |
| --- | --- | --- | --- | --- | --- |
| `marshal_shot` | 3 | 1.40 to 1.53 s | 0.902 | 9, 9, 3 | the long revolver fired. At the ear. Never the same file twice running |
| `marshal_draw` | 1 | 0.40 s | 0.299 | 319 | the long revolver comes up (0.42 s): a long way out of the leather, the hammer at 0.32 s |
| `marshal_dry` | 2 | 0.08 s | 0.328 | 3, 3 | the long revolver, empty |
| `marshal_cock` | 3 | 0.17 s | 0.299 | 93, 92, 92 | its hammer back, 0.3 s after a shot, and at the end of the reload. Its loudest click is 0.09 s in |
| `marshal_open` | 1 | 0.40 s | 0.266 | 111 | its reload begins (0.45 s): half cock, the gate at 0.11 s, six empties out one after the other |
| `marshal_round` | 6 | 0.18 s | 0.313 | 101, 101, 101 | one round in (0.34 s each). Six files, IN ORDER, each a shade higher. It seats 0.10 s in: land that moment |
| `marshal_gate` | 1 | 0.09 s | 0.502 | 3 | its reload ends: the gate shut. marshal_cock 0.15 s after it |

### The nine-shooter (133 KB)

Between the two. Its barrel of shot is a short, wide cough with much powder in it, louder than its balls and under the sawn-off.

| Key | Files | Length | Gain | Loudest at (ms) | When |
| --- | --- | --- | --- | --- | --- |
| `nine_shot` | 3 | 0.73 to 0.81 s | 0.913 | 3, 17, 4 | the nine-shooter fired. At the ear. Never the same file twice running |
| `nine_under` | 3 | 0.69 to 0.72 s | 0.902 | 7, 18, 10 | its barrel of shot fired (Mouse 2). At the ear. Never the same file twice running |
| `nine_draw` | 1 | 0.33 s | 0.502 | 282 | the nine-shooter comes up (0.36 s): the hammer at 0.28 s |
| `nine_dry` | 2 | 0.05 s | 0.38 | 3, 2 | the nine-shooter, empty |
| `nine_under_dry` | 1 | 0.05 s | 0.339 | 3 | the barrel of shot, empty (`dry` with `alt`) |
| `nine_shell` | 1 | 0.37 s | 0.432 | 211 | his thumb puts the next shell in while he shoots on: seated at 0.21 s, the lid at 0.33. Start it 0.45 s before the barrel is ready again |
| `nine_open` | 1 | 0.40 s | 0.385 | 65 | its reload begins (0.45 s): half cock, the gate, nine empties out |
| `nine_round` | 9 | 0.15 s | 0.285 | 89, 89, 89 | one round in (0.26 s each). Nine files, IN ORDER, each a hair higher. It seats 0.09 s in: land that moment |
| `nine_gate` | 1 | 0.06 s | 0.376 | 3 | its reload ends: the gate shut |

### The thirty-shot rifle (104 KB)

The repeater's little sister: lighter, drier, quicker over. Its lever is a real Winchester's, played faster, both ways in one file.

| Key | Files | Length | Gain | Loudest at (ms) | When |
| --- | --- | --- | --- | --- | --- |
| `thirty_shot` | 3 | 0.69 to 0.73 s | 0.862 | 6, 8, 5 | the thirty-shot rifle fired. At the ear. Never the same file twice running |
| `thirty_lever` | 3 | 0.21 to 0.25 s | 0.324 | 171, 169, 169 | its lever, both ways in one file: started 0.07 s after the shot, open at 0.06 s in, home at 0.17 s in |
| `thirty_draw` | 1 | 0.56 s | 0.257 | 380 | it comes up (0.52 s): the hand on the wood, the lever out at 0.26 s and home at 0.385 s |
| `thirty_dry` | 2 | 0.05 s | 0.437 | 3, 2 | the thirty-shot rifle, empty |
| `thirty_start` | 1 | 0.53 s | 0.328 | 463 | its reload begins (0.55 s): rolled over on his arm, a handful of rounds out of the bag, settled at 0.46 s |
| `thirty_round` | 4 | 0.36 s | 0.513 | 320, 320, 320 | three rounds up the tube (0.48 s): at 0.07, 0.20 and 0.34 s in, the last the firmest. At random |
| `thirty_end` | 1 | 0.31 s | 0.347 | 224 | its reload ends (0.34 s): the lever once, the hand home on the wood at 0.22 s |

### The broom (59 KB)

Real straw and a real broom. It hisses through the air, and on a man it is a dry whack: twigs first, then the stick. No blood in it.

| Key | Files | Length | Gain | Loudest at (ms) | When |
| --- | --- | --- | --- | --- | --- |
| `broom_draw` | 1 | 0.25 s | 0.182 | 73 | the broom comes up (0.32 s) |
| `broom_swing` | 3 | 0.31 to 0.34 s | 0.219 | 100, 91, 94 | the broom, from the press: the twigs pass him at 0.10 to 0.16 s and hiss on |
| `broom_sweep` | 2 | 0.41 to 0.43 s | 0.202 | 168, 186 | Mouse 2, from the press: low over the ground, loudest at 0.18 s |
| `broom_hit` | 3 | 0.10 s | 0.61 | 6, 6, 6 | the broom meets a man: a dry whack. At him, reach 8 m |
| `broom_wall` | 2 | 0.13 s | 0.452 | 6, 5 | the broom meets a wall, wood or stone. Where it lands, reach 8 m |

### The hayfork (70 KB)

A short thrust, the tines thin and ringing at its end. Three tines go in 9 ms apart, so it is not one blade. In wood they stand and hum.

| Key | Files | Length | Gain | Loudest at (ms) | When |
| --- | --- | --- | --- | --- | --- |
| `hayfork_draw` | 1 | 0.35 s | 0.289 | 293 | the hayfork comes up (0.4 s) |
| `hayfork_stab` | 2 | 0.32 to 0.33 s | 0.207 | 119, 118 | the thrust, from the press: loudest at 0.12 s, the tines thin after it |
| `hayfork_charge` | 2 | 0.34 s | 0.227 | 245, 229 | Mouse 2, from the press: two boots, cloth, the thrust at 0.24 s |
| `hayfork_hit` | 3 | 0.33 to 0.34 s | 0.502 | 13, 8, 7 | three tines into a man. At him, reach 8 m |
| `hayfork_wood` | 2 | 0.29 to 0.40 s | 0.32 | 8, 48 | three tines into wood, and they stand and hum. Where it lands, reach 8 m |
| `hayfork_stone` | 2 | 0.11 s | 0.302 | 4, 5 | three tines on stone or iron. Where it lands, reach 8 m |

### The meat hook (64 KB)

Quick, and the worst of them: in, and torn out sideways, a wet rip of 0.15 s.

| Key | Files | Length | Gain | Loudest at (ms) | When |
| --- | --- | --- | --- | --- | --- |
| `hook_draw` | 1 | 0.24 s | 0.269 | 134 | the hook comes up (0.26 s) |
| `hook_swing` | 3 | 0.25 to 0.26 s | 0.26 | 93, 93, 93 | the hook, from the press: the point passes at 0.10 s |
| `hook_hit` | 3 | 0.33 to 0.34 s | 0.569 | 115, 7, 5 | in, and torn out sideways. At him, reach 8 m |
| `hook_drag` | 2 | 0.34 s | 0.442 | 119, 118 | Mouse 2 has caught a man: in, and he is pulled down before your feet. At him, reach 8 m; outlaw_fall 0.3 s after it |
| `hook_wood` | 2 | 0.30 s | 0.473 | 42, 42 | the hook into wood. Where it lands, reach 8 m. On stone, heavy_stone at half its gain |

### The anchor (86 KB)

Everything about it is late and heavy: his breath, slow deep air, the chain dragged after. On a man it is a great dull iron note with everything in him that gives, like a pan an octave too low: to laugh at and to wince at. In the ground there is a deep blow and earth comes down.

| Key | Files | Length | Gain | Loudest at (ms) | When |
| --- | --- | --- | --- | --- | --- |
| `anchor_draw` | 1 | 0.56 s | 0.227 | 217 | the anchor comes up (0.6 s): the chain, the iron off the ground at 0.2 s, his breath |
| `anchor_swing` | 2 | 0.63 to 0.64 s | 0.26 | 310, 279 | the anchor, from the press: slow and deep, it passes at 0.30 to 0.38 s, the chain after it |
| `anchor_lift` | 1 | 0.76 s | 0.254 | 505 | Mouse 2, from the press: up, and down with it at 0.5 s; it lands at 0.55 |
| `anchor_hit` | 3 | 0.43 to 0.45 s | 0.617 | 38, 33, 11 | the anchor meets a man. At him, reach 12 m. For a further man (`extra`) at 0.6 of its gain |
| `anchor_slam` | 2 | 0.65 to 0.68 s | 0.813 | 26, 81 | Mouse 2 into the ground. Where it lands, reach 16 m. The six-shooter is the only thing near as loud |
| `anchor_stone` | 2 | 0.59 to 0.62 s | 0.479 | 28, 15 | the anchor meets stone, iron or a wall. Where it lands, reach 14 m. On wood anchor_slam at 0.7 of its gain |

### Fireworks (178 KB)

Real rockets: the start, the whistle going away, the clap and the stars. The big one is a soft boom that every wall gives back, and gold rain for two seconds.

| Key | Files | Length | Gain | Loudest at (ms) | When |
| --- | --- | --- | --- | --- | --- |
| `rocket_draw` | 1 | 0.25 s | 0.207 | 91 | a rocket comes up (0.35 s): paper, the stick |
| `rocket_lit` | 2 | 0.46 to 0.47 s | 0.292 | 67, 68 | at `lit`: the fuse catches and spits faster, 0.34 s until it goes. rocket_go cuts it off |
| `rocket_go` | 3 | 0.96 to 1.12 s | 0.447 | 138, 12, 92 | at `thrown`: off with a hiss, and a whistle going away. Goes with the rocket, reach 20 m; stop it in 0.04 s when it bursts |
| `rocket_burst` | 3 | 0.95 to 0.99 s | 1 | 6, 28, 35 | it bursts: a clap, and stars crackling for a second. Where it bursts, reach 30 m |
| `rocket_stand` | 1 | 0.30 s | 0.257 | 181 | Mouse 2: the stick pushed into the ground (`stickLaid`). rocket_lit at once after it, then dynamite_fuse for the 2 s |
| `rocket_rise` | 2 | 1.27 to 1.29 s | 0.437 | 125, 151 | `thrown` with `up`: up into the sky, whistling. Goes with it, reach 30 m; stop it in 0.04 s when it bursts |
| `rocket_sky` | 2 | 2.90 s | 1 | 673, 637 | the big burst high over the place, and gold rain for two seconds. Reach 60 m, and never over the shots |

## For Wade, GD

- **The quick one is loaded in one move**, so it has no round sound: `quick_open` at the start, `quick_ring` landing on the moment the seven are in (0.544 of the time: the picture's, Wade, GD), `quick_shut` about 0.4 s later.
- **`nine_under`** is Mouse 2's shot. `nine_shell` starts 0.45 s before the barrel is ready again; if he has no shell left, leave it out.
- **The lever of the thirty-shot is one file**, not two: 0.07 s after each shot. With the next shot at 0.3 s it is home at 0.24.
- **Cut short**: `rocket_lit` when it leaves the hand (0.34 s), `rocket_go` and `rocket_rise` when it bursts, each in 0.04 s.
- **What I would borrow**: a further man under the anchor (`extra`) `anchor_hit` at 0.6 of its gain; the anchor on wood `anchor_slam` at 0.7; the hook on stone `heavy_stone` at half; on soft ground `thud_dirt`; the legs swept from under a man `outlaw_pulled`, then `outlaw_fall`; the 2 s of a standing rocket's fuse `dynamite_fuse` at the rocket.
- **An outlaw who hears the big rocket**: `voice_<man>_hear` 1 s after it would be a good joke.
- **Shots across the town**: none of these has a far version; only the player carries them. If an outlaw ever does, ask.

## What was not tested

Nobody has listened. I laid the draws and the reloads on the numbers, not on Virgil, AD's clips, so a click may want to move by some hundredths.

## Where it comes from

Shots: the wave 1 recipe (shaped noise, a whip's crack, a low drum) with a real pistol's or a real .30-30's shot low under it. Iron, brass, levers, broom, chain, rockets: recordings from the Internet Archive's "SSE Library" and "Red Library" (USC cinema school), all **CC0**, fetched on 2026-12-30 on Robin's
"Download sounds you need" (2026-12-27); the list is in `sfx\ref\DOWNLOADS-2026-12-30.md`. The rest from the libraries already here (Kenney, rubberduck, BigSoundBank, Robin's Survival game), all CC0 or Robin's own; `sfx\ref\README.md`. Rebuild: `node sfx\wave-23-weapons\build.js`, then `bash work/pack.sh wave-23-weapons`.
