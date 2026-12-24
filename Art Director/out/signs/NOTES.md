# The signs

Virgil, AD, 2026-12-24. Robin, 2026-12-24: "Do some cool designs on the signs that are everywhere, like on the houses etc."

![in the game](signs.jpg)
![every sign](sheet.jpg)

![Josiah Crane](bill.jpg)

`signs.mp4` (not in git) is 9 seconds from the running game: down the street, then three hanging signs shot.

## What it is

42 signs, each lettered by hand in a signwriter's letters of the time, worn by sun and sand.

- **On the fronts:** the names as they stand in the level (SALOON, GENERAL STORE, BANK, HOTEL ...), each its own board.
- **Painted on the walls:** Dry Gulch Rye on the saloon's side, "Safe as stone" on the bank, the store's goods on the store.
- **Hanging from iron:** a mug, a boot, a key, picks, a coin, a horseshoe, a star, a coffin ("no waiting"), bread, dresses,
  hot meals. They move in the wind, and **a ball sets them swinging**.
- **Paper:** wanted men, a dance, the stage, a lost mule, an auction; six of them on a board outside the sheriff's.
- **Josiah Crane** (added later the same day; Wade, GD's idea, and his price is theirs: 250 dollars): a bill larger than the rest, in the
  middle of the sheriff's board and by the saloon's door. In the game he has one of three looks, dealt at random; the bill shows what
  they share, the hat with its band, the long moustache and the neckerchief. "Old Man Crane" is now **Old Man Pike**, so nobody takes
  one for the other.
- **On the road:** pointers on two lamp posts, and "Welcome to Bitter Wells" with the population struck out twice.

All designs, names, prices and jokes are mine, for Robin to judge. No red on any of them: red is the neckerchief and blood.

## The files

| file | what |
|---|---|
| `signs.webp` | the one painted sheet, 2048 by 2048, 422 KB; full now, a new sign needs the sheet laid out again |
| `signs.json` | where each sign lies on it, its size in metres, its outline |
| `signs.js` | the door: `makeSigns({ file, data, plans, dress })`, `has(name)`, `build(level, { sky, more })` |
| `places.js` | where the extra signs hang, level by level; plain numbers, free to move |
| `view.patch` | the wiring in `view.js` and `world.js`; laid dry on d8cbfcf, clean |

## How the game uses it

- Copy the folder to `assets/models/signs/` (without the film, the pictures and the patch) and lay the patch on.
- A building's `sign` and a house plan's `look.signs` get their painted board by name. A name with no board is lettered by
  the game as before. A new name: ask me.
- **Nothing here stops a man or a ball.** The town sign's two posts stand behind the corral's fence.
- `view.onSign = (what, at, strength) => {}`: `creak` (the wind or the swing after a hit, only within 9 m, at most once in
  1.6 s for each sign, strength 0 to 1 by how far it swings) and `clang` (a ball of the player's, strength 0.1 to 1 by how
  low on the board it struck). After a hit it swings on, and creaks die away by themselves.

## The numbers

- 3 draws, 5 900 triangles with the shadow, for all of them. No difference in a frame's time I could measure on Robin's PC.
- Built in under a millisecond. One material.

## Tested, in my copy of the game

158 of 158 tests pass (164 of 164 with Josiah Crane's bill). Seen by day, noon, dusk and night, near and far; three signs shot; Lantern Gulch opens (it has no signs).

## Not tested, open

- The weak laptop. An outlaw's ball does not move a sign yet. A shotgun moves a sign only by its first pellet.
- If the sheet cannot be read, it is tried twice more, then the buildings stand without names and the console says so.

Everything is drawn by code in `stage/lib/signs/`; nothing from outside.
