# Chapter 1: the plan

The checklist of chapter 1 (`chapters.md`), in the order it is built. Each item: who does it (GD, AD, SD), what it needs
from the studios, its sub-items, **Built** when it works with its tests, **Checked** when Robin has tried it on his
PC and said so (with the date). A change to a checked item re-opens it. "What's next" reads this list top down.

Legend: `[ ]` open, `[x]` done. Who: GD, AD, SD. A stand-in holds a place until a drop lands, so nothing here waits.

## The list

1. `[x] Built` `[ ] Checked` · GD · **The game runs on Robin's PC** (`http://localhost:5180`)
   - `[x]` installed; 83 tests and the build green; first commit pushed (2026-12-22)
   - `[ ]` Robin opens the link, the mouse is taken, the whole screen works, Esc pauses
   - `[ ]` the frame rate read on his PC with `?fps=1`, and on the weakest computer (question 4)

2. `[x] Built` `[ ] Checked` · GD · **The rules of the gunfight** (`src/sim`, `src/data`)
   - `[x]` the player's body, the three guns with their Mouse 2, the outlaws, doors, keys, pickups, the goal
   - `[x]` every number in a data file, marked "mine" until felt
   - `[x]` Robin's first notes (2026-12-24): too many outlaws, too fast, swarmed at once; a recoil to feel. Both
     fixed the same day (`playtests.md`, round 1): ten outlaws, slower, two aim at once; a punch in the picture
   - `[ ]` Robin plays the fix and says how it is now; then the walk, the jump, the mouse, each gun

3. `[x] Built` `[ ] Checked` · GD · **Bitter Wells on the screen**, with stand-ins made in code
   - `[x]` the town, the land, the sky and Virgil, AD's light; the outlaws; the gun in hand; smoke, dust, holes
   - `[x]` the HUD, the title, the level list, the pause, the two end cards, the settings
   - `[ ]` Robin's eye on it at 1920 × 1080

   - `[x]` **a place you can handle** (Robin, 2026-12-23: "I want the enviroment to feel interactable"): a cart to
     push as cover, windows that crack and break, crates, barrels and chairs that break, bottles and glasses on
     every table, bar and shelf, things to carry, throw and stack up to a roof, rounds taken from a step away and
     left by every dead outlaw, a mark where every ball strikes (`docs/state/rules.md`); built 2026-12-23 with
     stand-ins for the picture and the sound
   - `[ ]` Robin tries each of them and says how it feels (the list of what to try is in the chat, 2026-12-23)

4. `[ ] Built` `[ ] Checked` · AD · **Wave 1 art** (`art-demands.md`)
   - `[x]` the look file, version 1: the light of four times of day and the palette (in the game, 2026-12-22)
   - `[x]` the direction written from Robin's five paintings; three stills of the look delivered 2026-12-22
     (`Art Director\out\concepts-look\`: 1 the gallery oil, 2 the big sky, 3 the loose brush)
   - `[x]` Robin picked 2, the big sky (Robin, 2026-12-22, in Virgil, AD's chat: "I like the second")
   - `[ ]` the gun as a beat (Robin, 2026-12-22, in Virgil, AD's chat: "The reloading and gun handling needs to feel
     satisfying also... an 'artistic dance of music and violence'"): every action of the gun one clear pose; the
     film of the three takes shows shots, kick and reload on a steady beat
   - `[x]` GD: the guns on the music's beat built as a switch to feel (Robin, 2026-12-22: "yes build it as a switch
     so i can feel it"): the B key steps through off, in time, locked; a plain drum stands in for the music
     (`docs/state/rules.md`, "The beat test")
   - `[ ]` Robin plays it on and off and says which it is to be, and how the six-shooter's 0.45 feels
   - `[x]` blood and shooting effects: three moving takes in the picked look, **Robin picked** (Robin, 2026-12-22, in
     Virgil, AD's chat: "expressive, impactful and artistic"; 2026-12-24: "Thrown paint i think", and more blood
     and an effect to see and feel on a headshot); this goes before the look file's version 2
   - `[x]` GD: the thrown paint is in the game, with the headshot's hold, punch and dark shape and Hank, SD's
     sounds for it (`docs/state/client.md`). Built 2026-12-24. **Checked by Robin: not yet.** The frame rate on
     the weak laptop is not measured
   - `[ ]` the look file version 2 in that look: the light of the four times of day, the night, a `finish` block
   - `[ ]` GD: the game reads the `finish` block (the steps of the light are built and wait for his numbers)
   - `[x]` the six-shooter in two hands, a first cut with eight clips: copied in and playing, 2026-12-22
     (`docs/state/art.md`)
   - `[x]` the six-shooter made anew after an outside review (Robin, 2026-12-23, in Virgil, AD's chat: "Pull in a
     new agent to look at the animations and graphics of the hands and weapons... Make those improvements."):
     copied in and playing with his paint, eleven clips and the right number of empties, 2026-12-23;
     **Robin has not judged it in the game**
   - `[ ]` Robin says whether the reload ends with the cylinder spun (about 0.13 s longer) or the quick way
   - `[ ]` ground and wall paint; the outlaw (three concepts, Robin picks); the street kit; plants; the UI kit; the
     repeater and the coach gun in hand: each delivered whole into `Art Director\out\` and copied in
   - `[x]` the things that can be handled (asked and delivered 2026-12-23, in the game the same day): the crate,
     the barrel, the chair, the hand cart with turning wheels, three bottles in five colours and a glass, window
     glass whole, cracked and broken, shards, the pieces of a broken thing, the marks of a ball; and one more
     light on the gun for rooms and the night. Still stand-ins: the table, the bar, the shelf, the big wagon

5. `[ ] Built` `[ ] Checked` · SD · **Wave 1 sound** (`sound-demands.md`)
   - `[x]` the direction; the six-shooter and the outlaw's shot near and far, steps: in `Sound Director\out\`
     (`wave-1-guns`, `wave-1-world`), 2026-12-22
   - `[x]` GD: the six-shooter (`wave-1-guns`) copied in and wired to its events, 2026-12-22 (`docs/state/sound.md`)
   - `[x]` GD: the feet (`wave-1-world`: steps on dirt and boards, jump, landing) copied in and wired, 2026-12-22
   - `[x]` GD: the hits (`wave-1-hits`: a bullet into ground, wood, stone and cloth, a bullet passing close, an
     outlaw hurt, killed and his body landing) copied in and wired, 2026-12-22
   - `[x]` GD: the headshot, the player hurt and dying, the outlaws' shout and "huh", the doors and the pickups
     copied in and wired, 2026-12-22 (35 sounds, 96 files in the game now)
   - `[x]` GD: the street's air at golden hour (`wave-1-ambience`) copied in and looped under the first level,
     2026-12-22; it comes out if Robin does not want a bed
   - `[x]` GD: the six-shooter's sounds laid on the new clips (the empties by count, the fanning hand, the hammer
     after an empty click) copied in and wired, 2026-12-23; the cylinder's spin at the end of the reload since 2026-12-24 (Robin's pick)
   - `[ ]` GD copies the rest in when Hank, SD says each is ready (the repeater, the coach gun, a drink), and wires them
   - `[x]` the things that can be handled (asked and delivered 2026-12-23, wired the same day): 21 sounds, glass
     and wood breaking, a window cracking, a thing lifted, set down, thrown and landing, the cart. The glass and
     the cart's roll rebuilt from thirteen free recordings (Robin's yes in Hank, SD's chat, 2026-12-23: "Yeah"),
     copied in the same day
   - `[ ]` three one-minute pieces for the town, **Robin picks**; then the pick finished as a loop
   - `[x]` the sound layer in the game with a volume and `?mute=1` (stand-ins play until the drops land)

6. `[x] Built` `[ ] Checked` · GD · **The save and the settings** (save version 1 with a migration step ready;
   mouse speed, width of view, picture, sound, whole screen)

7. `[ ] Built` `[ ] Checked` · GD · **The feel, after Robin's rounds** (`playtests.md`): each note into a fix, a
   test, or the idea bank

8. `[ ] Built` `[ ] Checked` · GD · **Alpha 1 on a link** for friends, when Robin says where (question 5)

9. `[x] Built` `[ ] Checked` · GD, AD, SD · **More guns** (Robin, 2026-12-24): the sawn-off, the buffalo rifle
   with its telescope, the bowie knife
   - `[x]` the rules, 13 tests, keys 4 5 6, where they lie in Bitter Wells, `?guns=1`
   - `[x]` stand-ins in the hand, the round glass, the knife in the world, stand-in sounds
   - `[x]` AD: the five guns as folders, in the game 2026-12-24 (`src/view/arms.js`, `docs/state/art.md`)
   - `[x]` SD: their sounds, two cuts, the second laid on the finished clips, in the game 2026-12-24
     (`docs/state/sound.md`)
   - `[ ]` **Robin plays them** and says how each feels and sounds (every number is mine)
   - `[x]` AD: the hand's picture kept once for all six guns, in the game 2026-12-24

10. `[x] Built` `[ ] Checked` · AD, GD · **The outlaws in detail** (Robin, 2026-12-24): three stills, **Robin
    picks**, then the figure with bones (9 000 triangles near, 2 000 far) in place of the boxes
   - `[x]` Robin's pick (2026-12-24, in Virgil, AD's chat): 1 for the gang, 2 for the wanted man, with variations
   - `[x]` AD: the gang dealt from a seed and three wanted men, moved by code (`out\outlaws`)
   - `[x]` GD: in the game in place of the boxes, a new gang at each start, their shots as thrown paint,
     2026-12-24 (`docs/state/art.md`, "The outlaws")
   - `[x]` SD, GD: the body, the gun and the hat landing, on dirt and on boards; their steps; the head hit a man
     lives through (`docs/state/sound.md`)
   - `[x]` AD: a man shot at a roof's edge goes over it and down to the street (it was: half in the air);
     in the game 2026-12-24
   - `[ ]` the frame rate on the weak laptop with ten of them
11. `[x] Built` `[ ] Checked` · AD, GD · **Houses with rooms, a hotel four storeys high and a jail** (Robin,
    2026-12-24, in Virgil, AD's chat): houses of three rooms and more with furniture that is cover and breaks,
    many ways in (a back door, a window, a hatch in the roof, a balcony with its stair)
   - `[x]` AD: seven plans as data (`out\houses\houses.json`), 2026-12-24
   - `[x]` GD: the rules for them, 2026-12-24: plans read and turned, doors at any height, ladders, hatches,
     cell doors, furniture kinds, prisoners, outlaws on the stairs and never over an edge
     (`docs/state/rules.md`, "Houses with rooms"); a trial town of all seven at `?level=trial-houses`
   - `[x]` AD, GD: the picture of the houses and the furniture, and a prisoner's own look, in the game 2026-12-24
     (`docs/state/art.md`)
   - `[x]` AD, GD: the new Bitter Wells with the hotel in its middle (his draft; the same ten outlaws, two moved),
     2026-12-24
   - `[x]` AD: the painted signs, in the game 2026-12-24; `[x]` SD: a hanging sign's creak and clang, in the game 2026-12-24
   - `[x]` AD: the desert's plants, the pots and the town's small things, and a coat of paint on the old buildings, in the game 2026-12-24; `[x]` SD: a pot, a pumpkin, the washing, the water jar, a bush, the windmill, a can, in the game 2026-12-24; `[ ]` SD: the hens, and a bush with real leaves (both wait for Robin's yes to a download)
   - `[ ]` AD: the old houses dressed, plants, pots and decorations (Robin, 2026-12-24, in his chat)
   - `[x]` GD: the horses as rules, 2026-12-24: a list in a level, a body that stops men and balls, a plain
     stand-in to see (`docs/state/rules.md`, "Horses")
   - `[x]` AD: the horse itself and twelve places in Bitter Wells, in the game 2026-12-24
   - `[x]` SD: a first try of the horses' sounds, in the game 2026-12-24 (a hoof, a stamp, pawing, the rope);
     `[ ]` SD: the snort and hooves from a real horse (the download waits for Robin's yes in his chat);
     `[ ]` Robin: can a horse be hurt
     (the brief's question 14)
   - `[ ]` Robin: what it means to shoot a prisoner (the brief's open question 13)
   - `[x]` SD, GD: a hand and a boot on a ladder's rung, a hatch, a cell door (`assets/sound/wave-1-houses`), in the
     game 2026-12-24
   - `[ ]` the frame rate on the weak laptop in the new town (1.1 million triangles in view; the old one 740 000)

## Needs from the studios, in order

1. AD: three stills of the look → the paint for ground and walls → the six-shooter in hand → the outlaw → the street
   kit → plants → the UI kit.
2. SD: the six-shooter → steps → the outlaws' shots → doors and pickups → three pieces for the town.

## Done when

Robin opens the link on his PC, plays Bitter Wells from the stable to "Level cleared" with the real look and sound of
it and no stand-in in sight; it holds 60 frames a second on his weakest computer; his keys feel right; he wants to
play it again.
