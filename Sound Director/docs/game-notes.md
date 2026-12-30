# The game: its places and states, and how it plays our files

What the studio needs to know about Shooter to write for it, kept current. The brief is `C:\dev\Shooter\Shooter-brief.md`;
the game's list of every sound it needs, in waves, is its `docs\sound-demands.md`; how the game plays audio is its
`docs\state\sound.md` (not written yet, 2026-12-22: the screen is being built). Everything here is copied from those
or decided with Wade, GD, with the date.

## The game

A first-person western shooter with levels to clear, in the browser on a computer (Three.js, mouse and keyboard). The
American Southwest about 1880. Three guns: a single-action six-shooter (`revolver`; Mouse 2 fans the hammer), a
lever-action repeater (`rifle`; Mouse 2 brings up the sights), a double-barrelled coach gun (`shotgun`; Mouse 2 fires
both barrels). The outlaws carry the same three. The guns' numbers are in the game's `src\data\weapons.js`.

## The budgets (Wade, GD, 2026-12-22; "mine until felt")

- **Format:** OGG Vorbis, 48 kHz. Effects mono (the game places them in the world); music and ambience stereo.
- **Effects:** one file a sound, under 60 KB each; two to four variations of anything heard often; a far version of
  each gun.
- **Music:** a loop of whole bars, seamless; a level's piece two to three minutes and under 2.5 MB; the title's under
  2 MB. Ambience loops of 30 to 60 seconds, under 600 KB.
- **The first load is 15.36 of 16 MB** (Wade, GD, 2026-12-27, after he took the hotel's set and the train's four
  long loops out of it). **A place's sound comes as its own set** in its own folder, named by the level and fetched
  when the level starts; a level can name a whole set (`wave-5-lake`) or single sounds (`wave-3-train/train_bed`).
  Small sounds for every level have a little room in the first load again: ask what a set may weigh. The music comes
  after the game has started.
- **Levels:** peak under -1 dBFS; the mix around -18 to -24 dBFS RMS; the guns are the loudest thing in the game.
- **The speaker:** a computer's speakers or headphones.
- The WAV masters stay out of git (`.gitignore`); the game needs only a set's `game\` folder.

## The times that matter to a sound (from `src\data\weapons.js`, 2026-12-22)

| Gun | A shot every | Mouse 2 | The reload |
| --- | --- | --- | --- |
| six-shooter | 0.4 s | fanned: every 0.13 s | 0.45 s to open, a round every 0.32 s, 0.28 s to shut; a shot breaks it off |
| repeater | 0.62 s | the sights (0.16 s up) | 0.5 s, a round every 0.38 s, 0.32 s |
| coach gun | 0.3 s | both barrels (0.55 s) | broken open, both shells, shut: 1.55 s in one |

Drawing a gun takes 0.3 s (six-shooter), 0.42 s (repeater), 0.4 s (coach gun). A shot is heard by outlaws 45 to 55 m off.

## The names: a sound, and the game's event that plays it

| Sound | The game's event | Set |
| --- | --- | --- |
| `revolver_shot` (3) | `shot`, weapon `revolver` | `out\wave-1-guns` |
| `revolver_fan` (3) | `shot`, weapon `revolver`, `alt` | `out\wave-1-guns` |
| `revolver_near` (3), `revolver_far` (3) | `enemyShot`, weapon `revolver`: near to 20 m, a fade from 20 to 60 m, far beyond | `out\wave-1-guns` |
| `step_dirt` (4), `step_planks` (4) | `footstep`; boards when `mat` is floor, planks, roof or post, else dirt; `quiet` is the same file at a quarter | `out\wave-1-world` |
| `jump` (2), `land` (3) | `jump`; `land`, scaled by `speed` | `out\wave-1-world` |
| `revolver_hammer` | `weapon`, to `revolver` | `out\wave-1-guns` |
| `revolver_cock` (3) | 0.2 s after `shot` without `alt`, weapon `revolver` (its click 0.29 s after the shot); and as a reload is over, its click on the moment the gun is ready | `out\wave-1-guns` |
| `revolver_open` (6, **by count**: file k for k empty cases; since 2026-12-23) | `reloadStart`, weapon `revolver`: the gun rolled over, the gate, the empties knocked out | `out\wave-1-guns` |
| `revolver_shell` (6, **in order**: file k for the k-th case, each lower) | none: an extra from the first film, plays nowhere | `out\wave-1-guns` |
| `revolver_spin` (2; new 2026-12-23) | no event yet: after the last round of a reload (the clip `reloadLast`), its loudest moment 0.176 s after that round's seat | `out\wave-1-guns` |
| `revolver_slap` (3; new 2026-12-23) | no event yet: after every `shot` with `alt`, its loudest moment 0.126 s after the shot | `out\wave-1-guns` |
| `revolver_round` (6, **in order**: file n for the n-th round in the cylinder) | a moment before `reloadRound`, weapon `revolver`: laid ahead so its seat (0.11 s into the file) lands as the round is counted | `out\wave-1-guns` |
| `revolver_gate` | 0.16 s before a reload is over (on the beat one small step before); at once when a shot breaks the reload off | `out\wave-1-guns` |
| `revolver_dry` (2) | `dry`, weapon `revolver` | `out\wave-1-guns` |
| `bullet_ground` (3), `bullet_wood` (3) | `shot`, a hit with mat `ground`; with mat `wood` | `out\wave-1-hits` |
| `bullet_stone` (3), `bullet_cloth` (3) | `shot`, a hit with mat `stone` or `rock`; with mat `cloth` | `out\wave-1-hits` |
| `bullet_iron` (3) | `shot`, a hit with mat `iron` (stoves, boilers, the train's plates, a spittoon, a pot); in the game since 2026-12-28 (Wade, GD, 7f5974c) | `out\wave-1-hits` |
| `bullet_pass` (3) | `enemyShot` that misses and passes close | `out\wave-1-hits` |
| `outlaw_hurt` (3) | `enemyHurt` | `out\wave-1-hits` |
| `outlaw_died` (3) | `enemyDied` (instead of `outlaw_hurt`) | `out\wave-1-hits` |
| `outlaw_fall` (3) | the body landing: 0.45 s after `enemyDied` in the game | `out\wave-1-hits` |
| `outlaw_head` (3) | `enemyHurt` or `enemyDied` with `head`, on top of the hurt or the kill | `out\wave-1-hits` |
| `player_hurt` (3), `player_died` (1) | `playerHurt`; `died` | `out\wave-1-hits` |
| `outlaw_spotted` (3), `outlaw_alert` (2) | `spotted`; `alert` | `out\wave-1-hits` |
| `door_open` (2), `door_close` (2) | `door` with `open` true; false | `out\wave-1-world` |
| `door_locked` (2), `door_unlocked` (2) | `locked`; `unlocked` | `out\wave-1-world` |
| `pickup_key` (2), `pickup_rounds` (2), `pickup_gun` (2) | `pickup` with kind `key-...`; `ammo-...`; `weapon-...` | `out\wave-1-world` |
| `ladder_rung` (4) | `rung`, every 0.32 m climbed (7.5 a second at 2.4 m a second), at the ear, the game's 0.6 on top | `out\wave-1-houses` |
| `cell_open` (2), `cell_close` (2) | `door` with kind `bars`, `open` true; false. Placed as a door | `out\wave-1-houses` |
| `cell_locked` (2) | `locked` with kind `bars`; at the ear | `out\wave-1-houses` |
| `hatch_open` (2), `hatch_close` (2) | `door` with kind `hatch`, `open` true; false | `out\wave-1-houses` |
| `street_golden` (1, a stereo loop of 40 s) | the first level's bed, looped, flat | `out\wave-1-ambience` |

Still to make for wave 1, with their events: the outlaw's repeater and coach gun (`enemyShot`; wave 2 has the
player's), the materials `hay` and `plant` (the game's materials are `wood`, `stone`, `rock`, `hay`,
`plant`, `cloth`, `ground`), a drink (`pickup` with kind `tonic` or `canteen`: no recording of a cork or a swallow in
the studio), the street's ambience, and with the music its small pieces: `secret`, `cleared`, the fallen player's sting.

## How the game plays them

The game plays stand-ins made in code (`Game Developer\src\audio\sound.js`, one function per event; a placed sound
is panned and turned down by `place()`, with `far` from 0 to 1 over 70 m; a master squash at -14 dB, ratio 6; a wind
loop per level). **In the game since 2026-12-22** (Wade, GD, commits 3d28a84 and 66bab8e; his `docs\state\sound.md` has the table): `wave-1-guns`
and `wave-1-world`, copied whole into `assets\sound\<set>\`. The game finds every set there by itself and reads
`game\<set>.json` (files, gain, `peak_ms`): one of a sound's files at random, never the same twice running;
`revolver_round` in order; the player's gun and feet flat at the ear; an outlaw's shot placed, near alone to 20 m, far
alone from 60 m, an equal-power fade between. The master guard is threshold -8 dB, 4 to 1. A file not loaded yet
falls back to his stand-in; the repeater, the coach gun and the bullets are still stand-ins. The B key is his beat
test for Robin (off, in time, locked): a plain drum at 100 stands in for the music.

**The hits, in the game since b6e4cb7** (Wade, GD, 2026-12-22): `bullet_wood` for wood, planks, floor, roof, post or a door;
`bullet_ground` for anything else but rock, stone and cloth; one sound a kind of surface a shot; placed at the point,
the distance taking 0.25 + 0.75 / (1 + (d/14)^2). `outlaw_hurt` once a man a step of the game, `outlaw_died` instead
of it on the killing shot, placed at the man (0.45 + 0.55 / (1 + (d/30)^2)). Every hit is laid the distance / 250 m/s
after the shot, at most 0.4 s. `outlaw_fall`'s loudest moment lands 0.45 s after `enemyDied` (the game's outlaw falls
in 0.45 s; the film's in 0.62). `revolver_shell` is copied but not played. A hit on the head still rings with his
stand-in on top of the hurt.

**Stone, cloth and the pass, in the game since 55447ca** (Wade, GD, 2026-12-22): `bullet_stone` for rock or stone, `bullet_cloth`
for cloth, nothing silent (hay and plants play ground). `bullet_pass` for an outlaw's miss that goes by within 2 m of
the player's head, at the ear, panned to its side, its `peak_ms` laid when the ball is beside him (the way from the
muzzle at 250 m/s), not when cover stopped the ball; its gain times 1.0 at the head down to 0.65 at 2 m. New in his
rules: `enemyShot` carries `mat`, what the miss struck, and the miss plays its `bullet_...` from that point after
the ball's whole way, at the same gains as the player's own hits (mine, 2026-12-22: keep them the same; a ball is a
ball). His hiss on a miss is gone.

**A ball sounds like what is painted there, since 3a2b416** (Wade, GD, 2026-12-29): the picture tells the hit what is drawn where it lands (`made`), and `heard` in his `sound.js` takes that before the rules' own `mat` when it is wood, planks, roof,
stone or iron. So the brown brick of the Canyon Queen plays `bullet_stone`, the green boards of the brewhouse at Amber Lake `bullet_wood`, the iron plates of the train's cab and the jail's front door `bullet_iron`; the harpoon and the outlaws'
misses the same way. Lime (`adobe`) and the pane in a door (`glass`) still sound like the wall and the door under them. Mine: lime stays so; the pane takes `crack_pane` (`out\wave-21-glass`), which was made for a ball that leaves the glass standing. No new file.

**The people, the doors and the pickups, in the game since 1768571** (Wade, GD, 2026-12-22; 35 sounds, 96 files play): `outlaw_head`
with the hurt or the death, started together (his ring is gone); `player_hurt` at the ear, once a step of the game;
`player_died` instead of it on the shot that kills; `outlaw_spotted` and `outlaw_alert` placed at the man (0.4 +
0.6 / (1 + (d/30)^2)); `door_open` and `door_close` at the ear when the player works the door, at the doorway when an
outlaw does, and 0.5 s after `door_unlocked` when the key was turned in the same moment; `door_locked` at the ear;
the pickups by kind. A ball into the unseen wall round a level is silent. Still his stand-ins: the repeater and the
coach gun, a drink, the secret, the cleared tune.

**The bed and the hands, in the game since b3367ce and 27f87d1** (Wade, GD, 2026-12-22): `street_golden` loops flat
under a level at golden hour, end to start with no fade, gain 0.048; his own wind plays until the file is in, and at
night. Virgil, AD's six-shooter in two hands is in, and the reload's sounds were moved to meet the hand, with the
drum off as well as on: a round is laid ahead so that it seats as the rules count it (before, the seat was heard
0.11 s late); the gate shuts 0.16 s before the reload is over; `revolver_cock` plays again as the reload is over, so
the phrase ends gate, then click, and a click means the gun is ready. I agree with all three (Hank, SD,
2026-12-22, mine): it is the same phrase as in the film of the hands (the gate at 7.20, the click at 7.36). His
check was a silent clock with the real files; nobody has heard it. **Wanted with the music** (Wade, GD): a second
file of the drums alone, to take his drum's place in the beat test.

## The places

- **The first level: a dusty town at golden hour** (`bitter-wells` in the game's data). Dirt street, board walks, a
  saloon. Quiet under wind.
- **The second: a gulch at night** (`lantern-gulch`), chapter 2. Crickets, a fire, wind in rock.
- **The title.**
- **Their music** (Robin, 2026-12-27: "I like this one Bitter Wells and the title, A: The whistler."): the title has the minute he picked,
  the first level the same tune written out to 2:34. D Dorian, 100. Replaced 2026-12-28 by the quicker songs (below).

## The songs, place by place (2026-12-28)

Robin, 2026-12-28: "Yeah this is the kind of music I want. Make fitting songs for all the levels, the ranch and the main menu (main theme)".
Everything else here is mine. Then: "Use the new songs, and archive the six older ones. Add them to the game" (Robin, 2026-12-28). The set for the game is `out\songs\`,
where its notes say how each is played; the MP3 and what a song is: `out\music\<song>\`; the gain to start from is 0.26 for all.

| Place | Song | Home | Beats a minute | Length | Leads | OGG |
| --- | --- | --- | --- | --- | --- | --- |
| The main menu | Long Gone | D, the Dorian way, up to E | 112 | 2:04 | a whistle, then a trumpet and horns | 1764 KB |
| Level 1, Bitter Wells | Quick Hands | A minor, up to B minor | 112 | 2:17 | a whistle; two claps answer | 2119 KB |
| Level 2, Lantern Gulch | Short Fuse | G minor, up a half-step | 104 | 2:28 | a sly clarinet, a low guitar, then a fiddle for the chase | 2151 KB |
| Level 3, The Noon Train | Rail Gang | D minor, up to E minor | 100 | 2:14 | a low guitar riff, six men and a hammer; a fiddle, a whistle, a trumpet | 2062 KB |
| Level 4, The Canyon Queen | Ten Paces | E, the Spanish way, up to F sharp | 116 | 2:12 | a trumpet; a whip and trombones answer | 2064 KB |
| Level 5, Amber Lake | Barrel Run | B minor, up to C sharp minor | 112, twelve eighths | 2:17 | a fiddle, a clarinet, a whistle for the lake; barrels answer | 2077 KB |
| Level 6, The Paper Circus | Paper Teeth | C minor, up to D minor | 120 | 2:08 | a clarinet, wooden bars (a xylophone), a trombone | 1921 KB |
| Level 7, Silver Stair | Cold Iron | F minor, up to G minor | 108 | 2:13 | a horn; hammers on iron answer; a fiddle, a trumpet | 2056 KB |
| The ranch | Porch Light | E minor and G major, up a step | 104 | 2:09 | a picked guitar, a whistle, a fiddle | 2025 KB |
| Level 8, All Souls, the hill | No Flowers | G with a flat second, up a half-step | 88 | 2:16 | a lone fiddle, horns, a whistle, a bassoon; a spade and a bell answer | 1853 KB |
| Level 8, under the ground | Knock Twice | B flat minor, up a half-step | 100 | 2:14 | a bassoon, a whistle, a xylophone; two knocks answer | 1768 KB |
| Level 8, the church | Evensong | E flat minor, up a half-step | 112 | 2:09 | a church organ, a fiddle, a trumpet; a bell answers | 1737 KB |
| Level 9, Low Water | High Ground | G sharp minor, up a step | 124 | 2:04 | a trumpet, a fiddle, low brass; kettle drums answer | 1886 KB |

The Noon Train's song keeps to 100, the time of the wheels. In the Paper Circus the organ has the carousel (gone from 20 m) and the song has the rest (from 17 m, whole
from 29 m).
In the game since 2026-12-28 (Wade, GD's 263c1a5, `src\audio\music.js`), with a Music slider; nobody has said how it sounds yet.

## Decided

By Robin, 2026-12-22: "I want the blood and shooting effects to be expressive, impactful and artistic." "The reloading
and gun handling needs to feel satisfying also. Running around shooting should almost feel like an 'artistic dance
of music and violence'." (in Virgil, AD's chat; in the brief). And in this chat: "Yeah try to find good free gun sounds
for black powder guns" (the list: `docs\sfx-notes.md`, section 11; eighteen downloaded 2026-12-24 with his yes, in `sfx\ref\guns\`).

Not decided, ideas of the studios (2026-12-22): one beat of 100 to the minute for the music and the gun's times
(Wade, GD's grid: a sixteenth is 0.15 s; fan 0.15, a round 0.30, a shot 0.45 or 0.30, the repeater 0.60, the coach
gun's reload 1.50); a beat clock the game can start small sounds on; music whose drums come in with the fight (this
one touches Robin's rule of one mix, so it is his). The manifest's `peak_ms` says where each file's loudest moment
is, for laying it on a beat.

Open: a song he likes (the brief's question 10), whether the outlaws speak (question 11). His rules from the earlier games are in
`docs\rules.md`; one of them asked before making ambience beds ("Nah we dont need ambient sound", 2026-11-03, a board
game). Wade, GD lists the street's ambience in wave 1, so one bed is made, marked mine, for Robin to keep or drop.

## 2026-12-23: the hands made anew, and a place that can be handled

**Virgil, AD's clips of the six-shooter were made again** (his commit 4f118b3; Robin, 2026-12-23, asked him for an
outside designer's eye on the hands and the guns). Every click a sound was laid on is where it was. New to hear, and
made the same day (`out\wave-1-guns`, mine): the cylinder spun after the last round (`reloadLast`, `revolver_spin`);
six empties, five knocked out and one that sticks (`revolver_open`, six files by count); the fanning hand on the
hammer (`alt`, `revolver_slap`); and the cylinder's click after a round's seat, where it was before it
(`revolver_round`). `node tools\clip-moments.js "..\Art Director\out\six-shooter\six-shooter.glb"` prints every
clip's moments from his model; the sounds are laid on those.

**The spin waits for Robin's choice.** It does not fit the rules' reload: in the clips' own time the gate shuts
0.252 s and the hammer clicks 0.412 s after the last seat; the rules give the end 0.28 s (0.30 on the beat). Virgil,
AD made a second last round the same day, `reloadLastQuick` (his commit 2c3b6ce): no spin, the thumb on the gate by
0.165 s, and no new sound. He asked Wade, GD to use that one and to leave the rule alone until Robin has chosen.
If Robin wants the spin, the reload ends one small step later and `revolver_spin` goes in. Robin has both as a
silent film in Virgil, AD's chat and as sound in mine (`out\six-shooter-sound\reload-ends.mp3`: quick twice, then
with the spin twice). In the quick clip the cylinder does not turn after the last seat; the click 0.165 s into
`revolver_round` then falls as the thumb reaches the gate, which reads well enough (mine). Also his `dry` clip draws the hammer back with a click at
0.30 s; the game plays no sound there.

**The place can be handled** (Robin, 2026-12-23, in the brief): "pushing on a cart to have it rolling to use as
cover; windows to shoot/crack/break; objects to break; bottles/glasses to shoot on tables/bars etc; objects you can
pick up and throw; barrels/boxes etc you can pick up and place". Wade, GD asked for the sounds the same day
(`sound-demands.md`, "The things that can be handled") and they are made: `out\wave-1-things\`, 21 sounds, **in the
game since his commit e45db08** (his `docs\state\sound.md` has the table). As wired: `thud_dirt` on ground, rock,
stone and hay, `thud_boards` on everything else (walls too); `putdown_*` with its loudest moment 0.06 s after the key;
`cart_stop` at its full weight (the rules send it only above 0.8 m/s); `cart_roll` stopped half a second after no cart
moves; his stand-ins stay under each file and are heard only while it has not loaded. **A folder copied in while his
dev server runs is not seen until the server is started again**: if Robin hears stand-ins after a new drop, tell
Wade, GD. To try them: Bitter Wells: shoot a bottle on a bar or a shelf; shoot a window twice (the first ball cracks it, the second breaks it); three balls into a crate; E on a crate takes it up, E again sets it down, Mouse 1 throws it; walk into either end of a hand cart to push it. The events, from his `src\audio\sound.js`:

| The game's event | What it carries | My sound |
| --- | --- | --- |
| `smash` | `kind` bottle, glass, pane, crate, barrel, chair; `mat`; `by` (`shot`: laid by the hit's delay); `x`, `z`; placed with a reach of 16 | `smash_bottle`, `smash_glass`, `smash_pane`, `smash_crate`, `smash_barrel`, `smash_chair` |
| `crack` | `x`, `z`; `by` | `crack_pane` |
| `lift`, `putDown` | `kind`; at the ear | `lift_bottle`, `putdown_bottle` for bottle and glass; `lift_wood`, `putdown_wood` for the rest |
| `throw`, `noRoom` | at the ear | `throw`, `no_room` |
| `thud` | `speed` (0 to about 16 m/s; his factor is `min(1, 0.35 + speed / 9)`), `on` (ground, wall, a floor, outlaw), `kind` (cart), `mat` (glass); placed with a reach of 14 | `thud_dirt`, `thud_boards`, `thud_man`, `thud_glass`, `cart_stop` |
| `cartStart` | `id` | `cart_start` |
| a cart rolling (no event: the game reads its speed, 0 to 2.6 m/s) | a loop, and a knock each 0.85 m rolled; placed with a reach of 10 | `cart_roll` (gain by speed / 2.6, rate 0.8 to 1.15), `cart_knock` |

An outlaw hears a bottle at 14 m, a window at 16, a crate at 12 (the rules'). **The glass and the cart's roll are
real recordings since 2026-12-23, later** (Robin, 2026-12-23, to the download: "Yeah"): eleven recordings of glass in
`sfx\ref\glass\`, three of small wheels in `sfx\ref\cart\`, all BigSoundBank, CC0. Eight sounds were rebuilt from
them under the same names; `cart_roll` is now a loop of 4.8 s (the game loops whatever length the file has). The
gains of those eight changed in the json; the game reads them from it. **In the game since Wade, GD's commit 40e04d1**
(his copy is mine file for file). He keeps the wheel's knock at one each 0.85 m (his call, by measure: the loop's own
bumps play about 8 dB under his knocks at full speed); if Robin finds the cart too busy, 1.7 m is the one number.

**`wave-1-guns` of 2026-12-23 is in the game** (Wade, GD's commit 3ce0252): `revolver_open` by count (`files[k - 1]`,
k from `reloadStart`'s `empties`), `revolver_slap` with its peak 0.126 s after a fanned shot, `revolver_cock` with its
peak 0.30 s after an empty click, the quick ending (the gate 0.12 s and the hammer 0.28 s after the last seat).
`revolver_spin` and `revolver_shell` are in his folder and play nowhere.

## 2026-12-24: five more weapons

Robin, 2026-12-24, in Virgil, AD's chat: "add more guns, like * shotgun * sawn off shotgun * rifle * sniper (aim with
right click) * knife (throw with right click)". Wade, GD's rules decide how each plays; none was written when the
sound was made. Virgil, AD draws: the repeater (a lever rifle), the coach gun (a long double barrel), the sawn-off
(the same gun cut short, one hand), the sniper (a single-shot falling-block buffalo rifle with a brass telescope),
the knife (a bowie). His clips' first moments, which may move (seconds from a clip's start):

| Weapon | Moments |
| --- | --- |
| the repeater | shot 0, lever down 0.15, lever home 0.36; a round seats at 0.108 |
| the coach gun | shot 0; reload 1.50: opens 0.15, two shells out 0.25, two in 0.75, snaps shut 1.10 |
| the sawn-off | reload 1.20, opened and shut with a flick of the wrist |
| the buffalo rifle | reload 1.50: lever down 0.20, the case rings out 0.25, round in 0.75, lever up 1.05; perhaps a breath through the glass |
| the knife | slash 0.12 into the clip, backhand the same; thrown: leaves the hand at 0.15; then stuck in wood, in a man, or a clatter on stone |

**The final moments** (Virgil, AD, later the same day) are in `moments` of `Art Director\out\<gun>\<gun>.json`
(`rifle`, `shotgun`, `sawnoff`, `longrifle`, `knife`) and in words in each folder's `NOTES.md`; the table above was
his first. What moved: the repeater's lever is down 0.165 and home 0.315 s after the shot; **its reload ends with
the hand home on the wood at 0.20 s, no lever**; its draw works the lever (0.16, 0.27); the coach gun's shells go in
at 0.60 and 0.75, shut 1.05, **both hammers back in one move** at 1.25; the sawn-off's 0.45, 0.60, 0.78, 0.95; a
`reloadOne` on both shotguns (one shell); the buffalo rifle's hammer is drawn at 1.32; after an empty click the lever of the repeater and of the buffalo rifle goes a third down at 0.20 and shuts at 0.30
(his commit 707b340; it is the lever on both, not the hammer); the loading gate snaps shut 0.06 s into the
repeater's `reloadEnd`; the knife is out of its leather at `draw.out`, 0.09 s.

**My set is `out\wave-2-guns`** (53 sounds; the table of names, gains, loudest moments and the moment each belongs
on is in its `NOTES.md`). **The game's ids** (Wade, GD, 2026-12-24): `rifle`, `shotgun`, `sawnoff`, `longrifle` (my
files are `sniper_*`; he maps them in one line), `knife`; keys 4, 5, 6; all at once with `?guns=1`. The second cut
is in the game (his 1264f99, on Virgil, AD's models, fd7db2b): every handling sound lands on the moment in Virgil,
AD's JSON, read from the files themselves (`src\data\arms.js`); the coach gun's reload is 1.55 s in the game, so
his clip and my sounds are stretched by 1.033. `outlaw_died_quiet` plays on `enemyDied` with the mark `unseen`; a
cut on the ground plays `knife_stuck_dirt` at 0.6 of its gain. With his 9333147 the tried levers and the gate's snap
are in too. **An empty click with rounds in the belt starts the reload in the same moment**, so the tried lever
(`rifle_dry_lever`, `sniper_dry_lever`) is heard only when no rounds are left at all. After a throw with a knife
left, `knife_draw`'s loudest moment is 0.39 s after the knife leaves the hand. The buffalo rifle reloads by itself 0.45 s after the shot. Outlaws carry the six-shooter, the
repeater and the coach gun only. `?vol=0` runs the sound with nothing heard, and with `?drive=1` the page lists
every file it starts in `dev.heard`. The sawn-off shares the coach gun's shells, hammers and empty click.

## 2026-12-24: the headshot, and the reload's end

Robin, 2026-12-24, in Virgil, AD's chat (in the brief): "Also add more blood if its a headshot, and give an extra
effect that you can really see and feel the impact". The picture (Virgil, AD): a great burst of red paint at the very
frame of the shot, the world held still for about 0.07 s, then paint falling over about 0.6 s and the hat high in the
air. The game (Wade, GD) holds still about 0.07 s and punches the lens in. A head hit multiplies the harm (2.5, 2.2
or 1.5 by weapon), so it does not always drop him. My sounds: `outlaw_head_burst` (instead of `outlaw_head`) and
`outlaw_head_rain`, in `out\wave-1-hits\`, in the game since Wade, GD's 26fd6f0 and 901fe0a (the burst never under half
its gain; the sound runs on through the hold; on the beat only the struck man holds).

**The measured moments** (Virgil, AD, `Art Director\out\effects\NOTES.md`), seconds after the shot: star and burst
0.00; the world moves again 0.07; the first paint lands 0.42, most of it between 0.75 and 0.95, the last 1.08; a
splash on a wall within 6 m behind him 0.02 s and a little more by distance (0.27 s at 4 m); the hat comes down
about 1.6 s after, with the outlaw's model. The burst is for every ball in the head, also one that does not kill; of
a scattergun when the killing ball struck the head or half of them did (`struck` returns kind `head`). My sounds
for these: `outlaw_head_rain` (start 0.42 s after the hit), `outlaw_head_wall`, `outlaw_hat_land`.

**A hit's sound waits for the distance in the game** (250 m a second; Wade, GD), the picture does not. On a head hit
I asked him to start the burst with no wait, so the hard hit lands on the frame it is drawn.

**As the game plays the headshot** (Wade, GD, 359cba7, 2026-12-24): the burst by the picture's clock, never under half
its gain, also on a head hit he lives through; a scattergun's headshot as the paint counts it. The rain's loudest
moment laid 0.85 s after the hit, at the man, 0.3 to 1 of its gain by distance. The wall's slap when a standing wall
is within 6 m behind him: 0.02 s after the hit and a sixteenth of a second a metre more, from the wall, faded as a
bullet's hit (0.25 to 1, half at 14 m); a shelf board's top looks up and is no wall. `outlaw_hat_land` is not played
yet. `outlaw_fall` is 0.07 s later after a head kill, and 0.035 s later after any other kill by a ball or the knife
when the guns are not on the beat (the game holds that long). The voice still waits for the distance.

**The new outlaws** (Virgil, AD, `Art Director\out\outlaws\`, 2026-12-24; delivered, not in the game yet): the men
move by code, and `figures.on(what, at, id)` tells the game the true moment and the place when his `'hat'`, his
`'gun'` or he himself (`'down'`) meets the ground. The hat comes off at every kill. Seconds after the shot, the hold
not counted (add 0.07 for a headshot that kills, 0.035 for a kill in the body): in the chest down 0.45, gun 0.90,
hat 0.87; low 0.53, 0.83, 0.95; in the shoulder 0.52, 0.83, 0.95; in the head like a post 0.62, 1.00, 1.40; in the
head with his strings cut 0.72, 0.73, 1.47. A head hit that does not kill has a smaller paint and a hold of 0.05 s.
My sounds for these: `outlaw_fall` / `outlaw_fall_wood`, `outlaw_gun_land` / `outlaw_gun_land_wood`,
`outlaw_hat_land`, `outlaw_head_hurt`.

**The outlaws' steps** (Virgil, AD's ce6b117, 2026-12-24, not in the game yet): `figures.on('step', at, id, speed)`
each time a boot comes down while a man walks or runs; the sign comes with the heel. A walk (1.4 m a second) every
0.44 s, a fight (3.0) every 0.31 s, stepping aside (1.5) every 0.28 s, the wanted man a tenth slower. Ten men can be
up at once. My sounds: `outlaw_step`, `outlaw_step_wood`. `Art Director\out\outlaws\film-moments.json` lists every
step, shot, hit and landing of his film with its second, gun, place, distance and speed.

**As the game plays the new outlaws' sounds** (Wade, GD, 3c69d06, 2026-12-24): `'down'`, `'gun'` and `'hat'` each
started at the moment the picture says, the wood version on boards (floor, planks, wood, roof, post and door, as for
a bullet; all else is dirt). `'step'` at the boot, only when fewer than four other walking men are nearer the
player; by speed 0.75 of its gain at 1.4 m a second, rising to 1 at 3, down to 0.6 under a walk; never one file twice
in a row for one man. A head hit he lives through: `outlaw_head_hurt` instead of the burst, never under half its
gain, the rain at 0.6 with its loudest moment 0.83 s after, the wall at 0.6. Placed sounds are "faded as a bullet's
hit": 0.25 to 1 (0.625 at 14 m), with a floor of a quarter at any distance. On my word (mine; his 5974a23) the
outlaws' small sounds have no floor: a step goes straight down from 14 m to nothing at 25 m, the gun and the hat to
nothing at 30 m. The burst, the rain, the wall, the fall and the bullets' hits keep theirs.

**The fall off a roof** (Virgil, AD's dc8f0af; in the game as Wade, GD's d2e4997, 2026-12-24): a man shot within a
metre of a drop of more than 1.2 m goes over it, down to the street; `figures.on('down', at, id, speed)` then
comes with his landing speed (7.7 m a second from the hotel's porch roof, 3 m; nothing after an ordinary fall). Off
that roof Wade, GD read the fall 1.13 s after the shot, the gun 1.23 s, the hat 1.57 s. My sound for it: `outlaw_fall_hard`, in the game since Wade, GD's 47c18a4: instead of `outlaw_fall` when a speed
comes, started at the moment, all of its gain at 7.7 m a second and more, 0.7 of it at 4.8, a straight line
between; on boards with `outlaw_fall_wood` under it at its usual gain. He read it 1.13 s after the shot off that
roof; a kill in the street gave `outlaw_fall` at 0.53 s, one on a porch `outlaw_fall_wood` at 0.45 s. Not checked:
a hard landing on boards, and the lowest drop.

The same day he picked the six-shooter's reload ending with the cylinder spun ("2 like you said"): `revolver_spin`
plays since Wade, GD's 5462087, its loudest moment 0.176 s after the last round's seat; ready is 0.45 s after that
seat now (it was 0.28).

## 2026-12-24: houses with rooms

**Robin ordered houses with rooms** (Robin, 2026-12-24, in Virgil, AD's chat; the rules in the game since Wade, GD's
c52af6a and ba54041): a hotel four storeys high, a jail "with prisoners behind bars", ways in like "a hatch on the
roof". To try them: `http://localhost:5180/?level=trial-houses`, a town of the seven houses (the jail is the stone
house on the left of the street, its ladder at the back; the adobe house beside it has the hatch).

**What the game tells** (`Game Developer\src\audio\sound.js`): `rung` for a hand and a boot on a ladder's rung,
every 0.32 m climbed; `door` with `kind` `'bars'` for a cell's door and `'hatch'` for a lid in a roof, `open` true
or false, placed like a door. It looks for `ladder_rung`, `cell_open`, `cell_close`, `hatch_open`, `hatch_close`
first and plays a stand-in knock or the wooden door when there is none. `src\audio\samples.js` finds every set in
`assets\sound\` by itself, so a new folder needs no change of his.

**The picture's swing** (`src\view\world.js`): a door or a lid goes towards open or shut by `dt * 7` of what is
left each frame: nine tenths of the way after 0.33 s. So a sound of shutting has its blow at 0.30 to 0.33 s
(`peak_ms`), the hinge before it. 
**In the game since Wade, GD's 26996ac** (2026-12-24): the set copied whole but for the masters. Checked by him at
no volume in the trial town: eleven rungs up the jail's 3.5 m ladder, never the same file twice running, at my gain
with his 0.6 on top; the hatch; a cell's door, the blow at 0.31 s. When Virgil, AD's `houses.js` draws the doors he
tells me the swing time if it is another. The `locked` event now says the kind, and the sound looks for
`cell_locked` before `door_locked`; no cell is locked today, in the jail or in the trial town. `cell_locked` is in
the game since his 84c3276 (tried by him on a jail set down for the test with one cell locked). The cell's hinge
(a wooden squeak slowed) stands in his `docs\state\sound.md` as open and mine.

## 2026-12-24: the horses

**Robin ordered horses** (Robin, 2026-12-24, in Virgil, AD's chat): "Make horses that can stand a little bit of
everywhere it makes sense, outside salons etc." Twelve stand in Bitter Wells (`Art Director\out\horses\`, his
6fb579d): two at the saloon's rail and one at its trough, two at the store, one at the bank, two before the hotel,
one inside the livery, two in the corral (one drinking, one at the hay), one by the freight office. A horse never
walks. Whether a horse can be hurt is open (the brief's question 14): no cry of pain.

**What they tell** (`herd.on(what, [x, y, z], strength, id)`, at the moment itself; `motion.js`):

| what | when | strength |
| --- | --- | --- |
| `stamp` | a forefoot put down hard, 0.48 s into the stamp; or each time a pawing hoof touches down (every 1.1 s for 2.2 s), the hoof then drawn back | 1; 0.5 |
| `step` | a hoof set down when his feet follow his body (0.42 s a step calm, 0.19 s frightened); the forefeet landing from a fright, 0.84 and 0.92 s after the shot | 0.35 + 0.65 × his fright; 1 |
| `snort` | 0.3 s into a nod; or at the shot itself when it frightens him by more than half | 0.4; how near the shot was |
| `pull` | a tied horse, at the shot itself, when it frightens him by more than half | how near the shot was |

A calm horse does one small thing every 7 to 22 s (a third of them a stamp, a sixth pawing, a quarter a nod with a
snort, the rest a shake that tells nothing). A shot frightens every horse within its reach at once: the nearest one
or two only for the snort and the pull. The fright's snort and pull are told **at the shot**, under the gun: I play
them 0.3 s later (mine), when his head is up and the rope tight in the picture.

**Later the same day** Virgil, AD made the motion tell the fright at the true moment (each horse with his own
nerve): `snort` as the head comes up, 0.2 to 0.35 s after the shot; `pull` as his weight comes on the rope, 0.25 to
0.4 s after it. So my wait is gone. New moments: `chew` and `drink`, once when he starts a bout at the hay or the
trough. A strength over 0.8 no longer always means he rears; he will tell `rear` for the cry. His
`film-moments.json` lists every moment of `horses.mp4` (`s`, `what`, `strength`, `horse`, `far`; the shot at 7.733 s).

**As the game plays them** (Wade, GD's 5b247a9; the list `HORSE` in `src\audio\sound.js`): `horse_step` at its
gain times (0.5 + 0.5 × strength), to nothing at 25 m; a stamp over 0.75 is `horse_stamp` (35 m), under it
`horse_paw` (25 m); `horse_pull` at its gain times the strength, the nearest two only, 35 m, still 0.3 s after it
is told; `horse_snort` looked for and silent without it; at most four of a kind in one frame; a ball into a horse
sounds as a ball into cloth. His count of an outlaw shooting by the saloon for 10 s: 173 hooves and the rope 10
times. Asked of him: the feet of the nearest three horses only, a horse's rope and snort not again within 5 s, no
wait. **All in since his aa299df**, with Virgil, AD's new files: the feet (step, stamp, pawing) of the three horses
nearest the player; the rope for the two nearest tied horses and the snort for the nearest two, the same horse not
again within 5 s; every moment when it is told (the rope 0.35 and 0.38 s after a shot beside four tied horses).
The same fight now: 88 hooves and the rope 4 times in 10 s. The game looks for `horse_snort`, `horse_chew`,
`horse_drink` and `horse_cry` (when he tells `rear`) and is silent without them; chewing and drinking to nothing at
12 m, the cry as the snort.

**My sounds** (`out\wave-1-horses`, a first try): `horse_step` (4), `horse_stamp` (3), `horse_paw` (3, for a stamp
of 0.5), `horse_pull` (3). No snort: no recording of a horse is on this PC.

## 2026-12-24: the signs

**Robin ordered designs on the signs** (Robin, 2026-12-24, in Virgil, AD's chat): "Do some cool designs on the signs
that are everywhere, like on the houses etc." 41 signs (`Art Director\out\signs\`); the ones that hang from iron
move in the wind, and the player's ball sets one swinging. Nothing of a sign stops a man or a ball.

**What they tell** (`view.onSign(what, [x, y, z], strength)`, his 051713c; `signs.js`): `creak` when the board
turns back at the end of a swing and it swings more than 0.045 rad, only within 9 m of the player, each sign at
most once in 1.6 s, strength = four times the angle, to 1 (the wind: 0.2 to 0.7); `clang` when the player's ball
goes through the board, strength 0.1 to 1 by how low it struck. After a hit it swings on: about five creaks in
seven seconds, each weaker (1, 1, 0.75, 0.3, 0.23 in his test). An outlaw's ball does not move a sign yet.

**My sounds** (`out\wave-1-signs`): `sign_creak` (4), `sign_clang` (3); the names are the game's. **As Wade, GD first played them** (his 6e0b9a7, with stand-ins made in the
browser; `sign(g, what, at, strength)` in his `sound.js`): the creak faded as a small sound within 14 m, its gain times the strength, nothing under 0.03; the
clang to nothing at 45 m, its gain times (0.4 + 0.6 × strength). Asked of him: the creak times (0.3 + 0.7 ×
strength), the clang after the shot by his `hitDelay`. **Both in, with my files, since his 0442580**: the creak to
nothing at 14 m, the clang at 45 m; the game never plays the file it played last. The wind alone beside the
saloon's mug: two creaks in 30 s. Virgil, AD's `film-moments.json` in his `out\signs\` lists the film's shots,
creaks and clangs (`at`, `what`, `strength`, `metres`). Laid on the film, the first clang was covered by the
player's own shot (the revolver's body lasts 0.4 s at the ear), so `sign_clang` now rings for two thirds of a
second. **A lesson for every sound told at the player's own shot:** it is heard only by what is left of it 0.3 s
later. The new clang is in the game since Wade, GD's 472cc74.

**The other hits under the player's gun** (measured with `tools\under-shot.js`; `out\under-the-gun\NOTES.md`):
the game starts a ball's hit `hitDelay(d)` = d/250 s after the shot, 32 ms at 8 m. So a ball into wood, stone,
the ground or cloth is lost under the six-shooter out to about 40 m; a cracked pane, a drinking glass and a head
he lives through nearly; a bottle, a pane, a crate, a barrel, a chair, a man hit or killed, a head burst and the
sign are heard. The head's sounds (`headHit`) start at the shot itself, the hurt and the death `hitDelay` later.
Asked of Wade, GD (mine, for Robin's ear): everything the player's own ball causes starts no sooner than 0.15 s
after his shot, the head's sounds with the hurt; an outlaw's ball as now. **In the game since his aefcdbf**
(`HOLD = 0.15` in his `sound.js`; `Math.max(hold, hitDelay(d))`): a ball into the world, a thing it breaks or
cracks, a man hurt or killed when the player's gun went off in that step, the sign's hit. Not held: an outlaw's
ball, the knife, a thrown thing, a fall. The head's sounds start with the hurt or the death. `?hold=0` on the
address plays every hit at once; any number works (`?hold=0.1`). The picture of a hit still comes at once, so
the sound is 0.15 s behind it under 37 m: if Robin finds it late, the hits are made to last instead. His count: one ball into the saloon's mug gives one clang
and five creaks in the next 10 s. Mine: one clang serves every board (they are all painted wood on iron), and one
creak serves the wind and the swing after a hit (the strength makes the difference).

**The horses, later still:** Virgil, AD's newest files hold a frightened horse to one hoof in 0.9 s and the rope
once in 4 s, and tell `rear`. With my limits on top, Wade, GD's fight by the saloon gives 52 hooves and the rope 4
times in 10 s (it was 173 and 10). The game looks for `horse_cry` on `rear` and is silent without it. The horses also tell `rear` now (he truly
leaves the ground with his forefeet; strength: how near the shot was): for a cry, once there is a recording.

## 2026-12-24: the land and the town's small things

**Robin ordered them** (in Virgil, AD's chat): "Work on updating the surroundjng graphics that add to immersion.
Like decorations, plants, pots. Things that would exist during that era." (2026-12-24) and "I want the enviroment
to feel interactable." (2026-12-23). `Art Director\out\land\` (his c40a799; not in the game yet): desert plants
that shake when a ball or a man goes through them, 358 small things in Bitter Wells, washing on five lines, eleven
hens in three yards, a windmill at x 60, z 33 (its wheel 7.75 m up), tumbleweeds, Boot Hill.

**What they tell** (`view.onSmall(what, [x, y, z], strength)`): `pot` (a clay pot breaks, by a ball or a man
running into it; 0.5 to 1.4 by its size, 0.2 to 0.55 m high; 47 in the town, most with earth and a plant, one a
water jar; an outlaw's ball breaks one too), `pumpkin` (bursts, about 1; four), `flap` (a sheet snaps, only
within 14 m, every 2.5 to 7 s; 0 to 1), `hens` (they scatter when he comes within about 2.3 m or a gun goes off
within about 15 m; about 1), `tin` (a can of flowers goes over; none stands yet). A bush shaken by a ball has no
moment yet (`world.plants.struck` knows it); the windmill has none. His `film-moments.json` lists `town.mp4`.

**Later the same day** (his 9d9ab17) three more moments, and a fourth thing told: `view.onSmall(what, at,
strength, by)`, where `by` is 'shot' for the player's own ball, 'outlaw' for an outlaw's, null for the rest.
`bush` (0 to 1: a ball through it 0.6 to 1 with `by` 'shot'; the player going through by his speed, walking
through a sage 0.54, running through a big chamisa 0.96; once as he goes in, never two closer than 0.22 s; an
outlaw tells nothing), `mill` (once each turn of 3 to 6 s, only within 25 m; 0.2 to 1 by the wind; at the wheel),
`jar` (the one water jar, by the adobe house's door; 1.2; shards and water, the ground left wet).

**My sounds** (`out\wave-1-land`): `smash_pot` (3), `smash_pumpkin` (2), `washing_flap` (4), `smash_jar` (2),
`tin_over` (2; Wade, GD's name for the can), `bush_shake` (4; a stand-in made without leaves), `mill_creak` (3).
Not made: the hens (`hens_scatter`, after Robin's yes to a download).

**In the game** (Wade, GD's ac61b00, `sound.small` in his `sound.js`; the table is in his `docs\sound-demands.md`,
"The town's small things"): the pot as the other things that break (reach 16, 0.25 + 0.75 of the nearness) times
the strength kept between 0.6 and 1.2; the pumpkin the same without the strength; the washing a small sound to
nothing at 20 m times (0.3 + 0.7 × strength), the nearest two lines only. By the player's own ball under the hold
(`Math.max(0.15, hitDelay(d))`); run into, or an outlaw's ball, at once. The hens: looks for `hens_scatter`,
silent without it, not twice within 1.5 s. The later four (his 44dc191): the jar as the pot at strength 1.2, under the hold when the player's own ball
broke it; the bush a small sound to nothing at 25 m times (0.3 + 0.7 × strength), under the hold when `by` is
'shot', at once when he walks through, not twice within 0.2 s (his; a quarter second at first, which dropped the second
bush of a run told 0.233 s after the first; changed in his 770596f); the mill to nothing at 35 m times
(0.3 + 0.7 × strength), started at the moment; the can as a thing that breaks at 0.7, none standing. His count at no volume: a pot shot from 4 m starts 0.15 s
after the shot, two pots run into start at once; beside a washing line five flaps in 20 s, the four files in
turn; walking through the brush `bush_shake` three times in 4 s, at once; a shot into the brush 0.15 s after the shot;
beside the mill `mill_creak` four times in 15 s, the three files in turn; the jar run into at once (his shots at
the jar missed it, so the jar under the hold is not counted). The first load is 13.5 MB of 15; the sound is
3.0 MB in 367 files.

## 2026-12-26: level 3, "The Noon Train"

Robin, 2026-12-26, in Wade, GD's chat: "Build a train level. A moving train that you are on. You need to progress
all the way ti the front to take down the leader of the train." Wade, GD's level (`src\data\levels\noon-train.js`,
`src\data\cars.js`; every number his, "mine"): from the caboose forward through the box car, the flat car, the
coach, the express car and the tender to the engine, 75 m; inside the cars, on the platforms between them (a plate
lies over each gap) and over the roofs; 13 m a second; the sky is noon; the outlaws hear 0.6 as far as in a street;
who comes down on the land is left behind. The leader is Slim Hollis, in the cab.

What the game can tell the sound (Wade, GD): inside or in the open, a number 0 to 1; the metres to the engine, 0 to
75; the moment a man falls off. His stand-ins are made in code (a rumble, a clack every rail length, wind).

My set is `out\wave-3-train\` (in the game since 2026-12-28 (Wade, GD, 3a4abfa)): `train_bed` 0.18, `train_wind` 0.15 on a roof, `train_engine`
0.168 at the cab, `train_whistle` 0.276 (3), `fell_off` 0.427 (2), `coupling` 0.313 (3). How I ask the game to play
them is in its `NOTES.md`. **The train's clock is the music's** (mine): a rail joint every 0.6 s, the two axles
0.15 s apart, ten chuffs a second; the bed is 16 bars and the engine 2 bars at 100 beats a minute, so the level's
song is written at 100 and the three loops are started at the same moment.

**In the game** since Wade, GD's def6c50 (2026-12-26), with my numbers as given; the files are
`assets/sound/wave-3-train` there, played by `rails` in `src\audio\sound.js`. To open the level:
`http://localhost:5180/?level=noon-train`. His beat is the game's clock, not the sound's: the bed and the engine
start where the game's clock says (the drum's zero), and after the game holds at a kill they run up to 3 in 100
slower or faster until in step. The level's rail is 7.8 m now (it was 11.9), so the picture's dip at a joint is on
the beat. The first load is 14.5 of 15 MB; the lengths stay. No outlaw is pushed off a roof by a shot yet. Mine,
told to him: a song must not be moved 3 in 100 (half a semitone, heard on any held note); no more than 3 in 1000,
or the music is never moved and the wheels follow it.

**The song's clock (Wade, GD, 2026-12-26, his 55d124f):** the music never bends; the wheels and the engine follow
the music's place. The 3 in 100 on the two loops stays until a song is in. His to solve before then: the game's
own beat is counted in the game's time, which falls behind the sound's by every hold at a kill (a hold of a whole
small step, 0.15 s, or a hold that stops only the picture).

**The longer train (Wade, GD, 2026-12-26; Robin the same day, in his chat: "The train looks too small and needs a
lot more details. It should also have different kinds of carts. Some with seats and rooms. Now it looks too thin
and empty."):** eleven cars and 163 m (it was seven and 80), each 5 m wide; new kinds: a stock car, a dining car
with a kitchen, a sleeping car with rooms, a saloon car with a bar and a piano. The speed, the rail of 7.8 m and my
keys stay. Mine, told to him: the engine's reach 36 m (it was 18), so it is heard over the front 45 % as before;
the whistle stays. Three keys more in the same folder: `car_rattle` (a loop of 4.8 s on the
train's clock, placed at the tables and the bar, reach 4 m), `smash_plate` (3), `piano_hit` (3). Asked: what
stands in the stock car, horses or cattle.

**The new cars in the game (Wade, GD, 3050e5b, 2026-12-26):** the engine's reach 36 m; `car_rattle` at the nearest
of nine laid tables and three places at the bar, × k (reach 4 m) × (1 − open), so only under a roof; a plate is a
thing of kind `plate`, one hit; a ball that ends in the piano's box plays `piano_hit` (reach 16, once in 0.2 s) in
place of the knock on wood. **The first load is 15.3 MB of 16** (his limit, moved 2026-12-26). The train from
the back: caboose, stock car (two of the town's horses in stalls, a bay and a grey, a gunman among them), box
car, flat car, passenger car, dining car, sleeping car (four rooms), saloon car (bar, piano), express car (a cage
of iron bars with a door, the safe), tender, engine. Mine: the cage's door is the jail's `cell_open`,
`cell_close`, `cell_locked`, no new sound; the horses on the car's floor get `horse_step_wood`, `horse_stamp_wood`,
`horse_paw_wood` (`out\wave-1-horses`; in the game since his ff6d196: a horse on a car of a train, or with wood under him by the same ray an outlaw's step uses, plays the `_wood` file). The cage's door is a door of kind "bars" and plays the cell's sounds already.

## 2026-12-27: level 4, "The Canyon Queen"

Robin, 2026-12-26, in Wade, GD's chat: "Now i want you to make a level, which is a massive hotel in the mountains.
You should start on a path leading up to the hotel. You cant see it from the start, it should be a great reveal as
you come up around the path further up. The hotel should overlook great canyons around. The hotel should have a big
basement, and some smaller houses around. Secret tunnels connecting. There should be a grand reception and big grand
stairs." And of its first pictures: "Make sure its not so square and empty. It should feel immersive".

Wade, GD's level (`src\data\levels\canyon-queen.js`, `src\data\grand.js`, `src\data\land.js`; every number and
name his, "mine", the names stand-ins): the sky is dusk. From the start a path up the mountain's west face with the
canyon beside it, round a corner into a cleft, round a second into a slot that climbs north (rock 5 m apart, 15 m
high), a ledge at its mouth, a timber bridge 22 m long over a chasm, and the hotel on a mesa with canyon on every
side. Round it a gatehouse, a stable, a bath house over a hot spring, a chapel with a bell, a pavilion on the north
rim. A fountain in the forecourt. Under each small house a shaft down to a tunnel; the tunnels end at hidden doors
in the hotel's cellar (looks: wine rack, loose stones, shelf, coal bunker; a bookcase in the office on the ground floor). Who comes lower
than 4 m has fallen into the canyon. The leader is Colonel Rook; his rooms are locked, the key in the cellar's
strongroom.

**The budget he gave** (2026-12-26, "mine"): OGG, one side for what has a place and two for beds, loops of 20 to 40 s
that close without a click, everything under 0.4 MB if I can; the first load is 15.5 of 16 MB.

**What I delivered** (`out\wave-4-hotel\`, 402 KB; `NOTES.md` there has the table of who plays what where):
`wind_mountain`, `wind_slot`, `hotel_hush`, `tunnel_air` (beds with one side: the game plays each twice at once,
one copy to the left, one to the right half the loop in and at 0.94 of its speed), `wind_gust` (3), `fountain`
(placed, reach 5 m), `clock_tick` (placed, reach 7 m), `secret_stone` (3) and `secret_wood` (3) for a door of kind
"secret" by its look, `fell_canyon` (2, an outlaw's "fell" on this level), `fell_canyon_own` (the player's). The
loops and the gusts are stored at 16 kHz, the fountain and the clock at 24 kHz. In the game; the four rooms' since 2026-12-28 (3a4abfa).

**Mine, said to him:** the clock has a place and is not in the hush; the beds are short with one side, for the
weight; the lower rates, for the weight; these files need not be in the first load.

**The level's song:** Ten Paces (2026-12-28). The three before it were turned down (Robin, 2026-12-27: "The others not so much"); in
`out\_archive\canyon-queen-candidates-2026-12-27\`.

**In the game** (Wade, GD, 2026-12-27; `peaks` in his `src\audio\sound.js`): the folder copied whole, my three
changes taken as made, played by my table. His own choices: one glide of about 1.5 s for every change; gusts also on
the path and the ledge; the fountain a quarter through a wall; a long-case clock stood in the lobby against the east
wall; my own fall starts when nothing is under me; an outlaw's cry at the low line (late, needs the rules). No
street's air on this level. To open it: `http://localhost:5180/?level=canyon-queen`.
The first load was then 15.88 of 16 MB; what he decided about it is in the budgets at the top and in the lake's
section below. **The hotel's new rooms** (Robin, 2026-12-27: "basement + engine room") stand in his list as "not
asked yet": the steam engine in the cellar's engine room, the fire in the smoking lounge, perhaps billiard balls.

## 2026-12-27: level 5, the village by the lake (Wade, GD's request the same day)

Robin, 2026-12-27, in Wade, GD's chat: "cozy big village by a big lake. Connected over some small island in the
lake, with bridges; some type of working facility going on (theme of the place)". Wade, GD's (mine, his): a brewery
(Brandt's Brewery, Amber Lake), first light in early autumn, mist; west to east a village on the shore, an island
with a bandstand, the coopers' island, the brewery's island, joined by a stone bridge, a covered wooden bridge and a
long trestle. A man wades in the shallows and swims in the deep; the outlaws do not swim. The level is built: `amber-lake`
(`src\data\levels\amber-lake.js`), the fifth in the game's list.

**The budget he gave** ("mine"): OGG as before, loops at the hotel's rates, the set under 500 KB. **It does not go
into the first load**: a level's own sounds will load when the level starts, so each level's set is its own folder.

**What I delivered** (`out\wave-5-lake\`, 32 files, 407 KB; `NOTES.md` there says how each is played): `lake_bed`
(one side, played twice), `lake_bird` (4, singles the game plays now and then), `step_water` (5), `swim_stroke`
(4), `splash_in` (2), `ball_water` (3), `water_wheel`, `steam_engine` (also the hotel's engine room),
`copper_boil`, `steam_off` (2), `step_bridge` (4), `barrel_set` (3), `barrel_roll`.

**In the game since 2026-12-27** (Wade, GD; I compared the files and ran it silent: the set is fetched, the four
loops start, a bird comes). To open it: `http://localhost:5180/?level=amber-lake`. How he plays it: the lake full
within about nine metres of open water and in it, 0.6 inland, 0.15 under a roof; a bird every 6 to 14 s;
`step_water` on a step with the mat `water`; `step_bridge` on wood with nothing under it down to the lake (the
trestle, the covered bridge, the jetties, the pier; the stone bridge plays the ground's step); `swim_stroke` on
the rules' `stroke`, every 1.7 m swum (`swimStroke` in `src\data\player.js`; at 2.3 m a second that is one every
0.74 s, and I made them for 1.3 s: open, told him); `splash_in` on `splash`, 0.5 to 1 by his speed; `ball_water`
where a ball strikes the water. Placed by the level's `ear`: the wheel at (30.9, 4.2, -6), reach 6 m, and the
wheel in the picture turns once in 8 s to fit the loop; the engine at (80, -1), reach 6 m, a third with a wall
between; one copper loop at the nearest of three in the brewhouse (58.6, 62 and 65.4 east, -15.6), reach 4 m;
steam above the brewhouse roof every 9 to 20 s, reach 12 m. Not used: the two barrel sounds (barrels do not roll
in the rules). No outlaw wades or falls in. The hotel's engine room does not play `steam_engine`: the hotel does
not fetch this set.
**The level's song:** Barrel Run (2026-12-28); the three before it were turned down the same day as the hotel's, in
`out\_archive\amber-lake-candidates-2026-12-27\`.

## 2026-12-27: the hotel's rooms, and what takes a ball (Wade, GD's two requests the same day)

**How the sets load now** (Wade, GD, his commit 0a72d74): the hotel's set (`wave-4-hotel`) is the hotel level's
own, fetched when the hotel starts (the lake names it too, for the bottle rack); the train's four long loops
(`train_bed`, `train_wind`, `train_engine`, `car_rattle`) are fetched when the train starts. Nothing in my files
changed. The first load is 15.36 of 16 MB.

**What changed in the game** (Virgil, AD's art, in): things take more balls and show them (a crate 8, a barrel 9, a
sofa 10 to 12; the table is in `Game Developer\assets\models\train\NOTES.md`), lamps go out when shot, a carried
thing is put down with Mouse 2 or E. The rules have a new event, `worn`: a thing took a ball and stands.

**Request 1, the hotel's rooms** (into `out\wave-4-hotel`, under 0.25 MB): places in hotel metres (x, z), Virgil,
AD's: the engine at (10.5, 3.7) in the cellar, the pond at (17, -19.9), the clock at (8.7, 8.6), hearths in the
lobby at (8.6, 1.6), the smoking lounge at (18.6, 6.5) one floor up, the colonel's rooms at (9.3, 6.4) two floors up.
Delivered: `hotel_engine` (a loop of 6 s, three turns: a flywheel turns once in 2 s; reach 4 m, so a seventh at
10 m), `garden_pond` (8 s, reach 2.5 m), `hearth_fire` (10 s, one loop at the nearest hearth, reach 2.5 m),
`billiard_balls` (3, when the table is struck). 130 KB. The clock is `clock_tick`, there since the 27th.

**Request 2, what breaks** (`out\wave-6-things`, for every level, so the first load: under 0.15 MB): `worn_wood`,
`worn_cloth` (on `worn`), `thud_metal` (a spittoon; also a bucket, a pan, a copper pot), `thud_case` (a
suitcase; also a trunk, a hatbox), `smash_lamp` (the game's `smash_<kind>` finds it if the kind is `lamp`).
Three files each, 104 KB. The names are mine, after the game's own events. In the game since 2026-12-28 (3a4abfa), as Wade, GD says:
`worn_wood` and `worn_cloth` in place of the wall's hit, for his balls and the outlaws', not for the knife and the axe; `thud_metal` for a spittoon and a pot, not the bucket (Virgil, AD draws it of boards, so
it lands as wood); `thud_case` for a suitcase, a trunk and a hatbox; `smash_lamp` for every lamp shot out. A ball into dark wood is wood now; it was heard as ground all over the hotel.

## 2026-12-27: the papercut circus (level 6), and the recordings

**The place** (Wade, GD's request; Robin: "Oh do the circus... papercut figures... With moving parts and layers"): a deserted circus
on a flat at night, everything driven by clockwork: card beasts nodding, a shooting gallery running, a carousel, a big
wheel, a paper theatre with a sea. The set is `wave-7-circus`, fetched with this level only; under 0.6 MB, the organ under 0.5.
Keys: `paper_hit`, `target_down`, `gallery_won`, `card_up` (start it as he starts to rise), and the loops `clockwork`
(reach 5 m), `carousel` (7 m), `wheel_creak` (9 m), `canvas` (in the big tent, played twice). The organ plays
The card parade at the carousel (Robin's pick, 2026-12-27; key `circus_organ`, a folder of its own, `circus-organ`): gain 0.3,
reach 20 m, never under 0.12 of its gain, duller with the distance (mine), half as loud under another roof (Wade, GD).

**The great show tent** (Wade, GD's request, 2026-12-28; Robin: "those massive tents with audience seats etc and swings comjng down
feom the roof, flaming rings etc"): dim, 88 by 64 m, a paper audience in ten rows. He pulls a rope: the rings catch fire, the swings come
down, the audience cheers, Quill laughs; then he flies over the rings on the swings, a net under him. The set is `wave-12-show`, fetched with this level only, under
700 KB. How each sound plays, with the times: its `NOTES.md`. The song there is the level's, Paper Teeth; the organ is not heard so far off.
In the game since the same day (`bigTent` and `PLAY` in `src\audio\sound.js`): the rings 0.3 s apart, the swings down in 3.4 s, a swing's rope 8 or 9 m (gravity 20: about 1.05 s from its end to its lowest
point), the crowd's "oooh" only while no outlaw within 45 m has him in sight. Outside, the murmur at a fifth, dull, gone 20 m off.
The acts (`wave-14-acts`): the curtain goes up in 2.0 s from the pull, 43 m from the balcony where he stands; three white horses at 8.1 m round the middle ring, a stride of 0.62 s, 0.37 of a stride apart; a lion
through each side ring, a leap every 2.6 s.

**Real recordings under old names**: `train_engine` (9.6 s now), `train_whistle`, `horse_step`, `horse_stamp`, `horse_paw`,
`bush_shake`, `lake_bed`, `lake_bird`, `water_wheel`, `copper_boil`, `steam_off`: new files and new gains, no change in the
code. **New files for names the game already calls**: `horse_snort`, `horse_cry`, `horse_chew`, `horse_drink`, `hens_scatter`.
The first load grows by 0.12 MB with them (15.36 to about 15.48 of 16; about 15.58 with `wave-6-things`).

## 2026-12-27: the gold stars and the end of a level

Every level has a boss and three gold stars; when he is down and they are found, in any order, the level is finished
(Robin, 2026-12-27). The rules' events: `star` with `n` (how many found) and `of` (3), then `cleared`; both can come in
one step of the game. The page with the numbers comes 2.4 s after `cleared`. The set is `wave-8-stings`, in the first
load (59 KB, the budget 60; about 15.64 of 16 MB with everything of mine in): `star` (file by `n - 1`), `star_last` when
`n` is `of`, `cleared` 0.75 s after its event. All at the ear, all in D. In the game the same day.
`secret` (one file, 12 KB more) followed, for his event `secret`: the player steps into a hidden place. Four levels have them:
Bitter Wells (the roof of the general store), the hotel, the lake and the circus. In the game the same day (a6d0692).

**The circus's new rooms, not asked for yet** (Wade, GD, 2026-12-27: he asks when Robin has walked through it). Virgil, AD's
crooked house and mirror house are in the level; a mirror breaks with the window's sound. Three rooms could have a sound of
their own: the drum that turns, the maze, the giant's eye at the window. The set `wave-7-circus` is 0.22 MB of its 0.5.

## 2026-12-27: every boss has a fight of his own

Robin's wish the same day; who does what is Wade, GD's (`src\data\bosses.js`, `src\sim\bosses.js`): Crane draws and reloads (Bitter
Wells), **Varn throws dynamite and blows out his lamps** (Lantern Gulch), Hollis lets off steam (the train), Rook calls guards and
charges with a sabre (the hotel), Shrike throws full barrels and slams a mallet (the lake), Quill laughs and runs (the
circus). The set is `wave-9-bosses`, 157 KB of 160, none of it in the first load: a level names its own man's sounds one
by one ("wave-9-bosses/boss_laugh"). Which event plays which is in the set's `NOTES.md`, read from his code while he was
writing it, so it may have moved. The two that are easy to get wrong: `boss_snuff` starts 0.3 s after `snuff`, and `boss_cask`
goes in place of `smash_barrel`, not on top of it.
**In the game the same day** (57c2810), as asked. **A sound can move now**: the laugh goes with the clown and the fuse with the stick
(`carry` in his `src\audio\sound.js`), so a sound that follows somebody can be asked for from here on. While Quill waits in his room
his laugh plays at 0.8 of its gain.

**Settings, Sound** (Wade, GD, the same day): one slider for everything, a second for the place alone (wind, water, train), and
silence when another window is in front. So a bed can be turned down by the player; a warning must never lie in a bed.

## 2026-12-27: five weapons more, and a ranch

The numbers are Wade, GD's (`src\data\weapons.js`, read the same day while he wrote them; every time of the guns has a second value
on the beat): heavy revolver a shot every 0.72 s, reload 0.5 + 0.36 a round + 0.44, five rounds, the blow lands at 0.15 s;
two six-shooters 0.3 s, twelve rounds, 3.2 s in one move; the lady's pistol two rounds, 1.1 s; dynamite lit and held, 2.6 s of
fuse, a blast as Varn's; the lasso leaves the hand at 0.18 s (0.12 to climb), flies 26 m/s for 13 m, drags a man at 8 m/s for
1.4 s at the most. Events: `lit`, `stickThrown`, `stickLaid`, `swing`, `rope` (`throw`, `man`, `thing`, `load`, `post`, `miss`,
`free`), `enemyUp`. A wanted man is not pulled off his feet.

His `sample()` has no playback rate: a sound that is to be higher or lower is a file of its own from here (`pair_left`).

**The ranch** is the place between the levels (Robin's idea; Wade, GD builds it): golden hour, nobody shoots, a board outside where
a level is picked. Budget: small, with their levels, nothing in the first load. A windmill beside the corral since that evening (its turn is told within 25 m: at the well, the barn and the corral, not at the board); its song is Porch Light (Robin's pick, 2026-12-28). The sets are `wave-10-weapons` (431 KB) and
`wave-11-ranch` (420 KB). A step or a landing in hay comes as `footstep` or `land` with mat `hay`, in every level. His gravity is 20 m a second a second: from the barn's loft he lands at about 9 m a second.

## The town on the cliff, in the snow (level 7; "Silver Stair" is Wade, GD's working name), 2026-12-27

Robin's words are in the brief. The rest is Wade, GD's: sunrise, a sea of cloud below, up in a cable cart, a boss who is a trapper. The set is
`wave-11-snow` (his name for it; 1.5 MB at the most without the music, it is 739 KB), fetched when the level starts. His events, read in
`src\sim\lifts.js` and `snow.js`: `lift` { `go`, `tower`, `fast`, `stop` }, `slide` { `crack`, `run`, `over` }, `trap` { by `player` or `shot` }. The
slide runs 3.2 s after the crack at 13 m a second; a trap holds him 1.6 s.

**All sounds are one flat list in the game, by name, over every set** (`src\audio\samples.js`): a name used twice takes the first one away
in every level. He asked for `cart_start` and `cart_stop`, which are the street's runaway cart (`wave-1-things`); so the cable cart's are
`cable_`. Check a new name against every `game\*.json` in `out\` before a set goes out.

The ore cart (Robin, 2026-12-27, in Virgil, AD's chat), as it stood at 16:10 that day: 150 m in 31.8 s; 2.4 to 4.7 m a second over the roofs and the
cloud, into the rock at 19 s, 7.2 at the fastest, out in the hall at 27 s, brakes for the last 2.5 s; two axles 1.2 m apart. Events: `lift` `in`, `go` 0.9 s
later, `stop`; no event for the brake, the mouth or the hall's wall. **The track moves while the level is built** (107 m and 22 s an hour earlier), so no sound may
hang on its length. `node sfx\wave-11-snow\_ride.js` prints these numbers from his code and renders the ride again. The set is 1094 KB now.
Up the ice (`src\view\tricks.js`, `BITES`): a hand bites every 0.64 m, about 0.27 s at 2.4 m a second; the axe right (`axe_ice`), the spike left (`spike_ice`). Abel Marten's one-shot
rifle is `rifle_near` and `rifle_far`, loaded with `rifle_lever_down`, `rifle_round`, `rifle_lever_up` (Wade, GD, 2026-12-27).

## 2026-12-28: levels in parts, stars on strings, the longer Bitter Wells

A level is a row of parts now (the event `part`, `src\sim\parts.js`), and a gold star may hang on a string where only a ball reaches it
(`starOut` with `how` `hangs`, then `starDown` as it lands; `src\sim\stars.js`). The set `wave-13-wells`: `part_done`, `star_shot` and `star_land` are for
every level and in D like the other stars, so they go at the song's `star_rate`; `gate_open`, `gate_close` (two leaves of boards, 4.4 m across), `church_air`,
`court_air` and `well_drop` are Bitter Wells' own. The mission: a long mud-brick church, a covered court with a well, cells, a hall, a kitchen.

**The longer Lantern Gulch** (Wade, GD's 84b1127, 2026-12-28; the first of five levels made longer): a gate in the cleft, a wash with lanterns, the diggings, and **a mine** (`src\data\mine.js`): a tunnel 16 m
long, a station, a high room dug out, a buried way, a hall on pillars of rock. He lights the charge (the fuse burns 6 s) and runs; the heap is gone in the picture in the instant it goes off. A **lever** that opens a
door is new for any level (`pulled` with sound `lever`). My set is `out\wave-15-mine\`: `mine_air`, `rock_fall`, `lever_throw`. More levels follow: he asks as he builds them.

**`wave-15-mine` is in the game** (Wade, GD, 2026-12-28, pushed), played as I wrote it, the song at half in the hill; `church_air` and `hall_bed` copied again. **All five levels are longer now.** What opens their ways and has a sound of its own in
`out\wave-16-ways\`: Amber Lake's steam engine (`pulls` id `engine`, it opens `loft-gate`) and the bolt of its hoist; Silver Stair's drifts (`fall: 'snow'`, taken by the slide 5.5 and 7.1 s after the bell: the second when the roar is over) and the
bolt of the mine's gate; the Canyon Queen's guest book (`sound: 'page'`); the Noon Train's `cab-gate`. A gate over 3 m wide takes 1.8 s to open in the picture; a smaller one is open at once.

**`wave-16-ways` is in the game** (Wade, GD's 2452f4d, 2026-12-28). A gate's leaves wait as long as its sound does (0.5 s after a key, 0.34 s after a bolt, 5 s for the loft's gate), so a strike in the file falls with the picture. `engine_start` goes through the same channel as its loop.

**He digs and he climbs** (Wade, GD, 2026-12-28, not pushed when I read it). The ice axe digs a drift away in four blows, one every 0.62 s, the axe landing 0.2 s after the press (event `dug` { left }; with the last, the gate opens and `drift_go` plays).
Pushing at an edge in the air, up to 0.46 m over his feet, he goes over it by himself (event `over` { mat }), 0.15 to 0.3 s after his jump; he is up after 0.1 s and down about 0.45 s after the event. Sounds: `out\wave-17-dig-climb\`.

**All Souls** (level 8, built before Low Water: Robin, 2026-12-28, "Focus on the cemetary level should be dark and scary. Good crypts and big dungeon."; the plan is `docs\plan-two-levels.md`, the rules `src\data\night.js`, the undertaker `src\data\bosses.js`). A yard with iron gates, six crypts, a dungeon
on two floors, the cathedral over it. His lantern (F) is the light he can trust. Events: `lantern` { on }, `rises` { id, x, y, z } (1.6 s until he stands), `fright` { what, x, y, z, from, to, time } (slam 0.7 s, crows 5, candles 3.2 farthest first, ghost 4, lid 1.2, knock 2.4, breath 2.6, bell 6; at least 9 s apart), and
Pell's `boss`: enter (when the lid is shut), creak (1.25 s before he is out), step, load, dark. Sounds: `out\wave-19-all-souls\`.

**Low Water** (level 9, built after All Souls; the plan is `docs\plan-two-levels.md`): a dry town under a timber dam; he burns fuses, the dam breaks while he stands on it, and he goes back over the flooded roofs in a scow; Enoch Tarr dives, opens sluices, and has the harpoon gun. Sounds: `out\wave-18-low-water\`.
**Their songs** (Robin, 2026-12-29, in Virgil, AD's chat: "The songs for all souls are all good. Can we use them in differebt places or sometjing? For low water - C"): `song_all_souls_hill` No Flowers, `song_all_souls_under` Knock Twice, `song_all_souls_church` Evensong, `song_low_water` High Ground, with
`flood_from` for the scow. The places are Wade, GD's; where the organ is heard and where a song is, `out\songs\NOTES.md`. Their weight, 5.2 MB for the three of All Souls, is fine (Wade, GD, 2026-12-29): each is fetched only when its place is near, none in the first load, two at most kept unpacked (about 100 MB). **Their looks** (Robin, the same day): "The crooked church.", black timber, all leaning, a pit in the earth below; "The scaffold.", grey boards, a dam of logs.
The church's sounds are timber since then (`nave_air`, `organ_loft`, `organ_stop`, `step_church`); what is below is **earth held up by timber** (Virgil, AD's choice, 2026-12-29, until Robin has judged it): only the founders' lid is stone, only the miser's gate, the last gate, the gate behind the altar and the chains are iron. The crypts and the upper dungeon have trodden dry earth, the lower dungeon wet earth, the great hall and the way over the black water loose planks, Pell's hall boards on earth. The rooms are dug: close, dull, hardly any ring, but for the great hall. Which sound is what, and which step goes where: `out\wave-19-all-souls\NOTES.md`. Not in the game until his crypts and dungeon are.

**The windows** (Wade, GD, 2026-12-29): the first ball makes a hole with cracks (`crack_pane`), the second throws the glass out (`smash_pane`; over 2 square metres `smash_pane_big`): pieces land after 0.4 to 0.7 s and break again; now and then a last piece 0.2 to 0.7 s later (`pane_last`, started as it lands). Sounds: `out\wave-21-glass\`. In the game since 9076c4a: `smash_pane_big` with a reach of 22 m, and a third crash takes the place of the first.

**`wave-19-all-souls` is in the game** (Wade, GD's f1de9ab, 2026-12-28, pushed), played as its notes say: the organ through a low-pass of 700 Hz outside the cathedral; the rest at 0.45 while the breath lasts; `coffin_open` from its own place round the player. He read every sound but `keys_ring` in the game's log
(the turnkey saw him first). The songs are in since 9076c4a (2026-12-29): none on the road until the gates have shut, none in the church while the organist plays and for 6 s after he falls, a third as loud while Pell is in a coffin; the organ is silent wherever a song plays.

**`wave-18-low-water` is in the game** (Wade, GD's 63a5fe2, 2026-12-28, pushed), played as its notes say: `dam_break` starts 2 s early, so that its burst falls on the moment the dam goes; `flood_air` from 7 s into it; Tarr's bubbles stop 0.3 s before he comes up. He saw every sound start in the game's list; nobody has listened. The song's slot is ready: silent from the fuse until
the scow moves, half as loud while Tarr is under. The bridge from the mill (the flume's last piece) falls for 2.2 s and lands 36 m from the winch; it borrowed `scow_bump` until `bridge_rope` and `bridge_land` came.

**Steps on stone** (Wade, GD, 2026-12-28): the game asks for `step_stone` and `outlaw_step_stone` wherever `onStone(g, mat, x, y, z)` holds (a thing of stone, the rock of a cave or a dungeon, ground the level calls paved with `air.stone`) and plays the steps on earth till they are there. Which part of All Souls he is in: `ward(g)`, `hill`, `crypt`, `low` or `nave`; in other levels `caveAt(g)`, 1 a tunnel, 2 a hall. Sounds: `out\wave-20-stone\`, with a wet pair for `low` and the room's answer (`step_vault`, `step_nave`).

## 2026-12-30: the outlaws speak, nine weapons more, the blood

**Voices** (Wade, GD): four men, `voice_<a|b|c|d>_<name>_<n>.ogg` in one folder, the names `see hear seek hit down load near boom won idle`; 2.5 MB for all, fetched after the level has begun; one man speaks at a time, never the same line twice running, each with a rest; the grunts and yells stay for those who say nothing. As wired the same day (Wade, GD): 3 s of quiet after a line, 8 s for the same man, `boom` breaks in, a dying man stops in the middle of a word, `see` in place of `outlaw_spotted`, `hear` of `outlaw_alert`; an outlaw loads after 6 shots (7 with a rifle, 2 with a shotgun). Sounds: `out\wave-22-voices\`.

**Nine weapons** (`src\data\weapons.js`, 2026-12-30): `quick` 7 rounds, one in 0.18 s, all seven loaded in one move (1.3 s, in at 0.577 of it); `marshal` 6, 0.55 s, a round 0.34 s; `nine` 9, 0.3 s, Mouse 2 its barrel of shot, the next shell in within 1.9 s; `thirty` 30, 0.3 s, three rounds in 0.48 s;
clubs, `swing` at the press and `slash` when it lands: `broom` 0.16 s (legs 0.22), `hayfork` 0.16 (charge 0.24), `hook` 0.10 (drag 0.18), `anchor` 0.38 (into the ground 0.55); `rocket`: `lit`, 0.34 s later `thrown`, bursts at the latest after 1.15 s; stood in the ground (`stickLaid`) it goes up after 2 s (`thrown` with `up`). Wired the same day (Wade, GD): the seven rounds of `quick` land at 0.544 of its reload, the picture's moment. Sounds: `out\wave-23-weapons\`.

**The blood**: a wound spurts, a headshot is a fountain for about 1.5 s. Sounds: `out\wave-24-blood\`.

**All three are in the game** (Wade, GD's c24424a, 2026-12-30, pushed, from our 2b2eeb6). Who speaks is his, in `src\audio\voices.js`, counted as the bot plays: one in 11 s asks where he went (`seek`; before that two lines in three were); `see`, `hit`, `load` and `down` wait 0.4 s after a small line and 1.4 s after one of their own, not 3; nobody past 26 m takes a turn. That gives 5.6 to 10 lines a minute.
**For a next set of voices**: `seek` and `see` are heard most by far (18 and 12 of 44 in Bitter Wells), so more lines there are worth more than anywhere else. No request yet; Robin hears these first.
