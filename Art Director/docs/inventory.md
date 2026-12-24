# Inventory

Every asset of Shooter, its state, and what needs work. Kept up to date by Virgil, AD at every delivery and
every review (`art-review`). The game's `..\Game Developer\docs\art-demands.md` says what is still to be made, in
order; this file says what exists and how good it is.

**State** is one of: *concept* (a still, nothing built), *built* (in `out\`, not yet in the game), *in the game*
(copied in by Wade, GD; say the commit), *judged by Robin* (his words and the date), *scrapped*.
**Designs are marked "mine" until Robin has judged them.**

## The first jobs, by value

1. The outlaws: delivered (`out\outlaws\`, 2026-12-24); Robin has the film, his word is open.
2. Blood and gunfire: in the game (Wade, GD's commit 359cba7); Robin has the film, his word is open.
   The hand and the guns (`out\six-shooter\`, `out\armoury\`) wait for his eye.
3. The look file version 2, in the look Robin picked (the big sky, 2026-12-22): the light of all four times of day
   leaned to it, the night's fill, the finish, the lamp and fire colours.
4. The ground and wall paint as textures that tile (wave 1): dirt, road, dry grass, planks, dark wood, plank floor,
   adobe, stone, shingle roof, rock. Bold and flat, as the pick says.
5. The sky as pieces for the game: the cloud strip and the far-land strip for each time of day, and the lamp and fire
   colours (Wade, GD's ask).

## Assets

| Asset | Where | What it is | State | What needs work |
| --- | --- | --- | --- | --- |
| The direction | `docs\direction.md` | the look in words: the sentence, the colours, the light, the check | built; mine, not yet judged by Robin | "How painted, how real" is open until he picks |
| The look file | `out\look\`, the game's `assets\look\` | `look.json`: sun, sky, clouds, fill light, haze, exposure for golden hour, dusk, night, noon; the colours of things | version 1.2 in the game (Wade, GD, 2026-12-22): the light, the colours of things, `tone.js` (dark colours keep their colour) and `fill.roof` (the light under a roof); mine, judged in the game from his pictures | version 2 after the pick: the light leaned to the picked hand; the night fill (olive green on the dirt in the game); a `finish` block (bloom, vignette, grain, the brush at half size, the brush-mark layer, the four flat steps); lamp and fire colours; the stage has no rule for the light under a roof, so shade under a porch is judged in the game (`tools\game-page.js`) |
| The look, three stills | `out\concepts-look\` | the first street at golden hour in three hands, 1920 by 1080 | **picked: 2, the big sky** (Robin, 2026-12-22: "I like the second") | the sign letters are a stand-in (Georgia); in the game the brush goes into the textures and the sky, not a filter over the screen, so 3 will be a little less loose than its still; made before look 1.2, so their darkest colours are a little stronger than the stage draws now |
| Blood and gunfire | `out\concepts-fx\`, `stage\lib\fx.js`, `stage\fx.html` | the flash and fire of a shot, the powder smoke, the streak, hits on a man, on wood and on dirt, what stays on the ground, the shells of a reload: three moving takes | **picked: 3** (Robin, 2026-12-24: "Thrown paint i think"): 1 cut paper, 2 engraving, 3 thrown paint | nothing: see the next row |
| Thrown paint, with the headshot | `out\effects\`, `stage\lib\thrownpaint.js`, `stage\lib\effects-paint.js`, `stage\headshot.html` | the fire, the smoke and the blood as cards from one painted sheet, in two draws; a headshot has a burst behind him, a ring, a hold of 0.07 s and a punch in | in the game (Wade, GD's commit 359cba7); mine, Robin to judge. Changed after: a head hit that does not kill (`headHit`) and less smoke from both barrels, delivered, not yet in the game | the telescope, the knife, dusk |
| The sky's clouds and far land | `stage\lib\clouds.js` | painted strips that wrap once round the compass: towers of cloud, mesas and hills | stage only | deliver as WebP strips per time of day with their wrap and height |
| Surfaces | `stage\lib\paint.js` | dirt, road, grass, planks, dark wood, floor, adobe, stone, roof, rock, hay, paint; each tiles; three hands | stage only | wave 1: finish in the picked hand, 512 or 1024 px WebP; the roof and the stone are crude, the planks' bleached streaks repeat |
| The things you can handle | `out\things\` (`stage\lib\things.js`, `thingspaint.js`, `glass.js`) | crate, barrel, chair, cart and wheel, three bottles, drinking glass, eight broken pieces, window glass, marks, shards; one picture for the wood, one for the glass | in the game (Wade, GD's commit e45db08), mine; second cut and the cut marks too (c26032a, 9f116c0) | Robin's eye; the pale wood of a mark glows a little too white in full sun: quieter in `marks.webp` at the next drop; see it moving in the game; the table, bar, shelf and wagon beside them are still stand-ins |
| The town's dressing | `stage\lib\town.js` | houses from Wade, GD's level data with paint, trim, doors, windows, false fronts, signs, porches; barrel, crate, trough, hitching rail, hay, wagon, well, privy, lamp post, water tower, fence, rock | stage only | becomes the street kit as `.glb` pieces and a `dress.json`; shape to agree with Wade, GD |
| Plants | `stage\lib\plants.js` | sage, chamisa, dry grass as three crossed cards | stage only | prickly pear, cactus and a cottonwood are missing |
| The outlaw, three stills | `out\concepts-outlaw\`, `stage\outlaw.html`, `stage\lib\outlaw-*.js` | three men for "making the enemies look more detailed" (Robin, 2026-12-24): 1 cut from planes, 2 the portrait, 3 rags and leather; 4 440, 7 856 and 8 948 triangles | **picked: 1 for the gang, 2 for the wanted man, with variations** (Robin, 2026-12-24) | nothing: see the next row |
| The houses with rooms | `out\houses\`, `stage\lib\houses\`; `stage\houses-paint.html`; `tools\houses-check.mjs` (walks every plan), `houses-light.mjs`, `houses-export.mjs` | hotel of four floors, jail with six cells, five homes; furniture that breaks; the light in the paint; a draft of Bitter Wells round them | delivered 2026-12-24; Robin has not judged it | the signs are blank; the old houses beside them look plain; the weak laptop |
| The horses | `out\horses\`, `stage\lib\horse\`; `stage\horses.html`; `tools\horse-net.mjs`, `horse-thin.py`, `horse-check.mjs` | nine coats, white patches, saddle and loads dealt at random; moves in code, rears at a shot; twelve places in Bitter Wells | delivered 2026-12-24; open: can he be hurt (Robin), sound (Hank, SD), a weak laptop |
| The prisoners | in `out\outlaws\` (kind `prisoner`) | stripes, no gun; open hands when you come near, arms over the head when it is loud | delivered 2026-12-24 | Robin's eye |
| The outlaws | `out\outlaws\`, `stage\lib\gang-*.js`, `outlaws.js`, `figures.js`; `stage\gang.html`, `gang-live.html`, `gang-film.html`, `outlaws-export.html` | a wardrobe of 32 pieces dealt at random for the gang, three wanted men; bones, walk, aim, fire, flinch and six falls as live code, one of them over a roof's edge; a dead man finds room to lie; hat and gun fly loose; they tell the game when a boot, a hat, a gun or a man lands | in the game, the fall over an edge with it (Wade, GD's commits 3c69d06, d2e4997), mine, Robin to judge; `gang-lie.js` mended after that | a body on a moved crate or barrel; the weakest laptop |
| The first outlaw | `stage\lib\figure.js` | the gunman as a still, for the stills of the look only | scrapped | nothing |
| The rifle, the shotgun, the sawn-off, the buffalo rifle, the knife | `out\rifle\`, `out\shotgun\`, `out\sawnoff\`, `out\longrifle\`, `out\knife\`; what they share and the film: `out\armoury\`; `stage\lib\arms-*.js` | five weapons in the hands with every clip, the view through the telescope, the knife that flies | delivered 2026-12-24, mine; Robin's order (2026-12-24) | in the game (Wade, GD's commits fd7db2b, 1264f99); Robin's eye; not judged in a room, at night or for the frame rate; at the rifle's sights the right hand takes much of the lower middle; the hand's picture is only in the six-shooter's file |
| The six-shooter in the hands | `out\six-shooter\`; `stage\lib\gun.js` (the revolver), `gunpicture.js` (its paint), `hands.js`, `handsculpt.js`, `handpaint.js` (the hand), `sixgun.js` (both hands on it and every clip), `steppaint.js` (the light in coloured steps); `stage\gun.html`, `stage\export.html` | `six-shooter.glb`: 11 988 triangles, 6 things to draw, 1.2 MB with two pictures; one skin over bones, a grip closed by measuring, eleven clips on Wade, GD's beats | **made anew 2026-12-23 after an outside review; shown to Robin, not judged yet; the game still has the first cut** | seen in the game's own light; the skin at night; the repeater and the coach gun with the same hand |
