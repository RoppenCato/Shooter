# The six-shooter in the hands

Virgil, AD, 2026-12-22. A first cut, shown to Robin the same day; he has not judged it yet.

## What it is, and why

Robin, 2026-12-22: "I also want you to work extra hard on the model of the hand and the guns. Make animation look
amazing, engaging, smooth and feel snappy." And: "The reloading and gun handling needs to feel satisfying also.
Running around shooting should almost feel like an 'artistic dance of music and violence'."

So the stand-in hand is gone. This is the revolver with every part that works (the hammer, the cylinder, the trigger,
the loading gate, the ejector rod, a round, three empty cases), a right hand with real fingers that grips it and thumbs
the hammer back, and a left hand that fans the hammer and feeds the rounds in. Eight clips, each built as a few clear
poses reached fast with a small settle after, and timed to Wade, GD's beats and Hank, SD's sounds.

| File | What |
| --- | --- |
| `six-shooter.glb` | the model and its eight clips, 627 KB |
| `six-shooter.json` | its numbers (triangles, sizes, clips, the names of the moving parts, the places on it) |
| `sheet.jpg` | six moments in the street at golden hour |
| `six-shooter.mp4` | the film: the gunfight at full speed (60 frames a second), then the reload and the fanning four times slower. Not in git (films are heavy); made again as below |

## The numbers

- **7 958 triangles** (the budget is 8 000): steel 3 108, brass 1 330, walnut 256, skin 2 832, cuffs 144, sleeves 288.
- **6 things to draw**, one for each paint: `steel`, `brass`, `walnut`, `skin`, `cuff`, `sleeve`. Each is one skin
  carried by the 46 parts; every point belongs to one part only, so nothing bends, it only turns.
- Metres, y up, the muzzle towards +z, the origin at the middle of the grip. The gun alone is 46 by 128 by 295 mm
  (a 5½ inch barrel); with both hands and the sleeves the box is far bigger, because the sleeves run back out of the
  picture.
- The paints: steel `#2a2f36`, brass `#8c7238`, walnut `#4a2a1b`, skin `#916f5e`, cuff `#d8cfb4`, sleeve `#5d4a36`.
  The steel and the skin carry their shades in the points (the wear on the edges, the lead of the bullet, the nails
  and knuckles), and those two paints are white in the file, so a tint still works.
- Three empty places on the gun, by name, for the fire and the smoke: `muzzle`, `gap` (between barrel and cylinder,
  where a revolver spits fire sideways) and `gate-mouth` (where a round goes in and the empties come out).

## The clips

Times in seconds from the start of the clip. The clip names are the ones Wade, GD asked for.

| Clip | Length | What happens, and when |
| --- | --- | --- |
| `idle` | 2.40, loops | the hold: the hammer back, the gun breathing. Four beats at 100 to the minute |
| `fire` | 0.40 | the shot is the first frame (the gun level, the hammer down). The kick is at its top at 0.05, home by 0.27. The thumb reaches the hammer at 0.20 and has it back with a **click at 0.30** |
| `alt` | 0.13 | a fanned shot from the hip: the shot at 0, the left hand's edge on the spur at 0.07, the hammer back as it slips off at 0.126. It ends as it starts, so it runs on itself |
| `dry` | 0.40 | the hammer falls on nothing at 0, a small dip, the gun tipped for a look, the hammer drawn back by 0.30 |
| `draw` | 0.30 | up from under the picture, a little past, home at 0.18; the thumb has the hammer back with a click at 0.20 |
| `reloadStart` | 0.45 | the gun is turned over onto its loading side by 0.15, the hammer let down to half; the **gate snaps open at 0.17**; the rod knocks the empties out (they leave at 0.20, 0.235, 0.27) while the cylinder runs round; the left hand is up with the first round at 0.40 |
| `reloadRound` | 0.30 | one round: it **seats at 0.108**, the cylinder clicks a chamber on at 0.135 to 0.225, the next round comes up into the fingers by 0.27. It ends as it starts, so it repeats |
| `reloadEnd` | 0.28 | the **gate is knocked shut at 0.06**, the gun comes back over by 0.21, the hammer is drawn to full with a **click at 0.22** |

Both of Wade, GD's sets of beats fit. Where his time is a little longer than the clip (0.45 for a shot, 0.15 fanned,
0.32 for a round, 0.30 for the end), hold the last pose, or play the clip that much slower; both look right. No clip is
longer than its shorter time.

## How the game uses it

- Load it once. Play the clips with three's mixer; every clip sets every part it needs from the rest pose, so any clip
  may follow any other.
- **Fades between clips** (what the film uses): none into `fire`, `dry`, `draw`, `reloadRound` and `reloadEnd`, and
  none from one `alt` into the next; 0.06 s into the first `alt`; 0.05 s into `reloadStart`; 0.1 s into `idle` after
  anything. `reloadStart` and `reloadRound` hold their last pose until the next clip.
- **Where it sits.** The stage holds it in front of the eye at (0.15, -0.172, -0.40) m, turned (0.04, 0.10, 0), the
  model itself turned half round (it points at +z, the eye looks along -z), with a camera 60 degrees high. In the
  game's own gun camera (54 degrees) the same picture is at **(0.15, -0.172, -0.453)**: checked in the stage.
- The fanning and the reload move the gun a long way from the hold (to the hip; to the middle, turned over). That is
  inside the clips. The game's own sway and its kick of the camera go on top.
- The left hand rests under the picture in every clip that does not use it, so it need not be hidden.
- The empties in `reloadStart` are part of the clip and fall out of the picture. Cases that land and stay on the ground
  are the effects' job, later.
- **The hand wants the steps of light.** In the stage the skin, the cuff and the sleeve are lit in the look's steps
  (the eight numbers 0, 0, 0, 0, 0.16, 0.4, 0.72, 1); the steel, brass and walnut are not. The file itself can only
  carry plain paints, and with those the hand looks like putty.

## What is open

- **Robin has not said yes.** This is a first cut to react to.
- A bare hand (mine). The stand-in wore a leather glove; a glove hides the fingers Robin asked for. His call if he
  wants it.
- Fanning is shot from the hip (mine): the gun drops low so the left hand does not hide the man shot at.
- The hand is plain: no creases, no veins, flat nails. The fingers are a little thick. More work if Robin wants it.
- The loading is drawn the quick way: the gate opens, the empties fall together, the rounds go in one by one. A real
  one of these is emptied one chamber at a time; that would not fit the beat.
- The clip of one round shows a round go in every time; the cylinder does not show how many are in it.
- The repeater and the coach gun are not made.

## What was not tested

- Nothing in the game itself: not its light, not its gun camera, not its mixer, not the frame rate on the laptop.
- Only golden hour. Not dusk, night or noon.
- The film blends poses the way a mixer does, but it is my own blend in the stage, not three's mixer.
- The file was measured against the rig in the stage: at the moments it is written down (sixty a second) it is the
  same to a thousandth of a millimetre. Between two of them, in the fastest moves (the kick of a fanned shot, the
  draw), a part can be up to 2 cm from where the rig has it for a hundredth of a second. Not seen at the game's speed.
- Nobody here sees as Robin does: I judged frames, not the feel of it moving.

## Where it comes from

All of it is made in this studio, in code: `stage\lib\gun.js` (the revolver), `stage\lib\hands.js` (the hand),
`stage\lib\sixgun.js` (the two hands on the gun, the new parts, the clips). Nothing from outside; no other game's or
film's model, motion or picture.

## Making it again

```
node tools/shot.js "stage/export.html"                          the .glb and the .json
node tools/shot.js "stage/gun.html?clip=reloadRound"            one clip as a sheet of moments (add &glb=1 for the file itself, &check=1 to measure it against the rig)
node tools/shot.js "stage/fx.html?take=1&rig=1&fps=60&film=1&nolabel=1" --wait 600     the frames of the film, into work\fx\rig1\
```

The effects in the film are take 1 of `out\concepts-fx` as a stand-in: Robin has not picked a take yet.
