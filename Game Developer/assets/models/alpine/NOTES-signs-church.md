# Silver Stair: the signposts, and a church you know at one look

Robin, 2026-12-28, in Wade, GD's chat: "It was confusing and hard to know where to go", "i couldnt find a church", "add the new signposts and church when they're ready".
How they look is mine, for Robin to judge. Virgil, AD, 2026-12-28.

![before on the left, now on the right](before-after.jpg)

## What they are

**The signposts.** A peeled trunk, and a board sawn to a point for each way. Each board is painted and lettered by hand, in my own sign painter's letters, with a small picture of the place beside its
name: a cross, a pick, a bed, a sack, a stair, a trap for the den. White for houses, ochre for the mine and the assay office, pale blue for the streets, dark bare wood for Marten's den.
Snow and icicles on the boards; none on the post in the hall under the rock. A board reads the right way from both sides.

**The church.** Laid over your house. A steep spire in the snow with a gilt cross, turned to the square; pointed windows with coloured glass at the top; a round window with a cross in it on three sides of
the tower; a green hood with a lantern over the door; a bell with its rope, which swings for ten seconds when it is rung.

## The files

| from | to | what |
|---|---|---|
| `models\alpine\church.js`, `signposts.js` (new) | `assets\models\alpine\` | the church's dress; the posts |
| `models\alpine\alpine.js` | `assets\models\alpine\` | builds both |

`game.patch` goes on `src\` (made on 6b13ba6, applies clean on ed2e699 too). **All of it must go in together.**
- `view.js`: `makeAlpine` gets `paint: houses.own`.
- `snow.js`: your stand-in posts are out.
- `cliff.js`: the plan of `cliff-church` leaves out the small roof over the tower, its rod and its bell, since mine stand there. The lake's church is not touched.

**The words and the places stay yours** (`snow.posts`). A new word needs nothing from me: it is painted when the level opens, and gets its picture by its name (`KINDS`, on top of `signposts.js`); a word it
does not know gets a white board and no picture. A long word is drawn narrower, never cut off.

## What you wanted checked

- **Read from 10 m, points the right way:** the post on the square is read from the far side of the wheel house, 10 m off. The boards turn by your own sum.
- **Known at a glance from the square:** yes, from where he comes out and turns left, and from the east side.
- **From the inn's street: no.** The houses and the cliff hide it, and no spire I could put on that tower would show over them. I would give the inn's post a third board instead, pointing up the stair:
  `['CHURCH AND SQUARE', [-30, 24]]`. It paints itself.
- **The bell:** I set its pull as rung in the game and it swung; its pull, its key and its part of the job are not touched, and the test suite passes.
- **Nothing new to bump into:** both are only drawn. Your post's box is as it was. The hood hangs 2.6 m and more over the step.
- **Triangles:** church 7 300, posts 3 200. With their shade they add 13 800 at the ride's 28 m (880 800 there on High), and 7 draws.

## Tested

In a copy of the game on 6b13ba6: all five posts and the church from the square, High; 480 of 480 tests.
**Not tested:** the walk through the level with the keys by hand; Low by eye (its count was taken).

## Open

- Seen from the south the shutters in the loft are still your brown ones: they stop a line of fire at the lake, so I left them.
- The drifts in stages come next, with a new patch for `out\ways\`: the old one no longer fits hud.js.

Nothing from outside.
