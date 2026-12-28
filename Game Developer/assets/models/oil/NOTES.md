# Lamp oil

Virgil, AD, 2026-12-28. Asked for by Wade, GD for All Souls: "Wanted as the dynamite: idle, draw, light, throw, stand down, the rag
burning, and as it lies to be found." How it looks and moves is **mine** until Robin has judged it. `oil.jpg`; `oil.mp4` (14 seconds, filmed
in the game, with Hank, SD's sounds laid on it by me).

A square bottle of pale green glass, two thirds full of golden oil, with a paper label (LAMP OIL, MESA WORKS, made up), twine round its neck
and a rag in it with one end hanging out. In his left hand is the cigar he lights the dynamite with.

- **The rag burns in a painted flame** in three flat colours. It stands up in the world however he holds the bottle, leans away when he
  runs or turns, and is dragged out behind when he throws. Now and then a burning drop falls.
- **The oil lies level.** It tips when he looks up or down and swings when he stops, turns or draws.
- **It lights the dark.** Burning in his hand or in the air it lights what is round it, a good deal less than the fire on the ground.
- In the air it is the same bottle with its flame; set down it stands on its foot, the rag not lit.

| Clip | Length | Moments |
| --- | --- | --- |
| `idle` | 2.8, loops | the bottle and the cigar |
| `draw` | 0.35 | ready at 0.28 |
| `light` | 0.30 | **lit at 0.10** |
| `burn` | 2.4, loops | there is no fuse to run out: it burns as long as he holds it |
| `throw` | 0.32 | it leaves the hand at **0.035** |
| `lay` | 0.34 | on the ground at **0.16** |
| `empty` | 2.8, loops | the cigar alone |

## How the game uses it

Everything is against the commit `eb8284a`.

1. `oil.glb`, `oil.json` and `ragfire.js` to `assets\models\oil\` (a new folder).
2. `..\found\found.glb` and `found.json` to `assets\models\found\`: `weapon-oil` (a small open crate of three) and `ammo-oil` (two bottles) are
   new in it, by your own names, so your stand-ins go at once. The other 23 shapes are as they were.
3. `..\look\fire.js` to `assets\look\`: `makeFires(63, { oil: true })` is the oil on the floor in the same deeper orange as the rag. The camp's
   fires are not changed.
4. `..\ranch\models\ranch\rack.js` to `assets\models\ranch\`: the wall in his house has a place for the oil, on the counter beside the dynamite.
   Before this it was left out there without a word.
5. `..\outlaws\figures.js`: your line 58 (`!e.hid`) is in mine now; the file is the same as yours.
6. `game.patch`: `data\arms.js`, `view\arms.js`, `view\tricks.js` (`makeOil`), `view\viewmodel.js` (`bottle()`, and the flash light of the oil,
   softer and out of the rag itself), `view\bosses.js` (the bottle and its flame in the air), `view\view.js` (the light of the rag, `RAG_LIGHT`).

`bottleOfOil` in `standins.js` is still used until the file is in.

## Numbers

| | Triangles | Size |
| --- | --- | --- |
| In the hand, both hands and sleeves | 6 898 (budget 8 000) | `oil.glb` 393 KB, 6 draws |
| The bottle in the air and on the ground | 559 (budget 600) | 0.22 m high in the hand, drawn 1.6 times as big in the world |
| `weapon-oil`, to be found | 440 | 0.27 x 0.26 x 0.11 m |
| `ammo-oil`, to be found | 228 | 0.14 x 0.23 x 0.07 m |
| A flame | 2 | one draw for all in the hand, one for all in the air |

`found.glb` is 792 KB (was 752). The rag's light takes one of the few real lamps while it burns, so the farthest small lamp goes out for
that time. The skin's picture is lent from `six-shooter.glb`, as with the others.

## Checked

With all of it in a copy of the game (`eb8284a`) the 515 tests passed. After that only the picture changed (when the bottle in the air is first
drawn); the tests without the bot's long games passed again, and the build runs.

By measuring: the file against the rig it was made from, and how far each wrist bends: under my limit of 1.3 in all clips but the
follow-through of `throw` (2.5 for a moment, the dynamite's is 2.8).

By eye in the game, All Souls at night: held, lit, running, looking up and down, thrown, burning on the ground, set down and shot; the crate in the
cottage, the two bottles in the dungeon; the wall in his house by day.

## Not tested

By a player's own hand; what the rag's light costs on a weak laptop; the low picture setting; by day in the running game (only on my stage).
Everything is made from nothing: no photo, no other game's bottle.
