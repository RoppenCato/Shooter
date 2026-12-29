# The six-shooter in the hands

Virgil, AD. First cut 2026-12-22; made anew 2026-12-23.

## What it is, and why

Robin, 2026-12-22: "I also want you to work extra hard on the model of the hand and the guns. Make animation look
amazing, engaging, smooth and feel snappy." And: "The reloading and gun handling needs to feel satisfying also.
Running around shooting should almost feel like an "artistic dance of music and violence"".

Robin, 2026-12-23: "Pull in a new agent to look at the animations and graphics of the hands and weapons. It should
observe and judge them objectively like an art designer from another company. Then it should give you feedback and
ideas on improvement. Make those improvements."

An outside art designer (a fresh agent that had seen none of the work) judged the first cut, then the rebuilt one. What
it said, its marks and what became of each point: `REVIEW.md`.

| File | What |
| --- | --- |
| `six-shooter.glb` | the model, its two painted pictures and its eleven clips |
| `six-shooter.json` | its numbers: where to hold it, the steps of light, triangles, sizes, clips, the names of the parts, the places on it |
| `steppaint.js` | the paint of the look: light in coloured steps, and one flat glint on metal. For the game to take as it is |
| `before-after.jpg` | the first cut on the left, this one on the right: four moments |
| `sheet.jpg` | six moments in the street at golden hour |
| `reload-ends.mp4` | the two ways the reload can end, one above the other. Not in git |
| `six-shooter.mp4`, `before-after.mp4` | the film: the gunfight at full speed (60 frames a second), then the reload and the fanning four times slower; and the same with the first cut above it. Not in git (films are heavy); made again as below |

## The swallows (2026-12-29)

Robin (in Wade, GD's chat, 2026-12-28): "Then go through the different weapons and see what you can improve there." The six-shooter is on the
screen most of all and was the plainest of the fourteen. Now a swallow in gold flies on each land of its cylinder, a vine runs out along the
barrel and over the frame, and there are rings at the muzzle and the cylinder. The gold is rubbed away in places. The pair wears the same.
How it looks is **mine**; `swallows.jpg`.

**In the same drop** (whole files, copy each folder's `.glb` and `.json` over the old ones, no code to change):

| File | What | Bytes before | now |
| --- | --- | --- | --- |
| `six-shooter\six-shooter.glb` | the swallows; written small | 1 249 228 | 664 032 |
| `pair\pair.glb` | the swallows | 705 124 | 732 444 |
| `oil\oil.glb` | the rag is darker: in the sun it glowed as if it were lit | 402 404 | 401 228 |
| `derringer\derringer.glb` | the pearl of the grip is darker: it glowed too | 446 356 | 445 028 |
| `rifle\rifle.glb`, `longrifle\longrifle.glb`, `knife\knife.glb` | nothing to see; only written small | 1 896 720 | 1 181 216 |

Together 1.3 MB less. The shapes, the clips and their lengths, the names and the places are the same; only the steps of light of the white cuff
of the six-shooter, the pair and the lady's pistol follow the other guns now (it does not glow in the sun).
Looked at in the running game: in the sun, at night, in a cellar by lamplight, and through a whole reload. 567 tests and the build pass in my copy with
these files in it. Not tested: the knife's throw and every clip of the rifles again (only the way the numbers are written changed: no point moved).

## What is new since the first cut

- **The hand is one skin** over its bones, sculpted and painted: a web between thumb and finger, knuckles, nails,
  creases, a pale line where the cuff keeps the sun off.
- **He holds the gun.** The fingers were closed on the grip by measuring until they touched. The first finger is
  inside the guard on the trigger; the thumb lies along the frame.
- **The gun has a painted picture:** a blue steel that stays blue whichever way it is turned, a frame in a few soft
  colours close to each other, walnut with six cut notches, steel worn bright where a holster rubs. The grip has its curve.
- **Every clip is made again** on the same lengths and the same clicks. To be cocked the gun rolls up in the palm, so the
  thumb reaches the hammer in a natural arch. The fanning hand goes round in one flat loop. A round is held between
  thumb and finger, more wait in the palm. After the last one the thumb spins the cylinder once round.
- **The reload stands clear of the man you are fighting.** On a box round an outlaw in the middle of the street it covers
  none of him at three moments measured (the first cut covered about half).

## The left arm (2026-12-24)

Robin, 2026-12-24: "His left arm is twisting in some weird ways when holding and reloading". The left forearm now hangs
from a real shoulder; nothing else in the file moved, and every moment is the same. More in `out\armoury\NOTES.md`.

## The numbers

- `six-shooter.glb`: 1 249 228 bytes. 11 988 triangles and 9 461 points for the gun and both hands (the limit is 12 000),
  6 things to draw, 50 parts.
- Two pictures inside it, 1024 by 1024, JPEG, colour only: the gun and the hand, each under 300 KB.
- The gun is 281 mm long and 134 mm high. Metres, y up, the muzzle towards +z, the origin at the middle of the grip.
- Six paints: `steel`, `brass`, `walnut`, `skin`, `cuff`, `sleeve`.
- Held at `[0.125, -0.152, -0.385]`, turned `[0.055, 0.17, 0.02]`, in the gun's own camera of 54 degrees (`hold`).
- The clips are written down 120 times a second (`idle` 20).

## The clips

Times in seconds from the start of the clip. Lengths and moments are the first cut's, so the rules and the sounds stay.

| Clip | Length | What happens, and when |
| --- | --- | --- |
| `idle` | 2.40, loops | the hold: the hammer back, the gun breathing in a slow figure of eight; once a round the fingers take a fresh hold, one after another |
| `fire` | 0.40 | the shot is the first frame. The top of the kick by 0.05; the gun stays rolled up in the palm, the thumb goes over the hammer (on it at 0.14) and draws it, **click at 0.30**; then the gun rolls back down into the hold |
| `alt` | 0.13, runs on itself | a fanned shot: the shot at 0; the hand follows through down to the left, comes round in one loop, its fingers on the spur at 0.068, the hammer back at 0.126 |
| `dry` | 0.40 | the hammer falls on nothing at 0; a moment of nothing; then the gun is tipped up and turned to be looked at, the hammer drawn back, **click at 0.30** |
| `draw` | 0.30 | from the lower right, the wrist first and the muzzle hanging; it whips up past level by 0.11 and settles; the hammer comes back on the way, **click at 0.20** |
| `reloadStart` | 0.45 for the rules; the clip runs on to **0.64** | the gun rolls over in about six frames, a little past and back; the **gate snaps open at 0.17**; six empties leave between 0.20 and 0.27, the last one sticks and is flicked out at 0.335; the left hand is up with the first round at 0.47, and moves a little while it waits |
| `reloadRound` | 0.30 | one round: it **seats at 0.108**, pushed home by the thumb; the cylinder clicks on at 0.16; the next round rolls up out of the palm by 0.26. It ends as it starts |
| `reloadRoundB` | 0.30 | the same round, the gun leaning the other way. For every second round |
| `reloadLast` | 0.30 | the last round: **seats at 0.108**, pushed harder; then the thumb runs down the cylinder and sends it **once round, six clicks, from 0.18 to 0.29**, fast and slowing; it ends over the gate. **Needs 0.41 s from the last seat to the hammer's click** |
| `reloadLastQuick` | 0.30 | the last round without the spin: **seats at 0.108**, and by 0.165 the thumb lies over the open gate. **For the rules as they are** (0.30 s from the last seat to ready, 2026-12-23) |
| `reloadEnd` | 0.28 | the thumb presses the **gate shut at 0.06**; the left hand is gone before the gun rolls back; the hammer drawn to full, **click at 0.22** |

## How the game uses it

- **The same names, lengths and moments** as before: put the new files over the old and it plays.
- **Where it is held:** `hold` in the JSON, `at` and `turn`.
- **The light:** `light` in the JSON has each paint's steps from dark to light (64 numbers a paint) for skin, cuff,
  sleeve and walnut, as Wade, GD's reader takes them. Steel and brass are left out of it, so they keep a plain paint and
  its shine.
- **Better, if Wade, GD agrees: `steppaint.js`.** In the look a step of light is a colour, not a number: the shade on
  skin is plum, the shade on steel is blue. `paint` in the JSON has those steps and the metals' glint, per paint:
  `stepPaint({ name, color: m.color, map: m.map, steps: paint.steps, shine: paint.shine })` for each of the six
  materials (`vertexColors` as the material has it). It is three's own toon paint with two lines of its shader changed;
  it answers every light in the scene, the flash of the shot too. All pictures and the film here use it. **The steel's
  blue comes from these steps:** without them the low sun turns it yellow.
- **Two more clips for the reload:** play `reloadRound` and `reloadRoundB` turn about, and a last clip for the round
  that fills the cylinder (or the last one he has). Which one goes by the time the rules give: `reloadLastQuick` when
  `reloadEnd` begins about 0.09 s after the last seat, as it does now; `reloadLast` only when it begins 0.19 s after it or
  later (one more small step of the beat gives that). Under the rules as they are `reloadLast` is cut off in the middle
  of the spin and the hand jumps. Hank, SD found it, 2026-12-23. The films `six-shooter.mp4` and `before-after.mp4` show
  the spin, with 0.16 s more at the end of the reload than the game has.
- **Six empties** fall, `case0` to `case5`. If fewer were fired, the game may shrink the rest to nothing after the mixer
  has run (`scale` 0.001): the lowest numbers first, and keep `case5`, the one that sticks.
- Fades as before: none into `fire`, `dry`, `draw`, the rounds and `reloadEnd`; 0.06 into the first `alt` (0.03 would
  bring the left hand to the hammer sooner); 0.05 into `reloadStart`; 0.1 into `idle`.
- The left hand rests just under the picture now, so that it is there at once. If the game moves the gun up by more than
  about 4 cm, look whether its fingers show.

## In a dark room: one more light (2026-12-23, asked by Wade, GD)

He is right: in a room and at night the hand goes flat and nearly black. The paint works in steps of a light with a
direction, and in the shade there is none, only the fill. So the gun's own scene needs one: **a room light**. Tried in
the running game (`room-light.jpg`):

- a `DirectionalLight` in the gun's scene, fixed to the eye, from the upper left and a little behind: (-0.55, 0.75, 0.5);
- its colour is the fill's colour of that moment, 0.35 of the way to white;
- its power is `P * (1 - min(1, sun / 8))`, with `sun` the power the gun's sun has at that moment: P = 5 by day, 3.2 at
  night. In full sun it is gone, so what Robin has seen outdoors does not change.
- **By day, not 8 but that hour's own full sun** (found by Wade, GD, 2026-12-23): `P * (1 - min(1, sun / full))` with `full` the
  smaller of 8 and the look's `sun.power` (golden 8, noon 3.9, dusk 2.2). With 8 the light stayed half on in the noon sun
  and washed the steps out of the hand. At night `full` stays 8: the moon alone leaves the hand black. Tried at all four times
  of day in the running game; `..\things\second-cut.jpg` has noon.

**At night the lamps count too** (2026-12-24; tried in the running game, in the saloon and the street, with the six-shooter,
the shotgun and the knife; in the game since Wade, GD's commit 679926c, and the other three seen there too;
`..\armoury\night-light.jpg`). Only at night (`stars`); by day and at dusk the room light stays as it is above:

- `lamp`, 0 to 1: the strongest of the world's real lamp lights at the eye, never the sum:
  `min(1, intensity / 30) * max(0, 1 - distance / light.distance) ** 2`;
- the room light's colour leans to `#ffc080` by `0.3 + 0.6 * lamp`, after the 0.35 to white;
- its power is multiplied by `1 + 1.4 * lamp`;
- the moon on the hands and the gun is leaned half way to white, or the skin goes grey under it.

## What is open

- Robin has not said yet how the handling feels, nor picked a take of blood and gunfire; the film uses take 1.
- A bare hand, six notches, the look he gives the gun when it is empty, the spun cylinder: mine, his to change.
- No shadow falls from the hand on the gun (the game draws none); a little shade is painted on the wood under the
  fingers, and stays there when they lift.
- The repeater and the coach gun come next, with this same hand and its picture.

## What was not tested

- In the game since Wade, GD's commit 3ce0252; seen there in stills only. Not judged: the mixer's moves to a person's eye,
  the frame rate on the laptop.
- The film blends the clips with the stage's own blend, not three's mixer.
- The file was measured against the model: at the moments it is written down it is the same to a thousandth of a
  millimetre in eight clips. Between two of them, in the very fastest moves, a part strays for less than a hundredth
  of a second: 3.5 mm in `alt`, 15 mm in `reloadStart`, 16 mm in `reloadEnd`.
- The outside designer did not see the last round of changes; its marks are for the version before.
- Nobody here sees as Robin does: frames were judged, not the feel of it in the hand.

## Where it comes from

All of it is made in this studio, in code; the hand was thinned in Blender. Nothing from outside; no other game's or
film's model, motion or picture.

## Making it again

```
node tools/shot.js "stage/hand.html?step=1"                     the hand sculpted
node tools/blender.js tools/hand-thin.py -- 2440                thinned in Blender
node tools/shot.js "stage/hand.html?step=2"                     painted, into stage\assets\
node tools/shot.js "stage/grip.html?ky=-77&yaw=-14&kz=-76&rake=17&l1=0&l2=1&l3=5&solve=1"     the grip and the thumb's places, measured
node tools/shot.js "stage/pinch.html?wy=80&wp=0"                how a round is held, measured
node tools/shot.js "stage/export.html"                          the .glb and the .json
node tools/shot.js "stage/gun.html?clip=reloadRound"            one clip as a sheet of moments (&glb=1 for the file itself, &check=1 to measure it)
node tools/shot.js "stage/fx.html?take=1&rig=1&fps=60&film=1&nolabel=1" --wait 600     the frames of the film; &slow=4&from=4.6&to=5.75 for a slow stretch; &end=quick for the quick last round
```

**2026-12-29:** `steppaint.js` is new: metal and glass mirror the place he stands in. How: `out\metal\NOTES.md`.
