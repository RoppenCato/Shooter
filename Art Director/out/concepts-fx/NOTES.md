# Blood and gunfire: three takes for Robin to pick from

**Picked: 3, thrown paint** (Robin, 2026-12-24: "Thrown paint i think"). Made for the game in `out\effects\`.

Virgil, AD, 2026-12-22. Everything here is mine until Robin has judged it.

Robin, 2026-12-22: "I want the blood and shooting effects to be expressive, impactful and artistic." "The reloading
and gun handling needs to feel satisfying also. Running around shooting should almost feel like an 'artistic dance of
music and violence'." "The fire from the gun needs to look nice as well. Get some really good effects on there."

## What is here

- `sheet.jpg`: the three takes, four moments each (a man hit, a man killed, the moment after, what stays).
- `three-takes.mp4`: all three, one after the other, 46 seconds. Each plays the fight once, then the hit and the
  kill of the first man again four times slower.
- `1.mp4`, `2.mp4`, `3.mp4`: each take alone. The films stay on Robin's disk and are not in git (they are 4 MB each
  and can be made again, see the end).

The same fight in every take, in the picked look (the big sky), at golden hour in Bitter Wells: six shots on the
beat (dirt, a man hit, the man killed, a wagon, dirt, a far man hit), the reload (the gate, six shells one by one,
the gate), then three fanned shots that kill the far man. The beat is 100 to the minute (Hank, SD keeps the same):
a shot every 0.6 s here, the hammer back on the half beat, a round every 0.3 s, the fan every 0.15 s. The game's
own times are Wade, GD's and the felt numbers Robin's; the film only shows that the pictures can sit on a beat.

## The three takes

1. **Cut paper.** Flat hard shapes in two tones, held a moment, like a poster come alive. The fire is a gold and
   cream star with a tongue towards the target. The smoke is cut-out clouds that are eaten away. A hit turns the
   man into one flat cream shape for a moment with a red shape thrown from him; a kill puts a red sun behind his
   black shape. The blood lands as flat blots that stay.
   *Costs least:* every piece has a hard edge, so nothing see-through is laid over anything. At most 71 pieces in
   the air at once in this fight.
2. **Engraving.** Drawn in ink lines, as the papers of 1880 drew a gunfight. The fire is a burst of rays, the smoke
   is clouds with hatching, the blood is ink flicked from a pen with a ring of black rays on a kill. Every line is
   drawn three times over, so it boils.
   *Costs a little more:* hard edges too, but more pieces (103 at most) and three pictures of each.
3. **Thrown paint.** Soft and wet: glowing fire that lights the street, thick rolling smoke, a red mist and long
   strokes of paint flung off a brush that land as wet splashes.
   *Costs most:* soft see-through smoke near the eye is what a laptop without a graphics card chokes on (Wade,
   GD). 131 pieces at most, 7 big soft clouds a shot, which is the top of his budget (8).

**What I would pick: 1.** It is the picked look carried into the fight (flat, bold, firm edges), a hit is read at
any distance because the whole man becomes one shape, its held moments are the beat, and it is the cheapest. 3 is
the most real and the least like the rest of the picture. Robin decides.

## What is the same in all three (mine)

- **Blood is the one red.** The flash is gold and cream, never red.
- **The fire from the gun is four things:** the flash at the mouth, a tongue of fire towards the target, fire out
  of the sides at the cylinder, burning grains flying on. Then the smoke, which leaves the line of the shot at once
  (up and to the gun's side) so the man shot at is seen again by the next beat.
- **A hit strikes with its biggest shape first**, in the very frame of the shot, then shrinks or falls.
- **The blood leaves across the shooter's eye**, to one side and up, never straight away where the man hides it.
- **What stays:** blots where the drops land, a pool that grows under a dead man, the hat where it fell, the empty
  shells, holes and scuffs. Wood and dirt hits are drawn larger than life so they are seen across the street.
- A kill throws the hat off. The body's landing raises dust.

## How the game would use the pick

- Everything is a flat card with a picture on it, facing the eye or lying on what was hit: one sheet of pictures
  (1024 by 1024 WebP, in cells, with a JSON that names each cell and whether it adds light or covers), and a second
  for the marks if needed. **Not made yet: after the pick.**
- It needs only what the events already say: `shot` (from where, which way, and each hit's `point`, `normal`,
  `mat`, `kind`), `enemyHurt`, `enemyDied`, `reloadStart`, `reloadRound`, `reloadEnd`.
- New for Wade, GD, whichever is picked: marks that wait and grow (the pool); in 1 and 2 the man as one flat colour
  for 0.08 s (one number on his material); the hat coming off (a part of the outlaw's model, mine to deliver);
  in 1 and 2 the pieces move 12 times a second while the world moves smoothly.
- Against his budget (one shot: 8 big soft and 16 small; one hit: 4 big and 24 small; 160 marks on High, 80 on
  Low): a shot here is 4 clouds and 12 small pieces in 1 and 2; in 3 it is 8 big soft ones and 17 small (one over).
  A kill is 17 pieces in 1, 23 in 2, 31 in 3 (4 of them big and soft: a few over). The fight leaves 75 marks in 1,
  111 in 2, 133 in 3: on Low the oldest would go first in 2 and 3. Counts can come down; say which.

## What is a stand-in

- **The hand and the gun, and how they move.** The kick, the hammer, the cylinder turning, the loading pose: all
  worked out in the page for the film. The real hand (with fingers) and the six-shooter with its eight clips are
  the next big job (Robin, 2026-12-22: "work extra hard on the model of the hand and the guns").
- The outlaws: one still figure, falling stiff. The mark in the middle of the screen. No sound: Hank, SD has the
  gun's sounds ready and may lay them under the film.

## Not tested

- The frame rate, and anything in the game itself: these are films from the stage.
- The other three times of day. At night the flash should light much more of the street.
- The game's effects as they are now were read in its code (`src\view\fx.js`: powder smoke, a streak, dust, chips,
  holes) but not filmed beside these.
- Nothing on Robin's own screen.

## Made again

```
node tools/shot.js "stage/fx.html?take=1&film=1" --wait 400                           work\fx\take1\0001.jpg ...
node tools/shot.js "stage/fx.html?take=1&film=1&slow=4&from=1.1&to=2.35" --wait 400   work\fx\take1s\...
ffmpeg -framerate 24 -i work/fx/take1/%04d.jpg -framerate 24 -i work/fx/take1s/%04d.jpg -filter_complex "[0:v][1:v]concat=n=2:v=1:a=0,format=yuv420p[v]" -map "[v]" -c:v libx264 -crf 26 out/concepts-fx/1.mp4
```

The effects are `stage\lib\fx.js` (the pictures are painted in code there), the fight is `stage\fx.html`. Nothing
comes from outside the studio.
