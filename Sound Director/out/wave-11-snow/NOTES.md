# Silver Stair: the town on the cliff, in the snow

Hank, SD, built and delivered 2026-12-27. Asked by Wade, GD the same day. Robin, 2026-12-27, in Wade, GD's chat: "Snow seems great!",
then "I like town on a cliff. Would be cool if you enter by going in on a cable cart up the mountain". Every choice here is
**mine** until Robin has heard it. **Nobody has heard any of it**: I cannot hear; it is measured only. Not tested in the game.

## One name is not what was asked, on purpose

**The cart's five are called `cable_…`, not `cart_…`.** `cart_start` and `cart_stop` are already the runaway cart on the street
(`wave-1-things`), and the game keeps every sound in one list by its name: two more of the same name would have taken the street's
cart away in every level. Nothing else here shares a name with any set.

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
| `axe_ice` | 3 | 0.3 s | 20 KB | 0.531 | it bites (Mouse 2); each grip as he climbs at 0.7 to 0.8 of the gain |
| `axe_flesh` | 2 | 0.3 s | 10 KB | 0.55 | at the blow, placed at the man, reach 8 m |
| `axe_wood` | 2 | 0.2 s | 9 KB | 0.496 | it goes into wood |
| `axe_stone` | 2 | 0.1 s | 8 KB | 0.432 | it glances off stone or iron |
| `trap_snap` | 2 | 0.3 s | 11 KB | 0.862 | trap by `player`: the pan at 0, the jaws at 0.03 s. At the ear; on another man placed, reach 14 m |
| `trap_shot` | 1 | 0.3 s | 5 KB | 0.759 | trap by `shot`: the ball on iron, then the jaws. Placed, reach 14 m |
| `snow_whirl` | 1 | 1.2 s | 9 KB | 0.295 | the trapper throws up the snow and is gone. Placed at him, reach 14 m |

**739 KB in all**, of the 1.5 MB; every effect far under 60 KB, every loop under 250 KB. Fetched when the level starts.

**The loop at another speed.** `cable_bed` needs a playback rate, as your train's bed already has (`rail.rate`): hum, creaks and air go up
together. If you would rather have a second file, say so and I make it.

**The slide in one line:** bell; 0.5 to 1 s later `slide_crack` **and** `slide_run` in the same frame; `slide_after` at `over`. If a
blast set it off, no bell and no wait.

## What each one is, and why

- **The cart.** The hum is a real rope of iron under load, near enough: the mast of a wind turbine at low speed, recorded on the metal.
  The creaks are a big rope swinging with a weight on it. A tower is iron on iron twice, because a cart has two wheels on its grip.
- **The cloud and the cliff.** The cloud is a storm heard from inside a house: close, muffled, nothing in it to look at. Out on top the
  wind is wide, with a thin whistle off the rock and dry snow running in the gusts, so coming out of the cloud is heard as well as seen.
- **Steps.** Robin's own pick from the Survival game ("steps in the snow", version b). On that recording the loud grain comes a quarter
  of a second late, too late for a man who runs, so the crunch is evened out and its weight is at the front.
- **The bell.** The last stroke of a real church bell, at under two thirds of its speed: a bigger bell. The far wall gives it back twice.
- **The slide.** Nobody has a free recording of one that I could find, so it is built: thunder, a low roar that opens and closes as it
  passes, eighty clods, stones, boards breaking. First only the ground, then a wall of it, then away below him.
- **The axe.** Iron first, then the ice giving round it (real ice, broken), then splinters running down the face. The swing is
  Robin's picked swing from the Survival game.
- **The trap.** A real rat trap (his pick for a trap in the Survival game) at half its speed, two jaws of iron over it, its chain.
- **The trapper gone.** Snow thrown up with both arms, the coat, and the powder coming down where he was.

## Not tested, and open

- Not heard by anybody, and not in the game yet.
- For Robin: does the cart feel like hanging in the air? Is the slide big enough to run from? Is the bell a church bell, or too big?

All recordings are CC0 (BigSoundBank; Kenney; rubberduck; Independent.nu), but for the swing (remaxim and qubodup, free for any use) and the axe in
wood, whose recording (the Wood Chopping pack) may be used in a game and is kept out of the repo: `sfx\ref\README.md`.
