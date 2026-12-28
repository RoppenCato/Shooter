# Silver Stair: the town on the cliff, in the snow

Hank, SD, built and delivered 2026-12-27. Asked by Wade, GD the same day. Robin, 2026-12-27, in Wade, GD's chat: "Snow seems great!",
then "I like town on a cliff. Would be cool if you enter by going in on a cable cart up the mountain". Every choice here is
**mine** until Robin has heard it. **Nobody has heard any of it**: I cannot hear; it is measured only. Not tested in the game.

## One name is not what was asked, on purpose

**The cart's five are called `cable_…`, not `cart_…`.** `cart_start` and `cart_stop` are already the runaway cart on the street
(`wave-1-things`), and the game keeps every sound in one list by its name: two more of the same name would have taken the street's
cart away in every level. Nothing else here shares a name with any set.

## The ore cart, added the same evening

Robin, 2026-12-27, in Virgil, AD's chat: "Would be cool with a cart that goes into the mountain also." Seven more sounds, on Wade, GD's
request: `ore_bed`, `ore_rock`, `ore_start`, `ore_joint`, `ore_brake`, `ore_stop`, `hall_bed`. **The first 22 are the same files as before.**
Listen: **`ore_ride.mp3`** (0:37, stereo), the whole ride at the game's own speeds and gains: 0:00 he gets in; 0:01 out over the roofs; 0:20 into the rock;
0:28 out in the hall; 0:30 the brake; 0:33 it stands. `node sfx\wave-11-snow\_ride.js` renders it from the way and the rules in
`silver-stair.js` and `lifts.js`, as they stood 2026-12-27 at 16:10 (150 m, 31.8 s from `go`, 7.2 m a second at the fastest).

How the game plays it (v is metres a second). Nothing here hangs on how long the track is:

1. **`in`: `ore_start`.** It has your 0.9 s in it: the block is knocked away at 0.80 s and it rolls at 0.90 s. It is gone at 2.9 s.
2. **`go`: start `ore_bed` and `ore_rock` in the same frame, and always give both the same rate.** They are the same wheels at the same
   places, so one can be faded into the other at any moment and nothing jumps. Rate **0.72 + 0.07 v**. Of the gain: (v / 4) ^ 0.8 up to
   4 m a second, then 0.06 more for each metre a second. In the open the rock's is at 0; at the mouth they change over in about 0.3 s
   (0.12 in `setTargetAtTime`), and back again as he bursts into the hall. **Go by the mouth and the hall's wall, not by "a roof over
   him"**: the hall has a roof too, and there the walls are far off.
3. **`ore_joint`** is one pair of wheels: twice, as your stand-in does it, the back ones 1.2 / v later at 0.75 of the gain. Of the gain 0.65 at 2.4 m
   a second and all of it at 8; a quarter more in the rock.
4. **`ore_brake` is only the grinding, 2.6 s, and the timber is a sound of its own, `ore_stop`, on your `stop`.** You asked for the two in one file.
   But how long it brakes depends on how fast it comes, and that changed while I worked (2.9 s in the afternoon, 2.5 s now): in one file the
   cart would meet the timber too soon or too late every time you move the track. Start the grinding at the first frame with
   `l.v * l.v >= 5.2 * (length - l.k)`, where your own rule begins to brake; at `stop` fade it out in 0.05 s. The loops run on under it: they slow with v.
5. **`hall_bed`** from the mouth on at 0.4 of its gain, in the hall all of it, `cliff_wind` down to 0.12 of its own. The fire is not in it, since it
   burns in one place: `hearth_fire` (`wave-4-hotel`, 46 KB) set at the fire would do; say if you want it copied into this set under a name of its own.

## The spike in his left hand, the last one in

Wade, GD, 2026-12-27: up the ice each hand sounds on the frame it bites, the axe right, an iron spike left; the spike was `axe_ice` played 1.32 times
as fast. It has its own three now, **`spike_ice`**. In `sound.js`, `iceSpike`: `file: 'spike_ice'`, **gain 0.7 as for the axe, and no `rate`** (the file is
4 dB quieter by itself, as yours was). If you like, take the two in turn on the way down as well, both at your 0.36 and 0.9.
Everything else in the set is byte for byte what it was.

Listen: **`ice_climb.mp3`** (0:17, twice as loud as in the game): 0:01 the axe in both hands, as it is now; 0:06 the axe and the spike; 0:12 down again.

## To listen

`preview.mp3` (0:59), as loud as the game plays it, but for the three beds, which are 6 dB up or a phone would not show them:

- 0:00 the six-shooter, for the measure
- 0:02 in the cloud; 0:03 the cable cart goes; 0:09 over a tower; 0:12 out on top; 0:15 the brake let off; 0:18 a tower; 0:21 it bumps in
- 0:24 steps in snow, and two drops
- 0:32 the church bell; 0:33 the snow lets go; the slide, loudest at 0:36; 0:39 bits falling
- 0:43 the ice axe: drawn, two swings, four grips in ice; 0:48 into a man twice, into wood twice, off stone twice
- 0:54 a bear trap shuts, twice; 0:56 a ball sets one off; 0:57 the trapper is gone in the snow

On the phone page: the World, Things and Hits tabs, the rows at the top of each. **The slide and the cloud are low sounds: a phone
shows half of them.** Headphones for those.

## The sounds, and where the game plays them

| Key | Files | Length | Size | Gain | When |
| --- | --- | --- | --- | --- | --- |
| `cable_bed` | 1, stereo loop | 24.0 s | 120 KB | 0.18 | all the ride, from `cable_start` to `cable_stop`; not placed. **Brake off: play it at 1.35**, up from 1 in a second and a half |
| `cable_start` | 1 | 1.9 s | 13 KB | 0.531 | lift `go`. The lever at 0, the rope takes the weight at 0.33 s. At the ear when he rides |
| `cable_stop` | 1 | 2.8 s | 15 KB | 0.654 | lift `stop`. It bumps in on the first sample; the big wheel runs down behind it, tooth by tooth, for 2.7 s |
| `cable_tower` | 2 | 0.9 to 1.0 s | 15 KB | 0.669 | lift `tower`. Iron at 0 and at 0.27 s, and the cart shakes. For the ore bucket or a cart he only sees: placed, reach 14 m |
| `cable_fast` | 1 | 2.0 s | 12 KB | 0.692 | lift `fast`. The lever, the shoe barks, the wheel runs away |
| `ore_bed` | 1, stereo loop | 14.0 s | 77 KB | 0.2 | the ore cart in the open, by the speed (above) |
| `ore_rock` | 1, stereo loop | 14.0 s | 76 KB | 0.34 | the same in the rock; in step with `ore_bed` |
| `ore_start` | 1 | 2.9 s | 14 KB | 0.398 | lift `in`: the block at 0.80 s, it rolls at 0.90 s |
| `ore_joint` | 3 | 0.1 to 0.2 s | 12 KB | 0.457 | every 4 m, twice each time. Never the same file twice running |
| `ore_brake` | 1 | 2.6 s | 15 KB | 0.531 | from the frame it begins to brake; faded out at `stop` |
| `ore_stop` | 1 | 0.5 s | 5 KB | 0.563 | lift `stop`: the timber, on the first sample |
| `hall_bed` | 1, stereo loop | 32.0 s | 139 KB | 0.12 | inside the mountain; not placed. Packed again 2026-12-28: the first file had a small step at its join |
| `cloud_wind` | 1, stereo loop | 26.0 s | 105 KB | 0.1 | inside the cloud; not placed. Over to `cliff_wind` in about 3 s as he comes out on top |
| `cliff_wind` | 1, stereo loop | 36.0 s | 250 KB | 0.13 | the town, for the rest of the level; not placed. Under a roof at 0.3 |
| `step_snow` | 6 | 0.2 to 0.3 s | 27 KB | 0.219 | his steps; an outlaw's the same, placed. Never the same file twice running |
| `land_snow` | 2 | 0.3 to 0.4 s | 9 KB | 0.254 | down into snow from a jump or a drop |
| `bell_snow` | 1 | 5.0 s | 34 KB | 0.631 | the bell, on the pull. Placed at the bell, reach 40 m: it is a big bell and he is under it |
| `slide_crack` | 1 | 1.8 s | 9 KB | 0.832 | slide `crack`, half a second to a second after the bell. Not placed, or with a reach of 60 m or more |
| `slide_run` | 1 | 6.3 s | 28 KB | 0.95 | **start it together with `slide_crack`**: it is loudest at 3.0 to 3.2 s, and your wait is 3.2 s. A reach of 60 m, or not placed |
| `slide_after` | 1 | 3.3 s | 15 KB | 0.243 | slide `over` |
| `axe_draw` | 1 | 0.3 s | 5 KB | 0.248 | the axe comes into the hand: leather, and its head rings at 0.18 s |
| `axe_swing` | 2 | 0.3 s | 10 KB | 0.204 | with the press; it passes at about 0.08 s |
| `axe_ice` | 3 | 0.3 s | 20 KB | 0.531 | it bites (Mouse 2); his right hand up the ice at 0.7 of the gain |
| `spike_ice` | 3 | 0.15 to 0.2 s | 15 KB | 0.537 | the iron spike in his left hand, up the ice: 0.7 of the gain, at its own speed. Never the same file twice running |
| `axe_flesh` | 2 | 0.3 s | 10 KB | 0.55 | at the blow, placed at the man, reach 8 m |
| `axe_wood` | 2 | 0.2 s | 9 KB | 0.496 | it goes into wood |
| `axe_stone` | 2 | 0.1 s | 8 KB | 0.432 | it glances off stone or iron |
| `trap_snap` | 2 | 0.3 s | 11 KB | 0.862 | trap by `player`: the pan at 0, the jaws at 0.03 s. At the ear; on another man placed, reach 14 m |
| `trap_shot` | 1 | 0.3 s | 5 KB | 0.759 | trap by `shot`: the ball on iron, then the jaws. Placed, reach 14 m |
| `snow_whirl` | 1 | 1.2 s | 9 KB | 0.295 | the trapper throws up the snow and is gone. Placed at him, reach 14 m |

**1094 KB in all**, of the 1.5 MB; every effect far under 60 KB, every loop under 250 KB. Fetched when the level starts.

**The loop at another speed.** `cable_bed` needs a playback rate, as your train's bed already has (`rail.rate`): hum, creaks and air go up
together. If you would rather have a second file, say so and I make it.

**The slide in one line:** bell; 0.5 to 1 s later `slide_crack` **and** `slide_run` in the same frame; `slide_after` at `over`. If a
blast set it off, no bell and no wait.

## What each one is, and why

- **The cart.** The hum is a real rope of iron under load, near enough: the mast of a wind turbine at low speed, recorded on the metal.
  The creaks are a big rope swinging with a weight on it. A tower is iron on iron twice, because a cart has two wheels on its grip.
- **The ore cart.** Real iron wheels on irons: a freight train going by, slowed until it weighs what one cart weighs. Over it an iron box
  shaking, a timber under the irons every 0.6 m, and one dry wheel that complains once a turn, so the speed is heard, not only the noise.
  In the rock the very same wheels, with walls an arm's length off throwing them back. The brake is an old Paris underground train
  braking, and a rusty gate for the howl, both slowing down with the cart and catching harder the slower it goes; then the timber, and the empty box jumping once.
- **The great hall.** Still, cold air, the frozen fall dripping on his left, a drop now and then somewhere else, ice and timber giving a
  little, all of it with the size of the room round it.
- **The cloud and the cliff.** The cloud is a storm heard from inside a house: close, muffled, nothing in it to look at. Out on top the
  wind is wide, with a thin whistle off the rock and dry snow running in the gusts, so coming out of the cloud is heard as well as seen.
- **Steps.** Robin's own pick from the Survival game ("steps in the snow", version b). On that recording the loud grain comes a quarter
  of a second late, too late for a man who runs, so the crunch is evened out and its weight is at the front.
- **The bell.** The last stroke of a real church bell, at under two thirds of its speed: a bigger bell. The far wall gives it back twice.
- **The slide.** Nobody has a free recording of one that I could find, so it is built: thunder, a low roar that opens and closes as it
  passes, eighty clods, stones, boards breaking. First only the ground, then a wall of it, then away below him.
- **The axe.** Iron first, then the ice giving round it (real ice, broken), then splinters running down the face. The swing is
  Robin's picked swing from the Survival game.
- **The spike.** The axe is a head with weight behind it; the spike is a thin point pushed in by a hand. So: a small bright tick of iron, one clean crack
  of ice instead of a whole piece giving way, the heel of the hand, a few splinters. Half as long as the axe and an octave over it, and 4 dB
  quieter at the ear, so hand over hand is heard as two tools and not as one, played fast.
- **The trap.** A real rat trap (his pick for a trap in the Survival game) at half its speed, two jaws of iron over it, its chain.
- **The trapper gone.** Snow thrown up with both arms, the coat, and the powder coming down where he was.

## Not tested, and open

- In the game since 2026-12-27 (Wade, GD: up and down the ice he read axe, spike, axe, spike on the frame each hand bites). Not heard by anybody yet.
- For Robin: does the mountain close round you when the ore cart goes in? Does the cable cart feel like hanging in the air? Is the slide big enough to run from? Is the bell a church bell, or too big?

All recordings are CC0 (BigSoundBank; Kenney; rubberduck; Independent.nu), but for the swing (remaxim and qubodup, free for any use) and the axe in
wood, whose recording (the Wood Chopping pack) may be used in a game and is kept out of the repo: `sfx\ref\README.md`.
