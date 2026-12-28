# The great show: the audience, the rings of fire, the beasts, the swings and the tent they are in

Robin, 2026-12-28: "The circus level needs to be bigger and also have those massive tents with audience seats etc and swings
comjng down feom the roof, flaming rings etc. Right now it looks more like the backstage of a circus."
For Wade, GD's Grand Tent (`src/data/bigshow.js`). All four parts of the order. Virgil, AD, 2026-12-28.

`audience-and-fire.jpg` and `show.mp4`: from the stage, on Wade, GD's own benches, rings and swings. In the film the
fire catches, the lion goes through it, the white horses gallop round. No sound in it.
`tent-in-the-game.jpg`: a copy of the running game with all of this in it, the show on.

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

- **The tent.** I kept Wade, GD's own tent: his front, stage, curtain, poles, towers and nets are made of my kit and stand well. New is:
  - **The cloth.** Every stripe is one breadth from the pole to the ground, and the ink runs down it and gathers at the seams. Before, the
    same dark spots came back every two metres. All tents of the fair wear it. The sawdust lies calmer too, so a man stands out on it.
  - **The light.** Violet in every shade, a floor that is plum outside the rings. When the show begins the house goes down and the three rings blaze.
  - **The boards.** Cut like a circus bill: tall at both ends, gilt, a wine edge, a teal block of shade, stars.

## The files (`models\`; all go into `assets\models\circus\`; about 290 kB more than now)
| File | What |
|---|---|
| `show.bin`, `show.webp` | the cut shapes and the printed sheet (2048 x 880) |
| `show.js` | `openShow({ cuts, sheet, half })`: opens all of it; how each is used stands at its top |
| `crowd.js`, `fire.js`, `bench.js` | the people, the fire, the boards and benches |
| `signs.js` | `circusSign(text, wide, high)`: a lettered board; it reads the alphabet in `assets\letters\` |
| **`cast.js`, `circus.js`, `mat.js`, `kit.js`, `ink.webp`** | **take the place of the circus' own**: two sheets open at once; the ground and the trees cut in fields; the cloth. `light.bin` stays as it is |

## In the game
`game.patch` puts it all into Wade, GD's `src\view\bigshow.js`, `src\view\view.js` and `src\data\bigshow.js` as they stood on 2026-12-28
about 11:30, while he was still working on them (not committed then).
If it no longer fits, the places are easy to find: his `people()`, `flames()`, `halo()` and the hoops go, mine come in.
- `acts.crowd.seat(places, { seed })`: one draw for a block of seats. A place has `lit` and `lit2`, his light before and after the
  show begins; `crowd.light(0..1)` fades. `seatsOf(plan.audience)` gives the places, `benches(mesh, plan.audience)` the boards.
- `crowd.cheer(0..1)`: 0 before the show, about 0.95 for the first five seconds, then 0.35. `block.hit(..)` and
  `block.knock(i)` are there for a ball that goes through one of them: he snaps over and comes up again. **Not used in the patch.**
- `rings.lit(i, 0..1)`: about a second from dark to full. `tall: 0.32` keeps the arch at the door below its board.
- `show.inside(0..1)` when the eye goes into the tent, and `inside(0)` when the level closes.
- In his plan: the two `acrobat`, the two `pony-white` and the two cards that run on the planks are out, mine do that now, and the two elephants
  stand a metre further in, so the horses go round behind them. **His to say yes or no to.**
- The light: `FILL` (what every shade in the tent holds, before and after) and a few lamps in `grandTent` changed; `sign()` is gone, mine is imported.
- The beasts are picture only: nobody is stopped or hidden by them.

## The numbers
- 60 triangles a person, 758 of them in the great tent: 45 000 triangles in 6 draws. A ring of fire about 3 000.
- In the running copy with everything in it, the show on:

| Where | Triangles | Draws |
|---|---|---|
| in the ring | 560 000 | 354 |
| just inside the door | 612 000 | 383 |
| in the yard | 637 000 | 415 |
| before the front | 657 000 | 408 |

  All under his 700 000 and 480. Before the front, with the show not yet begun, it was 754 000 and is 648 000 since I cut the fair's ground and trees in fields.
- On the low setting a third of the people stay at home (593 instead of 887, both tents together) and the sheet is half as big.
- Wade, GD's 424 tests pass on the copy.

## Not tested
The weakest laptop. A whole game played with it. The film was made before the new cloth and light, and has no sound.
All drawn here in code; nothing from outside.

## Afterwards, 2026-12-28: the boarding house's light, and shooting at the audience

![the light back, and three of the audience hit](light-and-hits.jpg)

Two files, on 8155848, both into `assets\models\circus\`. No change in `src\`.

- **`light.bin`**: the still light of the blue boarding house (`town-family/out`, 17 996 corners now). It went missing when I put a board
  under the houses' eaves (`shell.js`, 27 December) and forgot the circus. The rest of the file is the same to the last byte, but for a
  little shade in that house's upper rooms. No warning left in the level.
- **`crowd.js`**: `hit` follows them now. When they duck (`crowd.duck`) a ball over their heads misses; before, it still counted.

**How to use `hit` and `knock`:**

- `from` in the world, `dir` one metre long: then `t` and `far` are metres. `far` is how far the ball gets: where it meets the first thing that stops it.
- Ask every block (there are eight) and take the smallest `t`. If a ball is to go on through the paper, as your rule says: knock him and ask the same block again. One who is
  down is passed over for 2.4 seconds, so the same ball never counts him twice.
- `knock(i)` is all there is to do. He folds back behind the board in 0.12 s, lies 2 s and comes up by himself. Nothing to reset.
- `t` is where a sound or a puff of paper goes: `from + dir * t`. No blood: they are card.
- Nobody calls `crowd.duck` yet. Mine to suggest: up to 1 within a quarter of a second after a shot in the tent, and back over three seconds.

Tried in a copy of the running game: 887 people in eight blocks; of the 24 nearest, 22 were hit when aimed at and two sat behind another. Three knocked down and up again.
