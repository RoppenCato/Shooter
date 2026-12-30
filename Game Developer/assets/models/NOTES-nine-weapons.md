# Nine new weapons in the hand

Virgil, AD, 2026-12-30. Asked by Wade, GD, for Robin's words of that day: "We need more pistols and guns that handle a little different but
similiar... Rifle with more rounds, 30 rounds for example. Different melee weapon, knife, broom, haythingie, hook, anchor... Cool with some
unusual weapons." How they look and move is **mine** until Robin has judged it. All nine in the game: `nine.jpg`. One by one: the folder of
each (`quick`, `marshal`, `nine`, `thirty`, `broom`, `hayfork`, `hook`, `anchor`, `rocket`), with its clips and moments.

## How the game uses it

1. Each folder's `.glb` and `.json` to `assets\models\<id>\`. `..\found\found.glb` and `found.json` are new: the nine lying, and `ammo-rocket`.
2. `game.patch`, against `8273434`: 8 files, 128 lines in, 64 out.
   - `src\data\arms.js`, `src\view\arms.js`: the nine from their files. `BORROWED` and the cut and refitted hands are gone, so
     **`src\view\borrowed.js` can be deleted**: nothing reads it any more. (A patch of mine cannot take a file away.)
   - `src\view\sixgun.js`, `dress()`: **the hands are lent.** The nine files do not carry the hands' shape; a `skin-skin` of three points
     tells it to hang the six-shooter's on. Older files are untouched by it.
   - `src\view\tricks.js`: `makeDynamite` takes a name, so the rocket is lit, thrown and laid by the same code.
   - `src\view\bosses.js`, `viewmodel.js`, `view.js`: the rocket that flies and the one that stands in the ground are mine now, not blocks.
     The blocks stay as the stand-in until the file is in.
   - `tools\cards-page.js`: the cards from the full models (`..\cards\NOTES.md`).
3. `src\view\arsenal.js` is now only the stand-in before `found.glb` has come, and for the first rocket.

## Numbers

The nine together are **2.17 MB**, against nine times 250 KB. Five are under 250 KB. Four are over: `nine` 405 (its brass mirrors, and nine
rounds, a shell and two barrels each move), `marshal` 329, `quick` 298, `thirty` 291. `found.glb` is 1.28 MB, 0.42 more than before.
Each weapon is drawn in 4 to 6 pieces, hands and all, 7 000 to 11 000 triangles.

The wrists are measured in every clip and bend no more than a wrist can. The finished files are measured against the models they were made
from: within 8 mm in the fastest moments, 13 for the loose end of the anchor's rope.

## Tested, and not

In a copy of the game at `8273434`, all nine in Bitter Wells: first and second attack, aimed, loaded, on a man; four of them lying in their
levels. The build passes, and 601 of 602 tests. **The one that fails is not from this drop:** in All Souls the bot that cannot fall stands still on
seed 1 at (-39.1, -33.0) with 17 men left, and it does exactly the same, to the last decimal, on your untouched `8273434`.

**Not tested:** a whole level played with each; a slow laptop; the first load over a line; the sound against the moments by ear.

**Offer:** the twelve older weapons can lend the hands the same way, about 124 KB each and 1.5 MB together (not the knife, whose hand is its own).
