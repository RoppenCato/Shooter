# The art, as it stands

## In the game from the Art Director

| What | Where | From | Since |
| --- | --- | --- | --- |
| The look, version 1.3 (Robin, 2026-12-26, in Virgil, AD's chat: "Do work on the lighting in the game so it looks nice and immersive"; every part of 1.3 is Virgil, AD's until Robin has judged it). New in 1.3: great heaped clouds lit from where the sun stands (`clouds.webp`, one picture for every hour), three flat rings round the sun and the moon, teal shade in the street, air that glows towards the sun and mist at night (`air.js`), the sun through every window and open door as a beam of lit dust (`beams.js`), painted flames (`fire.js`), a lamp that goes out when it is shot, an eye that needs a moment when it comes out of a dark room. The lake's first light has none of the great clouds (his line `much: 0`: they stood before that sun) until the lake has its own sky. `look.json`: sun, sky, clouds, fill, haze and exposure for golden hour, dusk, night and high noon; the two numbers for the light under a roof; the numbers for the last step; the palette (dirt, planks, adobe, stone, sage, chamisa, cream, red, blue…). `tone.js`: the last step, how the scene's light becomes colour on the screen | `assets/look/` (`look.json`, `tone.js`, `NOTES.md`, `four-times.jpg`, `before-after-1.1.jpg`, `before-after-1.2.jpg`, `before-after-1.3.jpg`, `clouds.webp`, `air.js`, `beams.js`, `fire.js`), copied whole from `Art Director\out\look\` but for his patch and his film | Virgil, AD | 2026-12-22; 1.3 on 2026-12-27. Pictures: `docs/shots/86-train-roofs-look-1.3.jpg`, `87-bitter-wells-look-1.3.jpg`, `88-lake-look-1.3.jpg` |
| The six-shooter in two hands, made anew after an outside review (Robin asked Virgil, AD for it, 2026-12-23). `six-shooter.glb`: a hand of one skin, sculpted and painted, that holds the gun; a painted gun; eleven clips; `steppaint.js`, his paint. 11 988 triangles, 6 things to draw, 1.25 MB. (The first cut, in the game from 2026-12-22, was 7 958 triangles and 627 KB.) | `assets/models/six-shooter/` (the model, `six-shooter.json`, `steppaint.js`, `NOTES.md`, `REVIEW.md`, `sheet.jpg`, `before-after.jpg`; his three films stay in his folder, they are 26 MB) | `Art Director\out\six-shooter\`, his commit 2c3b6ce | 2026-12-23 |

**The colours** (1.1): planks, floor, stone and sage are greyer than in version 1. The wood reads as weathered boards
and no longer as brown mud (`docs/shots/04-look-1.1-before-after.jpg`).

**The shade under roofs** (Virgil, AD's rule, in the game's own code: `roofLight` and `skyLit` in
`src/view/batch.js`). A roof hides the sky, not the sunlit street. With c = how much sky a spot sees (0 under a roof,
1 in the open):

- the light from above = `fill.sky` x c + `fill.ground` x above x (1 - c)
- the light from below = `fill.ground` x (below + (1 - below) x c)
- a face takes a blend of the two by how far it looks up, times `fill.power`

In the open that is the plain light of `look.json`. Under a porch the boards are a warm brown and not the sky's
blue; a room is a warm dim. `above` 0.6 and `below` 0.7 are his, in `look.json` as `fill.roof` in each time of
day. The men, the doors and the gun in the hand follow the same rule. A room is as bright as a porch, because both
see no sky; a number more in the rule if a room ever matters.

**A lamp's light stops climbing close to the flame** (Virgil, AD, 2026-12-29, commit 0479a04; five lines in `src/view/view.js` after `installTone`, `assets/look/NOTES-lamps.md`): three.js's law burnt the stone or the crate beside a lamp white. Now it keeps its colour. At one metre the light is a tenth weaker, from two metres on as it was (stronger since commit 8939e72: 0.5 in the law, 0.13 before). One law for all lamps and fires;
the gun's own flash and the lantern on the belt (decay under 1.7) keep the old one. Looked at old beside new in Lantern Gulch, the Silver Stair and All Souls (as dark as before); in 48 rooms of Bitter Wells, the train, Amber Lake and the circus the picture is as bright as before, within 3 in a hundred. A lamp wants a good metre to the rock, or it still burns a white disc on it. A frame takes the same time (5 ms at 1920 by 1080 on Robin's PC, old and new). Pictures: 269, 270.

**The last step** (1.2, his `tone.js`, set once in `src/view/view.js` with `installTone`). three.js's "Neutral"
tone mapping takes the same small amount off red, green and blue at its dark end, so every dark colour was pushed as
far as it could go: mustard boards under a roof, pure blue boards before the rule above, orange houses at night. His
step is the same tone mapping with the dark end changed: as dark as before, in the colour the scene had. Anything
brighter comes out as it did. The numbers are `tone.darks { keep, from, to }` in `look.json`. In the game the
saloon's room is brown wood now and not mustard (`docs/shots/09-look-1.2-room-before-after.jpg`, the porch and the
street in `10`). Looked at in the dev page and in the built game, both levels, no errors. Not measured: what it
costs a frame (a few more sums a pixel in a pass that already runs).

Still his, for version 2 after Robin's pick: the night's fill (the dirt at night is olive), a brighter and warmer
ground fill at golden hour.

How the game reads it: `src/data/skies.js` gives `SKIES` and `PALETTE`; `src/view/view.js` sets the light exactly as
the table in his `NOTES.md` says; `src/view/paint.js` paints every texture from the palette. 

**The look is picked** (Robin, 2026-12-22, in Virgil, AD's chat, of the three stills in
`Art Director\out\concepts-look\`: "I like the second"): 2, the big sky. Bold and simple like an old travel poster:
a deep teal sky down to the land, one great cloud, big flat shapes, the light in a few clean steps, hard dark
shadows, clear air. No brush marks, so no brush filter over the screen: it costs nothing extra to draw. The game does
not look like it yet: that is look version 2 (the light, and a `finish` block) and the painted surfaces of wave 1.

**The light in steps** (built by Wade, GD for that look, off until `look.json` carries the numbers; `sunSteps` and
`stepped` in `src/view/batch.js`). `finish.steps` is a list of numbers read exactly as three.js's MeshToonMaterial
reads its gradient map: the first is the light a face takes turned full away from the light, the last turned full
on, the rest evenly between (at most 16). `finish.stepLamps`: true steps the lamps, fires and the flash of a shot
too; without it the sun alone. Every surface of the world, the men, the doors, the plants and the pickups follow it;
the guns in the hand do not (their metal is lit another way; the hand on the six-shooter has steps of its own, below). `dev.view.setFinish({ steps: [...] })` tries a list in
the running game. A try with the list of Virgil, AD's stage (0, 0, 0, 0, 0.16, 0.4, 0.72, 1: four steps for the lit half) is in
`docs/shots/11-steps-of-light-off-on.jpg`. The picture keeps its brightness (the flat ground at golden hour takes 0.4
of the sun where the smooth light gave it 0.37). On a town of boxes the change is small: a wall is one flat step.
The steps will show on round things. The list comes with look version 2.

**The six-shooter in the hands** (Virgil, AD's second cut, 2026-12-23, made anew after the outside review Robin
asked him for; Robin has not judged it in the game. In the game: `docs/shots/15-six-shooter-second-cut.jpg`; the
first cut is `13`). `src/view/sixgun.js` loads the file once and hands it to the gun scene
(`src/view/viewmodel.js`) in place of the block six-shooter, which shows only until the file is in.

- **Where it sits**: his numbers, read from `six-shooter.json` (`hold.at`, `hold.turn`). In front of the eye at
  (0.125, -0.152, -0.385), turned (0.055, 0.17, 0.02), the model itself turned half round, in the gun scene's own
  camera (54 degrees).
- **The metal** (Virgil, AD, 2026-12-29, commit fa8428d; `six-shooter/metal-NOTES.md`): brass, steel, nickel and glass mirror the place in flat bands: sky, a dark line of land, warm ground, a stroke of sun. For all fourteen weapons and the thrown
  knife, by the paint's name (`MIRROR` in `steppaint.js`). It reads the hemisphere light and the first directional light of `viewmodel.js`, so the lights keep their order. The repeater has a rattlesnake on its brass. Under ground, where there is
  little sky, it mirrors the room by its lamplight: the second directional light, `room` (commit 4dcee47). Pictures: 256, 257.
- **The paints**: his own paint, `steppaint.js`, copied in beside the model and used as it is, for all six (steel,
  brass, walnut, skin, cuff, sleeve). A step of light is a colour and not a number: the shade on skin is plum, on
  steel blue, and the metals carry one flat glint. The steps and the glint are in `six-shooter.json` under
  `paint`; each paint keeps the file's colour, its painted picture and its shades from the points. It answers the
  gun scene's sun, its fill and the flash of a shot. A file without `paint` is read the older way (`light`: steps
  as numbers; else the eight numbers in `sixgun.js`). His paint does not take the sky's mirror picture the old
  steel did: in a dark room and at night the gun and the hand are dark (told to him, 2026-12-23).
- **Its budget** is 12 000 triangles with two painted pictures inside the file (`docs/art-demands.md`, mine).
- **The clips are started by the rules, and their moments land on the rules' moments.** Hank, SD's sounds are laid
  by the same count (`docs/state/sound.md`), so the eye and the ear agree.

| Clip | Starts | Its moment |
| --- | --- | --- |
| `idle` | 0.1 s after any other clip is done | loops |
| `fire` | at the shot (Mouse 1), with no fade | the hammer's click 0.30 s in, where the sound has it. On the beat the clip runs a little faster or slower so the click lands on the music's small step |
| `alt` | at a fanned shot (Mouse 2); the first fades in over 0.03 s (his, 2026-12-23; it was 0.06), the next ones run on | held 0.12 s after the last, then the hold comes back |
| `dry` | at the empty click | |
| `draw` | when the rules say the gun is in the hand (`weapon`), and at a level's start | the hammer's click where the sound of the draw has it (0.23 s in; on the beat two small steps in): the clip runs slower to meet it |
| `reloadStart` | at `reloadStart`, 0.05 s fade | the gate 0.17 s in, as in the sound. As many empties fall as the rules say were fired (`empties` on the event); one always does, the one that sticks. The clip runs on to 0.64 s, the left hand up with the first round, until the first round's clip |
| `reloadRound`, `reloadRoundB` | 0.108 s **before** the round is counted, turn about (the gun leans one way, then the other) | the seat lands on the count: the number on the screen, the sound and the hand agree |
| `reloadLast` | the same, for the round that fills the cylinder or is the last he has | **the thumb spins the cylinder once round** (Robin, 2026-12-24, in Virgil, AD's chat, of two films: "2 like you said"). The rules give 0.44 s after the last round for it (0.45 on the beat), where they gave 0.28 (0.30): a full reload is 2.81 s by the table, it was 2.65 |
| `reloadLastQuick` | **not played** | the last round without the spin; kept in the file, and played only if the rules gave less than 0.19 s between the last seat and `reloadEnd` |
| `reloadEnd` | so that the hammer's click (0.22 s in) lands as the reload is over | the gate is shut 0.16 s before that; on the beat one small step before, the clip a touch faster |

- A shot that breaks a reload off plays `reloadEnd` fast, in the 0.18 s the rules give.
- The kick, the reload and the draw are his clips alone: my own kick and reload pose do not go on top. The sway of
  a walk and of the look, the dip of a landing and the camera's kick still do.
- Put away, it goes straight down (0.13 s) and the next gun comes up at the rules' word.
- **The wait before the first round is meant** (Virgil, AD, 2026-12-22): the rules count a round at the end of its
  time, so the hand holds the round up for 0.21 s between the end of `reloadStart` and the start of the first
  `reloadRound`, as his film has it. If Robin finds it dead, he makes `reloadStart` longer (the hand going to the
  belt) and says the new length first; the rules' times stay.
- **Fanned, the gun sits very low** (from the hip: his choice). If Robin wants to see more of the gun there, it is
  one number in his clip.
- **Not done**: the fire and smoke from his three named places (`muzzle`, `gap`, `gate-mouth`): only my flash at
  the muzzle. That comes with the effects, after Robin's pick. The cylinder does not show how many rounds are in.
- **Not measured**: the frame rate on Robin's PC. The model adds 6 things to draw and 11 988 triangles; the page's
  code grew by 90 KB (the loader for `.glb` files and the clip player). The model file is 0.66 MB of the first
  load since 2026-12-29 (1.25 before, written small now).
- **Seen in the game, 2026-12-23** (the browser pane, 1280 by 720, sound off): the hold, a careful shot, fanning,
  the empty click, a reload after four shots (four empties) and to the full, in the sun, under a porch, in a room
  and at night; no errors. Stills only: nobody has judged it moving.
- **At night the lamps count too** (Virgil, AD, 2026-12-24, after he looked at all six guns in the running game:
  by day they were right; in a lamplit room at night the hands stayed cold and nearly black while the room was
  orange, and under the moon the skin went grey). Only at night (the sky has `stars`); by day and at dusk the
  same rule blew out the cuff. `lamp`, 0 to 1, is the strongest of the world's real lamp lights at the eye,
  never the sum: min(1, power / 30) x max(0, 1 - distance / reach) squared (`src/view/view.js`). The room
  light below then leans to `#ffc080` by 0.3 + 0.6 x lamp and is 1 + 1.4 x lamp as strong, and the moon on the
  hands is leaned half way to white (`src/view/viewmodel.js`). `lamp` is eased a little so a lamp changing
  places makes no jump (mine); a lamp's own flicker still shows. His picture:
  `assets/models/armoury/night-light.jpg`. Seen in the game in Lantern Gulch: `docs/shots/28` (the coach gun
  by a lamp: warm hands, the cuff not burnt out, the barrels read) and `29` (the six-shooter under the moon: the
  skin brown, not grey); by a fire too. By day the rule does not run; Bitter Wells looked as before.
  Virgil, AD saw it in the game the same day (the saloon at night with both shotguns and both rifles, the street
  at night, the saloon by day unchanged) and closed it.
- **The room light** (Virgil, AD, 2026-12-23, on my word that the hand went nearly black in a room and at night):
  one more light in the gun's own scene (`src/view/viewmodel.js`), fixed to the eye from the upper left and a
  little behind, (-0.55, 0.75, 0.5), in the fill's colour 0.35 of the way to white. Its power is
  P x (1 - min(1, sun / full)), with `sun` the power the gun's sun has at that moment; P is 5 by day and 3.2 at
  night. `full` is that hour's own full sun by day, never more than 8 (golden 8, noon 3.9, dusk 2.2), so the light
  is gone in full sun at every hour; at night it is 8, for the moon alone leaves the hand black (his second word
  the same day, after I found it stayed half on in the noon sun). His pictures: `room-light.jpg` beside the
  model, and the noon hand in the things' `second-cut.jpg`.

## Lamp oil (`assets/models/oil`; Virgil, AD, 2026-12-28, from their commit c39c3a1)

A square bottle with a rag in it and the dynamite's cigar in the other hand. The rag burns in a painted flame that stands up in the
world and is dragged behind when he runs or throws; the oil lies level; lit, it lights what is round him (`RAG_LIGHT` in
`src/view/view.js`, one of the few real lamps). `src/view/tricks.js` (`makeOil`) drives the hand, `src/view/bosses.js` the bottle in the
air and set down, `assets/look/fire.js` with `{ oil: true }` the fire on the floor. To be found: `weapon-oil` and `ammo-oil` in
`found.glb`; on his wall beside the dynamite. `bottleOfOil` in `standins.js` holds the place until the file is in. Pictures: 243 to 245.

## The five new weapons in the hands (`assets/models/heavy`, `pair`, `derringer`, `dynamite`, `lasso`; Virgil, AD, 2026-12-27)

Copied whole from `Art Director\out\<name>\` (his commit 7009cf2) but for the films; his notes with every moment lie beside each. How they look and move is **his own choice**
until Robin has judged it. 304 to 690 KB each, 6 900 to 12 000 triangles, 4 to 6 draws.

- **Fetched when needed** (all ten but the six-shooter, since the same day): a file comes when its weapon is on the belt or lies in the level (`want` in `src/view/arms.js`), so a new
  player's first load holds the knife and the six-shooter alone. Until it is in, my block shape shows.
- **Which clip plays**: `src/view/clips.js` is the player of clips, `src/view/arms.js` the guns, `src/view/tricks.js` the three whose hands do more:
  - Heavy revolver: as the six-shooter. The fifth round has its own clip, and as many empties fall as were fired. The blow lands at 0.15 s, as the rules land it.
  - Two six-shooters: each hand is a layer of its own, so both shoot at once; the draw and the reload take both. Each shot's fire leaves its own gun.
  - Lady's pistol: the hammers show the shots left; Mouse 2 plays `hide`, `hidden` (his open left hand), `show`. A shot from behind his back is up at once.
  - Dynamite: `light` (at his cigar), `burn` once, as long as the rules' fuse, `throw`, `lay`. The fire on the fuse is mine, drawn as in his film (three stars, 24 times a second), and it
    lends the hand a little light. In the air and on the ground it is the stick taken out of the same file (`takeOut`), 1.5 times its size (mine).
  - Lasso: the rope in the air starts at his mark `rope`, leaves from the hand and is home in 0.22 s, when the loop is in his hand again.
- Pictures: `docs/shots/128-five-weapons-by-virgil.jpg`, `129-lasso-at-night.jpg`. Looked at in the ranch by day, in the ranch house and in Lantern Gulch by night.

## The five other guns in the hands (`assets/models/rifle`, `shotgun`, `sawnoff`, `longrifle`, `knife`; Virgil, AD, 2026-12-24)

Robin, 2026-12-24: "add more guns, like shotgun, sawn off shotgun, rifle, sniper (aim with right click), knife
(throw with right click)". Copied whole from `Art Director\out\<gun>\` (his commit fbaf825) but for the films;
`assets/models/armoury/` has his notes for all five and his sheet. **All his own choices, for Robin to judge**: a
brass-framed lever repeater, a coach gun with two tall hammers, the same gun sawn short in one hand, a buffalo
rifle with a brass telescope, a bowie knife.

- **How they are shown**: `src/view/arms.js` loads those he has or can find, once the six-shooter is in, paints
  them with the six-shooter's own step paint (`steppaint.js`, unchanged; the steps from each gun's data file) and
  puts each in place of my block gun as its file comes in. Held at his `hold.at`, turned by `hold.turn`.
- **The clips, and when each plays** (the moments are read from his data files in `src/data/arms.js`, and
  Hank, SD's sounds are laid on the same numbers):
  - Repeater: `fire` at a shot (the lever down at 0.165 s, home at 0.315), `dry`, `draw`; the reload as the
    six-shooter's: `reloadStart`, then `reloadRound` and `reloadRoundB` in turn, each started so that its seat
    (0.108 s in) lands as the rules count the round, then `reloadEnd` so the hand is home as the rifle is ready.
    Mouse 2: the gun moves to his `hold.aim` (a little under the eye, the bead on the middle of the picture).
  - Coach gun and sawn-off: `fire` (the right barrel, by `muzzle0`), `fireB` (the left, `muzzle1`), `alt` (both);
    the fire of the shot leaves by the barrel that was shot. The hold shows the shots: `idle`, `idle1` or
    `idle0` by the shells left, a fired hammer stays down. `reload`, or `reloadOne` when one was fired, played
    as long as the rules' reload (the coach gun's is 1.55 s for his 1.50).
  - Scoped rifle: `fire`, and 0.45 s after it `reload` by itself (the lever down 0.20, the round in 0.75, the
    lever home 1.05, the hammer 1.32). Mouse 2: to his `hold.aim`, the telescope at the eye; from four fifths of
    the way the picture is the glass and the gun is not drawn.
  - Knife: `fire` and `fireB` in turn (the blade passes at 0.12 s, where the rules land the cut), `alt` the
    throw (it leaves the hand at 0.15 s), then `draw` for the next knife, or the empty hand stays out of the
    picture when there is none.
- **The telescope's picture** is his `scope.png` (1080 square, the clear hole 0.86 of the height, three marks
  under the crossing): as high as the screen, in the middle, the sides filled with `rgb(13, 11, 16)`
  (`index.html`, `src/ui/hud.js`).
- **The knife out of the hand** is his `knife-thrown.glb` (162 triangles, the point at the origin), painted in
  the same steps, in `src/view/knives.js`: in the air 1.4 times its size and rolled on its side so the flat of
  the blade shows as it turns (his, from his film), a soft glow when it can be taken back.
- **The fire at the muzzle**, against the six-shooter's: the coach gun 1.5 times, the sawn-off 1.65, both barrels
  a third more again (his numbers); the two rifles' are mine.
- **Not done**: his pale streak behind the flying knife; his "as much more smoke" for the shotguns (the smoke is
  as it was); the three marks in the glass mean nothing (a ball does not drop). The repeater's `reloadEnd`
  does not work the lever; Hank, SD's sound for that moment is a hand home on the wood since his second cut.
- **The weight**: 3.8 MB for the five (the first load was 8.7 MB of the 15 then; 9.1 with the thrown paint), 7 more pictures of 1024 by 1024 in
  memory. **The hand's painted picture is kept once**, in the six-shooter's file (Virgil, AD, 2026-12-24, his
  commit 7f7c131): the `skin` of the other five carries none and borrows it in `dress()`
  (`src/view/sixgun.js`), so the six-shooter is always painted first. Seen in the pane: the hands on the
  repeater, the coach gun and the knife look as before.
- **The arms put right** (Robin, 2026-12-24, in Virgil, AD's chat: "His left arm is twisting in some weird ways
  when holding and reloading. Like the arm posisiton bends unnatural to the hand"). Virgil, AD's fault as he
  says it: the elbow hung from a fixed place, so the wrist bent up to 106 degrees. The arm now hangs from a real
  shoulder (56 degrees at most on the left). Both shotguns and both rifles hold the round in a new way while
  loading, the coach gun is held muzzle higher while open, and the empties fly clear of the hands. New files
  for the six-shooter, the repeater, the coach gun, the sawn-off and the scoped rifle (his commit c83d9f5);
  the knife is as it was. Clip names, lengths, moments, holds and paint are the same (compared key by key), so
  no code changed and Hank, SD's sounds stay on their moments. His picture:
  `assets/models/armoury/arm-before-after.jpg`. Seen in the pane on the porch by day: each of the five held and
  in its reload, and the repeater's reload in the saloon at night; no errors. Picture: `docs/shots/30`.
  **Robin has not seen them in the game yet.**
- **Seen in the game, 2026-12-24** (the pane, 1280 by 720): each gun held, shot, reloaded; the repeater at the
  eye with the lever working; one barrel, the hold with one hammer down, both barrels; the sawn-off flicked
  open; the scoped rifle's round going in; the glass on an outlaw 22 m off; the slash, the backhand, the throw,
  the next knife drawn, a knife standing in a wall; no errors. Pictures: `docs/shots/23` to `27`.
  **Stills only: nobody has judged them moving, and no frame rate is measured with them.** Virgil, AD has
  since looked at all six in the running game, by day in the street and the saloon, and at night (above).

## The things that can be handled, as painted (`assets/models/things/`, Virgil, AD, 2026-12-23)

Robin, 2026-12-23: "I want the enviroment to feel interactable". Copied whole from `Art Director\out\things\`
(his commit 0c19b41) the same day, and again after his second cut (4430ae3: the drinking glass painted anew, the
grain of each shape) and his edge rules (28f51e5); his `NOTES.md`, `sheet.jpg`, `before-after.jpg`,
`second-cut.jpg` and `edges.jpg` are in the folder. All
of it is **his choice** until Robin has seen it. Picture from the game: `docs/shots/16-things-as-painted.jpg`.

| File | What | How the game uses it |
| --- | --- | --- |
| `things.glb` (262 KB) | 17 shapes by name, two paints (`things`, `glass`) with their pictures inside | `src/view/loose.js` loads it once; each shape is drawn many times in one draw |
| `things.json` | the sizes, the cart's wheels, the bottles' colours, what breaks into what, the marks' squares | read by `loose.js` and `fx.js` |
| `glass.js` | his few shader lines: how a bottle takes the light, solid, no sorting | laid last on the glass paint, after the game's steps and roof shade |
| `panes.webp` | window glass: whole, cracked, the teeth left in the frame | the first third, whole: the windows' sheets and every piece of a broken one (`src/view/panes.js`); every second one turned round by its seed. The other two thirds are not used since 2026-12-29 |
| `marks.webp` | eight marks of a ball: wood, wall, dirt, iron, two of each | `fx.js`: one dab a mark |
| `shards.webp` | four white flecks: shard, long shard, splinter, crumb | `fx.js`: what flies, coloured by the game, turning |

- **The shapes**: `crate`, `barrel`, `chair`, `cart` with two `cart-wheel`, `bottle-rye`, `bottle-tall`,
  `bottle-gin`, `glass`. A crate is turned a whole quarter by its seed (its four sides differ), a barrel by any
  angle; a bottle in a shelf shows its label the way the shelf is open, up to a third of a radian off; elsewhere
  it stands at any angle. Which of the three bottle shapes and which of the five colours of glass (amber most
  often, then olive and aqua, then smoke and straw: his list) come from the seed too.
- **The cart's wheels turn** as it rolls: by the metres rolled over their radius (0.56 m).
- **A thing thrown** tumbles and lies as it lands: a crate may end on its side, a barrel on its head (the rules'
  box is the same either way). Set down, a crate turns the short way to stand square.
- **Breaking** (`breaksInto`): a crate leaves seven planks and four frame pieces, a barrel seven staves, two
  hoops and a plank, a chair three legs and three slats, each 0.8 to 1.15 of its size; they fly, fall, lie flat
  nine seconds and go (pools for three broken things of a kind at once). **A bottle or a glass that stood still
  leaves its jagged foot standing where it stood** for the rest of the level, and a bottle's neck flies; one
  that broke in flight or on a cart leaves no foot (the rules' `smash` says `stood`).
- **When glass goes** (his proposals, built): a bottle throws 14 shards and 8 drops in its own colour the way the
  ball went, with one glint as big as a hand for 0.06 s. A window: `docs/state/client.md`, "The windows".
- **The marks**: one dab a mark, so the newest 640 marks stay. They are lit as the wall they are on (the sun, the
  shade under a roof, the lamps, the shadows), not by one colour for the whole level. A square is 0.26 m on wood
  and walls, 0.3 m in dirt, 0.11 m on iron, times 0.85 to 1.2. On wood the mark lies along the grain (across on
  clapboard, up on the other boards; shingles and cactus at any turn); in dirt it points the way the ball flew.
- **A mark on a crate, a barrel or a cart lies on the thing itself**, not on the box the rules use for it (his
  second cut: the shapes do not fill their boxes, so marks hung in the air before a cart's boards and a barrel's
  round side). The ball's line is sent once against the shape's own triangles as it is drawn at that moment
  (`strike` in `loose.js`), the cart's two wheels too, and the mark is laid flat on the triangle it meets. Where
  it meets nothing (between a cart's legs), there is no mark and no dust. The grain is `marks.grain` in the
  shape's own axes, so it turns with the thing: up a crate's sides and along its lid, up a barrel's staves, along
  the cart's long sides and across its ends. The cart's canvas (above 1.1 m) takes the small iron mark at any
  turn, and so do its wheels (the wheels are my call). The rules are not changed: the ball still stops at the box.
- **A wood mark is cut where the wood ends** (his third word, commit 28f51e5, `edges.jpg`): near an edge the
  26 cm mark stuck out into the air. `marks.edges` gives where each shape's wood ends, in its own axes (a crate on
  all sides, a barrel at the top and the bottom, the cart's boards). The mark lies along those axes, so its
  square and its piece of the picture are trimmed on up to four sides, nothing turned or squeezed (`room` from
  `strike`, used by `dab` in `fx.js`). What is too narrow for the wood mark takes the small iron one at any
  turn (`marks.small`): a barrel's rim on top, more than 0.24 m from its middle, and the cart's bar and its arms.
  I read "the bar and its arms" as everything of the cart outside its boards, so its legs take the small mark
  too (mine). Picture from the game: `docs/shots/18-marks-cut-at-the-edge.jpg`.
- **Until a file is in** (or if it does not load): the stand-ins of 2026-12-23 for the shapes and the window
  glass; no marks and no flecks.
- **Still my stand-ins**: the table, the bar, the shelf and the big wagon.
- **Measured in the pane** (2026-12-23, his shapes in): 318 to 363 draws on the street of level 1 and 217 in the
  saloon (the budget is 1000; with the stand-ins it was 400 to 420). All his shapes together, every pool shown,
  are 41 800 triangles. The first load grew by 0.33 MB.
- **Not checked**: the frame rate on Robin's PC; a bottle thrown, seen on screen; anything moving, by a person.

## Blood and gunfire as thrown paint (`assets/effects/`, Virgil, AD, copied 2026-12-24, his commit 8ecaff5)

Robin, 2026-12-24, in Virgil, AD's chat: "Thrown paint i think" (his pick of three moving takes), and "Also add
more blood if its a headshot, and give an extra effect that you can really see and feel the impact".

- `thrownpaint.js` (the module, imports only three.js; the game takes the file as it is), `paint.webp` (one sheet
  of painted pictures, 2048 by 1024, 385 KB), `effects.json` (where each picture lies, and the numbers `feel` and
  `much`), `NOTES.md`, `headshot.jpg`. His film `headshot.mp4` is left out (4.7 MB).
- Everything in the air is one draw, everything that stays (splashes, the splash with drips on a wall, the pool)
  a second. The marks are lit as the game's own marks are (`skyLit`).
- How the game feeds it and what it feels of a hit: `docs/state/client.md`, "Blood and gunfire as thrown paint".
- **Over the budget, on a headshot only** (Virgil, AD asked; allowed until measured, mine): 6 soft clouds for one
  hit against 4, and 72 small pieces against 24. If the weak laptop chokes, `mist` in his `MUCH.head` comes down
  first.
- Taken out of the game for it: my powder smoke, streak and flash sprite for the player's shot, and my red puffs
  when a man was hit.
- The outlaws' own shots are his paint too since 2026-12-24 (his sizes: six-shooter 0.85, rifle 1.1, scattergun
  1.3); my smoke and streak for them are gone.
- **Changed in my copy** (2026-12-30): it also gives out `card`, `mark`, `floorAt` and `light`, and `struck` says which men; `src/view/bleed.js` draws with them and lowers `MUCH`. His next drop of this file needs the two lines again.
- His second pass (commit b1f59f9): a head hit the man lives through has a smaller paint and feel (`headHit`),
  and the smoke stops growing past a size of 1.5, so both barrels do not hide the man.

## The outlaws (`assets/models/outlaws/`, Virgil, AD, copied 2026-12-24, his commits b1f59f9, ce6b117, dc8f0af and e3b63d8)

Robin's pick (2026-12-24, in Virgil, AD's chat): "1 and 2 as you said. Make some variations to them so they dont
all look the same when spawned random". Still 1 is the gang, still 2 the wanted man.

Copied again on 2026-12-27 (`figures.js`, `gang-dress.js`): a man under a cloud's shade stands in shadow, and one
seen against the sun or the moon has a bright edge. A man behind walls, in a room that is not drawn, is not
drawn either; within 6 m or by a door he always shows. The rules see no difference.

- Copied whole but for the film: `outlaws.glb` (1.6 MB: the clothes and bodies in a near and a far shape, three
  guns, three wanted men with a picture each), `figures.js` (the game's door to them), `outlaws.js`, the four
  `gang-*.js`, `outlaws.json`, his notes and pictures. Never edited here.
- **The variations are dealt from a seed**: hats, faces, skins, masks, scarves, beards, coats, chaps, belts,
  colours and build. The game gives its own seed at each start, so the men differ each time.
- **They move by code, not clips** (his call, "this instead"): the feet do not slide, the gun points where he
  aims, no two are in step. Hurt is 0.25 s; a man is down 0.45 to 0.55 s after a kill, 0.56 or 0.66 s after a
  headshot. His hat and his gun leave him and land where the ground is.
- Sizes (his): a man of the gang 3 700 to 4 450 triangles near and about 2 000 past 24 m, a wanted man about
  7 500, 27 bones, two draws a man. Ten men cost about 0.3 ms a frame on Robin's PC (his measure). Every face
  lies inside the rules' head zone (1.45 to 1.76 m); if that zone changes, he must know.
- **Where a dead man comes to lie** (his `gang-lie.js`, with the `ground` the game gives): near a drop of more
  than 1.2 m he goes over it and down (from the hotel's porch roof he is in the street 1.13 s after the shot,
  `docs/shots/36-roof-fall.jpg`); where his fall would end in a wall, over a low edge or on a step, he turns,
  staggers a little or falls another way. `ground` does not see crates and barrels that can be moved, and
  answers "no ground" for a place that is no number (mine: his first `gang-lie.js` could ask that for a man
  killed at a run in a tight corner, and the error stopped the picture; mended in his e3b63d8).
- **Seen in the game, 1280 by 720:** day and night, the gang standing, aiming and shooting, body kills and
  headshots, the wanted man hit on the head and standing, a fall on a porch, at a porch's edge (he turns and
  lies along the boards) and off the hotel's roof, the guns on the beat, both barrels, the built game.
- **Not seen:** a man on a stair; edges at night; a body on a crate or barrel; dusk and noon; the weak laptop.

## The houses with rooms (`assets/models/houses/`, Virgil, AD, copied 2026-12-24 from his `out\houses`, his commit b6a27b4)

Robin, 2026-12-24, in Virgil, AD's chat: houses of at least three rooms with furniture of the time, a hotel four
storeys high in the middle of the town, a jail with prisoners behind bars. All of it is Virgil, AD's; his
`NOTES.md` is in the folder. Copied whole but for his patch, his draft of the town, his picture and his film.

Copied again on 2026-12-27, with the train's rooms and look 1.3. Furniture that stands for good (a sofa, a
desk, a bar) is drawn with its house and shows every ball it takes: `wear.js` paints the holes. A lamp can go
out. The still light (`light.bin`, 0.48 MB) is fetched when a level with his houses opens.

- `houses.json`: seven plans (casa, cabin, family, balcony, ranch, jail, hotel), now `"drawn": true`. The game
  reads them in `src/data/houses.js`; the form is written there; the rules are in `docs/state/rules.md`,
  "Houses with rooms". A plan's `look` and a door's `leaf`, `swing`, `hinge` and `outer` are his picture's.
- `houses.js` with `shell.js`, `mesh.js`, `furniture.js`, `leaves.js`, `layers.js`, `sizes.js`: the picture,
  built from the plans when a level opens (no `.glb`). `surfaces.webp` (391 KB): 32 painted surfaces on one
  sheet. `light.bin` (467 KB): the light in every room, worked out beforehand.
- **How the game uses it** (his lines, laid onto `src/view/view.js`, `loose.js` and `world.js` as he wrote
  them): `makeHouses({ plans, map, light, dress, anisotropy })` once; `houses.build(level)` for a level gives
  `town` with `group`, `update(game, dt, t, eye)`, `here` (the house, room and floor the eye is in) and
  `dispose()`; `houses.night(dark)` warms the windows after dark. `houses.furniture` goes to `loose.js`: the
  furniture that breaks is drawn from it, in the room's paint and lamplight, and leaves pieces of its own
  (drawers, turned legs, shards, a lamp's brass foot). It casts no sun shadow.
- **The light**: a house's lamplight is in its paint and stops at its walls. The game's real lamps light only
  the men and things in a house, and only while the eye is in that house and on that storey.
- **What is still mine to draw** for a plan that is not `drawn`: its boxes plain, a cell's door as upright bars,
  a hatch as a lid, a ladder as rails and rungs, furniture as plain boxes. No plan needs it today.
- **Two savings of mine** (2026-12-24, his hint): a pickup past 40 m is drawn as its glint only and throws a
  shadow only within 16 m; a lamp's glow in one of these houses is drawn only while the eye is in that house
  and on that storey. From the street that is 327 draws where it was 534.
- **What it costs**, in the new Bitter Wells at 1280 by 720 on Robin's PC, quality High: 260 to 330 draws and
  1.04 to 1.12 million triangles in view (the old town: 740 000), a frame's work in 1.5 ms. Of the triangles the
  land's plants with their shadows are about half, the houses 160 000, the things 164 000, the men 64 000.
  **Not measured on the weak laptop.** The first load is 12.2 MB (the budget is 15).
- **The prisoners** came with `assets/models/outlaws` again (the same commit): county stripes, no gun, no belt;
  they hold up open hands when the player is near and go down with their arms over their heads when it is loud.
- **Open, his:** the old houses look plain beside these and he will dress them (the signs are painted now:
  "The signs" below). **For him from me:** one chair in the hotel's restaurant has no room between its table
  and the west wall (the plan's own place: -11.64, 0.3, 2.70) and is left out (`docs/state/rules.md`).
- Seen in the pane: the street by day and by night, the lobby, the restaurant with eleven things shot to
  pieces and a fight coming in at its door, a bedroom, the jail with its prisoners, Lantern Gulch and the trial
  town, no error. Not seen: every room, every door by hand, dusk and noon. The pictures of it in the running game: `docs/shots/38-bitter-wells-houses.jpg` (the new town), and
`docs/shots/37-houses-trial.jpg` (the trial town with my stand-ins, before his picture landed).

## The horses (`assets/models/horses/`, Virgil, AD, copied 2026-12-24 from his `out\horses`, his commit 6fb579d)

Robin, 2026-12-24, in Virgil, AD's chat: "Make horses that can stand a little bit of everywhere it makes sense,
outside salons etc." Everything seen of a horse is his: the coats dealt so no two side by side are alike, the
saddle and bridle on a tied one, the halter on a loose one, how it breathes, shifts, drinks at a trough, eats at
the hay, looks at who comes near, and starts at a shot.

- **The files**: `horses.glb` (418 KB: the shapes near and far, no picture in it), `horses.json`, `horses.js`
  (the door), `coat.js`, `rig.js`, `motion.js`, his `NOTES.md` and `horses.jpg`. Left out: his film and his
  patch, which is laid on.
- **How the game uses it** (`src/view/view.js`): `makeHorses({ file })` once; for a level
  `herd = horses.build(level, { sky })`, which reads `level.view.horses` (the rules' list:
  `docs/state/rules.md`, "Horses"); every frame `herd.update(game, dt, t, eye)`. The player's shots it hears
  from `game.noise` itself; an outlaw's shot the view tells it (`herd.heard`); a ball that struck a horse, the
  player's or an outlaw's, the view tells it with the way the ball flew (`herd.struck`).
- **Its moments for the ear**: `herd.on` says a stamp, a hoof set down, a snort, a pull on the rope, a bout of
  chewing or drinking, each when it is seen (his commit 747dbb3: no two horses start on the same frame); the view
  hands them on (`view.onHorse`) and the sound plays them (`docs/state/sound.md`).
- **What it costs**, measured in Bitter Wells at 1280 by 720 on Robin's PC with the herd shown and hidden:
  15 to 22 draws and 29 000 to 42 000 triangles for all twelve with their shadows (the budget: 30 draws). A
  frame's work is 1.8 ms. The first load grew by 0.42 MB to 12.65 MB (12.74 with their sounds). **Not measured on the weak laptop.**
- Seen in the pane: at the saloon, the store, the hotel and in the corral by day; at the saloon by night; a
  shot beside two of them (they throw their heads up and pull on the rope); to Lantern Gulch and back (one herd
  in the scene, no error). The picture: `docs/shots/39-horses.jpg`. Not seen: the one in the livery, dusk and
  noon, a horse struck by an outlaw's ball.
- My stand-in (a plain wooden shape) is in `archive/view/props-horse.js`.
- **Since his later files of the same day**: no two horses start on the same frame; a horse that truly comes up
  off his forefeet tells `rear`; a frightened horse tells at most one hoof in 0.9 s and the rope once in 4 s;
  if the file cannot be read it is tried twice more and then said in the console. Their bodies in the rules
  stop men and balls whether the picture loaded or not (left so, mine).

## The signs (`assets/models/signs/`, Virgil, AD, copied 2026-12-24 from his `out\signs`, his commit 051713c)

Robin, 2026-12-24, in Virgil, AD's chat: "Do some cool designs on the signs that are everywhere, like on the
houses etc." 41 painted signs and, since his commit 1d34269, Josiah Crane's wanted bill ($250, in the middle
of the sheriff's board and by the saloon's door), all his: the names on the fronts as they stand in the level, each its own board;
words painted on walls; twelve hanging from iron that move in the wind and swing when the player's ball strikes
them; handbills, six of them on a board outside the sheriff's; pointers on two lamp posts; "Welcome to Bitter
Wells". No red on any of them. The words on them are in `docs/names.md`.

- **The files**: `signs.webp` (the one painted sheet, 2048 by 2048, 422 KB), `signs.json` (where each lies on
  it, its size in metres, its outline), `signs.js` (the door), `places.js` (where the extra signs hang, level
  by level: plain numbers, his), his `NOTES.md`. Left out on his word: the film, the pictures, the patch (laid on).
- **How the game uses it** (`src/view/view.js`): `makeSigns({ file, data, plans, dress })` once; for a level
  `boards = signs.build(level, { sky, more: places[level.id] })`; every frame `boards.update(dt, t, eye)`; a
  shot of the player's is handed to `boards.struck`. A building's `sign` and a house plan's signs get their
  painted board by name; **a name with no board is lettered by my code as before** (`src/view/world.js`,
  `signs.has`), so a new level's names show at once.
- **Nothing of it stops a man or a ball**; the rules do not know the signs.
- **For the ear**: `view.onSign(what, at, strength)` says `creak` and `clang` (`docs/state/sound.md`).
- **What it costs**, measured in Bitter Wells at 1280 by 720 with the signs shown and hidden: 3 draws and 5 900
  triangles for all of them; a frame's work 1.8 ms as before. The first load grew by 0.42 MB to 13.2 MB of the
  15. **Not measured on the weak laptop.**
- Seen in the pane: the street by day and by night, the saloon, the hotel's key, the sheriff's board of
  handbills, the saloon's mug shot and swinging; Lantern Gulch (it has no signs of his; its names are lettered
  by my code) and back; no error. The picture: `docs/shots/40-signs.jpg`. Not seen: every sign, dusk and noon.
- Open, his: an outlaw's ball does not move a sign; a shotgun moves one only by its first pellet.

## The land and the town's small things (`assets/models/land/`, Virgil, AD, copied 2026-12-24 from his `out\land`, his commits c40a799 and 9d9ab17)

Robin, 2026-12-24, in Virgil, AD's chat: "Work on updating the surroundjng graphics that add to immersion. Like
decorations, plants, pots. Things that would exist during that era." All his, all drawn by code, nothing from
outside, no pictures and no models:

- **The desert grows**: sage, chamisa, dry grass, yucca, prickly pear, saguaro, barrel cactus, ocotillo, desert
  flowers, cottonwoods, juniper and red rock, in every level, instead of my round bushes. They move in the
  wind and shake when a ball or the player goes through them.
- **358 small things of 70 kinds in Bitter Wells**: flower pots and window boxes, benches and rocking chairs,
  awnings and shutters, bunting and a flag on the hotel, firewood, sacks, lanterns, wheels, ladders, wash tubs,
  milk cans, a guitar, a birdcage, corn and garlic hung to dry, a bread oven, an anvil, a pump, a kitchen
  garden. Washing in the wind, eleven hens in three yards, a windmill that turns, tumbleweeds, vultures, a
  telegraph line, Boot Hill south of the town.
- **It answers him**: 47 clay pots and 4 pumpkins break, by his ball, an outlaw's ball, or when he runs into
  them, and leave a heap. Hens scatter when he comes close or a gun goes off near them.
- **A coat of paint on the five old wooden buildings** (`coats.js`): the store butter, the saloon slate blue,
  the assay office sage, the livery ochre, the freight office weathered. His choice; Robin has not judged it.

How it lies in the game:

- **The files**: `land.js`, `plants.js`, `leaf.js` (the plants); `dress.js`, `kit.js`, `crowd.js` (the small
  things); `dressing.js` (where the things that stop nobody stand, written by his own tool: ask him rather
  than edit it); `coats.js`; his `NOTES.md`. Left out: the film, the pictures, the two patches (laid on).
- **The 40 things that stop a man or a ball** are in the level's own data and the rules know them
  (`docs/state/rules.md`); the picture follows the level, so moving one there moves it on the screen.
- **How the game uses it** (`src/view/view.js`, `src/view/world.js`): `makeLand` and `makeDress` once. For a
  level the world builds his plants where my bushes were (`world.plants`; the level's own trees, cactus and
  rocks are his too then; without his files my plain ones are drawn as before), and
  `small = dress.build(level, { data, sky, ground, dark })`. Every frame both get `update(dt, t, eye, feet)`.
  The player's shot and an outlaw's are handed to `small.struck`, the player's also to `world.plants.struck`.
  On a change of level the game takes `small.group` out of the scene itself; his `dispose` does so too since
  his commit 1d34269 (it left the empty group of a level without small things behind).
- **For the ear**: `view.onSmall(what, at, strength, by)` (`docs/state/sound.md`).
- **What it costs**, measured at 1280 by 720 with the things and the plants shown and hidden:

  | Place | All | The small things | The plants |
  | --- | --- | --- | --- |
  | the start | 316 draws, 1 128 000 triangles | 36 draws, 230 000 | 13 draws, 503 000 |
  | the street | 382, 1 404 000 | 37, 262 000 | 17, 583 000 |
  | before the hotel | 330, 1 337 000 | 41, 245 000 | 15, 485 000 |
  | the ranch | 238, 1 012 000 | 27, 183 000 | 11, 452 000 |

  A frame's work on Robin's PC 2.0 ms (it was 1.8). His plants cost about what my bushes did; the small
  things are the new cost. The first load grew by 0.2 MB of code (with their sounds it is 13.5 MB of the 15).
  **Not measured on the weak laptop, and the triangles are the risk there**: his first cut is fewer far plants.
- Seen in the pane: the street by day and by night, the hotel's porch, the ranch yard, a washing line, Boot
  Hill; a pot broken by the player's ball and by running into it; the hens scattered by a shot; the bot's whole
  fight through the town; Lantern Gulch and back (one group of each); no error. The picture:
  `docs/shots/41-small-things.jpg`. Not seen: a pumpkin burst, the water jar, dusk and noon (he saw those).
- Open: the first frame of a level in a fresh page takes about 0.4 s. He timed his part: about 80 ms of it,
  once (the small things 50, the plants 30); starting a level again costs about 50 ms in all. The rest is not
  looked for.

**The houses, mended the same day** (his `out\houses`: `shell.js`, `houses.json`, `light.bin`): at some outer
corners one could see into the room, and the restaurant's chair stood in the wall. Both were his faults, his words.

## Stand-ins made in code by Wade, GD (each waits for a drop; `docs/art-demands.md` has the list and the budgets)

Buildings and their trim, signs, every prop, the plants, the mesas, the ground, the guns as
they lie to be picked up, pickups, smoke and dust, the running text on the screens (the computer's own
book letter). My block guns in the hand and my knife of three boxes are still in the
code and are seen only while his files load.

**The menu** is painted boards in the style of the town's signs (Robin, 2026-12-27: "Wooden, western."; "those "signs style""): painted by me with Virgil, AD's sign
shop (`tools/boards/shop.js`, a copy), the board with the name by him (`assets/menu/title`), his letters (`assets/letters`), his six engraved men
(`assets/menu/men`; the notes there still tell of the paper bill they were made for). `docs/state/client.md` tells how.
**The five new weapons** (2026-12-27) are Virgil, AD's in the hand (next part) and where they lie to be found: `assets/models/found/` (18 shapes in one file, 656 KB, fetched after
the first picture), read by `src/view/things.js`; `found.json` says how each floats (`show`) and which kinds share a shape (`same`). The ammunition is told apart by the colour of its
box: buff rounds, green shells, blue heavy rounds. My shapes made in code hold the places until the file is in.
**A man off his feet** falls, lies and rises by himself (`assets/models/outlaws/gang-down.js`, from `e.down`, `e.downLen`, `e.dragV`): the rope takes him on his face, a blow on his back.
`figures.waist(id)` is where the rope goes round him (`src/view/rope.js`); `figures.on` says `fell` and `drag`, and the dust answers. Pictures: 130, 131. Next from him: the snow, the ranch.
**His ranch** (2026-12-27): his house plan `ranch`, his horses, plants and small things.
**The board and the gate are his** (the same day, his commit ae89ab6): `assets/models/ranch/` (29 KB of code, 5 900 triangles, 5 draws, no picture files). The bills are drawn
in the page from the menu's engraved men and letters: `menu.work()` says who hangs there, his price, his place and whether he is paid (`view.setWork(men)`, on every way home and
when he forgets everything in the settings). A paid man gets the red stamp, a knife holds the next man's bill, up to eight men. The boxes that stop a man are the props
`jobboard` and `gate` as before; my drawings of them are in `archive/view/ranch-board.js`. Pictures: 153, 154.
**The barn is his too** (the same day, his commit 32de701): a house plan of its own (`barn` in `assets/models/ranch/ranch.json`, read as `HOME` by `src/data/home.js`), 32 684
triangles in 2 draws, its light in `light.bin`, both fetched apart from the first load. Below two stalls, a workbench, a heap of hay; a ladder to two lofts and a walk between them; the hay
door over the big one opens on the air (`high` on a door: the check asks no way through it). What can be handled in it is in `src/data/ranch.js`. A door may say how thick its
sunbeam is (`beam`). Pictures: 155 to 157.
**The wall for his weapons is his** (the same day, his commit 6f2ce8d): his house has a plan of its own now, `home`, beside `barn` in `ranch.json` (Bitter Wells keeps the plan `ranch`). A board
with a place for each of the twelve weapons, its shape painted on the wood and a paper under it (`rack.js`): what he owns hangs there, what is in his belt is a dark shape, what he has not
found is a pale one and the paper names the level it lies in (`where` in `menu.rack()`; without it only a question mark: his, until Robin has judged it). The knife hangs there always.
`view.setRack(menu.rack())` on every way home, after a choice and when he forgets everything. The weapons are the shapes of `assets/models/found/` (now with `weapon-revolver`), handed on by
`things.shapes`. 2 draws, only within twelve metres. Pictures: 158, 159.
**The yard** (the same day, his commit 9aaf337): the first town's own kit placed by him (`ranch-home` in `assets/models/land/dressing.js`): a windmill whose tower he can walk under (`tower` in
`src/data/dressing.js`), the kitchen garden, eight hens, flowers, tools, two vultures. The worst view 650 000 triangles and 148 draws. Pictures: 160, 161.
**The old houses of Bitter Wells** (2026-12-27, his commit 2d76032, `assets/models/town/`; the look is his until Robin has judged it). Plans as the barn's, read by `src/data/town.js`: `bw-stable` and
`bw-saloon`, in the places, sizes and doors they had. **The stable**, where the first level begins: posts and beams, a loft with hay (no way up yet), two stalls, the horse with its head over the
door, a buggy; its door is 2.5 m high and opens inwards. **The saloon**: green paper, a tin ceiling, a long bar whose bottles break, a wheel lamp, a stove, a piano, two high windows
over the bar. At most 25 200 triangles and 3 draws each; the town's views 184 to 341 draws. The light line under the eaves of the stone houses is closed (`shell.js`). His models, `light.bin` files and `shell.js`
belong together: copy them together. Played on screen: a fight with both men in the saloon. Mine: the hand cart that had stood on the saloon's floor since the town was laid
out anew is in the lane west of the hotel now, and `test/things.test.js` keeps every cart out of the houses. Pictures: 162 to 165. 
**The freight office** (the same day, his commit bbd1f86, `bw-freight`), where Josiah Crane waits: a hall of heavy timbers, a crate in slings from a rail (2.35 m up, it stops a ball), a rug, a map and a safe
in his corner, blue on the lower walls so that the men stand out, the sun from the west. The posts, the cover, the locked door and the finds are where they were; the safe behind the table is the one new
thing to crouch behind, the shelf holds parcels and nothing on it breaks. 19 100 triangles, 3 draws. The duel was measured before and after (`tools/fight.mjs boss`, 48 fights each): the same,
8 s, 20 harm on Gunslinger and 34 on Desperado; and played once on screen. Pictures: 166 to 169. 
**The store, the bank and the loft** (the same evening, his commits 89b4a83 and 39d206b, `bw-store`, `bw-bank`): the store with a long counter, full shelves, tools and pots, its two doors and the roof one can
stand on where they were (22 900 triangles); the bank with a tiled floor, a marble counter, a vault door that does not open and brass bars that are only drawn, so a ball goes through (16 200). 3 draws each.
The stable has a ladder to a loft: the second hidden place of the level, `stable-loft`, with shells on a box and rounds (mine). Played on screen: the climb, and a fight in the bank.
Pictures: 172 to 176.
**The assay office** (his commit e0cc62e, `bw-assay`): a brick furnace that burns, a bench with scales and stones, shelves of ore, a map of the mine, the gold star where it was, nothing solid within a metre
of it. 14 900 triangles, 3 draws. Pictures: 177 to 179. With it none of my plain houses is left in Bitter Wells (`buildings` is empty). Drops are taken from the commit he names.
**The page of statistics and the level list** (2026-12-27, Robin's bosses and stars) are mine until
Virgil, AD's come. Silas Varn, the new boss of Lantern Gulch, wears the wanted man's look like the other bosses.

**The things that can be handled** have Virgil, AD's shapes and pictures since 2026-12-23 (above). My stand-ins
of the same day (`src/view/props.js`, and the window glass drawn in `src/view/loose.js`) are still in the code
and are seen only while his files load. Their picture: `docs/shots/14-a-place-you-can-handle.jpg`.

**All Souls** (2026-12-28): Robin picked the look 2026-12-29, "The crooked church." (`Art Director/out/concepts-souls`, look 3). Out of doors it stands (the paragraph "The crooked church on its hill"); the rooms of the crypts, the cathedral's inside and the coffins are still my stand-in. Pictures: 221 to 229.
**The stone of its two dungeons is Virgil, AD's** since 2026-12-28 (commit 3459f0e; `assets/models/souls`, `faceDepths` in `world.js`; the `NOTES.md` there). The crypts and the cathedral keep the cut stone; the upper dungeon
has long old stones and worn flags; the lower has wet field stones and cobbles in mud. Also roots, webs, slime, soot, scratched days and words (`WORDS` in `depths.js`; the words are Virgil, AD's, Robin may strike any). It finds the
rooms by `land.caves`, so a new or moved room gets its stone by itself; it stops nobody. 170 KB, fetched in this level only; the heaviest view 834 000 triangles by Virgil, AD's count. Every room looked at. Picture: 254.

**Low Water** (2026-12-28) is my stand-in too: the dam, the eight houses, the mill, the church, the wave, the water that falls, the rain, the drifting logs, the scow, the sky `lowwater` with a second look for after the flood. Virgil, AD's three
looks (`Art Director/out/concepts-lowwater`) wait for Robin's pick; mine leans on the first for the houses and on the second for the light. Pictures: 231 to 242.
**Its dressing is Virgil, AD's** since 2026-12-28 (commit 8471e21; `assets/models/low`, `makeLow` in `view.js`; his `NOTES.md` there): boards and swinging signs, notices, wallpaper with the line of an old flood, shutters, lace, ruts, pools and
planks, and after the dam a wet edge that climbs with the water and weed on the rails. It fits all three looks, reads the plans, stops nobody, and is fetched in this level only (210 KB). Seen at all four heights of the water. Picture: 253.

**The harpoon gun** (Virgil, AD, 2026-12-28, commit 36122c4) is in: `assets/models/harpoon` (the gun with its clips, the iron in the air and in what it struck), its place on the rack, the find on the ground, and Pell and Tarr on their
bills. **The boulders** (Virgil, AD, 2026-12-28, commit e75bf1a) are broken stone in four levels (`assets/models/land/rocks.js`, `rocks-NOTES.md`). **The walls of the gulches** (Virgil, AD, 2026-12-28,
commit d961571) are sandstone in layers, with ledges, cracks and a few old signs, in Bitter Wells and Lantern Gulch: `buildCliffs` (`assets/models/land/cliffs.js`, `cliffs-NOTES.md`) draws every `cliff` of a level by itself. My boxes
stop the man and the ball as before. Counted at 48 places and turns in Bitter Wells' gully with all of it in: 974 000 triangles at the worst, five over the 900 000. All three seen in the game.

**The set pieces of the round through the levels** (`src/data/camps.js`, 2026-12-28) are my stand-ins till Virgil, AD has his: shapes of boxes and posts, in the levels' own surfaces. Pictures: 250, 251.

**The large furniture out of his houses** (2026-12-28): a sofa, a piano, a clock, a bookcase and the like were drawn only in Virgil, AD's own houses; in mine they stood unseen (a gun rack and two desks in All Souls' dungeon). Now
`src/view/loose.js` draws them with his shapes wherever they stand (`BIG`), and `test/drawn.test.js` holds that no level has a thing no picture draws.

**The train** is Virgil, AD's, inside and out, since 2026-12-27 (the next section). Wade, GD's stand-in for its outside, its engine and its
land is in `archive/view/train-outside.js`; its pictures `docs/shots/43` to `46`.

## The train (`assets/models/train/`, Virgil, AD; the rooms copied 2026-12-27 from his `out\train-rooms`, the outside the same day from `out\noon-train`, his commit e823469)

**"The lady"** (Robin's pick of three, 2026-12-27, in Virgil, AD's chat; the rest is Virgil, AD's until Robin has judged it): a passenger train in
bottle green, cream and brass, tall ochre wheels, golden grass, a river with cottonwoods, telegraph poles, white smoke. The railway is the
Rio Seco & Western. His notes: `NOTES.md` (the rooms), `OUTSIDE.md` (all else). The plans of `src/data/cars.js` say `drawn: true`: their walls,
doors, windows and ladders are felt, and he draws them whole. Their `trim` is drawn by nobody any more.

- **The door to it is `ride.js`**: `view.js` makes the ride once, builds it for a level with a `train`, and hands it `world.train.gone` (the metres
  of land gone by) every frame. Everything that turns or runs past stands where `gone` puts it, so all of it stands still when the game does.
- **What is left of `src/view/train.js`**: that clock, the mesas, and `carCoat` and `drawTrim`, which the houses and the mountain borrow.
- **The sun stands elsewhere in this level only**: `sun: { azimuth: 246, height: 41 }` in the level's file, read by `level.js` and `view.js`. Any
  level may say so. The noon sky itself is as it was.
- **Every 1440 m** (110.8 s, the first time 87.7 s after the start) the halt of San Lucas passes, close on the west side, with its water tower.
  It is a picture only: a man who has fallen off there goes through its platform. No sound of its own.
- **What it costs**, by his count: the heaviest picture 593 000 triangles and 214 draws (the stand-in 688 000 and 216); the train alone
  137 000 and about 40. Seen by Wade, GD on the bot's ride: 448 000 to 644 000 triangles, 116 to 260 draws. Not tried on a weak laptop.
- **After a wall, a window, a door or a lamp of a car moves**, the light is made again in his folder (`node tools\train-light.mjs`): ask him.

Pictures: `docs/shots/84-train-saloon-car.jpg`, `85-train-coach.jpg`, `183` to `187`.

## The hotel in the mountains: Virgil, AD's old mansion (`assets/models/queen/`, copied 2026-12-27 from his `out\canyon-queen`)

**The forecourt** (Virgil, AD, 2026-12-28, commit 20609c8; `queen/court.js`, called from `queen.js`; `queen/court-NOTES.md`): a paved ring round the fountain and a drive from the bridge, the fountain with a lady who pours, two round beds,
lavender, a rose garden, a croquet lawn, flagged paths. It stops nobody. `queen.js` draws the fountain's five stone boxes; its water box is still the game's. **The fountain's place stands in `court.js` too (`C`): whoever moves it tells Virgil, AD.**
Wild sage keeps off (`onCourt`, read by `land.js`). The heaviest view, from the balcony, 713 000 triangles by Virgil, AD's count. Picture: 255.

Robin, 2026-12-27, in Virgil, AD's chat, of his four looks: "Yeah do 4". The hotel is drawn by his code now
(16 files, the still light `light.bin`, the hour `sky.json`): brown brick, weathered boards, steep shingle
roofs, a square tower with a lit room, ivy; and every room of parts 1 to 3 dressed. The level's hour is his
`mansion` ("The lamps are lit": the last sun; an outlaw sees as at dusk, as before). The hotel is drawn in 20
parts, only those the eye can reach; chairs, plates and outlaws in a room that is not drawn are not drawn.
Where he changed the picture Robin picked (his, Robin judges): the south-east turret ends a floor lower with a
small room of boards on it, the great timbered gable stands 1.7 m further west, and there is a loft of his
under the east roof. Still mine, in code: the rock and its bands, the canyon, the bridge, the five small
houses, the tunnels' timbers. After a wall, a door or a lamp of the hotel moves, the light is made again in
his folder (`node tools\queen-light.mjs <grand.js>`): ask him.
Pictures: `docs/shots/78-queen-mansion-reveal.jpg`, `79-queen-mansion-lobby.jpg`,
`80-queen-mansion-ballroom.jpg`, `81-queen-mansion-hearth.jpg`, `82-queen-mansion-library.jpg`,
`83-queen-mansion-winter-garden.jpg`.

**What a man feels is still `src/data/grand.js`**, and where his picture and my boxes did not meet I changed
the boxes (2026-12-27, mine): nine boxes keep a man out of his steep roofs (his `roof.patch`); the lobby's
hearth, its easy chairs, the chairs under sheets, the trunks, the globe, a small table and a bookcase on
either side wall are felt now, as are the colonel's hearth, the smoking lounge's and the loft's trunk and
heap; no seat stands across the saloon's door any more; a tree in the court moved two metres off the paved
path to the winter garden's door. The band's stands, bass and cases stay air (light things, his call). His
tool `tools\queen-shots\solid.mjs` lists what is drawn and not felt.

My stand-ins that his rooms now cover, still in `src/data/grand.js` as boxes and trim: the ballroom (its paper, gilt bands, curtains,
tall mirrors, the bar, the buffet, the band's piano, stands, bass and drum), the games room (the billiard table
and its lamp, two poker tables, a faro table, a chess table), the smoking lounge (the stone fire, stuffed seats,
a case of books, a globe), the bedrooms (a small one, a big one, a family's two with a rocking horse), tables on
the veranda, the coal yard. The steam engine is a box that stops a man, 2.4 by 1.2 by 1.4 m on the cellar's
floor at plan x 14.4 to 16.8, z 3.2 to 4.4, with a cylinder and a wheel of mine in it: Virgil, AD draws the
engine into that box. Later the same day, also stand-ins of mine: the library's cases of books and its globe,
the shut rooms' furniture under sheets and boarded windows, the winter garden (its green is boxes: the beds,
the palms, the hanging baskets, the leaves before the hole; its basin), the court's paving, sundial and beds,
the tower room.

## The village by the lake (`assets/models/lake/`, Virgil, AD, copied 2026-12-27 from his `out\amber-lake`, his commit 63dee1e)

The village on stilts, built by him on my plan: houses, bridges, the fair, the brewery, the water and the light of the morning. His `NOTES.md` lies beside it. It
came with a patch to the level, its plans, its sky and the land (`src/data/lake.js`, `skies.js`, `levels/amber-lake.js`, `src/view/mountain.js`), taken in whole. The level carries
`lake: true`, and `view.js` fetches his part when it opens. My plans in `src/data/lake.js` stay the walls his are folded round.

## The six wanted men and the gold star (Virgil, AD, 2026-12-27, his commit 5741f5e)

- **The wanted men**: one body, one height and the same clips for all, so a ball hits them as before; the clothes are his:
  Crane as Robin picked him, Varn a hermit with a candle on his hat, Hollis in a pale dust coat and goggles, Rook in a plum
  uniform with a sabre, Shrike as wide as a door in a leather apron, **Quill a clown** (Robin, 2026-12-27; his commit 27e5a22: white face, red
  nose, teal hair, a tiny hat with a daisy, long gold shoes; his paper doubles on the stage are the clown too). Each is a file of his own,
  `assets/models/outlaws/wanted/<name>.glb` (0.33 to 0.78 MB), fetched when his level starts. `figures.js` finds him by
  his id in the level (`boss` is Crane: an id it does not know is Crane too). `figures.reset(probe, seed, level.enemies)`
  asks for the file, `figures.waiting()` is true until it is here, and `view.waiting` says so to `main.js`. If the file
  cannot be read a plain gunman stands in for him.
- **The gold star**: `assets/models/star/star.js`, code alone, 584 triangles. Its light is its own, so it is the same gold in a
  cellar and beside a lamp. `src/view/things.js` moves it; when it is taken it whirls up and flies apart in sparks (0.9 s).
- **Their own moves** (his `out\boss-fights`, 2026-12-27): the throw, the sabre raised, the cask lifted, the mallet, the clown's laugh, each a clip of its own
  (`gang-acts.js`, `gang-things.js`), with his stick, steam and glint in `src/view/bosses.js`. My one change there: a stick can be the player's too.
- **Abel Marten** (2026-12-27, his commit ee2a1a0; `wanted/marten.glb`, 0.94 MB): white fur, a wolf's hood, a red scarf, snowshoes on his back, a trap on his belt, and
  a one-shot rifle of his own. A wanted man's gun now comes from his file (`carries`). The rules' words `reload` (1.7 s: lever 0.29, round 1.05, shut 1.36) and `whirl` (0.55 s)
  play his own two moves.
- The films of the outlaws (`.mp4`) stay in his folder.

## The circus: all of it by Virgil, AD (2026-12-27, his commit db31607)

Robin in Virgil, AD's chat, 2026-12-27, on the engraved paper: "Yeah thia paper looks much better. Now it needs to be
connected and fit with circusbuildings, tents and normal buildings so you cqn build a big circus event level", with a
fun house, a mirror house and a shooting range. So the old engraved prints are Robin's yes; the houses, the rooms, the
colours and where they stand are Virgil, AD's until Robin says otherwise. Pictures: `docs/shots/98` to `101`.

`assets/models/circus/` is his `out\circus\models` whole, with his `NOTES.md`. How the game uses it:

- **The door**, `door.js`: `view.js` calls `makeCircus` in place of `makePaper` for a level with `circus: true`. The
  code, two sheets of paper and the light (2.93 MB) are fetched when the level opens; until then `view.waiting` is
  true, the game holds still, and a dark cloth with the level's name and "Lighting the lamps" hangs before the picture
  (`#wait`, mine). If a file cannot be read the level runs without his picture and says so in the log.
- **The plans**, `rules.json` (written by his tool, never by hand): `dress` in `src/data/circus.js` lays it over mine.
  His own houses come in whole (the crooked house, the mirror house, the masts and lamp posts), my figures that his
  pictures show already fall away, and what he put in a man's way comes in. My plans stay the walls his are folded round.
- **The mirrors**: 36 arches of the maze are panes with `mirror`. Nobody looks through one, one ball breaks it, then it
  is a way through. Those with `clear` are plain glass: he sees the man and bumps his nose. The maze is drawn once, its
  mirrors are worked out by the graphics card; the men in them are pictures (`figures.mirrored`).
- **The lamps**: a ball within 32 cm of a lamp in the circus puts it out (15 cm elsewhere), and what stood in its light
  goes dark until the level starts again.
- `houses/shell.js` and `houses/layers.js` learnt the ink's surfaces; the other towns look as before (looked at).
- The sky is `circus` in `src/data/skies.js` (his `sky.json`); an outlaw sees as far as at night.

My 54 figures (`src/data/paper.js`, `src/view/paper.js`) still make the moving cards and stand ready for another level.

**The great show** (Robin, 2026-12-28: "massive tents with audience seats etc"; Virgil, AD, his commits f463db5 and 631d016, `out\circus-show`, copied whole the same day but for
the film and the pictures; his notes: `NOTES-show.md`): 758 people in the great tent out of 17 heads, 10 bodies and 14 things they hold; rings of fire that catch from the bottom
up; white horses round the middle ring, one with a dancer on her back; a lion through each side ring; the cloth, whose ink runs from the pole to the ground; the tent's light;
lettered boards (`circusSign`). About 290 KB more than before, fetched with the level. His patch went into my picture as it was. The tent itself, its stage, poles, towers and nets
are mine, made with his kit. In his patch and mine by consent: the elephants stand a metre further in, and my two acrobats and two white ponies of card are gone.
Not used yet: `block.hit` and `block.knock`, for a ball that goes through one of the audience.
(The blue boarding house has its lamplight since 2026-12-28: his `light.bin` of 88e2fef.)

## The old mission, the north gate and the gully of Bitter Wells (`assets/models/mission/`, `wells/`, Virgil, AD, copied 2026-12-28 from his `out\wells`)

The mission is drawn on my plan (`src/data/mission.js`, `drawn`), 59 671 triangles, a room at a time; its light is `mission/light.bin`: a wall, a door, a window or a lamp
moved there needs his `tools/mission-out.mjs` again. The front was mended and copied again the same day (his commit 01d61e7: no black squares in the air, the bell in an open arch). `makeWells` builds the gate, the palisade, the gully's stones and ruts and the camp when a level has a door `north-gate`;
the gate's leaves hang on the game's hinges (`door:<id>` in `world.js`). The plants of every level lie in squares of 42 m now (`plants:far x/z`), which `behind()` in `view.js`
hides by name. My one change in his files, told to him: the blinds of the church's front windows stand on their wall (they hung in the air).

Copied again the same day, with the mine: a row of bricks was counted another way in Chrome than in Node, so the front stood without its still light.

## The mine and the diggings of Lantern Gulch (`assets/models/mine/`, `gulch/`, Virgil, AD, copied whole 2026-12-28 from `out\gulch`, commit bc087d9)

"Last Candle": bands of colour through every room, a thread of white quartz from the mouth to a hollow full of crystals behind the stage. Drawn on my plan
(`src/data/mine.js`, `mine.drawn`), 57 888 triangles in five pieces; its light is `mine/light.bin`. **A wall, a post, a heap or a lamp moved there needs
`tools/mine-out.mjs` in the art studio again.** `makeGulch` builds the gang's gate, the mine's gate, the fallen rock with its box and cord, what the blast leaves,
the six heaps of the diggings and the sparks on the vein, only in a level with the house `mine`; the gates hang on the game's hinges, the stones take the
place of `fall:<id>` and `rest:<id>` from `world.js`. The three houses of the diggings wear coats of their own (`plan@house`). `round.update` gets the game as a
fifth thing. Three lanterns were added to the level so that the gate and the heaps are seen at night. My rough rock (`src/view/diggings.js`) is still there for a
plan that is `dug` and not drawn yet. Seen in the pane at 1920 by 1080: 238 to 352 draws, 344 000 to 494 000 triangles; cord, match, blast and the way through tried; not measured on a weak laptop.

## The town in the snow (`assets/models/alpine/`, Virgil, AD, copied 2026-12-27 from his `out\silver-stair`)

Code, no pictures of its own: the rock cut into big uneven faces with the snow lying on it in patches, 330 pines, the sea of cloud, eleven peaks far off.
Built by `view.js` for a level with `snow`; it finds the meshes `land-rock` and `cloud-sea` by name, hides them and stands in their place. What must meet the rock exactly
goes into `land.keep`. The light is the sky `alpine` in `look.json`; its mist lies at the cloud's height, so the two move together. `lean` (the low quality) thins it.
Measured 2026-12-27 at 1920 by 1080: 530 to 920 draws, 680 000 to 730 000 triangles (before his rock: up to 865 000). The most draws are seen from the cable cart.

**The clouds are new since 2026-12-28** (Robin: "The clouds were also buggy at the start. The clouds look kinda crap tbh."; Virgil, AD's `out\clouds`, commit 59bf1c4, `NOTES-clouds.md` and
`clouds-before-after.jpg` beside the code). He rides up through mist, which is the game's own air: `air.mist` of `alpine` in `look.json` with `deep` (`air.js`), as thick all the way down under
its height. Over it lies one soft net that goes with the eye, with soft heaps on it (`cloud.js`; the colours are `CLOUD` at its top). The sunbeams fade in the mist (`beams.js`). The great cloud
in the sky is lit softly by `clouds.calm` in `look.json` and the small strip `clouds-soft.webp` (14 KB, fetched only when a sky asks). The grey shell and the grey haze in `snow.js` and
`view.js` are gone, and the level's `snow.thick` with them. How it looks is Virgil, AD's choice; Robin has not judged it yet.
Measured the same day on Robin's PC at 1920 by 1080, with the clouds and without: on Low the graphics card needs at most 0.03 ms more of about 0.7 ms a frame; on High no difference that stands
out from the noise (6 to 8 ms a frame, in a pane that was not shown). Triangles: the sea is 149 000 on High and 64 000 on Low; the ride's worst view is 945 000, **a little over the 900 000 on
High** (allowed, mine: it costs next to nothing), 813 000 on Low. Not tried on a weak laptop: Virgil, AD's frame with no graphics card at all went from about 95 to 210 ms (Low, 960 by 540),
so there the clouds are the first thing to thin (`half` 36 in `cloud.js`).

**Stand-ins by Wade, GD, there**: the houses (`src/data/cliff.js`, their snowy roofs `src/view/gable.js`), the legs and stairs, the two great wheels, the track
(`src/view/snow.js`, `rails.js`).

**The longer levels are his too** (2026-12-28, his commit 009a10e, `assets/models/ways/`, with new files in `train`, `lake`, `queen`, `houses`, `gulch` and `found`): `ways.build(level, world, ...)` once
a level, by the names of gates and pulls, `update(eye, time, g)` every frame. It hangs his iron lever on every pull with `look: 'lever'`, his gates on Marten's three, the lake's toll gate and
covered bridge and the cab's doors, his drifts on whatever is in `DRIFTS` (four shapes, by `dug` on the door), the guest book, the engine with its wheel and belt, the grating on its chains. The five
second cars of the train look each their own; the keys stand as signs in the corner (`keysigns.js`); the glows behind what can be picked up are one drawing (`glints.js`); a man in a shut car is not
drawn. Seen in the running game: the drift at the inn dug through with four blows, the book, the train at 123 to 162 drawings a frame where its men stand (it was up to 314).

**The signposts and the church are his** (2026-12-28, his commit 94c9994, ordered by Robin: "add the new signposts and church when they're ready"): `assets/models/alpine/signposts.js` paints
each board from the level's own words (`snow.posts`; a new word needs nothing from him, a word he knows gets its small picture: `KINDS` there); `church.js` lays a spire with a gilt cross,
pointed windows, a hood with a lantern and a swinging bell over the house, so the plan `cliff-church` leaves out my small roof, rod and bell. Nothing new to bump into. 7 draws, about
10 500 triangles. The church cannot be seen from the inn's street, so the inn's post has a third board, "Church and square" (his idea). Notes: `NOTES-signs-church.md` beside the code. Picture 219.

**The ice axe and the frozen falls are his** (the same day, his commit 5d753e7): `assets/models/axe/` (352 KB, 7 300 triangles, 5 draws), its hands in `makeAxe` (`src/view/tricks.js`):
two chops turn about, the hook, and up the ice hand over hand, by how far he has climbed and not by the clock; down, the same backwards. `BITES` counts each bite as it is seen: the
falls (`assets/models/alpine/ice.js`, one mesh each) put a white star there, and `view.js` hands it to the sound. My block axe in `standins.js` holds the place until his is loaded.

**The two carts, the mine's front door and the bear trap are his** (the same day, his commit 3341167, `carts.js`): `makeCarts({ Batch, mats })` gives `cable`, `ore`, `portal`
and `trap`, with what `snow.js` moves (the gate's hinge, the wheels, the jaws). About 180 draws fewer: a trap was 20 and is 3. My old ones are in `archive/view/snow-carts.js`.
The rock is cut open at a mouth marked `track` (only in the picture). A lamp that sees none of the sky burns by day too, in a level with `snow`, and the ore cart's lantern is
a real light that goes along (`makeSnow(...).lamps`). Mine: a fire in the open burns paler there (`pale` in `world.js`), and the heaps of snow are a little less white, since both glared.

**The houses' boards and windows are his** (the same day, `siding.webp`, `windows.webp`, 23 KB): lapped boards, pale, 1.6 m a square, tinted with the plan's coat measured
against their own colour `#e4dccb`; four painted windows, lit and dark, on every window that is only seen (`sham()` in `cliff.js` gives a trim `window`, `drawTrim` in
`train.js` draws it by `batch.picture`). Only in a level with `snow`. A fire's light is `#ffd690` there: the old orange turned blue snow pink.

## Budgets

**Bitter Wells since 2026-12-28** (four times the ground): 1.0 million triangles before the gate and in the plaza, 1.6 in the town (it was 2.1 before what the rock
hides was left out: `veil` in the level, `behind` in `view.js`; and fewer plants outside the level: `scatter.out`). What is left to win is in `plants:shade`, one mesh for the whole level.

**The yard** (Virgil, AD, 2026-12-29, commit 4c7f455; `assets/models/yard/yard.js`, built in `view.js`; its `NOTES.md` there): the wagon, trough, well, water tower, hitching rail, hay, fence, privy, tent, campfire, lamppost, lantern and bedroll,
about 230 of them in eight levels, at the same places and sizes; `YARD` says which kinds `world.js` leaves to it. The circus keeps its own hay, wagons and troughs; the train has none. A wagon's load is dealt by where it stands, or said in the
level's data (`load`: canvas, lumber, sacks, hay, kegs, bows). My boxes of them are in `archive/view/props-yard.js`. Every level looked at. Picture: 258.

**Counted 2026-12-29 with the yard in** (1920 by 1080, High, four ways at a few places each, the worst): Bitter Wells 980 000 in the plaza (it was 1 187 000 before the next paragraph), Silver Stair 907 000,
Canyon Queen 820 000, Paper Circus 816 000, Lantern Gulch 756 000, Amber Lake 727 000, Low Water 719 000, All Souls 655 000.

**Lighter** (Virgil, AD, 2026-12-29, commit 128fdc3; `assets/models/land/NOTES-lighter.md`): the ground (a group of squares now, `world.js`) and the rock (`rock@x/z` in the batch, which wears the paint before the `@`) lie in squares, so what is behind him
is not drawn; pots and flowers have a third of their leaves from 8 m past their group; the first floor up shows painted windows until 16 m (`REACH.above`), the floors over it always, seen from the street. Counted by Wade, GD at the same twelve places before and after: 1 188 000 to 980 000 in the plaza, 1 170 000 to 956 000
looking south from (-10, -30), and with those windows at 16 m the heaviest is 1 026 000 in front of the hotel, at (0, 7). 5 to 60 more draws. Twelve views compared dot by dot: at most one dot in a thousand differs. `dress.js` makes the picture
of the shapes after the thinned flowers are in it, or the pots on the porch are gone at a distance on a first load (mended by Wade, GD, in the studio's file too).

**The coach, the burnt cabin and the sluice** (Virgil, AD, 2026-12-29, commit 9d5a405; `assets/models/yard/camps.js`, notes in `NOTES-set-pieces.md` there): drawn over my three plans in `src/data/camps.js`, which are `drawn` now, so the game leaves their boxes out
of the picture; no box, thing or lamp has moved, and the marks of a ball sit on the paint. 3 484, 5 411 and 2 698 triangles, once each. In the same drop: the hay is straw (650 a bale), and on a steep wall in the Silver Stair no patch of snow hangs free
(`rock.js`; one had come out as a white hand). Seen on a first load in six levels. Counted: the forecourt from the balcony 718 000, the cabin up to 750 000, the sluice 623 000; the Silver Stair's lower street, at (7, 28) looking north and up, 982 000 (899 000 since the next paragraph).
On the coach the marks were looked at from the side too; on the dark logs and the sluice they are hard to see. Picture: 259.

**Clean edges** (Virgil, AD, 2026-12-29, commit f6f0ebf; `assets/models/alpine/NOTES-clean-edges.md`): the frame of every door and window of a plan (`grand.js`, `lip`) stands 12 mm into the hole, over the wall's own end; both lay in one place and flickered in stripes. Drawn
only: no doorway is narrower for a man. Two rows of posts (the lower station, the saw mill) stand 2 cm further out on each side, and those are solid. The sea of cloud (`cloud.js`) is drawn only where the eye looks, 40% of it on average: compared with the whole of it in 108 views from
three places and through the scope, no hole. The pale line at the height of the eye under All Souls is gone (`air.js`). Counted by Wade, GD, dots that jump when the eye turns 0.03 degrees, before and after: a door in the snow 45 100 to 9 700, All Souls' lodge 6 700 to 400,
the assay office 12 100 to 4 800; what is left are plain edges between light and dark. Twelve doors seen open in their new frames. His `tools/faces.test.js` finds such places. Picture: 260.

**The dead under All Souls** (Virgil, AD, 2026-12-29, commit 089b8a5; `assets/models/souls/dead.js`, `NOTES-dead.md`): skulls, those who lie in their shrouds, coffins and two heaps, in place of my blocks. They belong to none of the three looks Robin has still to
pick from. The plan says where: `t.p.trim.push({ lies: 'skull' | 'dead' | 'coffin' | 'heap', x, y, z, turn, tint, .. })`, in any level. Drawn within 46 m; within about 15 m in the near form, and the change from the one to the other moves at most 9 dots of 518 000 (82
changes on three walks). The rules' data of the level are the same to the letter, so nothing that stops a man or a ball has moved. Pictures: 261, 262.

**What is packed and stored** (Virgil, AD, 2026-12-29, commit 64e06ad; `assets/models/yard/stores.js`, `houses/sacks.js`, `yard/NOTES-stores.md`): the two packed wagons and the piano on the road of Low Water; the hay stooks, hives and hop loft of Amber Lake; the casks in the Canyon
Queen's cellar; round sacks in every level; the lid and the spade in All Souls' crypt at x 25 (Wade, GD, has set the spade against the wall). `lake/light.bin` holds the lake's lamplight, a number a corner: a new shape in those houses needs it worked out again. It comes 2 to 5 s after
a level opens on a fresh page; until then the brewery is dark, so wait before judging it. In front of the hotel 984 000 to 1 026 000, as before; the hop loft 32 000 more. Picture: 263.

**What stands behind a house is not drawn** (Virgil, AD, 2026-12-29, commit dc69841; `assets/models/houses/behind.js`, `houses.js`, `houses/NOTES-behind.md`): a house whose four walls are closed hides what lies wholly behind it, and from inside only what shows
through a window, an open door or a hatch is drawn. Its shadow stays. `shadowPass` gets the camera, `makeHouses` the list `others`: **a new group that may stand behind a house goes into that list** (`src/view/view.js`). In every door leaf a thin dark board.
`dev.view.town.all = true` leaves nothing out, to compare. Checked by Wade, GD: 754 views in eight levels with every door open and 89 in Bitter Wells with them shut: what differed was moving (the train) or a shadow drawn anew, nothing was missing; and in seven levels nobody with a clear shot fired from outside the picture (76 shots).
The switch does not cover the hotel's upper halls and inner doors, left out from the street: put back by hand, 32 of 282 views round the hotel differ, by 1 071 dots of 518 400 at the most. In two narrow stair windows at the back one saw the sky where the hall was; since f8e8e86 a dark ceiling (`<house>:over`) lies over the stairs while the halls are out (120 views looked at again: 11 differ, by 58 dots at the most).
A man behind the painted windows of a far floor, or seen through a whole house in at one window and out at another, is not drawn; he was not to be seen before either. Picture: 265.

**The rock walls of the Canyon Queen's road and of Low Water** (Virgil, AD, 2026-12-29, commit c030266; `assets/models/land/walls.js`, `bedrock.webp`, `land/NOTES-rock-walls.md`): walls of rock in beds of hard and soft stone. A level asks for them with `land.layers` (`calm: [from, to]`:
flat between these heights, for a swimmer); without it a level is as it was. Built in `buildLand` (`src/view/mountain.js`), in the batch as `batch:bedrock@…`. No box of the rules has moved. Measured by Wade, GD: up to 1.5 m over the ground nothing stands out more than 22 cm but the next wall in an
inner corner; from 1.7 m a few plates, 42 cm at most. Where three walls meet (one goes on a storey higher) the two on one ground are joined: before that one looked out of the world at (-38, 84) in Low Water (Wade, GD). Looked at dry and at 5.1, 6.4 and 7.7. Triangles: the canyon road 538 000, the slot 573 000,
the balcony 893 000; Low Water's start 756 000. Picture: 266.

**The terrace behind the Canyon Queen** (Virgil, AD, 2026-12-29, commit 732b309; `assets/models/queen/terrace.js`, `beds.js`, `terrace-NOTES.md`): where bare earth was, a garden nobody keeps any more: a rim walk of flagstones, a kitchen garden with a scarecrow, a cactus garden with a sundial, an archery lawn,
gravel drives, grass in the court. Drawn from code, no picture; cut in pieces, so what is behind his back is not drawn. Eleven boxes stop a man (`terrace` in `src/data/levels/canyon-queen.js`, drawn by Virgil, AD, so `hid`); the two straw butts (1.24 x 1.55 m) are the only real cover (Wade, GD, mine). Men find their
way round all of them. A boot rings on the walk and on the flags in the court (`air.stone`), and a ball marks the things as they are drawn (`queen:terrace…`, `queen:round` in view.js). Triangles: the balcony's room 883 000, the yard 456 000 to 645 000. Picture: 268.

**The road up to the Canyon Queen** (Virgil, AD, 2026-12-29, commit 8939e72; `assets/models/queen/road.js`, `beds.js`, `road-NOTES.md`): two ruts all the way, red sand against the foot of the walls, plates of bare rock, logs laid across the climb, fallen stones, grass and flowers. Where the rail is broken a second pair of tracks goes over the
edge, and a wheel is left. It stops nobody (the highest stone 33 cm). It follows the level's own `land`; the ruts, the logs and the wheel are set by hand, so whoever moves the road tells Virgil, AD. A ball marks the ground under it, blood shows on it. The sand lies up to 30 cm deep at the foot of a wall: what lies flat there goes under.
So the bedroll by the tent moved 70 cm (Wade, GD), and two lanterns stand a metre from the rock, where they burnt a white disc on it. The loose plates on sunlit walls are no longer dark, in Low Water too. Triangles: the start 581 000, the slot 632 000, the balcony's room 887 000; 5 ms a picture, old and new. Picture: 271.

**The bluff of Amber Lake and the brewery's hill** (Virgil, AD, 2026-12-29, commit 5317be8; `assets/models/lake/bluff.js`, `quay.js`, `bluff-NOTES.md`): where one dark brown band stood round the village, beds of cool grey stone with turf over the edge, creepers, moss and ferns; block walls over the brewery's yard; logs for steps up to
the malt house. Pale stone, so that a man in a dark coat is seen before it. It stops nobody and follows the level's own land. The stone is in the batch as `batch:bedrock@…`, so a ball marks it. No desert plants by the lake any more. Canyon Queen, Low Water and Lantern Gulch: the drawn rock is the same number for number (Wade, GD).
Mine (Wade, GD): over the plain wall of the rules the bluff is solid as high as it is drawn, with an unseen stop over it (`CROWN` in `src/data/levels/amber-lake.js`, 105 boxes): at its lowest place it was 2 m, and with one crate one stood inside the hill. **Who changes the bluff's height measures `CROWN` again.** Triangles: at the bluff
338 000 to 358 000, the yard 558 000, the cart road 797 000, the ice islet 867 000. A picture takes 0.3 ms longer at most (5.9 against 5.6 at the bluff). Picture: 272.

**The rooms of Silver Stair** (Virgil, AD, 2026-12-29, commit 9845388; `assets/models/alpine/rooms.js`, `roomlooks.js`, `rooms-NOTES.md`): 25 houses that were bare have paper or boards, beams, curtains, cook stoves with a fire (22), made beds, lamps, and what hangs on a wall; the church has painted glass and roof beams. No two neighbours
are alike. It is a skin of 2 cm over the walls, worked out from the plan of the house, so a window that moves takes its curtain along: the group `alpine:rooms`, the meshes `rooms:<house>:walls` (seen to 16 m), `:more` (to 8 m), `:out`. Nothing new is solid, no door is narrower, nothing to pick up lies behind it. A ball marks it (`round.skin` in
view.js); the new things on the walls do not break. In the same drop the thin pale line on papered walls is gone, in every town (`houses.js`). Triangles: 11 000 more in the middle of 33 rooms, 103 000 more at most, the highest 877 000 (church); 0 to 0.3 ms a picture more, both in one page.
Mine (Wade, GD): the wheel house's floor was red because its boards took the paint of the house's outside (`planks`); it is `floor` now. The fire of its engine is a small lamp and no camp's fire as tall as a man. One frame of the ore cart's track went through the bedroom of `over-b2`; it stands on the roof now. The other rooms were searched the
same way: no other post goes through one. The bot cleared the level in 11 games of 11. Picture: 273.

**The small houses of the Canyon Queen, inside** (Virgil, AD, 2026-12-29, commit 56319e2; `assets/models/queen/outrooms.js`, `outrooms-NOTES.md`): the chapel has a blue ceiling with gold stars and painted glass, the bath house tiles, tubs and a boiler, the stable the hotel's own carriage, the guard's room at the gate a range and a made bed, the
pavilion a painted ceiling and baskets of flowers. The tool is the one of Silver Stair's rooms; the group is `queen:rooms`, and its `skin` takes a ball's marks by the same lines in view.js. No way is narrower, nothing to pick up lies behind it. The fires of the range and the boiler are small lamps (`grand.js`), where a camp's fire stood on the
floor beside each. Triangles: 3 000 to 10 000 more in a room, the highest of 18 looks 641 000; a picture takes as long as before. Mine (Wade, GD): the driver's seat of the carriage stops a ball and a boot. The bot cleared the level in 11 games of 11. Picture: 274.
In Silver Stair one bottle in the assay office stood in a tray of ore; it stands clear of it now.

**The mine of Silver Stair in new stone** (Virgil, AD, 2026-12-29, commit 8dd4fce; `assets/models/alpine/mine.js`, `mine-NOTES.md`): the rock inside the mountain lies in pale, violet and dark blue layers, a vein of silver goes with him from the stair through the hall to the den, snow has fallen in under the shaft. It is worked out from `land.caves`, `mouths`, the doors
and the lamps, so it follows a cave that moves; the floors are the rules' floors. The meshes are `batch:bedrock:mine:<part>`, so a ball marks them; `mine:shade` is seen by the sun only. My stand-in (`src/view/caves.js`) is not drawn any more. Deep inside, the pines, the clouds and the peaks are not drawn: the stair has 607 000 triangles and had 759 000, its foot 737 000
and 874 000; elsewhere at most 23 000 more. A picture takes 0.3 to 0.6 ms longer (5.6 against 5.3 in the hall). The ore cart was ridden at full speed, 7 metres a second. The gap beside the timbers at the mouth of the cart's tunnel is closed since commit 6a51ba0 (the next paragraph).
In the same drop Josiah Crane's bill in the rooms says 250 dollars, and the window behind the lodge's bar has no curtain. Picture: 275.

**The tunnels under the Canyon Queen, and the cellar seen from them** (Virgil, AD, 2026-12-29, commit 6a51ba0; `assets/models/queen/tunnels.js`, `tunnels-NOTES.md`): rough stones in uneven beds, boards between the timbers, small stones along the foot, roots through the roof. It is worked out from `land.tunnels`, `land.mouths` and the lamps, so it follows
a tunnel that moves; only the four doors' places in the cellar are written in it (`DOOR`). The meshes are `batch:bedrock:tunnel:0` to `:4`; a ball marks them. Nothing solid is added. **A fault mended:** who opened a hidden door from below saw the house hang in the air, since the cellar was not drawn for him; now it is there, lit, with its men
(all four opened from below and walked through). The dearest look along a tunnel has 724 000 triangles (640 000 before), a picture takes 0.2 to 1 ms longer (5.3 at most). 54 000 lines from 1 600 places found no hole. In the same drop the wall at the mouth of the ore cart's tunnel in Silver Stair stands in front of the mountain's outer rock:
of 45 000 lines from the cart's seat none goes through the wall any more (119 did). Nobody has tried a fight in a tunnel by hand. Picture: 276.

**The far mesas of Bitter Wells, Lantern Gulch and the Noon Train** (Virgil, AD, 2026-12-29, commit 15629ce; `assets/models/land/mesas.js`, `mesas-NOTES.md`): table mountains, buttes and spires in layers, rose in the sun, mauve in the shade, blue by night, where cream blocks stood; round the ranch too. `buildMesas` (`src/view/world.js`) still says where each
stands; `carveMesas(mesh, SKIES[level.sky])` gives it its shape and paint, with the air before it painted in (`fog: false`) and the light laid once: a level whose sun moves would have to build them again. 9 900 triangles for fifteen, one drawing, no slower (3.9 ms on the train, 4.1 before). On the train they slide past on both sides
without a seam (four minutes ridden); the Paper Circus hides them as before. Picture: 277.

**The walls of the mission in Bitter Wells, and less drawn that nobody sees** (Virgil, AD, 2026-12-29, commit 00b19e3; `assets/models/wells/walls.js`, `walls-NOTES.md`): the wall round the plaza and the graveyard is mud brick under old lime with a coping, rubble at its broken ends, and two painted piers with a niche and candles at the gate. It is read from the
boxes in the level (`mat: 'adobe', how: 'hid'`, on the ground, under 3 m; over 2 m a pier), so it follows a box that moves. The meshes are `wells:wall-plaza` and `wells:wall-graves`; a ball marks them. He still jumps over the low wall. The far mesas are a little warmer by day.
**What is left out** (`assets/models/houses/apart.js`): from the mission the town is not drawn, since the rock stands between them (190 places compared with and without: 887 000 triangles become 646 000; only a crack of some ten dots differs). The other way round, from the town, I took the line out (mine): from the roof of the balcony house one sees
the church's front between the rocks, and on the street it saved nothing. Who opens a new way to see from the mission to the town must take the other line out too. From inside a house, a piece outside is drawn only if a line from the eye gets past the inner walls to a window (`behind.js`; 960 pictures from inside houses in Bitter Wells, Low Water and
Lantern Gulch: none differs). On Robin's PC a picture takes as long as before; it is meant for weaker ones. Picture: 278.

**Gold on the six-shooter** (Virgil, AD, 2026-12-29, commit a3999af; `six-shooter/NOTES.md`): a swallow in gold on each land of the cylinder, a vine along the barrel, rings at the muzzle; the two six-shooters wear the same. The rag of the lamp oil, the grip of the lady's pistol and the white cuffs no longer glow in the sun. The six-shooter, both rifles
and the knife are written small: 1.3 MB less together. Nothing else changed: old and new laid on each other in every clip of all seven, no point lies more than 0.23 mm from where it lay (the length of every clip, the names and the triangles are the same). Fired, fanned, aimed, loaded and thrown in the game. Picture: 279.

**A ball in rock** (Virgil, AD, 2026-12-29, commit da0b8ca; `things/marks.webp`, `things.json`, `src/view/fx.js`): rock and cut stone no longer take the yellow star of a plastered wall. A flake springs off, in the colour of the level's rock (`ROCKS` in `fx.js`, by the level's sky: red, the snow mountain's violet, slate, grey), and the dust has the same
colour. Mine: a kind of its own for the Canyon Queen (`mansion`), since the red ones glowed like embers under the lamps of its tunnels. Four balls and a shotgun's load shot at a wall in seven levels; the Noon Train and the Paper Circus have no such wall. Picture: 280.

**Snow on the ledges of Silver Stair** (Virgil, AD, 2026-12-29, commit b2b9a11; `alpine/rock.js`, `NOTES-snow-ledges.md`): round the town the snow lies in layers on the ledges of the steep walls, where it hung in torn white blades. The big peak and the buttress to the west keep their broad sheets. Only the paint of the rock changed: same
triangles, same draw calls, same time a picture (24 looks beside the old ones). `ROCK.town` in the file is the middle of the town, [22, 45, 5]: **if the town moves, that number moves with it.** The one smooth sheet by the stairs of the middle street is two ledges since commit 13b56ea. Picture: 281.

**A ball marks what it sees** (Virgil, AD, 2026-12-29, commit d91ea90; `src/view/struck.js`, `houses/furniture.js`, `houses/NOTES-marks-by-paint.md`): every corner of the painted houses carries the number of its paint, and the ball asks the spot it hits. The brewhouse's boards splinter, the Canyon Queen's brick chips, the jail's lime takes the hole of a wall, the plates on
the cab and the jail's door dent, and the panes in doors are clear glass (they looked like slate) with a small hole in them. A new house answers for itself, with no list to keep. Mine: the sound goes by it too, and the lime in the church of Low Water. Shot at 96 places and 12 doors in the nine levels beside the old version. Not asked: hatches. Picture: 282.

**The feet of the ramps, and calmer water at the quay** (Virgil, AD, 2026-12-29, commit b202f2b; `assets/models/lake/NOTES-ramp-feet.md`): a ramp ended 2.5 cm over the ground and one saw through the crack, 48 edges in Amber Lake, the Canyon Queen and Low Water; where a step is under 3 cm the edge is laid on the ground (`sew` in `src/view/mountain.js`; only what is drawn). The lake laps along a straight quay in strokes a step or two long (`lake/water.js`).

**The crooked church on its hill** (Virgil, AD, 2026-12-29, commit dfdb6fc, after Robin's "The crooked church."; `assets/models/souls/{kit,church,hill,crooked,veils}.js`, `NOTES-crooked-church.md`): All Souls out of doors. A church of black timber where the stone one stood, the hill's face a wall of trunks with six crypt doors, each with its own sign, a stair of planks, graves, gate, fence and lantern houses, the four small houses in crooked coats; green fog and a pale moon (`souls` in `skies.js`; `lamp` there is new, the colour of every lamp of a level). **No box moved** (compared). Inside the church, in the crypts and in the dungeon all is as it was, with a greener light: his next drops. A man in the lane stands dark before the mist: plain at 12 and 20 metres, a faint shape from 28. 574 000 to 683 000 triangles in nine views, as before; 83 KB of code, no picture. What it took the place of is in `archive/view/souls-stone-hill.js`.
  Mine: **the pales of the fence keep a hole.** The rules let a ball through the fence, as through the iron one, so nothing marked it; now the pale it goes through is marked and the ball flies on (`throughFence` in `view.js`, `struck` in `fx.js`). Seen: grey stone still shows beside the church's front door, between his frame and the door; told to him. Picture: 285.

**The crooked church inside** (Virgil, AD, 2026-12-29, commit 6440c5c, taken in 2026-12-30; `assets/models/souls/nave.js` is new, `church.js`,
`crooked.js`, `dead.js`, `veils.js` over the old ones, `NOTES-crooked-nave.md`): nave, aisles, organ loft, crossing, choir and tower in timber where
the stone cathedral stood. The moon falls in through the five windows behind the altar as real light. No box moved, none new: he draws instead of
every box of the building `cathedral` but its iron. The group is `crooked:inside` (`crooked:nave`, `loft`, `crossing`, `choir`, `tower` take
marks; `hung`, `rays`, `mist`, `dark`, `shade` never do); how far behind a box a ball may look for his paint comes from `world.souls.behind(x, y, z)`.
With it went the arch of the old church that stood across the way in the organ loft (Robin, 2026-12-30: "This wall is buggy, theres texture here so
you cant see the path"). `work/across.js` then walked every way of all nine levels and found nothing else drawn across a doorway. Picture 286.
Asked of him next: more in it, "living candles, religious figures, velvet, benches etc" (Robin, 2026-12-30).

**The crooked church, richer** (`assets/models/souls/relics.js`, `flames.js`, `saints.js`, `saints.bin`, `retablo.webp`; Virgil, AD, 2026-12-30, from their commit 97cdc5b, `NOTES-relics.md`): 358 candles that live, duck and can be shot out, velvet, carved
saints and angels, four shrines in the aisles, a painted altarpiece. 560 KB, fetched only with that level; a view inside is 250 000 to 390 000 triangles in 270 to 440 draws (measured here). No box moved.

**Nine weapons of his own** (Virgil, AD, 2026-12-30, commit 14bf1ba; how they look is his choice till Robin has judged): the quick revolver, nickel with a hare round its cylinder, breaks open and throws all seven cases; the long revolver,
blue-black with stars; the nine-shooter, brass with nine crows, whose lower barrel tips down for its shell; the thirty-shot with a rattlesnake; broom, hayfork, hook, anchor and rocket. `assets/models/<id>/` each with his `NOTES.md`, all together
`assets/models/NOTES-nine-weapons.md`. The hands are lent by the six-shooter (124 KB saved a weapon). 2.17 MB for the nine; four are over the 250 KB (405, 329, 298, 291): taken so, mine, since the first load does not wait for them. New
lying shapes for all in `found.glb`, all 23 cards new (`assets/menu/weapons/NOTES.md`). The blood's wound is clearer with the first (`assets/effects/NOTES.md`): the great burst is smaller where the spurts are. His offer: the older twelve can lend
the hands too, 1.5 MB less. Seen by me: each held, first and second attack, loaded and aimed, in Bitter Wells. Not seen: a whole level with each, the weak laptop. Pictures 294 and 295.

**Three locks and a shore** (Virgil, AD, 2026-12-29, commit 0479a04): the coach gun has a coyote after a hare on its lock, the sawn-off a scorpion, the harpoon gun a bronze plate with a heron (8 739 triangles). `shotgun.glb` and `sawnoff.glb` are packed as the newer guns now, 822 KB less together; shots and reloads looked at, as before. Amber
Lake's shore (`assets/models/lake/water.js`) is shallows one sees into, with thin lines of light, where a broad pale band looked like ice; it takes no longer to draw (7 to 10 ms old and new, both in one page). The archers' line behind the Canyon Queen is lime on the grass.

**The 900 000:** in front of the hotel in Bitter Wells 798 000 to 857 000 (984 000 to 1 026 000 before the drop), the hotel's third floor (10.2, -12.3) 648 000 (1 084 000 with the switch on). Still over it: the third floor's north windows (-5.2, -19) 1 040 000, the paper circus at (24.8, -164.4)
looking south 1 014 000, the Canyon Queen at (-0.6, -53.3) looking south 907 000 (the last two counted by Virgil, AD).

**No floor twice at one height** (Virgil, AD, 2026-12-29, commit f8e8e86; `apart` in `assets/models/lake/kit.js`, `lake/NOTES-one-floor.md`): in Amber Lake the plan's thin stone floor (`src/data/lake.js`) and the room's own floor lay level in seven rooms and made stripes in the lamplight. Whatever lies level with a room's floor now goes 2 cm under it, and what lies level with the land (the ends of bridges and jetties) 1.5 cm over it, for every house of the lake as it is built. The paving is a little warmer. Left as they are, no stripes seen: small places in the circus, the Canyon Queen's front balcony, the ground and paving of All Souls (480 square metres). Picture: 267.

In `docs/art-demands.md`: `.glb` in metres, y up, front +z, origin on the ground; figure under 9000 triangles near
and about 2000 past 25 m, prop under 1500, gun in hand under 12 000, building piece under 2000; tiling textures 512 or 1024 WebP under 300 KB.
