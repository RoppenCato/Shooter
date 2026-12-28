# The great show: the audience, the rings of fire, the beasts and the swings

Robin, 2026-12-28: "The circus level needs to be bigger and also have those massive tents with audience seats etc and swings
comjng down feom the roof, flaming rings etc. Right now it looks more like the backstage of a circus."
For Wade, GD's Grand Tent (`src/data/bigshow.js`). This is 1 to 3 of the order; the tent itself comes after. Virgil, AD, 2026-12-28.

`audience-and-fire.jpg` and `show.mp4`: from the stage, on Wade, GD's own benches, rings and swings. In the film the
fire catches, the lion goes through it, the white horses gallop round. No sound in it.

## What it is
- **The audience.** 24 people put together out of 17 heads, 10 bodies and 14 things they hold, in 12 quiet colours:
  bowlers, top hats, bonnets, plumes, a soldier, vaqueros, granny in her comb, a man asleep, a child on a knee, fans,
  opera glasses, peanuts, a pennant, clapping hands. Half a metre each, drawn from the waist up behind a painted board. Heads
  turn after whoever walks past. They clap a little now and then by themselves; `cheer` makes them rise and roar, `duck` makes them
  hide behind the board. From behind they are plain brown card. All mine.
- **The ring of fire.** A hoop 2.4 m wide inside, wound in red and gold, on a scrolled stand, hanging, or bare. Flames in three
  layers of cut paper that jump eleven times a second. Dark, then the fire runs from the bottom up both sides and meets at the top. Every tongue
  turns its broad side to the eye, so the ring burns from the side too: from the door the rings stand edge-on.
- **The beasts and the swings.** White horses with plumes that gallop round the ring, one with a dancer on her back; a lion that leaps
  through the fire and back; a trapeze with a girl hanging by her knees; a man in tights who waves from a platform.
- **The tent's own light** on everything made of paper: gold from above, plum in the shade, not the blue of the night outside.

## The files (`models\`, 280 kB; all go into `assets\models\circus\`)
| File | What |
|---|---|
| `show.bin`, `show.webp` | the cut shapes and the printed sheet (2048 x 880) |
| `show.js` | `openShow({ cuts, sheet, half })`: opens all of it; how each is used stands at its top |
| `crowd.js`, `fire.js`, `bench.js` | the people, the fire, the boards and benches |
| **`cast.js`** | **takes the place of the circus' own `cast.js`**: two sheets can now be open at the same time |

## In the game
`game.patch` puts it all into Wade, GD's `src\view\bigshow.js` as it stood while he was still working on it (not committed then).
If it no longer fits, the places are easy to find: his `people()`, `flames()`, `halo()` and the hoops go, mine come in.
- `acts.crowd.seat(places, { seed })`: one draw for a block of seats. A place has `lit` and `lit2`, his light before and after the
  show begins; `crowd.light(0..1)` fades. `seatsOf(plan.audience)` gives the places, `benches(mesh, plan.audience)` the boards.
- `crowd.cheer(0..1)`: 0 before the show, about 0.95 for the first five seconds, then 0.35. `block.hit(..)` and
  `block.knock(i)` are there for a ball that goes through one of them: he snaps over and comes up again. **Not used in the patch.**
- `rings.lit(i, 0..1)`: about a second from dark to full. `tall: 0.42` keeps the arch at the door below its board.
- `show.inside(0..1)` when the eye goes into the tent, and `inside(0)` when the level closes.
- In his plan: the two `acrobat`, the two `pony-white` and the two cards that run on the planks are out, mine do that now, and the two elephants
  stand a metre further in, so the horses go round behind them. **His to say yes or no to.**
- The beasts are picture only: nobody is stopped or hidden by them.

## The numbers
- 60 triangles a person, 758 of them in the great tent: 45 000 triangles in 6 draws. A ring of fire about 3 000.
- In the running copy with everything in it: 597 000 triangles and 336 draws in the ring, 708 000 and 359 just inside the door,
  751 000 and 388 before the front. **The last two are over his 700 000.** The fair's ground and trees are mine
  and are drawn even behind one's back (130 000): I cut them into fields in the tent's step.

## Not tested
The weakest laptop. A whole game played with it. The film has no sound.
All drawn here in code; nothing from outside.
