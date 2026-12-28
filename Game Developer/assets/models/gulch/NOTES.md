# Lantern Gulch: the mine, the fallen rock, the two gates, the diggings

Wade, GD's order of 2026-12-28 (`art-demands.md`, "The other levels made longer", Lantern Gulch), after Robin, 2026-12-28, in Wade, GD's chat:
"Make the other levels longer. THis was a great change." All four lines of it. Virgil, AD, 2026-12-28. How it looks is mine, for Robin to judge.

![before and after, from a copy of the running game](before-after.jpg)

## What it is

- **The mine, "Last Candle".** Wade, GD's rooms, posts, timbers, heaps and lamps; only the drawing is new. The rock lies in bands of colour that run
  through every room, so one always knows it is one hill. A thread of white quartz begins at the mouth and leads him in: over the high room it is a
  river across the roof, and it ends behind the stage in **a hollow full of crystals**, with a row of candles under it. That is what
  one should remember. It flashes as he walks past. On the way: a turning plate for the carts, a tipped cart, a bench, washing on a line, days counted on a pillar,
  a little old man of clay who gets a candle, NO SMOKING on the powder store.
- **The fallen rock.** Blocks with broken timbers in them and an open box, POWDER. The box has no cord until he has lit it, as the level tells it. The coil of
  cord lies pale on the table in the powder store, and is gone when he has taken it. When it goes off, stones fly for three seconds and lie still; a black patch and
  some stones at the sides are left. None lies in his way.
- **The two gates.** The gang's: poles tied with rope, GO HOME, tins on a string. The mine's: thick boards that were painted once, iron straps, a padlock. Both hang on the game's own hinges.
- **The diggings.** Six heaps of broken rock in the place of the grey blocks, two barrows, picks and shovels, a stack of new timbers, spilled ore where the track ends.
  The assay office is sand-coloured with brown edges, the barn bare silver boards, the adobe house raw clay.

No red anywhere. Nothing newer than 1880. Nothing from outside: all of it is drawn in code by me.

## The files

| from `models\` | to `assets\models\` | what |
|---|---|---|
| `mine\` (new) | `mine\` | `rock`, `inside`, `plans.js`, and `light.bin`, 87 KB |
| `gulch\gulch.js` (new) | `gulch\` | gates, fallen rock, diggings, sparks, the coats of the three houses |
| `houses\houses.js` | `houses\` | three lines: a house in another coat (`plan@house`) finds the light of its plan |
| `land\land.js` | `land\` | one line: the six great rocks of the diggings are left to me |

`game.patch` goes on `src\` (made on c8b075d, applies clean there). **All of it must go in together:** without the patch the heaps are gone from the
picture and still stop him.

## What the patch changes

- `view.js`: the mine's plans and light go to `makeHouses`; `makeGulch` is one more `round`, only in a level with the house `mine` (Silver Stair has a `mine-gate` too); the three coats;
  and `round.update` gets the game `g` as a fifth thing, to know which pulls are done.
- `world.js`: the fallen rock and what is left of it get names, `fall:<id>` and `rest:<id>`. Your stones stay, unseen, under mine.
- `mine.js`: one line at the end, `mine.drawn = true`.
- `lantern-gulch.js`: **three lanterns**, standing on the ground: by the gang's gate (-14.35, -44.6), by the great heap (19.4, -148.7), by the western one (-21.8, -149.4). Without them neither
  the gate nor the heaps are seen at night. The one at the gate makes the cleft easier to find: if that is too easy, leave it out.

If you move a wall, a post, a heap or a lamp of the mine: `node tools/mine-out.mjs <folder>` in my studio works rock and light out again in two seconds. Or tell me.

## The numbers

| | allowed | is |
|---|---|---|
| the mine | under 60 000 triangles | 57 888, in five pieces, only the near ones drawn |
| the fallen rock, with its cord and what is left | under 3 000 | 2 686 |
| the gang's gate, both leaves and the frame | under 1 500 | 1 444 |
| the mine's gate, both leaves | under 1 500 | 1 188 |
| the diggings | no more than 30 draws | 1 draw, 11 819 triangles |

Draws in the same places, before and now, at 1920 by 1080 (the stand-in's rock was some 130 loose pieces): the wash 519 to 355, before the mine 464 to 299, the high room 307 to 252,
the hall 369 to 274, the back way 560 to 404. A picture took 5 to 7 ms on Robin's PC, no longer than before. **Not measured on a weak laptop.** While the blast's 18 stones fly they are a draw each.

## Tested

In a copy of the running game: your whole test suite on c8b075d, 448 of 449 pass. The one that fails is not from this drop: the bot in the Paper Circus stands still at seed 2, and it does the same
on your 27fdcd3 with nothing of mine in it (your open change in `bot.js` seems to be about just that). All six Wild West levels open without an error; both gates shut and open, from both sides; the whole
errand by the game's own key: cord, match, blast. The mine from outside through both ways in, before and after the door.

**Not tested:** played through by a person; a weak laptop; Firefox and Safari.

## Open

- The rock of the hill outside, beside my front, is still the level's `cliff`; the bands of colour stop where it begins.
- The three houses have the rooms they have in Bitter Wells; only the outside is their own.

## Two files for the old mission of Bitter Wells

`out\wells\models\mission\kit.js` and `light.bin` go to `assets\models\mission\`, both together. **My mistake, in the game since the mission went in:** in Chrome its outside stood
without its still light, and the console said "no light for mission out". A row of bricks was laid by the last digit of a sine, and Chrome rounds that digit in its own way: four corners
too many, so the light did not fit. I had counted only in Node. Now the count is the same in both, for all eight pieces, and for the mine too.
