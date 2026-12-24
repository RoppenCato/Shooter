# Wave 2, the guns: the repeater, the coach gun, the sawn-off, the buffalo rifle, the knife (Hank, SD, 2026-12-24)

Robin, 2026-12-24, in Virgil, AD's chat (relayed to me by Virgil, AD the same day): "add more guns, like * shotgun *
sawn off shotgun * rifle * sniper (aim with right click) * knife (throw with right click)".

This is a **first cut** of the sound of all five: **46 sounds, 102 files, 825 KB**, every file inside 60 KB (the
largest is 20.4 KB). Everything here is **mine** until Robin has heard it. Nobody in the studio has heard any of it.
It is made ahead of the art and the rules: the repeater and the coach gun are in the game today with stand-in
noises; the sawn-off, the buffalo rifle and the knife are not in the game yet.

**To listen:** `preview.mp3` (77 s). Each weapon is drawn, fired, reloaded, and then heard from an outlaw, close and
from across the town. Headphones or the computer's speakers: a phone loses the boom, and the boom is what tells a
coach gun from a rifle.

| From | What |
| --- | --- |
| 0:00 | **The repeater.** Drawn; three shots at 0:01.4, the lever down and home after each; an empty click at 0:04; a reload at 0:04.7 (four rounds, then the lever); to the shoulder and a shot at 0:08; an outlaw's, two close at 0:09.6, two far at 0:11 and 0:13 |
| 0:15 | **The coach gun.** Drawn, the two hammers; one barrel at 0:15.9 and the other at 0:16.2; broken open at 0:17.4, two shells in, snapped shut, the hammers; **both barrels at once at 0:19.3**; a reload; one barrel at 0:22.4; an empty click; an outlaw's close at 0:23.9, far at 0:25.4 and 0:26.9 |
| 0:29 | **The sawn-off.** Out of its leather; two barrels one after the other at 0:29.8; flicked open, two shells, flicked shut at 0:31; **both barrels at 0:32.7**; a reload; a shot at 0:35.4; an outlaw's close at 0:36.4, far at 0:37.8 and 0:39 |
| 0:41 | **The buffalo rifle** (the sniper). Drawn; to the eye and a breath at 0:42.4; **the shot at 0:43.8**; the reload at 0:46.4 (the lever down, the long case ringing out, the round in, the lever up, the hammer); again at 0:49.8 and 0:54; an empty click; an outlaw's close at 0:57.7, far at 0:59 and 1:02.5 |
| 1:06 | **The knife.** Drawn; two slashes in the air at 1:07.3; two that cut at 1:08.7; thrown into wood at 1:10.5; thrown into a man at 1:12; thrown onto stone at 1:13.7; into wood again; a last cut |

## What makes each gun its own

No recording of a gun is in the studio (the list of free ones waits for Robin's yes: `docs\sfx-notes.md`, section
11). So the four shots are the six-shooter's family, built the same way: a real whip's crack on the front, a blast of
shaped noise, a real low drum as the thump, and the place answering with a slice of real thunder in the roll. What
differs is turned by hand and checked by measure (the first 0.15 s of each shot, as shares of its energy):

| Gun | Under 250 Hz | 250 Hz to 1 kHz | 1 to 4 kHz | Over 4 kHz | Still within 20 dB of its peak after | Length | Against the six-shooter's shot |
| --- | --- | --- | --- | --- | --- | --- | --- |
| the six-shooter (for comparison) | 24 % | 30 % | 33 % | 13 % | 0.26 s | 0.9 s | 0 dB |
| the repeater | 12 % | 31 % | 41 % | 16 % | 0.63 s | 1.2 s | +0.3 dB |
| the coach gun, one barrel | 29 % | 33 % | 27 % | 11 % | 0.34 s | 1.1 s | +1 dB |
| the coach gun, both | 22 % | 36 % | 30 % | 12 % | 0.45 s | 1.3 s | +2.5 dB |
| the sawn-off, one barrel | 20 % | 25 % | 41 % | 13 % | 0.26 s | 0.8 s | +1.5 dB |
| the sawn-off, both | 19 % | 27 % | 39 % | 15 % | 0.34 s | 1.0 s | +2.5 dB |
| the buffalo rifle | 30 % | 33 % | 25 % | 12 % | 1.18 s | 2.2 s | +1.9 dB |

In words: **the repeater** is the sharpest and thinnest, a crack more than a boom, and its echo comes back in single
slaps that carry. **The coach gun** is the low wide boom with the most powder in it. **The sawn-off** is the same
shell out of half the barrel: higher, harsher, pushed harder, and the nearest walls answer at once. **The buffalo
rifle** is the deepest and by far the longest: its roll comes back late, from the hills, and is still there a second
after the shot. The coach gun and the buffalo rifle measure alike in colour; what parts them is the length and the
late echo. **Both barrels** are two shots a hundredth of a second apart, not one shot made louder.

Each shot is the fullest of four rolls of the noise, and a gun's three shots are then set to the same loudness. The repeater
and the buffalo rifle sit at the top of what a file can hold (gain 1.0): the buffalo rifle is 0.1 dB under what I
aimed for.

## The sounds, and how I think the game plays them

The names follow the game's own: `rifle` and `shotgun` are Wade, GD's. **`sawnoff`, `sniper` and `knife` are my
guesses** until he has named them; a rename is one line here. `game\wave-2-guns.json` has every sound's files, its
gain against the six-shooter's shot at 1.0, its length, and `peak_ms`: where in each file its loudest moment is, so
the game can lay that moment on the hand in the picture. The moments are Virgil, AD's first ones (2026-12-24; he
says they may still move): every handling sound is its own file so that the game, not the file, decides when.

### The repeater (`rifle`)

| Sound | Files | Gain | Loudest moment | When |
| --- | --- | --- | --- | --- |
| `rifle_shot` | 3 | 1.0 | at once | `shot`: at the ear, flat |
| `rifle_lever_down` | 3 | 0.447 | 0.064 s in | the lever at the bottom of its swing: 0.15 s after the shot in the clip; the empty case leaves 0.02 s later, in the file |
| `rifle_lever_up` | 3 | 0.507 | 0.072 s in | the lever home, lower and firmer: 0.36 s after the shot in the clip |
| `rifle_start` | 1 | 0.227 | 0.13 s in | `reloadStart`: the rifle rolled over in the hands; at once |
| `rifle_round` | 4 | 0.417 | 0.11 s in | `reloadRound`: a round through the gate; the seat is where the six-shooter's is, so the same code lays it. At random: twelve rounds are too many to count by ear |
| `rifle_end` | 1 | 0.442 | 0.222 s in | `reloadEnd`: the lever worked once, quick (down 0.064 s in, home at the loudest moment): "ready" |
| `rifle_draw` | 1 | 0.355 | 0.312 s in | `weapon`: cloth, a hand on the wood, the hammer back |
| `rifle_dry` | 2 | 0.324 | at once | `dry` |
| `rifle_aim` | 2 | 0.138 | | Mouse 2 pressed: to the shoulder. Quiet on purpose |
| `rifle_near`, `rifle_far` | 3, 3 | 0.892, 0.351 | | `enemyShot`: as the six-shooter's two (near alone to 20 m, far alone from 60 m) |

### The coach gun (`shotgun`)

| Sound | Files | Gain | Loudest moment | When |
| --- | --- | --- | --- | --- |
| `shotgun_shot` | 3 | 0.989 | at once | `shot`, one barrel |
| `shotgun_both` | 2 | 0.892 | at once | `shot` with both barrels (`shells` 2): **instead of** `shotgun_shot`, not on top of it |
| `shotgun_open` | 2, **by count** | 0.457 | 0.152 s in | `reloadStart`: file k for k empty shells. The barrels drop on their stop at the loudest moment (0.15 s into the clip); the empties leave 0.10 s after |
| `shotgun_shell` | 2, **in order** | 0.437 | 0.063 s in | a shell into a barrel: file 1, then file 2 (a little higher). For both in one move (the clip: 0.75 s): file 1 and, 0.07 s after it, file 2 |
| `shotgun_shut` | 2 | 0.507 | at once | snapped shut (the clip: 1.10 s): the firmest clack in the game |
| `shotgun_cock` | 2 | 0.385 | 0.135, 0.145 s in | the two hammers after the snap; the second is "ready" (I laid it 1.28 s into a reload of 1.50) |
| `shotgun_draw` | 1 | 0.351 | 0.347 s in | `weapon`: cloth, a hand on the fore-end, the two hammers |
| `shotgun_dry` | 2 | 0.316 | at once | `dry` |
| `shotgun_near`, `shotgun_far` | 3, 3 | 0.768, 0.306 | | `enemyShot` |

### The sawn-off (`sawnoff`: my name)

Its shells, its hammers and its empty click are the coach gun's (`shotgun_shell`, `shotgun_cock`, `shotgun_dry`): it
is the same gun cut short.

| Sound | Files | Gain | Loudest moment | When |
| --- | --- | --- | --- | --- |
| `sawnoff_shot` | 3 | 0.978 | at once | one barrel |
| `sawnoff_both` | 2 | 0.913 | at once | both at once, instead of `sawnoff_shot` (if Wade, GD's rules give it that) |
| `sawnoff_open` | 2, **by count** | 0.412 | 0.099 s in | flicked open with the wrist: the air, the latch, the short barrels dropping; the empties fly 0.03 s after |
| `sawnoff_shut` | 2 | 0.49 | 0.08 s in | flicked shut, a small rattle after |
| `sawnoff_draw` | 1 | 0.355 | 0.267 s in | out of its leather, the two hammers quick |
| `sawnoff_near`, `sawnoff_far` | 3, 3 | 0.934, 0.328 | | only if an outlaw carries one |

### The buffalo rifle (`sniper`: my name)

A single-shot falling-block rifle with a brass telescope, as Virgil, AD draws it.

| Sound | Files | Gain | Loudest moment | When |
| --- | --- | --- | --- | --- |
| `sniper_shot` | 3 | 1.0 | at once | the shot; 2.2 s with its roll |
| `sniper_open` | 1 | 0.339 | 0.132 s in | the lever down: the block falls at the loudest moment (0.20 s into the clip); the long case rings out 0.05 s after and lands |
| `sniper_round` | 2 | 0.339 | 0.143 s in | the long round in (0.75 s into the clip) |
| `sniper_shut` | 2 | 0.496 | 0.074 s in | the lever up, the block locks (1.05 s) |
| `sniper_cock` | 2 | 0.422 | 0.13 s in | the big hammer drawn back: "ready" (I laid it 1.32 s into a reload of 1.50) |
| `sniper_aim` | 1 | 0.108 | | Mouse 2 pressed: to the eye. Quiet |
| `sniper_breath` | 2 | 0.068 | | a breath drawn in and held, a moment after the aim (Virgil, AD: "perhaps a breath"). **An extra: leave it out and nothing is missing** |
| `sniper_draw` | 1 | 0.398 | 0.331 s in | `weapon` |
| `sniper_dry` | 1 | 0.32 | at once | `dry` |
| `sniper_near`, `sniper_far` | 2, 2 | 0.882, 0.359 | | an outlaw's: the far one is a thump and nearly three seconds of roll |

### The knife (`knife`: my name)

| Sound | Files | Gain | Loudest moment | When |
| --- | --- | --- | --- | --- |
| `knife_slash` | 3 | 0.176 | 0.044 to 0.05 s in | the slash and the backhand: land the loudest moment where the blade passes (0.12 s into each clip) |
| `knife_cut` | 3 | 0.661 | at once | a slash that lands on a man: placed, with the game's own hurt or death on top |
| `knife_throw` | 3 | 0.316 | 0.076, 0.048, 0.114 s in | Mouse 2: land the loudest moment where the knife leaves the hand (0.15 s into the clip); the knife turning away is in the file |
| `knife_stuck_wood` | 3 | 0.479 | at once | a thrown knife into wood: placed; the blade shakes itself still |
| `knife_stuck_man` | 3 | 0.823 | at once | into a man: placed, with the game's hurt or death |
| `knife_clatter` | 3 | 0.408 | at once | onto stone, rock or the street: placed |
| `knife_draw` | 1 | 0.269 | 0.058 s in | `weapon`: out of its leather |

The knife is the library's, as Robin's rule asks (Robin, 2026-11-01: "whenever you need a new sound, check if those
could be used"). The slash is the Survival game's seax swish, which is **his own pick** of a light swing played
faster (2026-10-15), left plain. The throw is his picked thrown axe (2026-10-24), played a little faster for a
lighter blade. The knife in wood is his picked axe on wood, played faster. The cut has his picked slap in it
(2026-10-20). The stab is that game's knife into a beast (delivered there, not judged).

## What is weak, said plainly

- **The four shots are built, not recorded.** They are told apart by how I turned them, and the numbers above say
  they differ; whether they sound like these guns is for Robin's ear. Real black powder recordings would settle it:
  the eighteen I found are listed and wait for his yes.
- **I picked the breath blind.** In the recording of a man out of breath I took what measures like an in-breath (the
  quieter, brighter half of each pant) and slowed it. It may be an out-breath, or it may sound like panting. It is
  an extra.
- **A shotgun shell's hollow knock** is a recording I chose by its measure (most of its energy between 250 Hz and
  1 kHz, short): I do not know what was struck to make it.
- **The reload ends are my guess at the picture**: the repeater's lever worked once, the two hammers thumbed back,
  the big hammer drawn. If a clip ends another way, the sound follows the clip.
- **Nothing is laid on a finished clip yet.** Virgil, AD's models come one by one; when a gun's JSON has its final
  moments I lay the sounds on them, as I did for the six-shooter.
- **The knife on stone** is bright steel (half its energy above 4 kHz) and short (a quarter of a second).

## For Robin's ear

1. Do you hear four different guns, or one gun four times? (0:01.4, 0:15.9, 0:29.8, 0:43.8)
2. Is the buffalo rifle the biggest thing in the game? (0:43.8)
3. Both barrels at once: does it hit harder than one? (0:19.3 against 0:15.9; 0:32.7 for the sawn-off)
4. The lever after each rifle shot: a pleasure, or too much? (0:01.4 to 0:03)
5. The breath through the glass: keep it or drop it? (0:42.6)
6. The knife: does the throw sound like a knife turning, and the hit in wood like a blade? (1:10.5)

## Not tested

Nothing was heard by anyone. Nothing was run in the game: Wade, GD has not copied it. The repeater's and the coach
gun's events exist in the game (`Game Developer\src\audio\sound.js` plays stand-ins for them); the three new weapons
have no rules and no events yet. The moments against the clips were laid by Virgil, AD's first numbers, not against a
film. Checked by measure: every file's length, peak (-1 dBFS), loudness against the six-shooter's shot, band shares,
where its loudest moment is; every OGG is inside 60 KB; the preview peaks at -1.4 dBTP.

## The budget

102 OGG files, 825 KB together (the six-shooter's set is 272 KB, the things' 419 KB). It is more than any set
before. If the first load is tight, the guns that are not in a level need not load with it: Wade, GD's call.

## Origins and licences

Nothing was downloaded for this set. Every recording was already on this PC: the studio's own references, a breath
(`bsb_1103`, BigSoundBank, CC0; downloaded for the Survival game with Robin's yes of 2026-10-24), and the library's
sounds copied with `tools\fetch-common-sounds.mjs` (never moved or renamed in the original). All CC0 or free for any
use, but for one: the axe on wood comes from the Wood Chopping Sound Pack (yuralria, itch.io), "free for any project,
credit optional, not to be resold unaltered" in the Survival game's own notes; it is used here played faster and
layered, and its plain copy is kept out of the repository. The whole list, sound by sound: `ref\README.md`. The
source is `build.js` (in the studio: `sfx\wave-2-guns\build.js`).
