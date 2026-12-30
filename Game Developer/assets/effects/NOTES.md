# Blood and gunfire as thrown paint, with the headshot

Virgil, AD, 2026-12-24. For Wade, GD to put in the game.

Robin, 2026-12-24: "Thrown paint i think" (take 3 of `out\concepts-fx`). "Also add more blood if its a headshot, and
give an extra effect that you can really see and feel the impact". He said "i think": it is easy to change, every
amount is a number in one place.

## What is here

- `thrownpaint.js`: the module. It imports only three.js. The way to call it is written at its top.
- `paint.webp`: the sheet of painted pictures, 2048 by 1024, 385 KB. Colour, with alpha.
- `effects.json`: where each picture lies on the sheet (`sheet`, handed to the module as `cells`), and a copy of the
  numbers `feel` and `much`.
- `headshot.jpg`: a headshot in the running game, by day in the street and at night in the saloon.
- `headshot.mp4`: the film Robin has (a hit, a kill, two headshots, then the headshots four times slower). Not in git.

## What a hit looks like (all mine, Robin's to judge)

| | in the body | a kill in the body | a headshot |
|---|---|---|---|
| the burst | 0.7 m | 1.25 m | 3.3 m, behind him |
| strokes flung off the brush | 4 | 8 | 22 |
| drops | 12 | 20 | 46 |
| splashes left, at most | 6 | 11 | 24 |
| on a wall behind him | 0.75 m high | 1.25 m | 2.8 m, and it runs down |

**In the head and still standing** (a wanted man), changed the same day after Wade, GD saw the mist hide his head for half
a second: `headHit`, a smaller burst (1.9 m), 13 strokes, 28 drops, one short mist, a hold of 0.05 s and a punch of 1.7
degrees. The star, the ring and the dark shape stay. His head is clear again after a quarter of a second. And the smoke
of a shot no longer grows past `big` 1.5, so both barrels at once hide less. Only `thrownpaint.js` and the numbers in
`effects.json` changed; the way to call it is the same.

**The headshot's own effect:** a white star where the ball struck; the great burst behind him, so he stands as a dark
shape in front of it; a ring swept once round him with a dry brush; the world held still for 0.07 s; the picture
punching in 2.4 degrees and letting go. Then the paint comes down round him.

## What the game does

1. `struck(...)` returns the feel of the hardest hit: `{ kind, hold, punch, back, shake, dark }`.
   - `hold` (s): the world stands still. `update(dt)` goes on in real time, so the burst opens while all else is held.
     With the guns on the beat: hold only the man, never the steps.
   - `punch` (degrees off the lens): the whole of it at once, kept through the hold, then let go:
     `punch * exp(-3.4 * (time since the hold) / back)`.
   - `shake` (degrees): `shake * exp(-16 t)`, quick and small, on all three turns.
   - `dark` (s): the man struck is one dark flat shape, `#1d1210`.
2. Take out: the powder smoke, the streak and the flash of the player's shot (the flash is drawn by `viewmodel.js`),
   and what `impact` does for 'enemy' and 'head'. Two flashes on top of each other hide the man.
   Holes, chips and dust in wood, dirt and stone stay the game's.
3. `light(x, y, z)` must give the light of the day as it is now: at night the same smoke is darker. Blood never goes
   below 0.72 of full light: it is the one red, and it is read in the dark too.
4. `fell(x, y, z)` when he has come down: the pool grows for 2.4 s, dust rises.

**Every ball in the head counts, whether it kills or not.** Of a scattergun: when the ball that killed him struck the
head (as the game's own count has it), or when half of them did.

## The cost

- Two draws. A headshot has 99 cards in the air at most, a hit in the body 41, a headshot with the coach gun 124.
  The pool holds 420 cards and 160 marks; `max` and `marks` make them fewer.
- Soft see-through clouds, which cost most: 6 for a shot with the six-shooter (his budget is 8), up to 10 for the big
  guns; 2 for a hit, 3 for a kill, 6 for a headshot. **Over the budget of 4 for one hit, and 72 small pieces against
  24, on a headshot only.** They are small on the screen from more than a few metres. If a weak laptop chokes, `mist`
  in `MUCH.head` is the first number to bring down.
- Against the budget for the first load: 385 KB for the sheet.

## The moments, for the sound

Seconds after the shot, the hold counted in: star and burst 0.00; the world moves again 0.07; the first paint lands
0.42, most of it between 0.75 and 0.95, the last 1.08.

## With the blood out of the wound (2026-12-30)

Wade, GD's `src\view\bleed.js` goes on where this ends: the jet out of the man, the fountain out of a head. His version of `thrownpaint.js` is
taken in here (`card`, `mark`, `floorAt` and `light` handed out; `men` told). What I would change, tried in the game, is `blood.patch`
(against `8273434`: 3 files, 14 lines), with `blood.jpg` before and after:

- **The splat behind a head goes in 0.24 seconds**, not 0.5. It hung in the air where the head no longer was, and the fountain is what to look at.
- **One stroke in six is a whole brush of paint**, twice as long and as broad again; a fifth fewer strokes in all. The jet reads as one jet, where
  it broke up into needles of one size.
- **All the paint of one hit leaves to one side.** `struck()` tells the side (`men.side`) and the wound goes on to that side. Before, the first
  strokes could fly right while he bled to the left.

The rest is right as it is: the beats, the height, that it follows him down, the marks where it lands.

## Tested and not tested

- Tried in the running game from outside (`tools\game-page.js`, `thrownPaint()`), with the game's own light, glow and
  walls: the six-shooter by day (a hit, a headshot) and at night in the saloon, the coach gun by day.
- **Not tested:** the frame rate; the other guns; the telescope (`thin`); the knife; dusk and noon; the pool on a stair
  or a roof's edge.
- The muzzle's place was guessed in that try. The game knows the true one.
- The hat flying off is a part of the outlaw's model and comes with him.

Everything is painted by our own code (`stage\lib\effects-paint.js`). Nothing from outside.

## Made again

```
node tools/shot.js "stage/effects-sheet.html?quality=0.72"            paint.webp and effects.json
node tools/shot.js "stage/headshot.html?at=3.05,3.13&big=1"           moments of the four shots
```
