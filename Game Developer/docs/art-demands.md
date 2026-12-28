# What art the game needs, in what order, for Virgil, AD

The Game Developer's list of what to make, in waves, each wave tagged with its chapter; the budgets at the top are the
Game Developer's to set and confirm, and the studio delivers inside them (or asks first). How the game reads the art
is in `docs\state\art.md`; the studio's own direction sheet is `..\..\Art Director\docs\direction.md`.

The game is 3D and first person, in the browser (Three.js). So the art is a look (colours, sky, sun, haze), painted
textures that tile, and low models, not sprites and atlases.

## The budgets (Wade, GD, 2026-12-22; mine until felt)

- **The judging size**: 1920 by 1080, a computer screen, full screen. Checked in the browser pane at 1280 by 720.
- **The frame rate**: 60 a second at 1920 by 1080 on a laptop without a graphics card of its own (to confirm with
  Robin: open question 4 of the brief).
- **Models**: `.glb` (glTF binary), in metres, y up, the front towards +z, the origin on the ground under the middle
  (a figure: between the feet; a gun in the hand: at the grip). One material where it can be.
  **A figure under 9 000 triangles near, and a second, lighter one of about 2 000 for past 25 m** (Wade, GD,
  2026-12-24, on Virgil, AD's ask for "more detailed" outlaws; it was 6 000): one draw for the body and one for his
  gun, one 1024 sheet, both shapes on the same bones and clips in one file, at most 40 bones, no finger bones, 4
  bones a point, the four kinds of outlaw from one set of bones, the file under 2 MB. The light one is what casts
  the shadow. A prop under 1 500; a building piece under 2 000. **A gun seen in the hand, with
  both hands: under 12 000** (Wade, GD, 2026-12-23, on Virgil, AD's ask; it was 8 000): it is the nearest thing on
  the screen and there is one of it. It may carry two painted pictures inside its file (one for the skin, one for
  the gun), each at most 1024 px square and 300 KB, colour only; the whole file under 1.5 MB, at most 8 draws. Its
  data file may say where it is held (`hold.at`, `hold.turn`) and the steps of light for each paint
  (`light.<paint>`): the game reads them.
- **Textures**: painted, tiling, 512 or 1024 px square, WebP (or PNG where it must be sharp), under 300 KB each.
  Colour only at first; a normal map only where the light needs it. Colours in sRGB.
- **Motion**: clips inside the `.glb`, named `idle`, `walk`, `run`, `aim`, `fire`, `hurt`, `die`; the gun in the
  hand: `idle`, `fire`, `alt`, `dry`, `draw`, `reloadStart`, `reloadRound`, `reloadEnd` (a gun that loads in one move:
  `reload`), with the moments inside each clip written down in seconds (the hammer's click, the round's seat): the
  game lays them on the rules' moments. Until a figure has bones, it may come as a still.
- **The look file**: `look.json`, one entry per time of day (`golden`, `dusk`, `night`, `noon`) in the shape of
  `src\data\skies.js` (`SKIES`), and the colours of things in the shape of `PALETTE` in the same file.
- **The first load**: under 15 MB with the sound. Never raw Mixamo files in the repo.

## Wave 1 (chapter 1): the look and the first street

| Piece | What | Big work? |
| --- | --- | --- |
| The direction | `docs\direction.md` from Robin's five paintings: the colours, the brush, the light at each time of day | no |
| The look | three stills of the first street at golden hour, a six-shooter in the hand and one outlaw in the street, at 1920 by 1080 | yes: three concepts, Robin picks |
| The look file | `look.json`: sky, sun, haze, fill and the colours of things, for golden hour, dusk, night and noon | no |
| The ground and walls | tiling paint: dirt, road, dry grass, planks, dark wood, plank floor, adobe, stone, shingle roof, rock | no |
| The six-shooter in the hand | hands and gun, with its clips | yes if Robin wants to pick; else no |
| The outlaw | one figure (the gunman) with its clips; hat, coat and neckerchief colours that can be changed per kind | yes: three concepts |
| The street kit | barrel, crate, trough, hitching rail, hay, wagon, well, lamp post, water tower, fence | no |
| The plants | sage, chamisa, dry grass tuft, prickly pear, cactus, a cottonwood | no |
| The UI kit | the letter's look, the crosshair, health and rounds, the cards (level start, cleared, fallen) | no |

What stands there now, as stand-ins made in code: boxes with painted-in-code textures, figures built from boxes, the
colours from `src\data\skies.js`. A drop replaces a stand-in; the game never waits for one.

### The things that can be handled (Robin, 2026-12-23; asked the same day)

**Delivered 2026-12-23** by Virgil, AD (`assets/models/things/`) and in the game the same day: `docs\state\art.md`. Still
asked for: the table, the bar, the shelf and the big wagon.

His words are in the brief ("A place you can handle"); how each works is in `docs\state\rules.md`. These move, so
each kind is one model drawn many times, and each must fill the box the rules use for it (`src\data\things.js`):
what is seen is what stops a ball. Origin on the ground under the middle. None is big work.

| Piece | The box it fills (wide, high, deep, metres) | Budget | Notes |
| --- | --- | --- | --- |
| Crate | 0.9, 0.9, 0.9 | under 300 triangles, one material | about 30 in a level; must look the same turned a quarter turn, and good piled three high |
| Barrel | 0.66, 0.95, 0.66 | under 400, one material | about 13; a man stands on its top |
| Chair | 0.44, 0.95, 0.44 | under 300, one material | about 11; thrown, it tumbles |
| Bottle | 0.09, 0.30, 0.09 | under 120, one material, the colour of the glass set by the game | about 170 in a level; two or three shapes are welcome |
| Drinking glass | 0.08, 0.11, 0.08 | under 60 | about 40 |
| Hand cart | 2.4, 1.25, 1.3, rolling along its length | under 1500, two materials at most | its sides are cover: nothing seen above 1.25 m; pushed from either end |
| Window glass | one flat sheet per window, about 1.1 by 1.1 | one picture of three squares side by side, 768 by 256, with see-through: whole, cracked (one ball), the teeth left in the frame | the game lays it in the wall's middle; the crack may sit anywhere |
| The marks of a ball | a flat dab laid on the face struck, 4 to 20 cm | one small picture of squares, with see-through | in wood, in adobe and stone, in the dirt, on iron; up to 640 on screen |
| What a broken thing leaves | planks of a crate, staves and hoops of a barrel, legs of a chair | under 40 triangles a piece, up to 48 pieces on screen | they fly, fall, lie nine seconds and go |
| Shards of glass | small bright pieces in the air for under a second | the game's own dots today; a picture of a few shards if you want them shaped | 6 to 34 at a time |

Also yours to say: how the glass takes the light (today a pale sheet with one streak of shine), and whether a bottle
or a window should throw anything more when it goes (a splash, a glint).

## More guns and the outlaws in detail (Robin, 2026-12-24; Virgil, AD has them)

**The five guns landed 2026-12-24** and are in the game the same day (`docs/state/art.md` has how each is shown and
what is not done). The outlaws wait for Robin's pick of three stills. What was asked, for the record:

Robin's words are in the brief. Each gun comes as a folder in the form of `out\six-shooter\`: the `.glb` with both
hands and its clips, and a data file with `hold.at`, `hold.turn`, the steps of light, and **the moments inside each
clip in seconds** (`moments`), so one loader reads every gun.

| Gun (id) | Clips | The game's times it must fit | Also |
| --- | --- | --- | --- |
| Coach gun (`shotgun`) | idle, fire, alt, dry, draw, reload | second barrel 0.30, after both 0.55, reload 1.55, draw 0.40 | the two shells named, so one can be hidden; `empties` 1 or 2 |
| Repeater (`rifle`) | idle, fire, dry, draw, reloadStart, reloadRound, reloadEnd | shot 0.62 with the lever, to the shoulder 0.16, draw 0.42 | `hold.aim`: where it is held with the sights on the middle |
| Sawn-off (`sawnoff`) | as the coach gun, one hand | second barrel 0.20, after both 0.45, reload 1.20, draw 0.30 | |
| Buffalo rifle (`longrifle`) | idle, fire, dry, draw, reload | shot 0.45, reload 1.50 by itself, to the eye 0.30, draw 0.60 | `hold.aim`; the telescope's picture: a square PNG of 1024 or 1080, under 200 KB, the glass clear, and `scope.glass` = the hole's share of the height (mine is 0.81) |
| Bowie knife (`knife`) | idle, fire (forehand), fire2 (backhand), alt (throw, ends with the hand empty), draw | the cut lands at 0.12, one every 0.40; the knife leaves the hand at 0.15, the next is up at 0.75 (draw 0.30) | `knife-thrown.glb`: the blade along +z, the point at the origin, under 300 triangles |

**The outlaws**: big work, so three stills first and Robin picks. Then the figure by the budget above, with the
clips `idle`, `walk`, `run`, `aim`, `fire`, `hurt`, `die`. The shotgunner may carry the sawn-off (the picture only).

## Houses with rooms and horses (Robin, 2026-12-24, in Virgil, AD's chat; Virgil, AD has them)

**The houses** are in the game (`docs/state/art.md`). Their budget, mine: a level may hold 6 000 boxes; the houses
in view 200 000 triangles and 150 draws (they take 160 000 and 45 from the street); lamps any number, the picture
lights the five nearest. **The painted signs are in the game since 2026-12-24** (his commit 051713c; 3 draws, 5 900 triangles). **The
plants, the pots and the small things of 1880 are in the game since 2026-12-24** (his commits c40a799 and
9d9ab17; about 40 draws and 250 000 triangles for the things, `docs/state/art.md`), and the five old wooden
buildings have a coat of paint. Its budget, mine, set after the fact: the small things of a level under 50
draws and 300 000 triangles in view; the plants under 20 draws and 600 000. The weak laptop may bring both down.

**Horses**, asked of him on 2026-12-24: a horse that stands and lives (ears, tail, a shifted hoof, the head to who
comes near, a start at a shot), at the rails and in the corral. Budget, mine: under 4 000 triangles near and under
1 200 past 30 m, one material, drawn as instances where it can be; at most 12 in a level; 30 draws for all of them
with their shadows. Its door as the houses': `makeHorses({ dress })`, `build(level)`, `update(game, dt, t, eye)`,
`dispose()`. What it may read: `g.player`, `g.noise` (the loudest thing heard this step) and
`level.view.horses`; a ball that struck one is in the shot's hits with `mat: 'horse'` and `on` its id. The form
is in `src/data/horses.js`. **In the game since 2026-12-24** (his commit 6fb579d; `docs/state/art.md`): 3 664 to
3 988 triangles dressed, 15 to 22 draws for twelve.

## The train (Robin, 2026-12-26; asked of Virgil, AD the same day)

"Build a train level. A moving train that you are on." And, the same day: "The train looks too small and needs a
lot more details. It should also have different kinds of carts. Some with seats and rooms." The look of eleven
cars under way at noon and of the land that runs past. What the rules hold, and what he must not move without
asking (the sizes of the second build, sent to him 2026-12-26): every deck 1.2 m up, a car 5.0 m wide (the
tender 4.6, the engine 4.4), walls 0.14 thick with their top at 4.0 and the roof's at 4.15, a raised strip of
0.4 on the passenger cars' roofs, cars 0.5 m apart, a platform 0.8 deep and a door 1.2 × 2.15 in each end wall,
a ladder in a corner of each platform, and every wall, counter, bunk and seat inside where the plan has it (a
man walks round them); the plans are `src/data/cars.js`. Budget, mine: the train in view under 300 000
triangles and 200 draws, one car's inside under 40 000; the land no dearer than Lantern Gulch's. My stand-in
takes more than that in draws (the level about 340 with everything in view; the limit for a whole frame is
1 000). His to choose: paint, lettering, iron, lamps, smoke, what
the land is, and whether he draws the cars whole as he did the houses. Big work: his call (I said the engine in
its land is worth three stills; the insides are not). **In since 2026-12-27**: his rooms, and the outside, "The lady", Robin's pick (`docs/state/art.md`).

## The village by the lake (Robin, 2026-12-27; asked of Virgil, AD the same day)

"Cozy big village by a big lake. Connected over some small island in the lake, with bridges... some type of
working facility going on (theme of the place)." The works is a brewery (mine). **Big work: three stills first**;
his three looks are in `Art Director\out\concepts-lake\` and wait for Robin's pick. Built by Wade, GD as
stand-ins on 2026-12-27: `docs/state/art.md`. What the rules hold and he must not move without asking: the
walked ground and the water's height (`land` and `water` in the level), every wall, floor, stair, door (all
1.2 m wide or more), ladder and window of the 34 plans (`src/data/lake.js`), where the houses stand, the two
beer tents and the bell loft's shutters (they stop a rifle's line over the water). His to choose: the sky and
the water, the far shore, the banks, every house's paint, brick and roof, the wheel, the coppers, the fair's
dressing, the boats, plants and trees. Budget, mine: the whole scene under 900 000 triangles counted by walking
the scene, no new texture over 1 024 px, and **little more in the first load** (it is 15.36 of 16 MB): a new
model or picture for this place must come as the level's own, fetched when it starts, or be asked for first.

## The circus of paper (Robin, 2026-12-27; asked of Virgil, AD the same day)

"Oh do the circus. I want it to have lots of those "papercut figures" style if you know what i mean. With moving parts
and layers". **Delivered and in the game the same day** (Virgil, AD, `docs/state/art.md`): the whole place in engraved
paper, with the crooked house, the mirror house and the shooting range Robin asked him for. Budget, mine: 1.72 MB of paper
sheets and 2.93 MB in all, fetched when the level opens; under 900 000 triangles; the maze is the dearest view (4.5 ms on
Robin's PC). Open: how it runs on a laptop without its own graphics card. If the maze is too dear there: fewer bounces.

## The bosses and the gold stars (Robin, 2026-12-27, in Virgil, AD's chat; he has it)

"add a boss to each level", "add three golden stars to be found on each level", "Showing some statistics". Four things, each
with my stand-in in the game:

- **The gold star**: about 0.6 m across, floats 0.85 m over the floor, turns. It must be seen from 15 m in a dark cellar and
  in full sun, and never be taken for a sheriff's badge on a wall. Under 600 triangles, one small picture at most.
- **Silas Varn** ($400), the boss of Lantern Gulch: no look of his own. If the six bosses are to be told apart: the same
  body and clips, a hat, a coat and colours each; under 0.3 MB for all six.
- **The board of statistics** after a level: three stars, the bounty, and eleven lines (the list is in
  `docs/state/client.md`). It is a page of HTML over the picture: a frame, a paper and the type are his.
- **The level list**: six cards that fit 1920 × 1080 without a scrollbar; more levels will come. A picture for a card:
  40 KB each as WebP.

## The screens' look, and poses for six fights (Robin, 2026-12-27; asked of Virgil, AD the same day)

"Update the texts and UI so it looks much better. Right now it looka very "ai". Try to give it an art direction. Also update the
main menu and the in game menu. Add settings etc." Big work, so three: **three stills on one page at 1920 × 1080** (the main menu, the pause, the
screen in play), into Robin's chat with his own pick; then `out\menu\`: one css file, the pictures, a page that shows every screen, the notes.
Budget, mine: 600 KB in the first load with the letters (160 KB of them are in); no blur, no filter and no moving layer over the running game; readable
at 1280 × 720; no text in play under 15 dots at 1080. Robin picked the second, the paper bill, and turned it down when it stood in the game: "Wooden,
western", like the town's signs. **In the game the same day**: boards from Virgil, AD's sign shop, his board with the name, his engraved men. Open: his look at them.

For the fights: a pose or a clip each for raising and swinging the sabre, throwing a stick, lifting and throwing a cask, a mallet's blow, opening a
valve, the clown's run and laugh; a stick of dynamite with a fuse. The view tells which (`e.act`, `e.actK` from 0 to 1).

## The hotel in the mountains (Robin, 2026-12-26; asked of Virgil, AD the same day)

"A massive hotel in the mountains... You cant see it from the start, it should be a great reveal as you come up
around the path further up. The hotel should overlook great canyons around... a grand reception and big grand
stairs." And: "Make sure its not so square and empty. It should feel immersive." **Big work: three stills first**
(the reveal from the ledge, the lobby with the stairs, the canyon from the rim), Robin picks. What the rules
hold and he must not move without asking: the walked ground and its heights (`land` in
`src/data/levels/canyon-queen.js`), every wall, floor, stair, door, ladder and window of the six plans
(`src/data/grand.js`), the houses' places. His to choose: the rock and its colours, the canyon and the far
country (all of it is picture only), the houses' paint and trim, roofs, the lobby's floor and columns, the
chandelier, the hidden doors' looks (they must be findable by a player who looks), the bridge, plants and
trees. No red indoors unless he says so. Budget, mine: the whole scene under 900 000 triangles (it is at 851 000) and 1 600 draws a frame counted with the shadows' pass (it is at 1 510; I wrote 1 000 before I had counted that pass, and a frame takes 3.4 ms on Robin's PC),
the land under 200 000 triangles, no new texture over 1 024 px, the first load stays under 16 MB (it is 15.9).
**In the game since 2026-12-27** (`docs/state/art.md`): by his count of 1 644 pictures the middle one has
620 000 triangles and the worst 918 000 (3 of them over the 900 000), 423 to 514 draws; the first load is
15.36 MB with it.

**The rooms, 2026-12-27.** Robin picked Virgil, AD's fourth look, the old mansion, and listed the places the
hotel should hold (the brief). Virgil, AD's map is `Art Director\out\canyon-queen\sections.jpg`. Built of it
(part 1): the ballroom with its bar and the band's balcony, cards and billiards, the smoking lounge, bedrooms
of three kinds, the steam engine's box, the coal chute, a side door to the saloon, the kitchen's door moved to
the west wall, tables on the veranda. Part 2, the same day: the two wings north (library and shut rooms west,
winter garden east) with the court between, one floor high with roofs to sit on. Part 3: only the tower room
(the south-east tower, a hatch down into the suite); the attic and the crawl behind the gables wait for his
roof's section (the eave's height, the pitch, the ridge, where a man can stand): the roof is flat as it is. His now: to
dress every room that stands. The wings must be plain: he says what the winter garden's glass and plants cost
before filling it.

## The wooden houses of the first town (Wade, GD, 2026-12-27, mine; asked of Virgil, AD the same day)

The stable where the first level begins is the first room Robin sees in the game, and it is a bare box of mine; so are the saloon, the store, the bank,
the assay office and the freight office where Josiah Crane waits. Beside the barn at the ranch they look empty (Robin, 2026-12-26, of the hotel: "Make sure its not so
square and empty. It should feel immersive"). Wanted: house plans as the barn's, in the same places and sizes, with the same doors. In this order: the stable, the saloon,
the freight office, the rest. The fight must stay as it is: cover, the outlaws' posts and the ways through are the Game Developer's. Budget as the barn's: 35 000
triangles and 3 draws each. After the wall for his weapons; not big work. **All six are in (2026-12-27)**, and the ladder to the stable's loft, for a
hidden thing in the first room.

## Wave 2 (chapter 2): the other outlaws, the night camp

The repeater and the coach gun in the hand are in (above). Still to come: the rifleman, the shotgunner and the wanted man; the rock, the cliff, the
tent, the campfire and the bedroll of the gulch; the title screen (big work: three concepts).

## Rules for every piece

Judged at the judging size in the real scene, under the game's own light; whole folders delivered into `out\<name>\`
with a NOTES.md and a picture into the chat; small files; nothing from other games; the origin and licence of
anything from outside written down. Robin's five paintings are a board for colour and light: nothing of them is
copied, and they stay out of the repo.

## The longer Bitter Wells (2026-12-28, after Robin: "It felt like the levels were too small")

| What | Now | Wanted, in this order |
| --- | --- | --- |
| The old mission (`src/data/mission.js`, plan `mission`) | plain mud brick by Wade, GD, drawn as the plain houses | a house of Virgil, AD's own, as the hotel is: the same floors, doors, windows and posts; under 60 000 triangles, near rooms only when near |
| The north gate at (24, -66) and the palisade | dark boards | a gate the gang has knocked together, under 2 000 triangles |
| The gully and its camp | cliffs of the shared rock, a campfire | loose stones, a dead tree, tracks; no more than 20 draws |
| `plants:shade` in `land.js` | one mesh for the level, always drawn | cut in fields as the far plants are: 120 000 triangles less in the town |

## The other levels made longer (2026-12-28, after Robin: "Make the other levels longer. THis was a great change.")

One block for each level as it is built. Nothing waits on these: my stand-ins are in the game.

**Lantern Gulch** (built): **all four in** (Virgil, AD, 2026-12-28, `out\gulch`): the mine, the fallen rock, the two gates, the diggings. Open: the hill's rock outside, beside the mine's
front, is still the plain cliff, and the bands of colour stop where it begins.

**The Noon Train** (built)

| What | Now | Wanted, in this order |
| --- | --- | --- |
| Five more cars, each a second one of its kind (`stock2`, `box2`, `flat2`, `coach2`, `sleeper2`) | the same picture twice | the second of a kind told apart at a glance: its paint, its load, what lies about; no new walls. `box2` is the gang's: they live in it |
| The draws | 235 to 314, it was 214 at the most | under 250: far cars of one kind drawn together |
| The cab's shut doors (`cab-gate`, 4.2 by 3.1 m, two leaves) | the plain gate's dark boards | iron plates with rivets that he bolted on in a hurry, under 1 500 triangles |

**The Canyon Queen** (built)

| What | Now | Wanted, in this order |
| --- | --- | --- |
| The guest book on the reception desk (he reads it with E) | a pale cloth, 25 by 50 cm | a great open book that is seen from the front door, a pen, a lamp over it, under 600 triangles |
| The five keys (`key-brass`, `key-iron`, `key-gate`, `key-silver`, `key-gold`) | one shape in three metals | each its own shape and tag, told apart in the hand's corner of the screen too, under 300 triangles each |

**Silver Stair** (built)

| What | Now | Wanted, in this order |
| --- | --- | --- |
| The two drifts (gates `drift` and `track-drift`, `fall: 'snow'`, 2.8 by 2.3 m and 2.4 by 2.2 m) | five soft mounds | snow the wind has packed against a door: one shape with a crest, blue in its shade, a door's top that shows behind it; under 1 500 triangles; and what is left after the slide |
| The lever (`look: 'lever'` on a pull; `buildLevers` in `src/view/world.js`) | an iron plate, a bar, a red grip | his own, that swings over; it is used in every level from now on, so it should be known at a glance. Under 800 triangles |
| Marten's three gates (`den-hall`, `den-street`, `den-inn`) | the plain gate's dark boards | a trapper's: poles, hides, horns, a trap nailed on it. Under 1 500 triangles each |

**Amber Lake** (built)

| What | Now | Wanted, in this order |
| --- | --- | --- |
| The gate on the stone bridge (`green-gate`, 3.6 by 2.6 m) and the covered bridge's (`covered-gate`, 3.76 by 2.7 m) | the plain gate's boards; the covered one nearly black in its shade | the village's own: the stone one a toll gate with iron, painted; the covered one the bridge's own doors, in its paint. Under 1 500 triangles each |
| The engine (`lake-enginehouse`): since now he starts it himself | the engine stands still or runs as before, whatever he does | the wheel turns, the steam comes and the belt runs when the lever is thrown, and the brewhouse's shafts with it |
| The gate before the malt loft's stair (`loft-gate`, 1.4 by 2.6 m) | dark boards | an iron grating on two chains that goes up when steam comes: one sees through it that the stair is there |

## All Souls (2026-12-28; built with stand-ins, playable)

First Robin picks one of Virgil, AD's three looks (`out\concepts-souls`). Then, in this order. The layout, the boxes and the lamps are in `src/data/souls.js` and stay.

| What | Now | Wanted, in this order |
| --- | --- | --- |
| The bottle of lamp oil in the hand | my bottle in my plain hand | as the dynamite: `idle`, `draw`, light, `throw`, stand down; the rag burns; and as it lies to be found. Under 8 000 and 600 triangles |
| The cathedral, outside and in | plain stone, coloured windows | the look he picks. The whole hill under 350 000 triangles, the nave with the hill under 850 000 |
| The dungeon: the chapel of bones, the monks' gallery, the great hall, the cells | plain stone, skulls of a few boxes, bones | the same rooms as he paints them; the great hall is the big one. No view over 450 000 |
| The six crypts, the graves, the angels, the dead trees | mine | each crypt its own at a glance; gravestones as instances, eight shapes |
| Lazarus Pell and his eight coffins; the men who lie among the bones | the wanted man's look; a box with a lid | an undertaker (a tall hat, a black coat); a coffin that stands, with a lid that swings and a light inside; the gang in grave clothes |
| The sky `souls` | mine, in the look's own form | his |

## Low Water (2026-12-28; built with stand-ins, playable)

First Robin picks one of Virgil, AD's three looks (`out\concepts-lowwater`). Then, in this order. The layout, the boxes, the heights and the lamps are in `src/data/lowwater.js` and stay.

| What | Now | Wanted, in this order |
| --- | --- | --- |
| The harpoon gun in the hand | mine: two hinged barrels, a drum with the line, the iron seen when it is loaded | `idle`, `fire`, `alt` (the line runs off the drum), `reload` (1.5 s, one iron from the belt), `draw`. Under 8 000 triangles. Held just over the water too |
| The iron, flying and standing in a wall; the gun and four irons to be found | mine | under 200, 600 and 400 triangles |
| The dam: its face, its top, the gate house, the broken middle | logs, struts, planks | the look he picks; it is the first thing one sees. Under 120 000 triangles, the middle (12 m) by itself so that it can burst |
| The eight houses, dry and drowned | false fronts, plain rooms with his furniture | the same boxes in the look he picks; every upper floor is seen from a boat at eye height |
| The wave and the flood water; what drifts | my shader, logs, planks, barrels | his, if he sees it better; no full-screen pass |
| The scow, the saw mill, the church with its tower | mine | the look he picks |
| Enoch Tarr | the wanted man's look, no face on his bill | a river man: oilskins, wet through; he drips as he climbs out. And he and Lazarus Pell engraved for the bills, like the other seven |
| The sky `lowwater`, dry and after | mine, in the look's own form | his |
