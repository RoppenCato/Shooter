# The wanted men's own moves, and what they throw

Robin, 2026-12-27, in Wade, GD's chat: "Make the bosses have something special to them that makes them feel different."
The rules were there (`e.act`, `e.actK`); now each man shows what he does before he does it. All moves are mine, to Wade, GD's list.

| the word | who | what is seen |
|---|---|---|
| `duel` | Crane | gun in the holster, legs apart, the hand over it, lower and lower; at the end the hand drops to the grip, 0.05 s, and the gun is up at 0.12 s |
| `reload` | Crane | opens, empties, five rounds from the belt where they are heard, looks up at you twice, shuts it with a slap at 2.1 s |
| `throw` | Varn | the lit stick behind his head in his left hand, a step, overarm; the arm swings on for 0.3 s |
| `snuff` | Varn | one sweep of his arm, and down into a crouch in the dark |
| `valve` | Hollis | up on his toes, the hand over his head, down with all his weight |
| `whistle` | Rook | three blows on a brass whistle, his gun in the air |
| `raise`, `charge`, `spent` | Rook | the gun away, the sabre across him and up, the free hand at you; the run, the point first; the cut, then bent over his knee, leaning on the blade |
| `lift` | Shrike | down for the cask with his knees, over his head, both arms after it |
| `slam` | Shrike | the mallet from his hip, over his head in both hands, into the boards at the very end |
| `laugh` | Quill | from the belly, his head thrown back, then the finger: you |

A move that is broken off fades in 0.14 s. If he is shot in the middle of one, what he holds falls with him.

## What to copy

1. `out\outlaws\*.js` (two are new: `gang-acts.js`, `gang-things.js`) and `out\outlaws\wanted\rook.glb`, `shrike.glb` (the sabre's hilt
   and the mallet are things of their own now, so they can be drawn). **All together:** the old files with the new code show two hilts.
2. `out\boss-fights\bosses.js` over your `src\view\bosses.js`. Your stand-ins are gone from it; the glint runs along the real blade now, and
   a thing in the air starts from the hand that held it.
3. In `src\view\view.js` one word: `makeBossView(scene, fx, figures)`.

Your `src\sim` is not touched. `figures.held(id)` and `figures.tip(id)` are new: what he holds, and where the fuse burns or the blade ends.

## The things, in `gang-things.js`

Triangles: the dynamite 160 (0.25 m, with a fuse and a flame that shines by itself), the cask 320 (0.62 by 0.54 m), the sabre 128, its
hilt 88, the mallet 96, the whistle 48. No file, no picture: made in code, one draw each. The sticks give a little light of their own, so they are
seen in the cabin with its lamps out.

## One thing for the rules: his head comes down

`heads.json` has where the middle of his head is in every move. In most it stays in your head zone (1.45 to 1.76 m). In four it does not:

| | his head, metres up | metres before him |
|---|---|---|
| `spent`, from 0.08 to 0.85 | 1.27 to 1.38 | 0.3 |
| `slam`, from 0.95, and 0.4 s after | 1.04 to 1.10 | 0.43 |
| `lift`, from 0.12 to 0.32 | 1.05 to 1.40 | 0.2 |
| `snuff` and `valve`, the last tenth and 0.1 s after | 1.35 to 1.41 | 0.14 to 0.27 |

`spent` matters: it is the moment you gave the player to hit him, and a ball in the head he sees counts as one in the chest. I would move
the head zone down with him there (to 1.15 to 1.46), and let the other three be.

## Tested

- In my copy of the game with your fights, each move started by hand in its own level: eleven of the twelve looked at (Quill's laugh was seen on the stage only), nobody's page broke. The stick leaves his hand, the lamps
  go out as he sweeps, the cask flies from over his head, the sabre comes at you.
- The film of 1474 pictures: no jump from one to the next. Shot in the middle of each move: everything lies on the ground.
- Vitest 299 of 299 in my copy.
- **Not tested:** a whole fight played by hand; the cost in milliseconds; a weak laptop; Quill's laugh in the house of mirrors.

`moves.jpg`: one moment of each. The film was sent to Robin. Made again: `node tools/shot.js "stage/acts.html"` (moments), `?film=1&size=1280x720`
(the film), `stage/acts-check.html` (the measures). Everything is made by our own code. Virgil, AD, 2026-12-27.
