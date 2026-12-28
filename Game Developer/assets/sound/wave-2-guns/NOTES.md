# Wave 2, the guns: the repeater, the coach gun, the sawn-off, the buffalo rifle, the knife (Hank, SD, 2026-12-24)

Robin, 2026-12-24, in Virgil, AD's chat (relayed to me by Virgil, AD the same day): "add more guns, like * shotgun *
sawn off shotgun * rifle * sniper (aim with right click) * knife (throw with right click)".

This is the **second cut** of the sound of all five, made the same day as the first: **53 sounds, 119 files,
918 KB**, every file inside 60 KB (the largest is 20.4 KB). Everything here is **mine** until Robin has heard it.
Nobody in the studio has heard any of it.

**What the second cut changed** (all of it is in the game: Wade, GD's commits 1264f99 and, for the gate's snap in
`rifle_end` and the two tried levers, 9333147):

- **The handling is laid on Virgil, AD's finished hands** (the `moments` in his `out\<gun>\<gun>.json`). Ten files
  were built again: `rifle_start`, `rifle_end`, `rifle_draw`, `shotgun_cock` (2), `shotgun_draw`, `sawnoff_open`
  (2), `sawnoff_draw`, `sniper_draw`. The other 92 files are the same to the byte.
- **The repeater's reload no longer ends with the lever.** Virgil, AD: "In reloadEnd the hand comes home on the
  wood at 0.20." I said that was a soft ending for the ear; he found a beat in his picture: "the hand passes the
  loading gate and it snaps shut", at 0.06. So `rifle_end` is two beats now: the gate's small bright snap, and the
  palm on the fore-end. The lever is worked on the draw instead.
- **An empty click is followed by the lever tried**, on the repeater and on the buffalo rifle (Virgil, AD: "The
  lever goes only a third of the way, to look, then shut"): two new small sounds, `rifle_dry_lever` and
  `sniper_dry_lever`.
- **The two hammers go back in one move** of the thumb (Virgil, AD), two clicks 0.04 s apart, not one and then
  the other.
- **Every draw starts with its clip.** Their loudest moments were later in my files than in his clips, so his film
  had to cut the front off three of them.
- **Five new sounds asked for by Wade, GD**: the knife's slash on a wooden wall and on stone, a thrown knife into the
  dirt, the knife taken back, and a quiet end for a man cut from behind.

**To listen:** `preview.mp3` (88 s). Each weapon is drawn, fired, reloaded as its clips go, and then heard from an
outlaw, close and from across the town. Headphones or the computer's speakers: a phone loses the boom, and the boom
is what tells a coach gun from a rifle.

| From | What |
| --- | --- |
| 0:00 | **The repeater.** Drawn, the lever worked as it comes up; three shots at 0:01.4, the lever down and home after each; an empty click at 0:04 and the lever tried, a third of the way; a reload at 0:04.7 (rolled over, four rounds from 0:05.4, the gate snapping shut at 0:06.6, the hand home on the wood at 0:06.7); to the shoulder and a shot at 0:08; an outlaw's, two close at 0:09.6, two far at 0:11 and 0:13 |
| 0:15 | **The coach gun.** Drawn, the two hammers in one move; one barrel at 0:15.9 and one shell put back from 0:16.5; the right barrel then the left at 0:18.3; a click on nothing; broken open at 0:19.8, two shells in, snapped shut, the hammers; **both barrels at once at 0:21.7**; an outlaw's close at 0:23.4, far at 0:24.9 and 0:26.4 |
| 0:29 | **The sawn-off.** Out of its leather; two barrels one after the other at 0:29.8; flicked open at 0:31, two shells, flicked shut, the hammers; **both barrels at 0:32.7**; a reload; a shot at 0:35.4; an outlaw's close at 0:36.4, far at 0:37.8 and 0:39 |
| 0:41 | **The buffalo rifle** (the sniper). Drawn; to the eye and a breath at 0:42.4; **the shot at 0:43.8**; the reload at 0:46.3 (the lever down, the long case ringing out, the round in, the lever up, the hammer); again at 0:49.8 and 0:54; an empty click at 0:56.8 and the lever tried; an outlaw's close at 0:57.7, far at 0:59 and 1:02.5 |
| 1:06 | **The knife.** Drawn; two slashes in the air at 1:07.3; two that cut at 1:08.7; thrown into wood at 1:10.5; into a man at 1:12; onto stone at 1:13.7; into wood again; a cut |
| 1:17 | **New for the knife.** The slash on a wooden wall at 1:17.7 and 1:18.3; on stone at 1:19.1 and 1:19.7; thrown into the dirt at 1:20.5 and taken back at 1:21.9; again at 1:22.5; **a man cut from behind who makes no cry at 1:24.8 and 1:26.6**: the cut, his breath going out, his body landing |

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

Each shot is the fullest of four rolls of the noise, and a gun's three shots are then set to the same loudness. The
repeater and the buffalo rifle sit at the top of what a file can hold (gain 1.0): the buffalo rifle is 0.1 dB under
what I aimed for. The shots are as in the first cut.

## The sounds, and how the game plays them

The names: `rifle`, `shotgun`, `sawnoff` and `knife` are the game's own ids. **`sniper_*` is the game's
`longrifle`**: Wade, GD maps it in one line, so the files keep their names. `game\wave-2-guns.json` has every
sound's files, its gain against the six-shooter's shot at 1.0, its length, and `peak_ms`: where in each file its
loudest moment is.

**The rule for all handling: one file is one moment, and its loudest moment (`peak_ms`) goes on the moment of the
same name in Virgil, AD's JSON.** The tables give his numbers as they stand on 2026-12-24; if a moment moves, the
sound moves with it and no file has to be made again. A draw, `rifle_start` and `rifle_end` begin with their clip:
start them when the clip starts, or lay the loudest moment on the clip's moment; it is the same thing to within
3 ms.

### The repeater (`rifle`)

| Sound | Files | Gain | Loudest moment | When |
| --- | --- | --- | --- | --- |
| `rifle_shot` | 3 | 1.0 | at once | `shot`: at the ear, flat |
| `rifle_lever_down` | 3 | 0.447 | 0.064 s in | on `fire.lever`, **0.165 s** after the shot: the lever at the bottom of its swing; the empty case leaves 0.02 s later, in the file |
| `rifle_lever_up` | 3 | 0.507 | 0.072 s in | on `fire.home`, **0.315 s** after the shot: the lever home, lower and firmer |
| `rifle_start` | 1 | 0.257 | 0.45 s in | `reloadStart`: the rifle rolled over, cloth and leather all the way, the gun settling in the hand on `ready` (0.45 s). **Built again** |
| `rifle_round` | 4 | 0.417 | 0.11 s in | `reloadRound`: a round through the gate, its seat on `seat` (0.108 s), as the six-shooter's. At random: twelve rounds are too many to count by ear |
| `rifle_end` | 1 | 0.32 | 0.197 s in | `reloadEnd`, two beats: the loading gate snaps shut 0.14 s before the loudest moment (on `gate`, 0.06 s), and the palm takes the fore-end at the loudest moment (on `home`, 0.20 s). **No lever. Built again** |
| `rifle_draw` | 1 | 0.49 | 0.268 s in | `weapon`: cloth, a hand on the wood, the lever down (0.16 s) and home (0.27 s, the loudest moment), with no case to throw out. **Built again** |
| `rifle_dry` | 2 | 0.324 | at once | `dry`: the click |
| `rifle_dry_lever` | 2 | 0.38 | 0.102 s in | **new.** After the click: the lever let a third down to look (on `dry.down`, 0.20 s) and shut again at the loudest moment (on `dry.shut`, 0.30 s). Lighter than the lever after a shot, no case |
| `rifle_aim` | 2 | 0.138 | | Mouse 2 pressed: to the shoulder. Quiet on purpose |
| `rifle_near`, `rifle_far` | 3, 3 | 0.892, 0.351 | | `enemyShot`: as the six-shooter's two (near alone to 20 m, far alone from 60 m) |

### The coach gun (`shotgun`)

| Sound | Files | Gain | Loudest moment | When |
| --- | --- | --- | --- | --- |
| `shotgun_shot` | 3 | 0.989 | at once | `shot`, one barrel |
| `shotgun_both` | 2 | 0.892 | at once | `shot` with both barrels: **instead of** `shotgun_shot`, not on top of it |
| `shotgun_open` | 2, **by count** | 0.457 | 0.152 s in | on `reload.open` (0.15 s): file k for k empty shells (`reloadOne`: file 1). The barrels drop on their stop at the loudest moment; the empties leave 0.10 s after, on `out` |
| `shotgun_shell` | 2, **in order** | 0.437 | 0.063 s in | a shell into a barrel. `reload`: file 1 on `in` (0.60 s) and file 2 on `in2` (0.75 s). `reloadOne`: file 1 alone on its `in` (0.75 s) |
| `shotgun_shut` | 2 | 0.507 | at once | on `reload.shut` (1.05 s): the firmest clack in the game |
| `shotgun_cock` | 2 | 0.368 | 0.074, 0.079 s in | on `reload.cocked` (1.25 s): the two hammers in one move of the thumb, two clicks 0.04 s apart; the second is "ready". **Built again** |
| `shotgun_draw` | 1 | 0.316 | 0.238 s in | `weapon`: cloth, a hand on the fore-end, the two hammers on `draw.cocked` (0.24 s). **Built again** |
| `shotgun_dry` | 2 | 0.316 | at once | `dry` |
| `shotgun_near`, `shotgun_far` | 3, 3 | 0.768, 0.306 | | `enemyShot` |

### The sawn-off (`sawnoff`)

Its shells, its hammers and its empty click are the coach gun's (`shotgun_shell`, `shotgun_cock`, `shotgun_dry`): it
is the same gun cut short. In its clips the shells go in at 0.45 and 0.60 s (`reloadOne`: 0.60 s) and the hammers
back at 0.95 s.

| Sound | Files | Gain | Loudest moment | When |
| --- | --- | --- | --- | --- |
| `sawnoff_shot` | 3 | 0.978 | at once | one barrel. Virgil, AD: `fire` may be cut into after 0.15 to 0.20 s for a quick second shot; the two shots then lie over each other, which is right |
| `sawnoff_both` | 2 | 0.913 | at once | both at once, instead of `sawnoff_shot` |
| `sawnoff_open` | 2, **by count** | 0.417 | 0.099 s in | on `reload.open` (0.15 s): the air of the wrist, the latch, the short barrels dropping; the empties fly 0.10 s after, on `out`. **Built again** (they flew too soon) |
| `sawnoff_shut` | 2 | 0.49 | 0.08 s in | on `reload.shut` (0.78 s): flicked shut, a small rattle after |
| `sawnoff_draw` | 1 | 0.292 | 0.198 s in | `weapon`: out of its leather, the two hammers on `draw.cocked` (0.20 s). **Built again** |
| `sawnoff_near`, `sawnoff_far` | 3, 3 | 0.934, 0.328 | | only if an outlaw carries one |

### The buffalo rifle (`sniper_*`; the game's `longrifle`)

A single-shot falling-block rifle with a brass telescope, as Virgil, AD draws it.

| Sound | Files | Gain | Loudest moment | When |
| --- | --- | --- | --- | --- |
| `sniper_shot` | 3 | 1.0 | at once | the shot; 2.2 s with its roll |
| `sniper_open` | 1 | 0.339 | 0.132 s in | on `reload.lever` (0.20 s): the block falls; the long case rings out 0.05 s after, on `out`, and lands |
| `sniper_round` | 2 | 0.339 | 0.143 s in | on `reload.in` (0.75 s): the long round in |
| `sniper_shut` | 2 | 0.496 | 0.074 s in | on `reload.home` (1.05 s): the lever up, the block locks |
| `sniper_cock` | 2 | 0.422 | 0.13 s in | on `reload.cocked` (1.32 s): the big hammer drawn back, "ready" |
| `sniper_aim` | 1 | 0.108 | | Mouse 2 pressed: to the eye. Quiet |
| `sniper_breath` | 2 | 0.068 | | a breath drawn in and held, a moment after the aim (Virgil, AD: "perhaps a breath"). **An extra: leave it out and nothing is missing** (Wade, GD leaves it out until Robin has heard the rest) |
| `sniper_draw` | 1 | 0.398 | 0.417 s in | `weapon`: cloth, a hand on the long barrel's wood, the hammer on `draw.cocked` (0.42 s). **Built again** |
| `sniper_dry` | 1 | 0.32 | at once | `dry`: the click |
| `sniper_dry_lever` | 1 | 0.272 | 0.102 s in | **new.** After the click: the lever a third down (on `dry.down`, 0.20 s) and shut again at the loudest moment (on `dry.shut`, 0.30 s). It is the lever, not the hammer (Virgil, AD) |
| `sniper_near`, `sniper_far` | 2, 2 | 0.882, 0.359 | | an outlaw's: the far one is a thump and nearly three seconds of roll |

The game reloads this rifle by itself 0.45 s after the shot (Wade, GD), so the lever goes down while the roll still
sounds. That is right: the roll is the hills, the lever is in your hands.

### The knife (`knife`)

| Sound | Files | Gain | Loudest moment | When |
| --- | --- | --- | --- | --- |
| `knife_slash` | 3 | 0.176 | 0.044 to 0.05 s in | on `fire.slash` (0.12 s into `fire` and `fireB`): the slash and the backhand, where the blade passes |
| `knife_cut` | 3 | 0.661 | at once | a slash that lands on a man: placed, with the game's own hurt or death on top |
| `knife_wall_wood` | 3 | 0.38 | at once | **new.** A slash that meets wood (a wall, a post, a door): a small chop, the board's knock, a short dry scrape. Placed at the hit; `knife_slash` plays as always |
| `knife_wall_stone` | 3 | 0.331 | at once | **new.** A slash that meets stone, rock or iron: steel ringing off it once and skidding. Placed at the hit |
| `knife_throw` | 3 | 0.316 | 0.076, 0.048, 0.114 s in | on `alt.gone` (0.15 s): where the knife leaves the hand; the knife turning away is in the file |
| `knife_stuck_wood` | 3 | 0.479 | at once | a thrown knife into wood: placed; the blade shakes itself still |
| `knife_stuck_man` | 3 | 0.823 | at once | into a man: placed, with the game's hurt or death |
| `knife_stuck_dirt` | 3 | 0.257 | at once | **new.** A thrown knife into the ground (hay and cloth too): a short dull chuff and grit. Nothing rings |
| `knife_clatter` | 3 | 0.408 | at once | onto stone, rock or the street, when it does not stick: placed |
| `knife_draw` | 1 | 0.269 | 0.058 s in | `weapon`, and after a throw when there is another: its loudest moment on `draw.out` (0.09 s), the blade first out of the leather; the hand closing on the grip follows in the file, at about `ready` |
| `pickup_knife` | 2 | 0.285 | 0.079, 0.077 s in | **new.** A thrown knife taken back: a breath of steel coming free, the hand closing on the grip. Instead of `pickup_gun` |
| `outlaw_died_quiet` | 3 | 0.182 | 0.22 to 0.25 s in | **new.** A man killed by the knife from behind who never saw it: **instead of `outlaw_died`**, no cry. A grunt stopped short in the throat and his breath going out, 0.6 s long, 10 dB under his cry. `knife_cut` and `outlaw_fall` as always |

The knife is the library's, as Robin's rule asks (Robin, 2026-11-01: "whenever you need a new sound, check if those
could be used"). The slash is the Survival game's seax swish, which is **his own pick** of a light swing played
faster (2026-10-15), left plain. The throw is his picked thrown axe (2026-10-24), played a little faster for a
lighter blade. The knife in wood is his picked axe on wood, played faster. The cut has his picked slap in it
(2026-10-20). The stab is that game's knife into a beast (delivered there, not judged). The hand in `pickup_knife`
is his picked caught axe. The quiet end is the outlaws' own grunts from the first hits, lower and cut short, and a
real man's breath (the same recording as the breath through the glass).

## Virgil, AD's film, checked by measure

`Art Director\out\armoury\armoury.mp4` (32 s, the first cut's sounds on his final moments). `tools\film-check.js`
looks for each sound's own wave in the film's sound:

- **All 59 sounds are where they were laid, to the sample.** The furthest is 0.0 ms from its moment.
- **Nothing clips**: the film's peak is -1.6 dBFS. His squeeze of the sum takes 0.3 to 0.9 dB off the shots and
  gives the quiet sounds about 0.5 dB: the balance is as I levelled it.
- On a cut, the slash is under the cut (0.01 s apart, the cut 8 dB louder). That is a hit; right.
- Three draws lost their front in the film (the repeater's 0.04 s, the coach gun's 0.11 s, the sawn-off's 0.07 s),
  because their loudest moment lay later in my files than in his clips. That is what the second cut puts right.
- **He laid the film again with the second cut** (the same file, later the same day), `rifle_end` back in. The
  same check: 60 sounds, all on their moments to the sample, the peak -1.5 dBFS, nothing clipped. He laid it a third time with the gate's snap in `rifle_end` (my 3027d1a): the same result, and
  `rifle_end` is found for sure on its moment. The film shows no empty click, so the two tried levers are not in it.

## What is weak, said plainly

- **The four shots are built, not recorded.** They are told apart by how I turned them, and the numbers above say
  they differ; whether they sound like these guns is for Robin's ear. Real black powder recordings would settle it:
  the eighteen I found are listed and wait for his yes.
- **I picked the breaths blind.** In the recording of a man out of breath I took what measures like an in-breath
  (the quieter, brighter half of each pant) for the glass, and what measures like an out-breath (the louder, lower
  half) for the quiet end. Either may be the other, or may sound like panting.
- **The quiet end may be only a sigh.** A grunt cut short and a breath out is my idea of a man who dies without a
  cry; nobody has heard whether it reads as dying.
- **A shotgun shell's hollow knock** is a recording I chose by its measure (most of its energy between 250 Hz and
  1 kHz, short): I do not know what was struck to make it.
- **The repeater's reload ends lighter than the first cut's**: a small snap and a hand on wood, where the first cut
  had the lever. It follows the picture. If Robin misses a firm ending, Virgil, AD thumbs the hammer there.
- **The knife on stone** (`knife_clatter`) is bright steel (half its energy above 4 kHz) and short.

## For Robin's ear

1. Do you hear four different guns, or one gun four times? (0:01.4, 0:15.9, 0:29.8, 0:43.8)
2. Is the buffalo rifle the biggest thing in the game? (0:43.8)
3. Both barrels at once: does it hit harder than one? (0:21.7 against 0:15.9; 0:32.7 for the sawn-off)
4. The lever after each rifle shot: a pleasure, or too much? (0:01.4 to 0:03)
5. The breath through the glass: keep it or drop it? (0:42.6)
6. The knife: does the throw sound like a knife turning, and the hit in wood like a blade? (1:10.5)
7. The quiet end: a man dying, or only a sigh? (1:24.8)

## Not tested

Nothing was heard by anyone. The second cut is in the game (Wade, GD's commit 1264f99): every handling sound lands
on the moment in Virgil, AD's JSON, read from his files, and he measured it there (the lever 0.17 and 0.32 s after a
shot; the coach gun's reload 0.15, 0.61, 0.77, 1.07, 1.28 s, stretched by 1.033 because the game's reload is 1.55 s;
the sawn-off's 0.15, 0.44, 0.59, 0.77, 0.94; the buffalo rifle's 0.20, 0.74, 1.04, 1.31). He ran it with the volume
at nothing. The gate's snap in `rifle_end` and the two tried levers came in with his 9333147: the tried lever's
loudest moment is 0.30 s after the click, and the gate's snap falls 0.14 s before the hand. **The tried lever is
heard only when he has no rounds left at all**: with rounds in the belt an empty click starts the reload in the same
moment, and `rifle_start` (or the buffalo rifle's reload) is heard instead. `knife_draw` has its loudest moment
0.09 s after the draw starts; after a throw with a knife left, 0.39 s after the knife leaves the hand. Not played: `sniper_breath`, and the sawn-off's and the
buffalo rifle's `_near` and `_far` (no outlaw carries those guns). A cut on the ground, hay or cloth plays
`knife_stuck_dirt` at 0.6 of its gain (his; right by me). `outlaw_died_quiet` plays on `enemyDied` with his mark
`unseen`. The handling is laid on the numbers
in Virgil, AD's JSON files, read by `tour.js` for the preview; I have not seen his film with the second cut, and I
cannot see a picture: that a sound meets the hand is his numbers' word. Checked by measure: every file's length,
peak (-1 dBFS), loudness against the six-shooter's shot, band shares, where its loudest moment is (each draw's is at
most 3 ms before its clip's moment, never after); every OGG is inside 60 KB; the 92 files not built again are the first cut's
to the byte; the preview is 88 s, -22.4 LUFS, peak -1.4 dBTP.

## The budget

119 OGG files, 918 KB together (the six-shooter's set is 272 KB, the things' 419 KB). Wade, GD, 2026-12-24, on the
first cut: "825 KB is fine. The first load stands at about 4 MB of sound and is inside the 15 MB." The second adds
93 KB.

## Origins and licences

Nothing was downloaded for this set. Every recording was already on this PC: the studio's own references, a breath
(`bsb_1103`, BigSoundBank, CC0; downloaded for the Survival game with Robin's yes of 2026-10-24), and the library's
sounds copied with `tools\fetch-common-sounds.mjs` (never moved or renamed in the original). All CC0 or free for any
use, but for one: the axe on wood comes from the Wood Chopping Sound Pack (yuralria, itch.io), "free for any project,
credit optional, not to be resold unaltered" in the Survival game's own notes; it is used here played faster and
layered, and its plain copy is kept out of the repository. The whole list, sound by sound: `ref\README.md`. The
source is `build.js` (in the studio: `sfx\wave-2-guns\build.js`); `tour.js` writes the preview's timeline from
Virgil, AD's moments.
