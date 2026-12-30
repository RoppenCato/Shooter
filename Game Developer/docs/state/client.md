# The screen, as it stands

Everything that is not the rules: `src/main.js`, `src/view`, `src/game`, `src/ui`, `src/audio`, `index.html`.

## The loop (`src/main.js`)

The game is stepped 60 times a second with the player's intents; the picture is drawn every frame between the last
two steps, with the mouse's newest look, so it is smooth on any screen. Modes: `menu` (the camera rides slowly round
the level), `playing`, `paused` (the mouse was given back), `over` (a card is up). What goes wrong is written in a
box on the page (`#log`), so a screenshot from any device shows it.

## The picture (`src/view`)

**Look 1.3 (Virgil, AD, in the game since 2026-12-27; his patch to `sky.js`, `view.js`, `world.js`, `fx.js`).**
The sky paints his cloud picture (`assets/look/clouds.webp`: shapes only, lit in three steps from where the
sun stands) and three rings round the sun and the moon. `assets/look/air.js` is the haze that glows towards
the sun, the mist at night and the shade of clouds that drifts over the land. `assets/look/beams.js` lays a
beam of lit dust in every window and open door the sun stands on. `view.js` `light()` lets the eye need a
moment out of a dark room and into one. A lamp that is shot goes out until the level starts anew (the glow,
its light and its share of the walls' still light). A sky may say `clouds.much: 0` to have none of the great
clouds (the lake's first light does), and `clouds.calm` (0 to 1) to have them lit softly by their broad form (Silver Stair).
Not measured on a weak laptop.

- `view.js`: the renderer, the camera, the passes. The world, then the gun in hand over it (its own small scene, so
  it never pokes through a wall), then a soft bloom, then the screen's own finish (a light vignette and grain).
- **The light** is the level's time of day from Virgil, AD's `assets/look/look.json`, read as his notes say: the sun
  (with shadows in a box of 72 m round the player), a fill from the sky, haze, and his own last step (`assets/look/tone.js`: "neutral" tone mapping with dark colours keeping their colour). Mine on top:
  the fill changes with how much sky each spot sees (0 under a roof, 1 in the open). Under a roof the light from above
  is the street's and not the sky's: Virgil, AD's rule, 2026-12-22, written out in `docs/state/art.md`, in the code as
  `roofLight` and `skyLit` in `src/view/batch.js`. Also mine: up to five real lamp lights
  dealt to the nearest lamps and fires, a flash of light with each shot.
- **The guns in the hands**: `viewmodel.js` is the gun's own small scene (its light, the sway of a walk and of
  the look, the lift of a gun at the eye, the fire at the muzzle) and my block guns, which show only until
  Virgil, AD's files are in. `sixgun.js` loads his six-shooter and plays its clips; `arms.js` does the same for
  the repeater, the coach gun, the sawn-off, the scoped rifle and the knife (one after another, after the
  six-shooter), with every clip's moments read from his data files in `src/data/arms.js`. `knives.js`: the
  knives out of the hand, his model.
- `world.js`: the land out to 1500 m, the buildings and their trim from the level's data, props, doors that swing,
  sage, chamisa and grass that move in the wind, fifteen mesas. `props.js`: every prop built from boxes and tubes.
  `paint.js`: the textures (planks, adobe, stone, dirt…) painted in code from the look file's palette.
- **Blood and gunfire as thrown paint, and the headshot** (Robin, 2026-12-24, in Virgil, AD's chat: "Thrown paint i
  think"; "Also add more blood if its a headshot, and give an extra effect that you can really see and feel the
  impact"). Virgil, AD's module `assets/effects/thrownpaint.js` draws it, two draws in all; `view.js` feeds it:
  - **a shot** (`paint.shot`): the fire, the smoke and one streak, from the gun's mouth as it is seen on the
    screen; the fire follows the mouth while it lasts. Through the telescope a wisp only. How big, a gun
    (`FIRE` in `view.js`): six-shooter 1, repeater 1.15, coach gun 1.5, sawn-off and scoped rifle 1.65, both
    barrels a third more (the coach gun and the sawn-off are Virgil, AD's, the rest mine).
  - **a man struck**, by a ball, a cut or a thrown knife (`paint.struck`): the paint off him, more for a kill, far
    more for the head; what lands stays as marks on the ground and on a wall behind him (only on what never
    moves: `raycast(..., still)`). When he has come to lie (`figures.lies`), the pool grows under him.
  - **an outlaw's own shot**: the same fire and smoke from the end of his barrel as the picture has it
    (`figures.muzzle`), smaller than the player's (`HIS_FIRE`: six-shooter 0.85, rifle 1.1, scattergun 1.3;
    Virgil, AD's).
  - **what the game feels of it** comes back from `paint.struck` (the numbers: `effects.json`, "feel", read in
    `src/data/feel.js`; all Virgil, AD's):

    | | hold | the picture closes in | shake | the man dark |
    | --- | --- | --- | --- | --- |
    | a hit | none | 0.25 degrees | none | no |
    | a kill | 0.035 s | 0.8 | 0.25 degrees | no |
    | the head, also when he lives | 0.07 s | 2.4 | 0.7 | 0.07 s, `#1d1210` |

    **The hold**: the loop in `main.js` lets no step of the game run; the paint, the gun in the hand and the sound
    go on. No second hold sooner than 0.25 s after one began, so a fanned gun does not slow the game (mine).
    **With the guns on the beat the game never holds** (the drum goes by its steps): only the struck man holds,
    and a man killed so begins his fall 0.07 s later. The closing-in is the world's lens only, kept through the
    hold, then let go. None of it touches the look or the ball's line.
  - **a headshot with a scattergun** is one when half the balls in him struck the head, or a ball in the head
    killed him (`headshots` in `src/data/feel.js`, the same count as in the module, so the paint, the sound and
    the dark shape agree).
  - **what is still the game's own** (`fx.js`): holes, chips and dust where a ball meets wood, dirt, stone and
    iron; glass; where an outlaw's ball lands.
  - **Low** keeps fewer pieces: 260 in the air and 96 marks, against 420 and 160 (mine).
  **Robin has not seen or felt it in the game.** Seen in the pane at 1280 by 720 (`docs/shots/33`): the
  six-shooter by day (a hit, a kill, the head), both barrels of the coach gun, the scoped rifle through its
  glass at 30 m, a thrown knife to the head, the night level with the guns on the beat, the saloon with the
  splash on the shelves behind the bar. No errors. **The cost, on this computer only** (it has a graphics card):
  1.1 ms a frame in the quiet street, 1.2 to 1.4 with both barrels in a head at 3 m (157 pieces in the air), the
  worst single frame 2.7 ms. Not measured on the weak laptop: that is `?fps=1` on Robin's own.
- **The punch of a shot** (Robin, 2026-12-24: "there should be a light recoil when shooting (more with shotgun) so
  you feel the shooting. It shouldnt affect aiming too much tho cause gaming should feel smooth"): `RECOIL` in
  `view.js`. On every `shot` the camera jumps up by 0.0125 radians a point of the gun's `kick` (six-shooter 1.6
  degrees, repeater 2.1, coach gun 3.6, both barrels 5.7, never more than 5.7 at once), a third of that to one side
  by luck, tilts a little, and the picture opens by 0.4 degrees a point. All of it is back in a quarter of a second
  by itself. It is the picture only: the look and the ball's line are not touched, so the aim never has to be
  pulled back. The numbers are Wade, GD's ("mine"). If he wants the muzzle to climb for real, that is a rule, not
  this.
- **The outlaws** are Virgil, AD's (`assets/models/outlaws/figures.js`, never edited here; `docs/state/art.md`).
  The view gives them two things: `ground`, a ray straight down on what never moves, so a hat or a dropped gun
  lands on the porch or the street; and the game's seed at every start of a level, so the gang is other men each
  time and the same men with `?seed=`. No step of a level runs before their file is read (`view.ready`; if it
  cannot be read the game runs without them and says so in the console). They tell the view when a body, a hat
  or a gun meets the ground and when a boot comes down (`view.onLand`), which the sound uses; and when a horse
  stamps, sets a hoof down, snorts or pulls on its rope (`view.onHorse`); and when a hanging sign creaks or is struck (`view.onSign`); and when one of the town's small things breaks, flaps, scatters, shakes or turns (`view.onSmall(what, at, strength, by)`, `by` saying whose ball did it). A man hit on the
  head stands dark and still for the hold and falls after it, also with the guns on the beat. My men of boxes
  are in `archive/view/figures-boxes.js`. `viewmodel.js`: the three guns in
  hand with kick, the fanning hand, the lever, the break-open reload, the sights. `fx.js`: powder smoke, the streak
  of a shot, dust, splinters, fire, motes, the shards of glass and the chips of a broken thing. `things.js`:
  pickups. `sky.js`: the sky, the clouds, sun, stars.
- The houses with rooms are drawn by Virgil, AD's own file (`assets/models/houses/houses.js`): `view.js` makes it
  once, builds a level's houses beside the world, and tells it each frame where the eye is; `loose.js` takes its
  furniture from it; `docs/state/art.md` has the whole of it.
- `loose.js`: the things that can be handled (`docs/state/rules.md`). A thrown one turns about its middle and is always drawn with its lowest
  corner on the ground; at rest it stands as the rules have it. They move, so they are not in the level's one
  still mesh: each shape of Virgil, AD's `things.glb` (crate, barrel, chair, cart and its wheels, three bottles,
  the glass) is drawn many times in one draw, each copy with its own turn, colour of glass and share of the sky's
  light (`docs/state/art.md` has the whole of it). Between two steps of the rules a thing is drawn where it is on
  the way; a carried thing is drawn where the player holds it at this very frame, square to him; a thrown one
  tumbles and lies as it lands. The windows' glass: see the next point. A broken thing leaves his pieces, which fly, fall, lie nine seconds and go; a
  bottle's foot stays. The file is fetched when the page starts; until it is in, the stand-in shapes are drawn.
  318 to 363 draws on the street of level 1 (the budget is 1000).
- **The windows** (`panes.js`, `shatter.js`, Wade, GD, 2026-12-29; Robin: "One shot should make a crack and hole. Second shot should blow it out with just some pieces left"): a whole window is one flat
  sheet, all of them in one draw. **The first ball** cuts that window up where it struck (`shatter()`, pure arithmetic, no two alike: about 54 pieces and ten teeth in 0.08 ms): an open hole, and cracks from it to the
  frame, drawn as Virgil, AD's line, a pale stroke with a slate one beside it. **The second** lets the same pieces go: most the way the ball flew, a quarter back at the shooter; they fall, break once more on the
  floor and lie there; some let go of the frame up to 0.75 s later (`paneLast` is heard as each lands), and the teeth stay. The glass of 36 windows lies at once, then the oldest goes.
  **A sheet close behind the glass** (a lit window's glow, oiled paper, a barn's painted panes; `sheetBehind`) is found at the first ball, by what is drawn there: it gets the hole and the cracks too, and goes with the glass,
  so one sees into the room. Set back by `mend()` and `clear()`. The windows' own bars stay. Cost: 0.5 ms for one window, 27 ms for forty in the same instant, about one more millisecond a frame while they fly.
- **The marks** (`fx.js`): every ball into the world leaves one, the player's and the outlaws', from Virgil, AD's
  picture of eight: splintered wood round a hole, a bite out of a wall, a scoop in the dirt, iron struck bright.
  **A mark lies on what is drawn, not on the rules' box** (`struck.js`, Wade, GD, 2026-12-29): for every loose thing, and for what Virgil, AD draws in place of a box (his houses, the yard, the dead). The ball's line is followed from
  16 cm before the box to 70 cm into it; where the surface is round, narrow or cloth the small hole is used, and where the ball meets nothing no mark is left in the air. 0.02 ms a ball in the heaviest house (a shape is asked 64 triangles at a time, by their bounds). Shapes that
  only cast a shadow (`colorWrite` false) and films one sees through do not count. Picture: 264. Rock that stands in beds (`batch:bedrock@…`) is asked too, to 35 cm behind the rules' wall, and where the rules' rock is hidden to 4 m (a bluff's top leans back); over its edge, where only sky is, there is no mark. Other rock is marked on the rules' surface. **And it is the mark of what is painted there** (`madeOf`, Virgil, AD, 2026-12-29): boards over a stone wall splinter, brick over boards chips, lime takes the hole, iron plates on a door dent, the pane in a door gets a small hole. The hit then carries `made`, asked when the shot falls (`fx.asks`) and kept for the mark, so the sound knows it too. A wall not drawn from behind takes no mark from behind. Stone the game itself draws under a thin sheet of lime (a church has it) answers as lime (mine). The unseen wall round a level (`edge`) takes no mark and throws no dust: before, a shot into the sky left a hole hanging there.
  One dab a mark, lit as the surface it lies on; the newest 640 stay. A mark on a door or a thing goes when that
  swings, is moved or breaks. **What flies** (shards, splinters, crumbs) is his picture of four flecks, turning.
- **A new folder of sounds or a new file matched by a pattern needs the dev server started again**: the lists in
  `src/audio/samples.js` are made when the server first reads that file, and a folder copied in later is not
  seen (found 2026-12-23: 21 new sounds were silent until the restart). The build is not touched by this.
- **All of it is a stand-in made in code** until the Art Director's work lands (`docs/art-demands.md`).

- **The new guns** (2026-12-24): the sawn-off, the scoped rifle and the knife in the hand are my stand-ins of
  boxes (`viewmodel.js`), with their own moves: the break, the lever and the round, the cut forehand and backhand,
  the throw. `knives.js` draws the knives out of the hand: turning in the air, standing in a wall or a man, lying
  in the dust, each with a soft glow where it can be taken back. With the eye at the telescope the gun is not drawn
  and the HUD lays a round glass with two wires over the picture (`#scope` in `index.html`, my stand-in); the
  prompt to press E is hidden meanwhile. Its glass is a `u` in `index.html`: every `b` in the HUD is a key's cream sign (`test/scope.test.js`); the
  picture is 4.5 times bigger, the mouse that much slower, the punch of the shot that much smaller, and the powder
  smoke a wisp at the lower edge so the hit is seen. Pictures: `docs/shots/20` to `22`, and 246 to 248 (2026-12-28).
- **What is still to be found** (2026-12-28): each level's card says "To be found there:" and the weapons of that level he does not have yet (`lies` in
  `src/ui/menu.js`; picture 249). `?guns=1` hangs the scoped rifle on 3. With `?drive=1` nothing is written to the save.

## The input (`src/game/input.js`)

Takes the mouse (pointer lock, raw movement where the browser has it) and, when a level starts, the whole screen and
the keyboard. Robin's keys (2026-12-22) and mine are listed in `README.md`; since 2026-12-27 each can be changed in Settings → Keys. What a browser would do with Mouse 4 and
Ctrl+keys is stopped (`docs/platform.md`). Presses are kept until one step of the game has taken them.

## The screens and the words (`src/ui`)

Robin, 2026-12-27, of the menu: "Do something more clean. Wooden, western." and "better with those "signs style"". Of the screen in play: "the UI
doesnt need the same look. The UI wqs pretty okay as it were but could be improved". The torn paper bill that stood here for some hours is
turned down; its painter lies in `archive/ui`.

**The menu hangs as painted boards on two chains**, by the sign shop that painted SALOON and HOTEL. A board is bare brown wood with cream letters;
the one the mouse or the arrow keys stand on turns blue and gold, and Enter presses it. Nothing else on the page is painted blue but the headings.

- **The boards** are seven small pictures (`assets/menu/signs`, 53 KB): `plank` and `first` with a painted side each, `head`, `panel` (dark wood in a
  frame: settings, how to play, the grave), `card` (cream with a teal line: wanted, paid, the slip of the pause). Each is drawn out to the size it
  needs, its corners kept (`border-image` in `ui.css`). `node tools/boards/paint.mjs` paints them again from `tools/boards/boards.js`. No seams and no worn
  marks where words lie: a line through a word reads as struck out. All are fetched as the game opens, so no page is seen without its wood.
- **The board with the game's name** is Virgil, AD's (`assets/menu/title`): `long-gone.webp` (Robin, 2026-12-27), beside it the ones for the names not taken. Another name is one word
  in the import at the top of `menu.js`; only the one that hangs is loaded.
- **The words are live letters**: his font files for names and buttons (capitals only), the computer's own book letter for sentences.
- **The wanted men engraved**: `assets/menu/men` (Virgil, AD, 194 KB), on the wanted board and on the paid one. A man without a picture is only named.
- **What he can do here** (`#prompt`: "E Read the board") stands on a dark ground since 2026-12-27 (mine): over the pale bills it could not be read. So does the line in "Your belt" that says how much he can carry.
- **The way through** (his ranch between the levels, a loadout before each: Robin, 2026-12-27; one clear path: Robin, 2026-12-28, "Its like theres 2 menus overlapping somehow. You need to
  streamline it."; how is mine). Every board says where it leads, and none leads to the ranch but the one that says so. **The title**: "Play" goes straight to the next level (under it its name and its wanted
  man), or "Go on" when he left a level halfway (it goes on from the last safe place; `parked` in `main.js`, while the page is open); "Levels"; "Your ranch"; "Settings"; "How to play".
  **At the ranch**: "Stay here", "Settings", "How to play", "Main menu". **In a level**: "Keep playing", "Start again", "Settings", "How to play", "Main menu". **After a level**: "Home to the ranch", "Next level",
  "Main menu". **Fallen**: "Get up", "From the start", "Main menu". A picked level opens "Choose your weapons" (below), and its "Ride out" starts it at once.
  At the ranch E at the board opens the levels. The rack in his house opens the same page with "That will do".
- **Choose your weapons** (`weapon-page.js`, `weapon-cards.js`, the words in `weapon-words.js`; Robin, 2026-12-30: "a big bar at the bottom with numbers 1-9 ... the weapons as cards above with descriptions ... Then you drag
  the cards down to the bar ... sorted after type of weapon in columns"; the look is mine). Every weapon he has found is a card with its picture, its name, what it holds and what both buttons do, in a column for its kind;
  what he has not found is a pale card that says in which level it lies. A card is dragged to a place in the bar, from place to place (they change), and off it; a click puts it on the next free place or takes it off; a number key puts the
  card under the mouse there. It opens with what he took last. The pictures are `assets/menu/weapons/<id>.webp`, drawn from the game's own models by `tools/cards.mjs`.
- **A level just starts** (Robin, 2026-12-30: "When you choose a level it should just start, it shouldnt go to a menu"): the cloth, "Saddling up", and he stands there. `input.lock` asks for the mouse first and then the whole
  screen, and asks again for four seconds when the browser says no; only then "Click to play" stands there.
- **The pages** (`menu.js`): the title, the place itself behind it (`front` in the level; the eye looks half a screen past the thing, so it stands
  beside the boards); the levels, with the picked one's wanted board; settings; how to play; the pause, with a board of how it stands; "Paid in
  full"; "Here lies a stranger".

**While playing** (`hud.js`) there are no boards: painted cream letters straight on the picture, the corners a little darker behind them. Upper left what is
to be done, the stars, how many outlaws. In a level with parts it says one part at a time; when the wanted man is down it says "Find the three gold stars" and
**the note with the hints** stands large for nine seconds, then small in the corner, a found star's line dimmed (`#hints`; Robin, 2026-12-28; the look is mine).
The pause lists the hints too. After a fall in a level with parts, "Get up" goes on from the last kept place and "From the start" begins again (`main.js`, `kept`:
in memory only, a closed page loses it). The two lower corners are one shape turned round: a big number, beside it its name over what is left
(health and its bar, red from 30 down; the gun and its rounds one by one). "Crouched" stands in the word's place; the keys he carries
stand over it. **What he carries stands as small cards along the bottom** (`toolbar.js`, `#belt`; Robin, 2026-12-30: "You should see the different weapon "cards" in the bottom when playing like a toolbar, so you know what you an use. Also an indication of ammo"):
each with its key, its picture and what is in it over what is left, a bar for how full it is; the one in his hand larger and gold; an empty one pale with a red 0. Over the gun for seven seconds what Mouse 2 does, or what loads it when it is empty. Upper middle the wanted man while he
fights. Under the middle only what E would do.
**What happened is told at the side** since 2026-12-28 (Robin: "a little too fast and uncomfortable to read. There should just be a notice like you get afterwards on the side of the screen"): a new part stands larger
and gold in the upper left for nine seconds and then shrinks to its place; under it the other lines, each for as long as it takes to read (`readTime`: 4 s at the least, 0.07 s a letter). What the wanted man does stands
under his bar. A little dark lies behind these words, for on snow they were lost. **The gold mark** (`waymark.js`, `#way`): a small diamond at the farthest point of the way he can see, with the metres left; at the edge
of the picture with an arrow when it is behind him; pale while somebody shoots, gone when he is there or aims; red, and on the wanted man, when that one has slipped away. The settings' "Show the way with a gold mark" shuts it off. The crosshair is as wide as the gun's
spread. **Round it a ring** (mine, 2026-12-28): with a rope in his hand its left half is gold when Mouse 1 would catch something, its right half when Mouse 2 would hold; with a lit stick it is cream and runs down with the fuse, red at the end. A cream arc shows where a man saw you, and where the clown laughs; a red one where a hit came from. The place's name and story
stand left of the middle for four seconds, and the gold mark waits for them. The keys in every line are the ones he has set.

**The nine weapons of 2026-12-30** are stand-ins of mine until Virgil, AD's come: `src/view/arsenal.js` makes each once, for the hand, the ground, the rack and the card; `src/view/borrowed.js` puts them into the hands
of a weapon that is there (the pistols into the heavy revolver's, the thirty-shot into the repeater's, what is swung into the ice axe's) with their clips cut to the new times (`BORROWED` in `src/data/arms.js`).
His own model: its file into `FILES` in `src/view/arms.js`, its numbers into `src/data/arms.js`, and the `borrow` line goes.

**The blood out of the wound** (`src/view/bleed.js`; Robin, 2026-12-30: "The blood should shoot out from the body where it was hit. If it was a headshot it should be more like a "fountain shot" from the head"): Virgil, AD's thrown paint is
the moment of the hit, smaller than before; after it the blood spurts in beats out of the place the ball went in, on the man's own bone, so it goes with him as he staggers and falls: 0.8 s from one who lives, 1.7 from one who dies;
out of a head straight up for 1.75 s, a beat every 0.35 s as Hank, SD's sound has it. What comes down leaves its mark. A broom draws none.

**What E is for shines** (Robin, 2026-12-30, of the winch in Low Water: "bad visual cues for it so i couldnt tell if there was something to loot"): behind everything he can pull, take or turn now breathes the gold of a key (`things.js`).
A crank that is carried hangs on a painted board with its own outline, the winch it belongs to has a sign, a rope and a drum that turns, and the crank stands by his keys while he has it (`src/view/winch.js`: a pull with `look: 'crank'` or
`'winch'`; `plates` in a level are small painted boards with words).

**The five new weapons in the hand** are Virgil, AD's with his clips (`src/view/arms.js`, `tricks.js`; `docs/state/art.md`). My block shapes (`src/view/standins.js`, their
movements in `viewmodel.js`) show only until his files are in. The rope in the world is `src/view/rope.js`: a band that turns to the eye. A man off
his feet is tipped onto his face and up again (`lay` in `view.js`), also a stand-in.

1 rem is 16 dots at 1080 and follows the height, or the width on a screen narrower than 16 by 10.

- The gold star (`src/view/things.js`): five points, 0.6 m across, 0.85 m over the floor, turning, with a glow and a
  halo that is seen in the dark. A stand-in until Virgil, AD's.
- Pictures: `docs/shots/287-choose-your-weapons.jpg`, `288-weapon-cards-in-play.jpg`, `289-blood-from-the-wound.jpg`, `290-the-winch.jpg`; `120-long-gone.jpg`, `115` to `119`, `121-guns-and-numbers.jpg`, and of the ranch, the belt and the new weapons `122` to `126`. The paper he turned down: 109 to 113.

## The settings and the save (`src/game`)

`settings.js`: kept in the browser under `shooter.settings.v1`; anything it does not know or that is out of its range goes back to
how it was from the start. Five pages (`src/ui/settings-pages.js`), every row and every range mine:

- **Mouse**: speed, speed with the sights up, forward looks up or down, the wheel changes guns; sights, crouch and sprint while
  held or until pressed again.
- **Keys** (`keys.js`): two keys for each of 19 jobs, also mouse buttons. A key taken from another job says so, and a job left with no
  key is shown in red. Esc is not to be had: the browser keeps it.
  A button on the side of the mouse that has no other job reloads, whichever of the two the mouse calls it (`actionFor`).
- **Sound**: how loud, how loud the wind, water and train, silence when another window is in front.
- **Picture**: quality (takes hold when the game is opened again, with a button that does it), sharpness, brightness, width of view, shaking, whole
  screen, frames a second.
- **Game**: how hard the outlaws are, whether the gold mark shows the way, the crosshair's kind and size, the mark when you hit, the size of the words, the gun's other way
  told or not, the beat test, and forgetting what is cleared (asks once more).

`storage.js`: the save under `shooter.save` (what a save is: `src/sim/progress.js`, **version 4 since 2026-12-30**: the nine places he last took along; version 3: the weapons he has found; version 2: the gold stars found also in a try that failed, and the hardest a level was cleared on. Older saves are read and brought up: one that has cleared
levels owns the weapons that lie on them).

## A train's picture (`assets/models/train/ride.js`, Virgil, AD, and `src/view/train.js`, Wade, GD; since 2026-12-27)

For a level with `train`, `buildWorld` draws no ground, plants or ring of mesas of its own. The train whole, inside and out, the track, the
land, what stands on it and the smoke are Virgil, AD's: how they go in, what they cost and what is open is in `docs/state/art.md`, "The train".

- **One clock**: `src/view/train.js` counts the metres of land gone by (`world.train.gone`) on the game's own clock, and `view.js` hands them to
  his ride. The ground is the same again every 480 m, the mesas (still Wade, GD's) every 1 920 m, the halt every 1 440 m. A pause holds it all, and
  a man the land carries off lies still on it.
- **Furniture that stands for good** is drawn with the car and shows the holes of every ball (`assets/models/houses/wear.js`).
- **The dust** off the land goes with the land, and no mark, pool or hat stays on it (`fx.setTrain`). The picture leans a hair with the car's
  sway (about the line of sight, so the aim does not move) and dips 8 mm at each rail joint.
- The stand-in that was here before is in `archive/view/train-outside.js`.

## A mountain's picture (`src/view/mountain.js`, Wade, GD, 2026-12-26; the land a stand-in until Virgil, AD's)

**Since 2026-12-27 the hotel itself is drawn by Virgil, AD's code** (`assets/models/queen/`; the plan says
`drawn: true`). It is drawn in 20 parts, only those the eye can reach. `mountain.js` leaves my hand rails and
bars out for a house he draws; `loose.js` draws the chairs, plates and lamps of a room only when that room is
drawn, or out of doors; his `figures.js` leaves out a man behind walls unless he is within 6 m or by a door.
By his count of 1 644 pictures: 423 to 514 draws, 620 000 triangles in the middle picture, the worst 918 000.
In the pane on 2026-12-27 the ballroom drew 299 calls and 478 000 triangles. What a man feels is still the
boxes of `src/data/grand.js` (`docs/state/art.md` says where they were made to meet his picture).

For a level with `land`. Robin, 2026-12-26: "The hotel should overlook great canyons around", and of the first
pictures: "Make sure its not so square and empty. It should feel immersive".

- **The land is one net of squares**: 1.5 m where the level is played (with every edge of the land's own rects
  among its lines), growing by 14 % a line out to 1.9 km. A square is walked ground, rock, or the open (the canyon
  and the far country). Walked ground is drawn exactly where the rules have it.
- **Nothing ends in a knife's edge**: beyond every edge of the land a shoulder of rough ground runs out, 1 to
  15 m wide by place, and then falls away. Nobody walks there (a rail or a wall stands first). `sheer` in the
  level says where the rock must drop at once: under the bridge, where a rail is gone, at the window in the cliff.
- **Rock leans and bulges**: a wall of rock over walked ground goes back 17 cm for every metre it climbs (5 m at
  most) and bulges in and out by up to 1.6 m above head height; its top goes back with it. At its foot it stands
  where the rules have it. Loose rock lies at its foot, on the shoulders and tops, and in the heaps far below.
- **The canyon**: its floor 90 m under the mesa with a river in it, the far rim 70 to 260 m off in headlands and
  bays, towers of rock standing in it, a far country with canyons of its own and buttes. The rock carries its
  bands by height in the material itself (`cliff-strata`), so a far wall has them too.
- **For the houses**: sloped roofs (`hip` in a plan's trim: a skirt of slates with dormers and a gable on the
  hotel, a ridge on the stable and the chapel), rails with balusters for every `rail` box, iron bars for
  `bars`, the bridge's timbers, a frame of timber every few metres in the tunnels. A hidden door is drawn by
  its `look` (`buildDoors` in `world.js`: stone, a rack of bottles, a shelf, a case of books). Pictures in
  gilt frames hang in the lobby, the dining room, the saloon, the corridors and the colonel's rooms
  (`picture` in `grand.js`: a landscape in three bands or a man's portrait, boxes only). Lit glass is
  the new material `glow`. A plan's own lamp stands its real light 0.9 m off any wall and burns at 0.4 of a
  lamp's strength, with a small halo.
- **The eye on steps**: a step up or down under 0.45 m lifts the feet at once and the eye over a tenth of a
  second (`view.js`), so slopes and stairs do not judder. Mine; Robin's to feel.
- **The level's haze**: `haze: 0.4` thins the dusk's haze so the canyons are seen across.
- In the pane on 2026-12-26: about 780 000 triangles in the whole scene (the land 150 000 of them, the plants
  130 000), 560 to 850 draws by where he stands. On 2026-12-27, with the ballroom, the games room, the lounge
  and the rest of part 1: 803 000; with the wings, the court and the tower room: 851 000. What a frame draws
  there, by the frame's own count with the shadows' pass: 920 to 1 510 draws and 1.0 to 1.1 million triangles,
  and it takes 2.2 to 3.4 ms on Robin's PC (the forecourt is the dearest place). (The budget is 900 000,
  counted by walking the scene, not by the count on the
  `?fps=1` line, which adds the shadows' pass and read 947 000). Not measured as frames a second on Robin's machine.

## A lake's picture (`src/view/mountain.js`, `world.js`, `fx.js`, Wade, GD, 2026-12-27; a stand-in until Virgil, AD's)

A level with `water` gets a lake: one sheet at the water's height that shows the sky (pale towards the far
shore, deep where one looks down), small waves that move, and the sun's road. It mirrors no land. From under it
(a jump off a jetty) it is a pale moving sheet, and the picture is green murk a few metres deep (the haze is
changed, no pass is added). A bank of earth runs out from every shore under the water, so the water's edge is no
ruled line; by water the grass is green. The far shore is the mountain picture, 190 m off. `wheels` turn (the
brewery's great wheel: one turn in 8 s, as Hank, SD's loop). `stacks` breathe smoke and steam. A ball into the
water throws up a white spurt and leaves no mark; a jump in throws up a ring of them. While he swims the gun is
put away. The sky is `dawn` in `src/data/skies.js` (mine: the sun low in the east, the light a little warm).
What a frame draws on the lake level, by the frame's own count with the shadows' pass: 480 to 610 draws and 0.9
to 1.1 million triangles, 2.0 to 2.4 ms on Robin's PC. Not measured as frames a second on a laptop.

## Papercut figures and tents (`src/view/paper.js`, Wade, GD, 2026-12-27)

A level with `paper` gets it. Each kind of figure is one mesh, cut from the paths in `src/data/paper.js` (an edge of
pale board, a soft dark on the layer behind), drawn once for all its copies; every swing, turn and slide is done
by the graphics card. A figure that looks the other way is a mirrored mesh. What hangs high or is a shadow
itself throws no shadow (`NO_SHADOW`). Card near a lamp glows a little by itself (`glow`), so it reads by night.
**Lit screens** show the shadow of every living man behind them, up to eight each way. **Tents** are striped canvas,
dim and warm from within. The carousel's round goes with its horses. A ball through card or canvas tears a hole
(the last 200 or so stay), throws bits of its colour, and makes the figure shake.
The circus itself is Virgil, AD's picture since 2026-12-27 (`docs/state/art.md`). What it draws at 1920 × 1080: 290 to 480
draws, 440 000 to 630 000 triangles, 3.4 ms a picture in the big top to 4.5 in the maze on Robin's PC (measured in the pane).
Not measured on a laptop without its own graphics card.
For a look at every figure by itself: `tools/paper.html`.

## The great show (`src/view/bigshow.js`, Wade, GD, and since the same day Virgil, AD's audience, fire, beasts, cloth, light and boards; 2026-12-28)

Built after his paper for a level with `level.show`, with his kit, ink and lamps: the Grand Tent, the street, the yard, the copied stalls and houses are
mine; what lives in it is his (`openShow` in `assets/models/circus/show.js`; `docs/state/art.md`).
- **Light** is baked when the level opens, twice for the tent: before the show and after it (`uShow` goes from one to the other).
- **The audience** sits in every rectangle of a plan's `audience` (`seatsOf`, `benches`), one draw for a block of seats; they cheer when the show begins. Any house may have one.
  On Low a third of them stay at home.
- **What moves**: the curtain, the swings (each rope only as long as the canvas over it allows), flames, the beams of limelight, paper snow; the horses, the lions and the
  two on their own swings are picture only: they stop nobody and hide nobody.
- **Painted boards** come from `show.signs`, in his letters. They have no apostrophe: write without one.
- **What cannot be seen is not drawn**: from inside the tent the old fair is hidden, but for the door's side.
- Measured 2026-12-28 at 1920 by 1080, his show in: 345 to 543 draws and 540 000 to 703 000 triangles in the tent, 400 and 600 000 before it, 467 and 660 000 in the small big
  top (750 000 before he cut the fair's ground and trees in fields).
- His small tents are drawn from one side only since then: their two skins lay in one place and flickered.

## A town on a cliff (`src/view/snow.js`, `gable.js`, `rails.js`, Wade, GD, 2026-12-27)

- **Snow on all that looks up** and lies open to the sky (`snowOn` in `batch.js`): on in a level with `snow`. A slanting timber gets little sky (`SLANT`), so that none lies on it.
- **A house** is made by `cabin()` in `src/data/cliff.js`: size, coat, how high, how far it hangs, its windows. Its roof is a trim `gable`. A house over the edge (`land.stands`) gets
  legs of its own; the streets are pieces that reach out differently (`land.decks`).
- **The land behind** rises by `land.climb` (how steep, from west to east) and lies lower under what passes over it (`land.clear`, the ore cart's track).
- 900 flakes fall round the eye, not under a roof. A bank of snow, the slide, the falls and the day in the pit are drawn there too.

## A graveyard, a dungeon and a cathedral (`src/view/souls.js`, `frights.js`, Wade, GD, 2026-12-28; the hill out of doors is Virgil, AD's since 2026-12-29, the rest stand-ins until his)

- **What it is built of** is `src/data/souls.js`: rooms cut out of rock (`air`), pieces, lamps. The picture adds grass, the windows of coloured glass inside, the shaft of moonlight, the black water. The church from outside, the graves, trees, angels, gate, fence and the face of the hill come from `assets/models/souls/crooked.js`; its `mine(b)` and `top(b)` say which boxes are not drawn.
- **Drawn in three groups**: `above` (the hill), `deep` (the dungeon), `shaft` (the long stair). Which are drawn hangs on where the eye is (`seesUp`, `seesRooms`, `seesShaft`), and lamps of the other storey give no light
  there (`lit`). Before the shaft was its own, the nave drew the dungeon under its floor: 896 000 triangles, now 650 000. The worst view is 845 000 (before the open lid). 230 000 to 390 000 in the dungeon.
  From the rooms at the foot of the two stairs the hill is drawn only while the stair is in the picture and the eye can look in under its roof (2026-12-29, `upLid`, `upStair`): the first hall 501 000 to 243 000, the passages 275 000 less.
  405 views compared with the hill always drawn: nothing missing. Count underground after some seconds there: right after a jump the moon's shadows are still drawn, 275 000 more.
- **Under the ground** (`under` in the sky, `depth()`): the sky's light, the mist and the haze go, and all of it turns black with the distance. In the nave more of the night comes in (`nave: 4.4`).
- **His lantern** is one lamp more in the pool, at his left hip, and casts no shadow. A lamp that is `out` takes its flame out of the picture too. Each burning spill of oil is a lamp as well, with nine of Virgil, AD's flames.
- **A man who is `hid`** (in a coffin) is not drawn: one word in Virgil, AD's `figures.js`, told to him.

## A town that is flooded (`src/view/flood.js`, `irons.js`, Wade, GD, 2026-12-28; stand-ins until Virgil, AD's)

- **What it is built of** is `src/data/lowwater.js` (houses, dam, landing, mill, church), in the plain way of the other towns (`gable.js`). The flood's picture adds the logs of the dam (its middle is a mesh of its own that bursts into logs), the lake,
  thin leaks before it goes, the wave (a shader: a brown front, white crest and foot), the water through the gap, planks and barrels that drift, the bridge that comes down, the scow, the rain, the bubbles and the wake.
- **The sky changes** (`after` in `skies.js`): the haze, the sun and the fill go over to the storm's while the water rises; the street's lamps and fires under water go out.
- **Shade** (`world.js`): a wall now casts its shade with both faces. With the inner one alone the sun came in as a bright line along the corners of every room. No other place looked at has changed but for the better; the shadow pass has the same triangles.
- **Cost**: 460 000 to 755 000 triangles, 300 to 510 draws, the most from the store's roof over the drowned town.

## Not checked

- **The graphics lost while a level loads** (seen once, 2026-12-30, in a hidden test tab while the tests used the whole computer): the browser gives them back, but the sky stays black until the page is loaded again. The game does nothing about it yet.
Low Water (2026-12-28): looked at in the pane at 1920 × 1080 dry and flooded, in five of the houses, on the dam, in the scow, under water, the wave, the bridge, Tarr's leap and his bubbles; High and Low. Not played with a mouse, not heard by an ear,
the frame rate not measured on Robin's computer.

All Souls (2026-12-28): looked at in the pane at 1920 × 1080 from some thirty places, every fright, the lid, both grates' sounds, the coffins and the oil; High and Low. Not played with a mouse, not heard by an ear, the frame
rate not measured on Robin's computer. The dark is judged on this screen only: another screen may show it darker.

The engraved circus (2026-12-27): looked at in the pane at 1920 × 1080 from some twenty places, every room of the crooked
house but the drum, the maze, the three stars, a lamp and a mirror shot, no error; not played with a mouse, not fought to
its end by hand (the bot did), not heard, not fetched over a slow line.

The Grand Tent (2026-12-28): looked at from some twenty places before and during the show, no error; the swings flown by the test and by script, never by a hand
with a mouse; its sounds started by name and read in the log, never heard; the frame rate not measured on another computer.

The train (2026-12-26): looked at in the pane at 1280 × 720 from nine places, a fall off it, no error; not played
with a mouse, and the land was not watched in motion for longer than a few seconds at a time.

The mouse lock, the whole screen and the feel of the mouse (the pane cannot take the mouse); the sound by ear; the
frame rate on Robin's computers.
