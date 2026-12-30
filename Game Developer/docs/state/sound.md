# The sound, as it stands

## In the game from the Sound Director

**The six-shooter** (`assets/sound/wave-1-guns/`, copied from `Sound Director\out\wave-1-guns\` whole but
for the WAV masters, which are the studio's and stay out of the repo; first 2026-12-22, again 2026-12-23 from his
commit 6d4e69d, laid on Virgil, AD's new clips). Thirteen sounds, 42 OGG files, 272 KB, all Hank, SD's ("mine" in
his notes) and not yet heard by Robin. `src/audio/samples.js` finds every set in `assets/sound/` by
itself and reads its own list (`game/<set>.json`: the files, the gain against the shot at 1.0, and where it has it,
where each file's loudest moment is); `src/audio/sound.js` fetches and unpacks them when the sound may start (the
first click), and plays one file of a sound at random, never the same twice running. Until a file is in, its
stand-in plays.

| Sound | Plays on | How |
| --- | --- | --- |
| `revolver_shot` | `shot`, six-shooter, Mouse 1 | at the ear, flat; never moved |
| `revolver_fan` | `shot`, six-shooter, Mouse 2 | the same |
| `revolver_slap` | 0.066 s after a fanned shot | the fanning hand: its loudest moment, the hammer back, 0.126 s after the shot, as in the clip. A small tick between fanned shots; after the last it says the gun is cocked. Never moved to the beat (Hank, SD) |
| `revolver_cock` | after a careful shot; after an empty click; and as a reload is over | starts 0.2 s after the shot, so its click is 0.29 s after it, where the hand has the hammer back; on the beat the click lands two small steps after the shot. After an empty click its click lands 0.30 s on, where the clip draws the hammer back again (Hank, SD's word, 2026-12-23). At the end of a reload its click lands as the gun is ready. Taken back if a reload or another gun comes first |
| `revolver_dry` | `dry` | at once |
| `revolver_open` | `reloadStart` | at once: the gate, then the empties knocked out. Six files by count: file k for k cases, k being the rules' own count of fired cases in the gun (`empties` on the event; at least one), the same number the picture throws |
| `revolver_round` | a moment before `reloadRound` | six files in order, file n for the n-th round in the cylinder. Laid ahead from the rules' own count, so that its seat (0.11 s into the file) lands as the round is counted and as the hand seats it; on the beat that is the round's own small step. Taken back if the reload stops |
| `revolver_gate` | 0.16 s before a reload is over | as the hand knocks the gate shut; on the beat one small step before the end. At once when a shot breaks the reload off |
| `revolver_hammer` | `weapon`, to the six-shooter | drawn and cocked; on the beat the cock lands two steps on, as the gun is ready |
| `revolver_near`, `revolver_far` | `enemyShot`, six-shooter | placed left or right; near alone to 20 m, far alone from 60 m, one fading into the other between |

**The feet, the doors and the pickups** (`assets/sound/wave-1-world/`, copied 2026-12-22 the same way, on Hank, SD's
word that it is ready). Eleven sounds, 27 OGG files. At the ear, flat, at their event, but for a door an outlaw
works.

| Sound | Plays on | How |
| --- | --- | --- |
| `step_dirt` | `footstep`, any ground that is not wood | a crouched step is the same file at a quarter |
| `step_planks` | `footstep` on floor, planks, roof or post | the same |
| `step_stone`, `step_stone_wet`, `land_stone` | `footstep` and `land` on stone | see "A boot on stone" below |
| `jump` | `jump` | |
| `land` | `land` | scaled by the speed of the fall, full from 10 m/s |
| `door_open`, `door_close` | `door`, open or shut | at the ear when the player works it; from the doorway when an outlaw does. Half a second late when the door was unlocked in the same moment, so the key is heard first |
| `door_locked` | `locked` | the player tries a locked door |
| `door_unlocked` | `unlocked` | the key goes round, the bolt is drawn about 0.47 s in |
| `pickup_key`, `pickup_rounds`, `pickup_gun` | `pickup`, by its kind (key-, ammo-, weapon-) | a drink (tonic, canteen) has no file yet: my stand-in |

**The houses with rooms** (`assets/sound/wave-1-houses/`, copied 2026-12-24 from his commits bb5c5a8 and 7186a68, whole but for
the WAV masters). Six sounds, 14 OGG files, 109 KB, all Hank, SD's and heard by nobody yet; `preview.mp3` in the
folder is the one to listen to. `ladder_rung` (4 files, a ninth of a second) at each 0.32 m climbed, up and down
alike, 0.6 on top of its own gain (7 dB under a step on boards); `cell_open`, `cell_close` for a door of bars and
`hatch_open`, `hatch_close` for a hatch, each from where the door is. What shuts starts at the press and lands
its blow about 0.3 s in, when the door in the picture is shut. A locked cell tried plays `cell_locked` (iron jerked twice against its lock), at the ear as `door_locked` is; no
cell is locked in any level today, so it was tried with a jail whose cell was locked for the test (`dev.play`). **Open, his:** the cell's hinge is a wooden
squeak slowed, there being no iron gate recorded on this PC; a download would be Robin's to say yes to.
Checked with `?vol=0` in the trial town: eleven rungs up the jail's ladder (never the same file twice running),
the hatch lifted and dropped, a cell door opened and shut, each with his file, nothing thrown.

**The hits** (`assets/sound/wave-1-hits/`, copied 2026-12-22 the same way, on Hank, SD's word, and again
2026-12-24 four times: the headshot's sounds, his commits 3d91c5a, 7a8d26d and 4433248, then the sounds for
Virgil, AD's outlaws, 7ecb0dd and 49c114f). Twenty-four sounds, 71 OGG files, 438 KB (the last his 73d7716, the hard landing); the heavy recordings
(.wav) stay in his studio; `headshot.mp3` in the folder is the one to listen to. Each is heard from where it happens (left or right, quieter with distance) and a moment after the shot, so
the ear gets the boom and then the hit: the distance at 250 m a second, never more than 0.4 s (Hank, SD's film:
0.07 s for a man at 15 m).

| Sound | Plays on | How |
| --- | --- | --- |
| `bullet_wood` | `shot`, a ball into wood, planks, floor, roof, post or a door | one sound a shot, however many balls. Of this and the next two, what is painted there decides (`made`, 2026-12-29, mine): brick over boards is stone, boards over stone are wood, plates on a door are iron |
| `bullet_stone` | `shot`, a ball into rock or stone | the same |
| `bullet_cloth` | `shot`, a ball into cloth | the same; quiet on purpose |
| `bullet_ground` | `shot`, a ball into anything else (the least wrong for hay and plants) | the same |
| the same four | `enemyShot`, a miss, where the ball struck (the event's `mat`) | placed at that point, after the ball's whole way |
| `bullet_pass` | `enemyShot`, a miss that goes by within 2 m of the player's head | at the ear, on the side it passes, its loudest moment when the ball is beside him. Not when cover stopped the ball first. The 2 m is mine |
| `outlaw_hurt` | `enemyHurt` | once a man a step of the game (nine balls are one grunt) |
| `outlaw_head_burst` (3) | a ball, a cut or a thrown knife to the head that kills (Robin, 2026-12-24: an effect "you can really see and feel"); with a scattergun counted as the paint counts it (`headshots` in `src/data/feel.js`) | instead of `outlaw_head` (kept in the folder, played only if the burst's file is not in). On top of the grunt. At once with the picture, no wait for the distance, and never under half its gain |
| `outlaw_head_hurt` (3) | the same to the head of a man who lives through it (a wanted man takes more than one) | instead of the burst, as the paint is smaller too. Its rain at 0.6 of the gain, loudest 0.83 s after the hit; its wall at 0.6 (Hank, SD) |
| `outlaw_head_rain` (3) | with the burst | Virgil, AD's paint landing in the dust, at the man: the file's loudest moment laid 0.85 s after the hit, where most of the paint lands (the first drop 0.42 s after) |
| `outlaw_head_wall` (3) | with the burst, when a standing wall is within 6 m behind him (the same question the paint asks) | one wet slap as the paint reaches the wall, heard from the wall: 0.02 s after the hit and a sixteenth of a second a metre more |
| `outlaw_hat_land` (3) | his hat meets the ground (the picture says when and where: `view.onLand`, 'hat') | at every kill; from where it lands, faded as a bullet's hit out to 14 m, then on down to nothing at 30 m, the reach of the fall (Hank, SD) |
| `outlaw_gun_land`, `outlaw_gun_land_wood` (3 each) | his gun meets the ground ('gun') | the second on boards (floor, planks, wood, roof, post, door); stone and all else count as dirt for now. Faded as the hat |
| `outlaw_step`, `outlaw_step_wood` (4 each) | a boot of his comes down ('step', with his speed) | a heavier boot than the player's, with a spur. Only the four nearest walking men are heard; a walk at 0.75 of a run's gain; never one file twice in a row for one man. Faded as a bullet's hit out to 14 m, then on down to nothing at 25 m: "a boot heard from 60 m would tell the player a man is near when none is" (Hank, SD) |
| `outlaw_fall`, `outlaw_fall_wood` (3 each) | his body meets the ground ('down') | started when the picture says he is down (0.45 to 0.66 s after the kill, each man his own way; 1.13 s when he goes off the hotel's roof), so the loudest moment is 0.03 s after; the second on boards. |
| `outlaw_fall_hard` (3) | his body meets the ground after a fall over an edge (`'down'` with the speed he lands at) | instead of `outlaw_fall`: a hard flat slap of the whole man. All of its gain at 7.7 m a second and more (the hotel's porch roof), 0.7 of it at 4.8, a straight line between. On boards `outlaw_fall_wood` plays under it (Hank, SD) |
| `outlaw_spotted`, `outlaw_alert` | `spotted`, `alert` | his shout, and a quiet "huh", from where he stands |
| `player_hurt` | `playerHurt` | at the ear, once a step of the game; as high as the shot on purpose |
| `player_died` | `died` | at the ear, instead of the hurt on the shot that kills: the hit, the breath, the body down at about a second |
| `outlaw_died` | `enemyDied` | instead of the hurt on the killing shot, not on top of it |
| `outlaw_fall` | when the picture says he is down | see the hits above; before 2026-12-24 a fixed 0.45 s |

The hits are loud on purpose (Hank, SD: 7 dB under the shot, a kill 5 dB under). If the guard pumps on them he
lowers them: for Robin's ear. In the six-shooter's folder there are also `revolver_shell` (one empty case landing,
six in order: an extra with no event): the game does not play it.

**The cylinder's spin** (`revolver_spin`, 2 files) is played since 2026-12-24 (Robin, in Virgil, AD's chat, of
two films of the reload's end: "2 like you said"): when the last round of a six-shooter's reload is counted, its
last and loudest click 0.176 s after the round's seat (Hank, SD's number; on the beat on the next small step).
Taken back if a shot breaks the reload off or the gun is put away. After it the gate, 0.16 s before the reload is
over, and the hammer as it is over, as before. Measured in the pane with the sound at nothing: from the last
seat, the spin at 0.18 s, the gun ready at 0.45 s; on the beat the spin on the first small step, the gate on the
second, the hammer on the third. **Not heard by anyone.**

The master guard against clipping sits higher and works more lightly than before (threshold -8 dB, 4 to 1), as
Hank, SD warned that his shots peak at -1 dBFS and the old setting would make the echo swell: mine, for Robin's ear.
**The street's air** (`assets/sound/wave-1-ambience/`, copied 2026-12-22 the same way, on Hank, SD's word). One
file, `street_golden`: 40 s, stereo, 450 KB, a dry wind that comes and goes, a sign creaking, a crow far off. It is
the air of a level at golden hour (Bitter Wells): played flat, looped end to start with no fade, from the level's
start, under everything, at his gain 0.048 (its loudest moment 32 dB under the shot). My wind plays for the moment
until its file is in, and on a level whose time of day has no bed (Lantern Gulch at night). The rule "the bed
`street_<time of day>` if there is one" is mine. **Hank, SD's own, not asked of Robin first** (Robin's rule in the
earlier games was to ask before making beds): it comes out if Robin does not want it.

Not in yet (Hank, SD, 2026-12-22): the repeater and the coach gun; a drink (he will ask Robin for a recording);
`secret` and `cleared`, which are small pieces of music and come with the music in its key; the gulch's air at
night; hay and plants of their own. A ball into the unseen wall round a
level is silent.

**The things that can be handled** (`assets/sound/wave-1-things/`, copied 2026-12-23 from
`Sound Director\out\wave-1-things\` whole but for the WAV masters, on Hank, SD's word; his commit 2ecfd63, and
again the same day after his second drop, 5ecc160).
Robin, 2026-12-23: "I want the enviroment to feel interactable". Twenty-one sounds, 53 OGG files, 419 KB; his
`NOTES.md` and `preview.mp3` (65 s) are in the folder. All **his choice** until Robin has heard it.

**The glass is real glass and the cart a real wheel** (his second drop). The first cut had all its glass from one
recording of a glass ball and a cart made of noise. Eight sounds are rebuilt from thirteen free recordings
(BigSoundBank, Joseph Sardin, CC0; Robin said yes to the download in Hank, SD's chat, 2026-12-23: "Yeah"; the
recordings themselves stay in his `sfx\ref`, the list is in the folder's `ref\README.md`): a bottle and a
drinking glass breaking, a window cracking and breaking, a bottle taken up, set down and landing whole, and the
cart's roll. The names and the number of files are the same, so no code changed; the gains in his json are new,
and each sound plays as loud against the shot as before. A bottle's break is 0.45 to 0.48 s now (it was 0.27 s),
so three lie over each other when six go in a second along a shelf. He picked the takes of glass by measure, not
by ear, and says so: if one of the three bottles sounds like a clank, Robin names it and he swaps it.

| The game's event | Sound (files) | How it is played |
| --- | --- | --- |
| `smash` of a bottle, a glass, a crate, a barrel, a chair | `smash_bottle` (3), `smash_glass` (3), `smash_crate` (3), `smash_barrel` (3), `smash_chair` (3) | placed where it happens (a reach of 16 m); after a shot, a moment later, as the hits are; the pieces landing are in the file |
| `crack`, and `smash` of a window | "The windows", below | |
| `lift` | `lift_bottle` (2) for a bottle or a glass, `lift_wood` (3) for the rest | at the ear; two of the three for wood have the man's grunt (if Robin finds it too much: play only the third) |
| `putDown` | `putdown_bottle` (2), `putdown_wood` (3) | at the ear; its loudest moment 0.06 s after the key |
| `throw` | `throw` (3) | at the ear: the effort, then the air |
| `noRoom` | `no_room` (2) | at the ear |
| `thud` | `thud_man` (2) on an outlaw; `thud_glass` (2) for a bottle landing whole; `thud_dirt` (3) on the ground, rock, stone and hay; `thud_boards` (3) on everything else | placed (14 m), louder the faster: min(1, 0.35 + speed / 9) |
| `thud` of a cart | `cart_stop` (2) | placed, at its full weight whatever the speed (the rules send it only above 0.8 m/s) |
| `cartStart` | `cart_start` (2) | placed at the cart |
| while a cart rolls | `cart_roll`, one file that runs end to start (4.8 s; a wheelbarrow and a hand truck laid together) | its gain times speed / 2.6; its speed of playing 0.8 at a crawl to 1.15 at full speed; fades of a tenth of a second; stopped half a second after no cart moves |
| each 0.85 m a cart rolls | `cart_knock` (3) | placed at the cart. Hank, SD offered one each 1.7 m if the new roll and the knocks are too busy together. Kept at 0.85 m (mine, by measure, not by ear): the loop has no bump of its own more than 6 dB over its level, and my knocks play 8 dB over its loudest bumps, so the knocks still carry the wheel's beat |

Run once in the browser with the sound on and its volume at nothing (2026-12-23): all 53 files load, every event
above and a cart starting, rolling, stopping and starting again: no errors. Run again after the second drop: the
eight rebuilt sounds load at their new gains, the cart's loop is 4.8 s, their events and a rolling cart run with
no errors. **Not heard by anyone.**

**The repeater, the coach gun, the sawn-off, the scoped rifle and the knife** (`assets/sound/wave-2-guns/`,
copied 2026-12-24 from `Sound Director\out\wave-2-guns\` whole but for the WAV masters; his third state of the
day, commit 3027d1a: 53 sounds, 119 files, 918 KB, the handling built again on Virgil, AD's finished clips and
seven sounds new since the first cut). Robin, 2026-12-24: "add more guns, like shotgun, sawn off shotgun, rifle, sniper
(aim with right click), knife (throw with right click)". **All Hank, SD's own, heard by nobody yet**;
`preview.mp3` in the folder is the 88 seconds to listen to. The game's `longrifle` is his `sniper` (`GUN` in
`src/audio/sound.js`).

| Event of the game | His sound | How it is played |
| --- | --- | --- |
| `shot` | `rifle_shot`, `shotgun_shot`, `sawnoff_shot`, `sniper_shot` (3 each); both barrels `shotgun_both`, `sawnoff_both` (2 each) instead of the one barrel's | flat at the ear, the echo in the file |
| after a repeater's shot | `rifle_lever_down`, `rifle_lever_up` (3 each) | their loudest moments on the two moments of Virgil, AD's clip `fire`: 0.165 s and 0.315 s after the shot (on the beat: the first and the second small step) |
| `enemyShot` | `<gun>_near`, `<gun>_far` | as the six-shooter's: near alone to 20 m, far alone from 60 m, one into the other between. Outlaws carry the six-shooter, the repeater and the coach gun |
| `dry` | `rifle_dry`, `shotgun_dry`, `sniper_dry`; the sawn-off's is the coach gun's | at once. Then, on the two rifles, what the hand does in Virgil, AD's clip `dry`: the lever let a third of the way down to look and shut again, one file for both moves (`rifle_dry_lever` (2), `sniper_dry_lever` (1)), its loudest moment on the clip's `shut`, 0.30 s after the click. It is heard only when he has no rounds left at all: with rounds, the reload starts by itself in the same moment and the lever's sound is taken back |
| `weapon` | `rifle_draw`, `shotgun_draw`, `sawnoff_draw`, `sniper_draw`, `knife_draw` | started as the gun comes up; its hammers are in the file. The knife's a moment later, so its loudest moment is the blade coming out of the leather (the clip's `draw.out`, 0.09 s) |
| `knifeThrown`, with a knife left | `knife_draw` | the next knife out of its leather: its loudest moment 0.39 s after the knife left the hand (the throw's clip is over, then `draw.out`); taken back if the knife is put away first |
| Mouse 2 pressed on a rifle | `rifle_aim` (2), `sniper_aim` | as the sights or the glass begin to come up. `sniper_breath` is not played (mine: an extra, left until Robin has heard the rest) |
| the repeater's reload | `rifle_start` at `reloadStart`; `rifle_round` (any of 4) for each round; `rifle_end` | `rifle_start` from the reload's first moment (its loudest moment is the clip's `ready`, 0.45 s in); the round's seat as the round is counted; `rifle_end` (the loading gate snapping shut, then the hand home on the wood; no lever, as the clip has it) with its loudest moment, the hand, as the rifle is ready; laid ahead from the rules' own count as the six-shooter's are |
| a reload in one move (`reloadStart` of the coach gun, the sawn-off, the scoped rifle) | open: `shotgun_open`, `sawnoff_open` (file k for k empties), `sniper_open`; in: `shotgun_shell` (file 1, and file 2 0.07 s after it when two go in), `sniper_round`; shut: `shotgun_shut`, `sawnoff_shut`, `sniper_shut`; the hammers: `shotgun_cock`, `sniper_cock` | laid whole when the reload starts, each sound's loudest moment on the moment of Virgil, AD's clip of that reload (`breakMoments` in `src/data/arms.js`, read from his data files; the picture plays the same clip): the coach gun open 0.15, shells 0.60 and 0.75 (one shell: 0.75), shut 1.05, hammers 1.25 of 1.50; the sawn-off 0.15, 0.45 and 0.60 (one: 0.60), 0.78, 0.95 of 1.20; the scoped rifle 0.20, 0.75, 1.05, 1.32 of 1.50. If the gun is put away first, what has not sounded is taken back |
| `swing` | `knife_slash` (3), `knife_throw` (3) | flat; the loudest moment where the blade passes (0.12 s after the press) or leaves the hand (0.15 s) |
| `slash` that lands on a man | `knife_cut` (3) | placed (12 m), with his own hurt or end on top |
| `slash` that lands on a wall | `knife_wall_wood` (3) on wood, a door, a plant; `knife_wall_stone` (3) on stone, rock, adobe and iron; `knife_stuck_dirt` at 0.6 of its gain on the ground, hay and cloth (mine) | placed at the hit (12 m), with `knife_slash` as always |
| `knifeHit` | `knife_stuck_man` (3); `knife_stuck_wood` (3) in wood, a door, a plant; `knife_stuck_dirt` (3) in the ground, hay and cloth; `knife_clatter` (3) when it does not stick | placed (12 m) |
| `enemyDied` with `unseen` (the knife ended him before he noticed, cut or thrown) | `outlaw_died_quiet` (3) instead of `outlaw_died` | placed at him: a grunt stopped short and his breath going out; `knife_cut` and `outlaw_fall` as always |
| `knifeFell` | `knife_clatter` at half its gain | placed (10 m); not when its ring off a wall was just heard; as the body lands when it drops out of a man going down |
| `pickup` of a knife | `pickup_knife` (2) | flat |

Measured in the pane (2026-12-24, `?vol=0&drive=1`, by `dev.heard`, with his models in): the repeater's lever at
0.17 and 0.32 s; the coach gun's reload sounds at 0.15, 0.61, 0.77, 1.07 and 1.28 s (its reload is 1.55 s off the
beat); the sawn-off's at 0.15, 0.44, 0.59, 0.77 and 0.94; the scoped rifle's at 0.20, 0.74, 1.04 and 1.31; every
draw, shot, both barrels, empty click, aim, cut and throw plays its own file; no errors. With the later cuts: each
rifle's lever 0.30 s after an empty click; the knife's draw at 0.09 s, and at 0.39 s after a throw; a cut on a
plank wall, a cut on the ground, a knife thrown into wood and taken back, and a man cut from behind going down
with `outlaw_died_quiet`, each its own file; a sound laid ahead is stopped when the knife is put away or a reload
starts (counted in the pane). **Not heard by anyone.**

## The horses' own sounds (`assets/sound/wave-1-horses`, Hank, SD, copied 2026-12-24 and 2026-12-26, his commits 13ce788 and 93e50ac)

Virgil, AD's horses say their own moments (`view.onHorse`, from his `herd.on`): `stamp` (a forefoot put down
hard, or lighter when he paws), `step` (a hoof set down), `snort`, `pull` (the rope and the rail take his
weight), `chew` and `drink` (he starts a bout at the hay or the trough), each with where, how strong (0 to 1)
and which horse. Each is told when it is seen (his commit 747dbb3: a fright's snort and pull come 0.2 to 0.4 s
after the shot, each horse in his own time), so the sound makes none wait. `sound.horse` gathers them for a frame and plays them
**Hank, SD's way**, each from the horse's own place and faded as an outlaw's step:

| The moment | The file | How |
| --- | --- | --- |
| `step` | `horse_step` (4) | its gain times (0.5 + 0.5 × strength); to nothing at 25 m; only for the three horses nearest the player |
| `stamp`, strength 1 | `horse_stamp` (3) | to nothing at 35 m; the nearest three only |
| `stamp`, strength 0.5 (he paws) | `horse_paw` (3) | to nothing at 25 m; the nearest three only |
| any of those three, the horse on boards | `horse_step_wood` (4), `horse_stamp_wood` (3), `horse_paw_wood` (3), since 2026-12-26 (56 KB; to listen: `preview-car.mp3`) | in place of the plain file, everything else the same. On boards: on a car of a train (the stock car's two horses), or where the floor under him is wood (the ray an outlaw's step uses). Nobody has heard them, and there is no real horse in them: his words |
| `pull` | `horse_pull` (3) | its gain times the strength; to nothing at 35 m; **only for the two tied horses nearest the player, and the same horse not again within 5 s** |
| `snort` | `horse_snort` (4) | its gain times the strength, to nothing at 35 m, only for the two horses nearest the player, the same horse not again within 5 s |
| `rear` (he truly comes up off his forefeet) | `horse_cry` (3) | as the snort |
| `chew`, `drink` | `horse_chew` (3), `horse_drink` (3) | to nothing at 12 m (mine) |

**Since 2026-12-28 the hooves, the snort, the cry, the chewing and the drinking are made from real recordings** (Robin,
2026-12-27, in Hank, SD's chat: "Download sounds you need"; BigSoundBank, CC0; the list is `ref/DOWNLOADS-2026-12-27.md` in the
folder). The rope is as before. The first try, for the record:

13 files, 82 KB. **A first try with no horse in it** (his words): the hooves are made from steps on dirt and
will be made again under the same names; a snort cannot be made without a horse. He found free recordings and
asked Robin for the download in his own chat; that yes is Robin's. The limits are his (his commits cc5ddca and
437c51c), set after the first count below; at most four of a kind in one frame is mine, on top. While a file has not loaded a hoof is a low thud of noise. A ball
into a horse sounds as a ball into cloth.

Measured with `?vol=0`: four tied horses and two loose, calm for 15 s: two stamps and two times pawing. One
shot beside four tied horses: the rope for the nearest two, started 0.35 and 0.38 s after the shot, then 49
hooves in 6 s; four more shots in the next 4 s bring the rope twice, not eight times. In Bitter Wells by the
saloon with an outlaw shooting at the player for 10 s: 88 hooves and the rope 4 times (before the limits: 210
and 8, which Hank, SD called too many); 52 hooves and the rope 4 times since Virgil, AD's motion holds a
frightened horse to one hoof in 0.9 s. **Nobody has heard it in the game.**

## The hanging signs (`assets/sound/wave-1-signs`, Hank, SD, copied 2026-12-24, his commit 5c935fa)

Virgil, AD's hanging signs say two moments (`view.onSign`, from his `boards.on`): `creak` (the wind, or the
swing after a hit; he tells it only within 9 m and at most once in 1.6 s a sign; strength by how far it swings)
and `clang` (the player's ball strikes it; strength 0.1 to 1 by how low on the board). `sound.sign` plays
them from the sign's place:

| The moment | The file | How |
| --- | --- | --- |
| `creak` | `sign_creak` (4, gain 0.101) | its gain times (0.3 + 0.7 × strength), his, so the wind's lightest is not lost; to nothing at 14 m (mine); never the same file twice running |
| `clang` | `sign_clang` (3, gain 0.324, 0.65 to 0.71 s) | its gain times (0.4 + 0.6 × strength); started a moment after the shot, as a bullet's hit (his: the gun covers it at the shot itself); to nothing at 45 m (mine) |

7 files, 56 KB. The clang was made again the same day (his commit 3959050): laid on the film beside the
player's own shot, the first one was covered by the gun and gone after a third of a second; this one keeps the
knock and lets the iron ring for two thirds of a second. One clang serves every board and one creak the wind
and the swing (his calls). The street's bed
has a far sign creaking in it three times in its 40 s; he keeps it as the sign down the street and takes it
out if Robin hears a creak where no sign moves. While a file has not loaded a clang is a short ring of two
tones and a creak a quiet hinge of one, made in the browser. Counted with `?vol=0`: one ball into the
saloon's mug from 7 m gives `sign_clang` and then five times `sign_creak` in the next 10 s. Nobody has heard it
in the game.

## The town's small things (`assets/sound/wave-1-land`, Hank, SD, copied 2026-12-24, his commits dd33524 and ac0d918)

Virgil, AD's small things and plants say their moments (`view.onSmall(what, at, strength, by)`; `by` is
`'shot'` for the player's own ball, `'outlaw'` for an outlaw's, nothing when he ran into it or the wind did
it). `sound.small` plays them from the thing's place. How each is played is Hank, SD's, but where marked mine:

| The moment | The file | How |
| --- | --- | --- |
| `pot`: a clay pot breaks | `smash_pot` (3, gain 0.61, 0.54 to 0.69 s) | as the other things that break (all of it near, a quarter far off); its gain times the pot's size, kept between 0.6 and 1.2 |
| `pumpkin`: it bursts | `smash_pumpkin` (2, gain 0.531) | the same, without the size |
| `flap`: a sheet snaps in the wind (told only within 14 m, every 2.5 to 7 s a sheet) | `washing_flap` (4, gain 0.282) | a small sound, to nothing at 20 m; its gain times (0.3 + 0.7 × strength); the nearest two lines only |
| `jar`: the one water jar breaks | `smash_jar` (2, gain 0.525, 0.7 s) | as a pot, at a big pot's strength (1.2) |
| `bush`: a ball or he goes through a bush | `bush_shake` (4, gain 0.133, feet in dry leaves since 2026-12-28) | a small sound, to nothing at 25 m; its gain times (0.3 + 0.7 × strength); not twice within a fifth of a second (mine; it was a quarter, which dropped the second bush of a run: Virgil, AD tells two no closer than 0.22 s, and Hank, SD found the pair in his film 0.233 s apart). **A stand-in of his, made without leaves**: a real one comes under the same name after Robin's yes to a download |
| `mill`: the windmill has turned once (told within 25 m, every 3 to 6 s) | `mill_creak` (3, gain 0.182, 0.9 s) | a small sound, to nothing at 35 m, so the first creak he hears is already a sound; its gain times (0.3 + 0.7 × strength); started at the moment |
| `tin`: a can of flowers goes over | `tin_over` (2, gain 0.168, 0.6 s) | as a thing that breaks, at 0.7 (mine); none stands in the town yet |
| `hens`: they scatter | `hens_scatter` (3, gain 0.174), real hens since 2026-12-28 | a small sound, to nothing at 30 m; its gain times (0.4 + 0.6 × strength); not twice within 1.5 s (mine) |

**Broken by the player's own ball, a thing waits the 0.15 s clear of his gun**, as every hit; run into, or by an
outlaw's ball, it sounds at once (his). 20 files, 163 KB.
Counted with `?vol=0`: a pot shot from 4 m gives `smash_pot` 0.15 s after the shot; two pots run into, at
once; five flaps in 20 s beside a line and none in the street; the hens told once at a shot 10 m off;
`mill_creak` four times in 15 s beside the mill; `bush_shake` three times in 4 s walking through the brush, at
once, and 0.15 s after a shot into it; `smash_jar` at once when the jar is run into. Nobody has heard it in
the game.

## The train (`assets/sound/wave-3-train`, Hank, SD, copied 2026-12-26, his commits 492f07b and 4f4c166)

For Robin's train level (2026-12-26). **A first try, made without a recording of a train**, and nobody has heard
it: his words. Eighteen files, 1.1 MB (seven of them, 98 KB, for the train of eleven cars: the glasses, the
plates, the piano; to listen: `preview-cars.mp3`). His notes: `assets/sound/wave-3-train/NOTES.md`; to listen:
`preview-ride.mp3` (a ride from the caboose to the engine at the game's own levels) and `preview-each.mp3`
beside it. Played by `rails` in `src/audio/sound.js`, once a frame while a train's level runs. How loud each
is where: his numbers, taken as he gave them.

| Key | What | How the game plays it |
| --- | --- | --- |
| `train_bed` | the car's rumble with the wheels on the rail joints, a loop of 38.4 s with two sides | the whole level, not placed, at its gain (0.18) |
| `train_wind` | the wind in the open, a loop of 36 s with two sides | its gain (0.15) × (0.08 + 0.92 × open). "Open" goes softly from 0 to 1: a ray straight up from the eye finds a roof or does not |
| `train_engine` | the engine working, a loop of 4.8 s | from the engine's stack: its gain (0.168) × 1 / (1 + (d / 36)²) × (0.6 + 0.4 × open), a little to the side it is on. The reach is 36 m since the train is 163 m long (his number; 18 for the first train) |
| `train_whistle` | three | file 1, the long blast, 1.5 s into the level; then file 2 or 3 every 40 to 70 s; from the engine with a reach of 60 m, never under 0.3 of its gain |
| `fell_off` | two | a man comes down on the land. The player's at the ear; an outlaw's from where he came down (reach 16, 0.25 + 0.75 k) |
| `coupling` | three | his boot on the iron plate between two cars: within 0.3 m of the middle of a gap, on the deck, once in 1.5 s |
| (the express car's cage) | the jail's `cell_open`, `cell_close`, `cell_locked` | its door is a door of iron bars, so it sounds as the cells in Bitter Wells do; no new file (Hank, SD's call) |
| `car_rattle` | the glasses and bottles on a laid table or behind the bar, a loop of 4.8 s on the wheels' clock | one loop, started and bent with the bed and the engine; heard from the nearest of the dining car's tables and three places along the saloon car's bar (a plan's `rattle`), its gain (0.056) × k with a reach of 4 m, and only under a roof (× (1 − open)) |
| `smash_plate` | three | a plate breaks (`smash` with the kind `plate`): played as a bottle is, from its place, after the player's own shot |
| `piano_hit` | three | a ball meets the saloon car's piano (the plan's `piano` box): from the piano, reach 16, once in 0.2 s, in place of the ball's knock on wood. Hank, SD doubts this one himself: its wires are made of tones, no recording of a piano was to be had |

**One clock.** His wheels keep the music's time: a rail is 7.8 m (the level's `train.rail`), so a joint passes
every 0.6 s, one beat at 100 a minute, and the bed's first clack is at its very start. The bed and the engine are
started where the game's own clock says they should be (the same zero as the drum of the beat test), so the clack
falls on the drum's beats and on the small dip the picture gives at a joint. When the game's clock slips against
the sound's (it holds a moment at a kill) the two loops run up to 3 in 100 slower or faster until they are in
step; after a pause they start again in step. No `car_door` (his call): a car's door is the houses'.

**The wheels keep the song's time** (since 2026-12-28; Hank, SD's advice of 2026-12-26, taken). A song is never made slower
or faster. The Noon Train's goes at 100, a beat every 0.6 s: it begins as a wheel meets a joint, and from then on the wheels
and the engine go by the song and not by the game's clock, which falls behind at every kill. The picture's small dip at a
joint goes with the wheels (`sound.joint()`, `view.setJoint`). Without a song (the slider at nothing before the level began)
they go by the game's clock as before. Read off in the running game: after eight kills and a pause the wheels were still on the
song's beat to the thousandth of a second.

**The first load**: the train's four long loops (the bed, the wind, the engine, the rattle: 0.95 MB) are the
train level's own since 2026-12-27 and are fetched when it starts (the level's `sounds` names them one by one,
as `wave-3-train/train_bed`). The rest of the set stays in the first load, because other places use it (a
plate breaking, a fall). The first load is 15.36 MB (`docs/platform.md`). The sound's files come in after
the game has started and hold no level up (mine).

Not heard by anyone. Checked in the pane with the sound running silent: the three loops start once as the level
does, the long whistle at 1.5 s, the plate between the caboose and the box car, a fall; no error. A song for the
level: three versions are being written by Hank, SD; none in the game.

## The hotel in the mountains (`assets/sound/wave-4-hotel/`, Hank, SD, copied 2026-12-27 from his `out\wave-4-hotel`, his commit 03d97fa)

Asked on 2026-12-26 after Robin's "a massive hotel in the mountains" and "It should feel immersive". Eighteen
OGG files, 402 KB; his `NOTES.md` in the folder has every gain, the table of who plays what where, the origins
(all CC0, nothing downloaded) and what he doubts (the fountain and the drips). **Nobody has heard any of it.**

How the game plays it (`peaks` in `src/audio/sound.js`, once a frame on a level that has `air`):

- **Every part of the level has its own air.** Four beds run all the while and only their loudness moves, each
  gliding over about a second and a half: `wind_mountain` (open ground 1, the cleft and the slot 0.4, the bridge
  1.4, under a roof 0.06), `wind_slot` (the cleft and the slot only, gone at the ledge where the hotel is first
  seen), `hotel_hush` (under a roof 1, the cellar 0.6), `tunnel_air` (a tunnel or a shaft; at the window in the
  cliff the mountain's wind comes in). His numbers, his table.
- **Where he stands** is told from the level's `air` (`src/data/levels/canyon-queen.js`, mine): under the mesa's
  top inside the hotel's walls is the cellar, elsewhere a tunnel; else a ray up from the eye finds a roof within
  16 m or does not (as on the train); else the rects of the cleft and slot, and of the bridge; else open ground.
- **A bed has one side and is 12 to 16 s** (his choice, to save weight): the game plays two copies at once, one
  to the left at its own speed, one to the right started half the loop in and 6 in 100 slower.
- `wind_gust`: on the bridge, and on open ground that is not in the level's `calm` rects (the mesa more than 5 m
  from a rim): one every 5 to 11 s, from one side, at 0.6 to 1.0.
- `fountain`: placed at the fountain, reach 5 m; through a wall a quarter (mine), under the ground nothing.
- `clock_tick`: placed at the long-case clock in the lobby (`src/data/grand.js` stands one against the east
  wall, mine), reach 7 m, only under the hotel's roof.
- `secret_stone`, `secret_wood`: a door of kind "secret", opening and closing, by its look.
- `fell_canyon_own`: started the moment he is in the air with nothing under him down to the low line (from the
  mesa that is 1.3 s before the try ends, the length of the sound). No body lands: `fell_off` and
  `player_died` are not played for a fall on such a level. `fell_canyon`: an outlaw's fall, from where he went
  over, reach 30 m, never under 0.3. It starts when he passes the low line, not as he leaves the edge.
- No street's air is played on this level (`ambience` is told the level has its own).

Checked in the pane with the sound running silent (`?drive=1&vol=0`): all six loops start (the 16 kHz files
decode), the air named for fourteen places is the right one, gusts come, a wine rack and the loose stones play
their own sounds, the player's fall plays once and nothing else. Not heard by anyone. Open: a song (three
versions, his, waiting for a playback device).

**The works of the house, since 2026-12-28** (four sounds I asked for on 2026-12-27; how loud where is Hank, SD's). The level's `air` says where:
`engine` (`hotel_engine`, reach 4 m, a third of it with a wall between), `pond` (`garden_pond`, reach 2.5 m, a quarter through a
wall), `hearths` (one `hearth_fire`, at the hearth nearest to him, reach 2.5 m, a quarter through a wall or a floor), `billiard`
(the table's box: `billiard_balls` on top of the hit when a ball strikes it or a thing lands on it; elsewhere the table is a thing, and its `worn` does it).
A test holds that each is heard in its own room with nothing between.

## The lake (`assets/sound/wave-5-lake/`, Hank, SD, copied 2026-12-27 from his `out\wave-5-lake`)

Thirteen sounds in 32 files, 0.42 MB. **This set is the level's own**: the level names it (`sounds:
['wave-5-lake']`) and it is fetched when the level starts, not with the first load (`loadSet` in
`src/audio/sound.js`; each sound knows its set from its folder). Any level may name sets this way, or single
sounds of a set (`set/sound`). Since 2026-12-27 the hotel's set (`wave-4-hotel`, 0.41 MB) is the hotel
level's own too; the lake names it as well, for the bottle rack's sound. Until a file
is in, nothing or a stand-in of noise plays.

- `lake_bed`: the still lake, played twice (one copy to each side, as the hotel's beds). Full within about nine
  metres of open water and in it, 0.6 of that further inland, 0.15 under a roof. Looked at twice a second.
- `lake_bird`: one of four every 6 to 14 s, two thirds to one side, at 0.5 to 1 of its gain; 0.3 under a roof.
- `step_water` for a footstep with `mat: 'water'`; `step_bridge` for a step on wood with nothing under it down
  to the lake (the trestle, the covered bridge, the jetties, the pier); `swim_stroke` on `stroke`; `splash_in`
  on `splash`, 0.5 to 1 by his speed; `ball_water` where a ball strikes the water, as late as the other hits.
- Placed by the level's `ear`: `water_wheel` at the wheel (reach 6 m), `steam_engine` at the engine house
  (reach 6 m, a third of it with a wall between), `copper_boil` at the copper nearest to him (reach 4 m),
  `steam_off` above the brewhouse every 9 to 20 s (reach 12 m).
- Not used: `barrel_roll`, `barrel_set` (barrels do not roll in the rules). No outlaw wades, so the placed
  `step_water` and `splash_in` for an outlaw are never asked for.
- No street's air is played on this level.

Checked in the pane with the sound running silent (`?drive=1&vol=0`, `dev.heard`): the set is fetched at the
level's start, the four loops start, a bird and the steam come, and walking the trestle, wading the ford,
jumping off a jetty, swimming and a shot into the water each start the right file. Not heard by anyone. Open:
his three morning songs wait for Robin's pick.

## Stand-ins made in code by Wade, GD (`src/audio/sound.js`)

Every sound still has its stand-in of noise and tones made in the browser, one small function per event of the
game, by the names in `docs/sound-demands.md`; it plays when Hank, SD's file is not in or has not loaded. What is
heard as a stand-in today: a drink, the secret, and the wind at night. Nobody has judged them by ear: the AI tests with `?mute=1`, or with `?vol=0`
when the sound's own code is to run. No music.

**The houses with rooms** keep their stand-ins under Hank, SD's files (below): a rung is a soft knock made in code,
a cell's door and a hatch sound as a door. Furniture breaks with a crate's sound.

**The things that can be handled** keep their stand-ins of 2026-12-23 under Hank, SD's files (above), one per
event; each is heard only while his file has not loaded.

**The train** keeps its stand-ins of 2026-12-26 under Hank, SD's files (above), heard only until his have loaded:
a low rumble, wind in the open, the engine's hiss with a beat on it, knocks at every rail joint laid by the game's
own clock, a whistle of three tones, a knock on the plate between cars and a thump with gravel for a fall. The
level plays no street's air.

## The drum of the beat test (a stand-in for the music)

With the beat test on (the B key; `docs/state/rules.md`) a plain drum plays at 100 beats a minute: a low drum on
beats 1 and 3, a rim on 2 and 4, a soft tick on every small step (0.15 s). It runs on the game's own clock, so a
pause holds the drum and a step of the game is a step of the drum; its hits are laid 0.14 s ahead on the sound's
clock. The small sounds of the guns (the hammer, the lever, a round going in, the gate, the gun coming up) are then
laid so that their loudest moment lands on the drum's nearest step: never more than half a step (0.075 s) sooner or
later, never before now, and counted in the game's own steps so the sound and the rules agree to the step. A shot,
an empty click and what the hand starts (the gate opening) are never moved (Hank, SD, 2026-12-22). The six-shooter's
reload is laid ahead with the drum off too (`ahead` in `src/audio/sound.js`, by `landsOn` in `src/sim/weapons.js`):
the picture starts Virgil, AD's clips by the same count, so a round is seen and heard to seat as it is counted
(Wade, GD, 2026-12-22; Hank, SD agrees the same day: the seat is the sound, and `revolver_cock` always means
"ready", after a shot and after a reload). Not made: a sound for the left hand on the hammer, 0.07 s after each
fanned shot; Hank, SD makes it only if Robin misses it. On the beat the hammer comes back two steps after a careful shot (Hank, SD, 2026-12-22), the lever works on
steps 1 and 2, the coach gun opens on step 1 and takes its shells on steps 3 and 5 of its ten. Checked by the
numbers (where each sound was laid, with a clock of the test's own); nobody has heard it. **With the test on no song plays**
(mine, 2026-12-28): the songs go at 100 to 120 and only the Noon Train's at the drum's 100. Whether the test stays is Robin's to say.

## Under the gun: what the player's own ball causes waits 0.15 s (Hank, SD, 2026-12-24)

Hank, SD laid each hit beside the six-shooter as the game plays it (his `tools\under-shot.js`, the table in his
`out\under-the-gun\NOTES.md`). At 8 m a ball into wood, stone or the ground was heard for 0.025 s of its 0.12
to 0.23 s, a ball into cloth not at all, a cracked pane and a head hit he lives through hardly. So **everything
the player's own ball causes starts no sooner than 0.15 s after his shot** (`HOLD` in `src/audio/sound.js`):
a ball into the world, a thing it breaks or cracks, a man hurt or killed with the head's sounds, a sign's
clang. Past 37 m the flight's own wait is longer and nothing changes. One rule for all of it, so the sounds
keep their order. An outlaw's ball, a knife and a thrown thing are as they were: there is no gun at the ear.
Under the repeater the gun covers for 0.7 s and under the scoped rifle 1.2 s: a near hit stays lost there.

**The head's sounds now start with the hurt or the death** (his ask): they began at the shot itself while the
hurt waited for the flight. The rain keeps its own landing, counted from that start.

The number is his and **Robin judges it by ear**: `?hold=0` on the page's address plays every hit at once, as
it was. If 0.15 s sounds late, his other way is to leave the start and make the hits last, as the sign's ring.
Counted with `?vol=0` at 5 and 8 m: `bullet_wood` 0.15 s after the shot (0.02 with `?hold=0`); `outlaw_died`
and `outlaw_head_burst` together at 0.15 s (0.04), the rain 1.0 s after (0.88). Nobody has heard it.

## How a real sound goes in

A file from `Sound Director\out\<name>\` is copied whole into `assets/sound/<name>/`, loaded once at the start, and
its event's function in `sound.js` plays it instead of the tones. Budgets in `docs/sound-demands.md`: OGG Vorbis
48 kHz, effects mono under 60 KB with 2 to 4 variations and a far version of each gun, music loops under 2.5 MB.

## What takes a ball, and what falls (`assets/sound/wave-6-things/`, Hank, SD, copied whole 2026-12-28 from his `out\wave-6-things`, without the WAV masters and the MP3)

In the first load (107 KB). 15 files, three each.

| The game's event | The file | How |
| --- | --- | --- |
| `worn`, by a ball (his or an outlaw's), a thing of wood | `worn_wood` | in place of `bullet_wood`, at the thing, a moment after the shot as every hit |
| `worn`, a thing of cloth, a seat, a sofa, an easy chair, a heap of baggage | `worn_cloth` | in place of the wood hit |
| `thud`, a spittoon or a pot | `thud_metal` | with the speed factor, on any ground; on a man it is `thud_man` |
| `thud`, a suitcase, a trunk, a hatbox | `thud_case` | the same |
| `smash` of a lamp; a lamp on a ball's way in Virgil, AD's rooms, a lantern | `smash_lamp` | in place of `smash_glass` |

A bucket lands as wood: it is drawn of boards (mine). The knife and the axe keep their own hits. Dark wood was heard as
ground until 2026-12-28; now it is wood. A ball into iron (a stove, a boiler, the
train's plates, a spittoon) has `bullet_iron` (3, in `wave-1-hits`; "Stove", Robin, 2026-12-28, in Hank, SD's chat: it stays) since the same day; until then it was heard as ground.

## The circus (`assets/sound/wave-7-circus/`, Hank, SD, copied 2026-12-27 from his `out\wave-7-circus`, his commits 92c4c09 and 3e28d22, without the WAV masters)

13 files, 0.22 MB. The level names the set (`sounds: ['wave-7-circus']`), so it is fetched when the level starts. All eight
were started by name in the pane with the sound running silent (`dev.heard`); nobody has heard them. Placed by the level's `ear`: `carousel` (reach
7 m), `wheel_creak` at the big wheel's axle (9 m), `clockwork` at the nearest of four machines (5 m); `canvas` twice,
one copy to each side, inside the big tent only. `paper_hit` for a ball through card, half as loud through canvas,
and at most one in 0.03 s; `target_down` for a gallery's target; `card_up` as a man of card starts to rise;
`gallery_won` 0.35 s after the last target.

**The barrel organ** plays The card parade from the carousel (`assets/sound/circus-organ/`, Hank, SD's `out\music\circus-organ-b`, copied
2026-12-27; Robin's pick of three, 2026-12-27: "use the card parade tune for the circus"). One loop of 57.6 s, 226 KB, fetched with the level;
`circus-organ.json` is Wade, GD's. Hank, SD's numbers: gain 0.3, reach 20 m, never under 0.12 of its gain, a low-pass from 8 kHz beside it to
2.5 kHz at 60 m. Mine: under another roof than the carousel's own it is half as loud and duller. The crooked house has no roof in the
rules, so the level's `ear.indoors` gives its outline. It is in the world, so "how loud the place is" in Settings turns it down with the
rest. **Since the circus has its song (2026-12-28) the organ is gone 20 m out** ("The songs", below). Read off in the running game (its own
gain): 5 m from the carousel 0.28, 9 m 0.25, 14.5 m 0.10, 18.5 m 0.02, from 20 m nothing; with no song 0.09 at 30 m.

## A gold star, the end of a level, a hidden place (`assets/sound/wave-8-stings/`, Hank, SD, copied 2026-12-27 from his `out\wave-8-stings`, his commits bbd8242 and a492c6c)

A guitar's strings struck up and a small bell; 4 files, 59 KB, in the first load. `star` file 1 for the first star, file 2 for
the second, `star_last` for the third (each a step of the chord higher, the last one home); `cleared` 0.75 s after the
event, one beat after the last star, and it rings on under the page of numbers. `secret` (12 KB, the same day) as he steps
into a hidden place: the stars' strings, more than an octave lower, and no end to it. All at the ear. Started by name in
the pane; nobody has heard them. Robin's ear: a find or a jingle? Is the end enough for a boss killed?

## The six wanted men (`assets/sound/wave-9-bosses/`, Hank, SD, copied 2026-12-27 from his `out\wave-9-bosses`, his commit dbebe3e)

Every man has his own: the clown's laugh, dynamite's fuse and blast, steam, the sabre, the cask, the mallet, a bugle for Rook's guards.
161 KB, each fetched only with its level (the level's `sounds`). **A sound can move now** (`carry`, `follow`, `carryStop` in
`src/audio/sound.js`): the laugh goes with the clown from room to room, the fuse with the stick. `boss_snuff` 0.3 s after the shot that puts a lamp
out. Started in the pane without an error; **nobody has heard them**. For Robin's ear: is the clown funny or creepy, and does his laugh
tire; is the dynamite big enough; a bugle or a whistle for Rook. The blast is made from a recording of the National Park Service, who ask to be
named if there is a page of thanks.

## Five weapons more, a man off his feet, a weapon found (`assets/sound/wave-10-weapons/`, Hank, SD, copied 2026-12-27 from his `out\wave-10-weapons`, his commits 0694a99 and 7a6d956)

427 KB, none of it in the first load: a weapon's sounds are fetched when it is in the belt or lies in the level (`WITH`, `weaponsOwn` in `src/audio/sound.js`), and
dynamite brings Varn's fuse and blast along. His table in `NOTES.md` is followed as written. Mine: the pair's right hand is the six-shooter's own shot a
quarter to the right; a man off his feet also gets the fall, 0.2 s after his breath; the barrel against wood is `thud_boards`, against stone
his `heavy_stone`. Started by name in the pane, every one; **nobody has heard them**. For Robin's
ear: is the heavy revolver heavy enough, do two guns sound like two, is the lasso a rope or only air. The cannon in the heavy shot is a
recording of the US National Park Service, to be named if there is a page of thanks.

## His ranch (`assets/sound/wave-11-ranch/`, Hank, SD, copied 2026-12-27 from his `out\wave-11-ranch`, his commit 0694a99)

**Hay under him, and the barn** (2026-12-27, Hank, SD's second drop, his commit 4b9b67c, the set now 420 KB): `land_hay` for a jump into hay, `step_hay` for a step in it, in every level that has
hay (fetched where `world.boxes` has some; my bush over a soft landing only until the file is read). In the barn (`yard.barn` in `src/data/ranch.js`: its box, the owl, the cat) the wind goes down
to 0.35; `barn_creak` up in the roof every 15 to 40 s and 0.3 s after he lands on a loft, `barn_owl` every 40 to 90 s, `barn_cat` as a loop within 5 m of the cat. The hens are heard at one
of three places by turns: the coop and the two yards where Virgil, AD's walk. The windmill turns with `mill_creak`, as in Bitter Wells.

Fetched with the ranch: the wind in the grass with a cricket in it (all the time), the hens (one every 5 to 14 s), his knuckle on the board when he
picks a job. The horses are heard as everywhere. Its song: "The songs", below.

## The town in the snow (`assets/sound/wave-11-snow/`, Hank, SD, copied 2026-12-27 from his `out\wave-11-snow`, his commit f2f841d, without the WAV masters and the ride's MP3)

1.1 MB, fetched with the level. The thick of the cloud, the wind over it, the cable cart (start, towers, brake off, stop), steps in snow, the bell, the slide, the traps, the ice
axe, the trapper gone in the snow. **The ore cart**: `ore_bed` and `ore_rock` are the same wheels in the open and between rock walls, always at one rate, so the one is
faded into the other at the mouth; `ore_joint` every 4 m; `ore_brake` from the metre it begins to brake; `ore_stop` at the timber. `hall_bed` is the air in the mountain.
**Abel Marten's rifle** (2026-12-27, mine): his shot is the rifle's (`weapon` in his `shot`, `src/data/bosses.js`), and his loading is three of Hank, SD's rifle files on the moments
of his own move: `rifle_lever_down` at 0.29 s, `rifle_round` at 1.05, `rifle_lever_up` at 1.36 (the boss event `load`).
**Up the ice** (2026-12-27, mine, after Virgil, AD's note) no ladder is heard: each hand sounds on the frame it bites (`iceAxe`, `iceSpike` in `SMALL`), Hank, SD's `axe_ice` for the axe and his
`spike_ice` for the spike in his left, both at 0.7. Down the ice the two in turn, softer and lower (0.36, rate 0.9), one for about every 0.7 m.
Which of the two is heard goes by the level's `land.caves` (`hall: true`: the walls are far off). Its song:
"The songs", below.

## The show in the great tent (`assets/sound/wave-12-show/`, Hank, SD, copied whole 2026-12-28 from his `out\wave-12-show`, his commit 1814667, without the WAV masters and the MP3)

586 KB, fetched with the circus. The level's `ear.grand` is the tent's outline. In it: `tent_air`, and `crowd_bed` (outside duller and at a fifth, gone 20 m off; it goes down to a
third while something is loud); `ring_fire` at the two nearest burning rings; `winch` while the swings come down and `winch_stop` after; `swing_air` with the swing's speed.
Once: `show_rope`, `crowd_cheer` 2.2 s after it, `ring_light`, `swing_take`, `swing_creak` (files 1 and 3 out, 2 and 4 back), `swing_let`, `net_catch`, `ring_burn`, `crowd_gasp` in the leap,
`act_drum` and `crowd_clap` when he is over (the second time the clapping only, at half), `crowd_ooh` only while no outlaw sees him. Read in the running game's log at no
volume on 2026-12-28; nobody has heard them there.

After Hank, SD read the wiring (2026-12-28): the rules tell 0.56 s ahead that he will pass the lowest point (`trapeze`, `low`, `in`), so the creak's loudest moment lands on it and the
"ooh" 0.24 s after; a new swing begins with file 1; the first ring catches 0.65 s after the rope, on the catch in `show_rope`, and the three `ring_light` go in order, climbing.

**The acts (`assets/sound/wave-14-acts/`, copied whole the same day, his commit c63dac3; 95 KB, with this level).** The curtain has `curtain_up` in place of a
door's sound, at its full gain (made as heard from the band's balcony; since 2026-12-30 its rope hangs beside it and he stands three metres off: Hank, SD is told). Each of the three white horses has her own `mare_canter`,
placed at her, reach 7 m, nothing from 25 m on or outside the tent, begun where her stride is: the picture and the ear read the
same numbers (`ACTS` in `src/data/show.js`; a test holds them to Virgil, AD's builder), by the picture's clock, which `sound.clock` is
given. A loop more than 0.1 s off is begun again while she is far away. `lion_growl`: one for both lions every 9 to 18 s, from the
nearest within 25 m, loudest 0.70 s after he begins to crouch, none in the first 8 s after the rope. The clown's laugh after
the rope never played until 2026-12-28 (it looked for a mark no man has); now it does, 5.2 s
after, when the cheer has died down (Robin, 2026-12-28, in Hank, SD's chat: "let him laugh after the cheer"), and until 7.6 s no "ooh" and a low murmur.
Not made: the lion's paws as he lands (19 KB of the level's budget are left).

## A longer first level (`assets/sound/wave-13-wells/`, Hank, SD, copied the same way the same day)

261 KB. `church_air` and `court_air` in the outlines of `ear`, `well_drop` at the nearest well; `gate_open` and `gate_close` for every wide gate (its leaves take 1.8 s and 1 s to match). In the
first load (43 KB): `part_done` when a part of a level is done, `star_shot` and `star_land` for a star shot off its string; all three in the song's key.

## The mine and the iron lever (`assets/sound/wave-15-mine/`, Hank, SD, copied whole 2026-12-28, his commit 3d276ac)

123 KB, none in the first load. `mine_air` (a loop played twice) inside a level's `ear.mine` ([west, north, east, south], open to the south and the north): nothing at the
mouth, all of it 8 m in; the night outside goes the other way and the song steps back to half (`back` in `src/audio/music.js`). `rock_fall` in the same instant as
`boss_blast`, when rock that has come down (`fall: true`) goes. `lever_throw` on every pull with the sound
`lever`; the bar in the picture swings by its own time (0.33 s is where the iron meets). The wide gates' own sound is now in the train, the gulch, the lake and Silver
Stair too. `church_air` and `hall_bed` were copied again: the small step in their loops is gone. Checked in the pane by `dev.heard`; heard by nobody.

## The ways that open (`assets/sound/wave-16-ways/`, Hank, SD, copied whole 2026-12-28, his commit 0a5faa7)

92 KB, fetched by name by the level that needs it, none in the first load.

- **When a gate begins is the rules' to say** (`begins` in `src/sim/doors.js`): the `door` event carries `wait`, the seconds until it moves. 0.5 s after a
  key, `after` in the level's data after a lever or a bolt (0.34 s a bolt, 5 s the loft's gate), nothing otherwise. The sound starts then, the
  picture's leaves start then, and until then the gate stands in the way. A house's door swings at once and only its sound waits.
- **`engine_start`** (Amber Lake): `ear.starts` names the lever; until it is thrown the engine is silent. Start and loop go through the same place in the
  room (reach 6 m, a third through a wall), the loop begins at 5.000 s. Gains 0.485 and 0.214 belong together. If he gets up after that, the loop alone runs.
- **`gate_chains`** (`loft-gate`, 25 m) and **`cab_doors`** (`cab-gate`, 20 m): a gate's own sound for opening is `sound` in its data; it is followed
  while he walks. Shut again, the cab sounds as `gate_close`.
- **`bolt_draw`**: a pull with the sound `bolt`. **`page_turn`**: the guest book. **`drift_go`**: a gate with `fall: 'snow'`, 25 m, never under 0.35.

A test holds every level to fetching what its gates and levers sound like (`test/music.test.js`). Checked in the pane by `dev.heard`; heard by nobody.

## Digging and climbing over (`assets/sound/wave-17-dig-climb/`, Hank, SD, copied whole 2026-12-28 from his commit 27e6a5e, without the WAV masters and the MP3)

40 KB. **`dug`** (4 files, gain 0.569): the ice axe into a drift, from the `slash` event when it struck `snow`; fetched by Silver Stair alone. With the fourth blow `drift_go` sounds in the same instant.
**`over`** (3 files, gain 0.17, 0.44 s): he heaves himself over a rail, at the ear, on the event `over`; in the first load (17 KB). Heard by nobody yet. For Robin's ear: is the blow snow, and does he tire of the breath in the climb?

## The graveyard (`assets/sound/wave-19-all-souls/`, Hank, SD, copied whole 2026-12-28 from his commit a64b210, without the WAV masters and the MP3)

1.3 MB, fetched by its own level alone. A level says where it all lies (`ear.graves`), read by `graves()` in `src/audio/sound.js`.

- **Four airs**, one at a time by where he stands (`ward()`): `graves_air` on the hill, `cata_air` in the crypts and in Pell's hall (a creak there must be a lid), `deep_air` below, `nave_air` in the church. On the hill now and then `crow_far` and `gate_far`, below `stone_shift` and `chain_far`.
- **The organ** (`organ_loft`: Evensong's tune since 2026-12-29) plays till the organist falls, and never where a song does: thin and far off on the road until the gates have shut, from the great stair up to the terrace through the wall and dull, on the long stair, whole in the church. Then `organ_stop`, and the great bell. The turnkey is heard by his keys (`keys_ring`) before he is seen.
- **The frights** by their own names (`fright_*`); `grave_rise` for a man who gets up, `lantern_on` and `_off`, `lid_drag`, `oil_throw`, `_break`, `_burn`, `_out`.
- **Lazarus Pell**: `coffin_slam`, then `coffin_open` **from its own place all round him** (the one sound in the game that tells behind from before: headphones), `pell_step`, `pell_dark`.
- **Three songs**, by the same places: "The songs", below.
- Taken again 2026-12-29 from his commit 777094c: `nave_air`, `organ_loft`, `organ_stop` in a room of timber, for Robin's crooked church.

All but `keys_ring` were seen to start in the running game (`dev.heard`); nobody has listened to them.

## The town under the dam (`assets/sound/wave-18-low-water/`, Hank, SD, copied whole 2026-12-28 from his commit f7af96f, without the WAV masters and the MP3)

Fetched by its own level alone. The level says where the dam, its cracks, the belfry and the sluice are (`ear.dam`), read by `valley()` in `src/audio/sound.js`.

- **Dry**: `valley_air` everywhere, `dam_air` (the water leaning on the timber) louder the nearer he is, `dam_crack` now and then from its face, oftener while the fuse burns.
- **The break**: `dam_break` starts two seconds early, so that its burst falls on the moment the dam goes. Then `flood_air`, `thunder_far`, and `bell_drown` from the church's tower, moved by the water.
- **The scow**: `scow_drift` as long as she moves, `scow_pole` now and then, `scow_bump` as she lands.
- **The bridge from the mill** (from his commit a88df4e): `bridge_rope` at the winch as he turns it, `bridge_land` from the church's edge 2.2 s later, when the picture has it down. If the fall in `src/view/flood.js` gets another length, tell Hank, SD.
- **The harpoon gun**: `harpoon_shot` over the water and `harpoon_under` in it, `harpoon_wood` or a stone's sound where it sticks, `harpoon_man`, `harpoon_load`.
- **Enoch Tarr**: `tarr_dive`, `tarr_bubbles` from where he swims, `tarr_up`; he whistles (`boss_whistle`) and `sluice_open` answers from the dam.
- **Its song**, High Ground: "The songs", below.

All were seen to start in the running game (`dev.heard`), the burst and the bridge at the right moment; nobody has listened to them.

## A boot on stone (`assets/sound/wave-20-stone/`, Hank, SD, copied whole 2026-12-29 from his commit 2c09e0a, without the MP3)

Seven sounds, 124 KB, fetched when a level has stone, a cave or paving. Nobody has listened to them yet.

- **What is stone** (`onStone` in `sound.js`): a thing of stone; the rock floor of a cave or a dungeon (`land.caves`); ground the level calls paved (`air.stone`: rings [x, z, r], squares [x0, z0, x1, z1]; today the Canyon Queen's forecourt, and behind the house the rim walk and the flags in the court).
  Bare rock out of doors is earth. Snow and hay go before stone; under water it is `step_water`.
- **Wet** (`wetStone`): the lower dungeon under All Souls has `step_stone_wet` and `outlaw_step_stone_wet`.
- **The room** (`roomOf`): with each step on stone, at the same instant, `step_vault` (a crypt, a dungeon, a cellar, a tunnel) `step_nave` (a hall in the rock) or `step_church` (the church of All Souls, which is timber, with a step on boards too; since 2026-12-29); under the sky nothing. A landing: 2.2 times. An outlaw's echo
  at the square root of his step and a third of its pan, the nearest two, and only when he stands in the same kind of room.
- **Between floors** (mine): in a level with `muffle` a metre of height counts for as many in the outlaws' steps too, so a man in the dungeon below is not heard as if he stood beside.
- **Water** (mine, 2026-12-29): every level with `water` fetches the lake's steps, strokes, splash and ball. All Souls and Low Water had not, and played the stand-ins.
- Hank, SD's idea, not made: once in a long while one step more behind him when he stops. In `docs/idea-bank.md`.

## The windows (`assets/sound/wave-21-glass/`, Hank, SD, copied whole 2026-12-29 from his commit d66c2db, without the MP3)

Robin, 2026-12-29: "There should also be a satisfying crash and glass flying". Twelve files, 138 KB, in the first load; the five old ones are gone from `wave-1-things`. Real windows being smashed (Internet Archive, CC0). Nobody has listened to them in the game.

- `crack_pane` (3): the first ball, the crack runs on for 0.4 s. `smash_pane` (4): the burst, the sheet comes down, at half a second it breaks on the floor, as the pieces in the picture do. `smash_pane_big` (2) for a window over 2 m2 (most of the hotel's), heard to 22 m.
- `pane_last` (3): one of the last pieces, as it lands (`view.onSmall('paneLast')`).
- Two crashes lie over each other; a third takes the place of the first.

## What the outlaws say, nine weapons more, and the blood (`assets/sound/wave-22-voices/`, `wave-23-weapons/`, `wave-24-blood/`, Hank, SD, copied 2026-12-30 from his commit 2b2eeb6: `game\` and NOTES.md)

Robin, 2026-12-30: "Create some speech lines for the enemies to say. Like "I've been shot", "He's around here somehere", "I see you" and so on". 128 lines by four men (1.2 MB, a free speech model, Apache 2.0); the lines
are in the notes. Robin has not heard them yet.

- **Who speaks and when** (`src/audio/voices.js`, `test/voices.test.js`; mine, the pauses after Hank, SD's advice): a man keeps his voice; one at a time; three seconds of quiet after a line, but who sees him, is shot, loads or loses a friend waits only
  0.4 to 1.4; nobody past 26 m; a warning of a blast breaks in on anybody; he who dies stops in the middle of the word. Only one in 11 seconds asks where he went: before that rule two lines in three were that one.
  `node work/talk.mjs <level> <seed>` counts them as the bot plays: 5.6 to 10 a minute, "see" and "seek" most. When nobody may speak, the old shout or "huh" is heard.
- **When they are fetched**: voices and blood with the first level, not with the first load and not at the ranch; a weapon's sounds once he owns it or it lies in the level.
- **The weapons**: `GUN`, `WITH`, `CLUB`, `TUBE`, `BY_ROUND` in `sound.js`. The thirty-shot's lever is one file after each shot; the quick revolver loads in one move; what burns in the fireworks stops when it bursts.
- **The blood**: `blood_spurt` and `blood_patter` within 12 m, `blood_fountain` for a head, its beats 0.35 s apart as in the picture; none for the broom.
- **Checked by name** (2026-12-30, `dev.heard`): every weapon's draw, shot, loading and second way, the hits on a man with hook, broom and hayfork, the fountain, the voices. Not checked live: the blows on wood and stone.

## The songs (`assets/sound/songs/`, Hank, SD, copied whole 2026-12-28 from his `out\songs`, his commit cfc43e8; the last four 2026-12-29, 777094c)

Robin, 2026-12-28, in Hank, SD's chat: "Yeah this is the kind of music I want. Make fitting songs for all the levels, the ranch and the main
menu (main theme)", and then: "Use the new songs, and archive the six older ones. Add them to the game". Nine loops of whole bars, 2:04 to
2:28, stereo, 18.7 MB in all, 2.2 MB at most. Played by `src/audio/music.js`; a level names its own (`song` in its data).

| Where | Song | Key in the list |
| --- | --- | --- |
| the main menu | Long Gone | `song_title` |
| Bitter Wells | Quick Hands | `song_bitter_wells` |
| Lantern Gulch | Short Fuse | `song_lantern_gulch` |
| The Noon Train | Rail Gang | `song_noon_train` |
| The Canyon Queen | Ten Paces | `song_canyon_queen` |
| Amber Lake | Barrel Run | `song_amber_lake` |
| The Paper Circus | Paper Teeth | `song_paper_circus` |
| Silver Stair | Cold Iron | `song_silver_stair` |
| his ranch | Porch Light | `song_ranch` |
| All Souls, the yard, the graves, the terrace | No Flowers | `song_all_souls_hill` |
| All Souls, under the ground, Pell's hall too | Knock Twice | `song_all_souls_under` |
| All Souls, the church | Evensong | `song_all_souls_church` |
| Low Water | High Ground | `song_low_water` |

How they are played, Hank, SD's word but where it says mine:

- **Only the song of the place is fetched**, as he sets out for it, after the first load (or ten seconds). One song is kept unpacked (about
  50 MB; in All Souls two), two for the second in which one goes and the next is unpacked. It begins as the level begins: 0.2 to 0.7 s into it here.
- **The title's** begins with the first click or key anywhere, as the browser demands: 0.4 s after it here.
- At the ear, past the place's own loudness (`around`). Gain 0.26 against the shot's 1.0, all nine: about 15 dB under the six-shooter.
- To another place: down in 0.8 s, then the new one from its start. **A pause** 0.4 of it, down and up in 0.3 s (mine); the board and the rack at the
  ranch are no pause (mine). **He dies**: a third, in 0.3 s, and up in 1 s as he stands again; it does not begin again, nor when he starts the
  level again from the pause (mine). **The level won**: gone in 0.7 s, before `cleared` at 0.75 s, and nothing under the numbers.
- **Songs by place** (All Souls; Robin, 2026-12-29: "Can we use them in differebt places or sometjing?"): the level says `songs: { <place>: <song> }` by the names of `ward()`, and `songHere()` in `sound.js` picks. He must be 3 s in a new
  place; then the old one goes down in 0.8 s and the next begins; one he comes back to goes on at the bar where he left it (mine). Two are kept unpacked at most. None on the road till the gates have shut; none in the church
  while the organist plays and for 6 s after his fall, then Evensong from bar one; fading out on the way up to where the organ is heard; a third while Pell lies in a coffin; half for a breath behind him.
- **Low Water**: gone from the fuse, so that the dam breaks alone; back as the scow moves, from its 47th second (`flood_from` in the list); half as loud while Tarr is under.
- **The stars and the hidden place** ring in the song's key (`star_rate`: they are played faster or slower by the song's place). A last star that ends
  the level takes `cleared` along at its own rate, so the two stay one piece (mine).
- **The Paper Circus**: the carousel's organ plays another tune in another key, so the two are never heard together (Hank, SD's numbers, 2026-12-28).
  The song is silent up to 17 m from the carousel and whole from 29 m; the organ is whole up to 9 m and gone at 20 m, its floor too. About 15 to
  20 m out only the machines are heard, and that is meant. With no song (the slider at nothing, the beat test) the organ is as it was. The level
  won, the organ stays where the song left it, not to come up under `cleared`.
- **Settings, Sound, "Music"**: 0 to 200%, 100% being Hank, SD's 0.26 (the room above it is mine, so that Robin can find his own level). At nothing no
  song is fetched. Moved in a pause, the song is heard whole for 4 s to be judged (mine).

`test/music.test.js` holds this with a sound card of paper; in the running game every song was started, and the pause, the death, the end, the
carousel, the slider and the train's wheels read off (`dev.song()`). **Nobody has heard them in the game.**

## The settings

How loud all of it is, how loud the songs are, how loud the place is (wind, water, train: the `around` bus), and silence when another window is in front (Settings →
Sound), kept in the browser. A slider let go of plays a shot to judge by. "Guns on the beat (a test)" in Settings is the same switch as the
B key. `?mute=1` on the address turns the sound off altogether.
