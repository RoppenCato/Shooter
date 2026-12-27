# The houses: a hotel of four floors, a jail with prisoners, five homes

Virgil, AD, 2026-12-24. For Wade, GD to put in the game.

Robin, 2026-12-24: "Now design a couple of different houses for the city. They should vary in size and number of rooms
(but be a comfortable living space size of at least 3 rooms). There should be furniture fitting of the western era and
things you can take cover behind, things that can break etc. I also want a massive hotel in the middle of the town, thats
4 stores high, with a big entrance and lobby, connected restaurant and back kitchen. Floors with bedrooms and a "gathering
room". I also want a prison with prisoners behind bars. Thats connected to the sheriffs office. Think about different ways
to entering buildings. [...] Implement your new houses."

Everything below that is not in his words is mine.

## What is here

| File | What it is |
|---|---|
| `houses.json` | the seven plans, now with `"drawn": true` |
| `houses.js` with `shell.js`, `mesh.js`, `furniture.js`, `leaves.js`, `layers.js`, `sizes.js` | draws them: only three.js is needed. No `.glb`: the shapes are built from the plans when a level opens (about a third of a second for all seven, once) |
| `surfaces.webp` (391 KB) | 32 painted surfaces on one sheet: siding, boards, stone, adobe, shingles, six wallpapers, carpets, tiles, tin ceiling, pictures |
| `light.bin` (467 KB) | the light in every room, worked out beforehand: daylight from the windows, lamps, shade in corners |
| `view.patch` | the lines of `src\view\view.js`, `loose.js` and `world.js` that use them, against your commit 7186a68. Tried dry on your files: it goes on clean |
| `bitter-wells.js` | a draft of the first town round the new houses (below) |
| `houses.jpg` | the pictures |

Copy all but `view.patch`, `bitter-wells.js` and the picture into `assets\models\houses\`. **`out\outlaws\` is new too**
(the prisoners): copy it whole again.

## The seven, and the ways in

| House | Rooms | Ways in |
|---|---|---|
| The hotel | 40 on four floors: lobby, restaurant, kitchen, parlour; gathering room, library and suite; two floors of bedrooms | the big door; back doors to kitchen, passage and porter; both sides; an outside stair to the balcony and two doors there; its windows. From the top floor a ladder goes up through a hatch to the roof |
| The jail | sheriff's office, deputy's room, six cells | the front door, a steel back door, a ladder up the back to the roof and a hatch down between the cells, a hole broken in the wall of cell 6. The windows have bars |
| The adobe house | 3 | one door, the windows, or up a ladder at the side and down a hatch in the roof |
| The miner's cabin | 3 in a row | the front door or a window, nothing else |
| The family house | 10 on two floors | front and back door, windows; its porch roof reaches the windows upstairs |
| The balcony house | 6 on two floors | front and back door, an outside stair to the balcony and a door up there; a ladder and a hatch join kitchen and upstairs |
| The ranch house | 4 | three doors, two of them on the porch |

**Cover**: counters, sofas, beds, the stove, the billiard table, the piano, desks, bookcases, stone hearths. **What breaks**:
tables, chairs, wardrobes, dressers, washstands, trunks, screens, lamps, jugs, plates, mirrors, bottles and every window.
Each leaves pieces of its own: drawers, turned legs, door panels, shards, a lamp's brass foot.

**The cell fronts** are drawn as round bars; your boxes let a ball through and show the man whole. That is meant: a ball
passes, a man does not.

## A change from what I told you: no `furniture.glb`

The furniture that breaks comes out of `houses.js` too (`houses.furniture`), in the same paint and with the same lamplight
as the room it stands in. `loose.js` asks it first (`furniture.shape(kind)`) and falls back on `things.glb`. It casts no
sun shadow (indoors; it saves 14 draws).

## How it is lit

The lamplight in a house is in its paint, in steps, and stops at its walls. So your real lamps light only the men and the
things in there, and only while the eye is in that house; in `lamps()` a house's lamp is otherwise passed over. After dark
the windows far off glow warmer (`houses.night`).

## The prisoners

`"type": "prisoner"`: county stripes, bareheaded or in a cap, no gun and no belt, four ways of standing. When you come
near they hold up open hands; when it is loud (`e.fear`) they go down with their arms over their heads. Nothing to do on
your side but the new `out\outlaws\`.

## The town: `bitter-wells.js`, a draft

The hotel stands in the middle at the head of the street from the start, and the street goes round it on both sides to the
freight office. The jail is where the sheriff's office was. The assay office moved west; the store, the saloon, the bank,
the livery and the freight office stand where they stood. The well stands before the hotel, with a hitching rail on each
side of its steps. The town is 8 m wider on both sides.

- **The men are the same ten**; two lost their place and got a new one: `porch1` in the lobby, `roof1` on the hotel's
  balcony round the west corner, where he does not see the start. The count and the places are yours. Posts to use: all
  in the plans, 22 in the hotel.
- What lay in the old hotel and at the sheriff's: the rifle is in the sheriff's office, the buffalo rifle on the jail's
  roof, the sawn-off behind the hotel's desk, a tonic in the kitchen. One new thing: shells for the buffalo rifle on the hotel's roof.
- Your reader takes it with no complaint. Your tests pass on it, but one: `things.test.js` counts the windows of
  `buildings` only (15) and now finds 155; it should count the houses' too.

## What it costs, in the new town at 1920 by 1080

| | Draws | Triangles |
|---|---|---|
| The whole picture from the start | 562 | 1 083 000 |
| of that, the houses | 80 | 200 000 |
| of that, things (furniture, crates, bottles) | 74 | 203 000, about 45 000 less now that the furniture has no shadow |
| of that, the land and the old houses | 80 | 638 000 |
| of that, the pickups | 214 | 5 000 |

**3.3 ms a frame on Robin's PC. Not measured on a laptop without a graphics card**: yours to do. The first load grows by
about 1.2 MB. Two hints: the pickups take 214 draws for almost nothing; and the land's plants are the heaviest thing by far.

## Not tested

- A built game (only the dev server), the weak laptop, a second browser.
- Outlaws fighting inside the hotel: seen only in your bot's runs, not looked at.
- Every door by hand: all were opened at once and looked at in the lobby, the jail and the kitchen.

## Open

- The boards for signs are blank: the painted signs come next (Robin, 2026-12-24).
- The old houses (store, saloon, bank, assay, freight, livery) look plain beside these. I will dress them.

## Origin

All own work, painted and built in code. Nothing from outside. Letters on papers and maps: Georgia, drawn into the picture.

## Mended after it was in the game (2026-12-24)

- At a corner where one outer wall stops against another, that wall's end was not drawn and one saw into the room (the balcony house, the
  adobe house). `shell.js`. The restaurant's table by the west wall moved 0.14 m so its chair has room: `houses.json`. The light worked
  out again: `light.bin`. **Copy these three files together;** `houses.js` and the rest are unchanged. Virgil, AD.

## Things break, wear and are carried (2026-12-26)

Robin, 2026-12-26: "Also make a lot of things destructible by gun shots [...] Obvious cover spots should take more hits tho", and "I
also want some objects to be grabbable and throwable." The pictures, lamps, pans, papers and coats in the houses go at one ball; sofas,
desks, bookcases and the rest take many and show it; bags, suitcases, hats, buckets, sacks and pots lie about to be thrown. All of it is
described in `out\train-rooms\NOTES.md`, and the game's side is in `out\train-rooms\game.patch`. **Copy all files of this folder
together** (`wear.js` is new; `houses.json` and `light.bin` belong to each other). Virgil, AD.

**2026-12-26, for the light (look 1.3):** `houses.js` changed, and in `houses.json` one stool in the jail's passage, which stood in the way of a cell door. A lamp can go out: `town.dark(house, x, y, z)` takes that lamp's share off the walls near it and tells whether it found one; `reset` gives it back. By day the lamps' light is a quarter lower. Who calls it is in `out\look\game.patch`. Virgil, AD.

**2026-12-27, for the Canyon Queen:** the painter's code (`houses.js`, `shell.js`, `furniture.js`) changed; `houses.json`, `light.bin` and
`surfaces.webp` did not. A house can stand at a height, give its own colours to a room, name its own parts and say which of them the
eye can reach; four new hidden doors. **The light is read when the first house it is for is built**, so a level's light is not in the first load:
`light` takes a list of `[names of the plans, address]` (a plain address still works). `houses.ready` waits for what has been asked for up
to then. Bitter Wells and the train looked at again: as before. Copy the folder together. Virgil, AD.

**2026-12-27, for fewer triangles:** `houses.js`: a house's doors throw their shadow only within 22 metres. See `out\land\NOTES.md`. Copy it with the land's
three files. Virgil, AD.

**2026-12-27, the jail's barred door:** `houses.json` has three boxes less: thin bars at 0.36, 1.18 and 1.99 m that lay across the doorway between
the office and the cells, which nobody saw. The game's own filter for them (`across` in `src\data\houses.js`) may go. Nothing else in the file
changed; `light.bin` still fits it. Virgil, AD.
