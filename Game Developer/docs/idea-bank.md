# The idea bank: undecided ideas and open questions

Robin, 2026-11-04: an ideas section in the docs. Everything not decided lives here, with who raised it and when;
nothing here is in the brief until Robin decides it, and then it moves there with the date. "Leave till later" from the
startup questions lands here too. Numbered, so Robin can say "do 4".

## Open questions (need Robin)

The twelve of the brief (`..\..\Shooter-brief.md`, "Open questions"), asked in the chat on 2026-12-22. They stay
numbered there; an answer moves into the brief's own section with the date.

## Ideas (anyone's; marked whose)

What "modernize it" (Robin, 2026-12-22) could mean beyond what is built. All Wade, GD's, 2026-12-22, none decided:

1. **A steady hand**: hold a key to slow time for two seconds and place shots, earned by head shots. The western
   duel in a button. Cost: a meter, a rule in the weapons, a look for it.
2. **A press remembered**: Mouse 1 pressed a moment before the gun is ready still fires. Small, and the gun stops
   feeling deaf. Cost: an hour and a test.
3. **Lean round a corner** (two keys): cover that is used, not only stood behind. Cost: the body's rules, the outlaws' sight.
4. **The outlaws talk**: a shout when they spot you, when they reload, when one falls. It tells the player what the
   gang knows. Cost: lines and voices (Hank, SD), a Lore Director only if it grows.
5. **Things that break and burn**: bottles, lamps that can be shot out (and make the dark the player's), barrels of
   powder. Cost: a rule a thing, art for the broken state.
6. **Dynamite**, thrown with a fuse you can hear. A fourth weapon of the time. Cost: an arc, a blast, art, sound.
7. **A bounty that buys**: the dollars of a level spent between levels on rounds or a better gun. Cost: a shop
   screen, and question 6 answered first.
8. **Creeping up shown**: a small mark for "heard" and "seen" before the shooting starts. Cost: a HUD piece.
9. **A horse** between places, or a level on a moving train. Big. Chapter 3 or later.
10. **A gamepad**. Cost: aim help, a second set of prompts.

For "the feel of the gun" (Robin, 2026-12-22: "an artistic dance of music and violence"): idea 2 above and ideas 11
to 14, all Wade, GD's, none decided.

11. **The guns on the music's beat** (Wade, GD): every time of the guns a whole count of one small step of the
    level's tempo. At 100 beats a minute a step is 0.15 s, and the guns are nearly there already: fan 0.13 → 0.15,
    a round into the six-shooter 0.32 → 0.30, a shot 0.40 → 0.45 (or 0.30), the repeater's shot 0.62 → 0.60, the
    coach gun's reload 1.55 → 1.50. A fight then falls into the music's time by itself, and nothing waits for the
    beat: the gun fires when the trigger is pulled. Cost: the tempo of each level's music is fixed with Hank, SD
    before the numbers are; the felt numbers are Robin's. **Built as a switch to feel, 2026-12-22** (Robin: "yes
    build it as a switch so i can feel it"): the B key, off / in time / locked (`docs/state/rules.md`). Not
    decided. Hank, SD's tempo is 100 (his choice); he would take 0.45 for the shot over 0.30.
12. **A reload in beats** (Wade, GD): each round its own sound and its own small jolt of the hand (it has them), the
    cylinder's spin and the gate's snap as the last beat, and the reload can be broken off with a shot at any round
    (it can). New: a press of R in time with the last beat closes the gun a step sooner. Cost: a window, a sound, a
    mark on the screen.
13. **The music follows the fight** (Wade, GD): the game gives one number, 0 calm to 1 full fight, from who has
    seen the player and how lately shots were fired; the music is delivered in layers that come in and fall away
    with it. Cost: the music in layers of the same length (Hank, SD), a little mixing code.
14. **A flourish**: a spin of the six-shooter when a fight ends or on a key, for nothing but the look and the sound.
    Cost: one motion, one sound.

15. **A sharpshooter and a knife man** among the outlaws (Virgil, AD and Wade, GD, 2026-12-24): one who sits far
    off with a long rifle and a glint of glass to warn you, one who comes close and quiet. Cost: two more kinds of
    outlaw, their rules, art and sound. Not asked for; Robin asked for the guns in his own hand.
16. **The knife as the reward for creeping up** (Wade, GD): it is in already that a cut on a man who has not noticed ends
    him and nobody hears it. More of it would be: a mark that says "he has not noticed", bodies that are found, a
    count of quiet kills on the cleared card. Cost: HUD, the outlaws' rules.
17. **The glass sways** with his breath and steadies when he crouches or holds still (Wade, GD). Today it is dead
    still. Cost: a felt number; it could work against "gaming should feel smooth" (Robin, 2026-12-24).

Raised with the houses with rooms, 2026-12-24, none decided:

- **A table tipped over for cover** (Virgil, AD): E on a table lays it on its long side, a wall to crouch behind.
  He can deliver it tipped.
- **The lit lamps follow the room** (Virgil, AD): of the five real lamp lights, the ones in the room the player is
  in come first.
- **The outlaws and ladders** (Wade, GD): they walk stairs and no ladder. A man on a roof is safe from being
  followed; one who climbs after the player would need a rule and a picture.

Raised by Robin, 2026-12-26 ("I was thinking. How would a "open world" game like this work?"). Not decided. The
three sizes and the opinion are Wade, GD's:

18. **One open land** in place of levels in a row. Today a level is a built place of about 110 m by 110 m (Bitter
    Wells), cleared once and left. Three sizes of the idea:
    - **The home town**: Bitter Wells walked freely, with no fight in it. The wanted bills on the sheriff's board
      are the jobs, taken in any order; the dollars buy at the store and the gunsmith (idea 7). Each fight is
      still its own built place, reached by a cut. Open in what you choose, not in the land. Cost: a town at
      peace, the board, a shop, a save that remembers.
    - **The valley**: one land of about 1.5 km across, the town in the middle, six to eight built places round it
      (the mine, a ranch, a canyon camp, a rail camp), a horse to ride between them (idea 9), no loading on the
      way, things that happen on the road. A cleared place stays cleared: "levels you clear" (Robin, 2026-12-22)
      kept as places you clear. Cost: riding, the land loaded and drawn in pieces, far things drawn cheaply, a
      map, a save, outlaws that only think when near, and many times the art and sound. The weak laptop measured
      first: the town alone draws 1.0 to 1.4 million triangles today.
    - **The whole territory**: many towns, people with days of their own, the law after you. Too big for three
      studios and a browser; Wade, GD advises against it.
    Wade, GD thinks: the home town first, then the valley grown out of it a place at a time, so every step is
    something Robin can play.
    **Set aside by Robin, 2026-12-26**, after reading it: "Maybe its better with levels. Then its easier making
    different kinds of levels and goals."

Level ideas, asked for by Robin, 2026-12-26 ("What some level ideas you can come up with?"). All Wade, GD's, none
decided. Today the rules know two goals: bring down the wanted man (Bitter Wells) and clear them all (Lantern
Gulch). Each idea below is a place, a time of day and a goal of another kind.

19. **The night at the ranch** (hold out). Dusk into night. The gang comes to burn a ranch; keep the house standing
    till dawn. First two quiet minutes to get ready with what the game has already: the cart pushed across the
    gate, crates carried to the windows, the lamps put out. Then three rushes, each from a new side. Cost: a goal
    "hold out", outlaws that arrive in rushes. Little new art.
20. **The noose at noon** (beat the clock). A county town, the courthouse clock in sight from everywhere. A man
    hangs at twelve; the level is the last six minutes. It ends with one shot at the rope: far, from a roof with
    the scoped rifle, or close after fighting through. Cost: a goal with a clock, the rope, a new town square.
21. **Out of the cells** (escape, with nothing). Night. He wakes behind bars without his guns. A knife, a thrown
    bottle to draw a guard off, his guns in the sheriff's desk, then over the wall to the horses. Cost: a goal
    "reach a place", a start without guns. The prison exists. Fits chapter 2, "The quiet way".
22. **The strongbox** (fetch and carry). Deep in a mine. Bring the payroll box up to the wagon. A box is carried in
    both arms with the gun put away and 30% slower (the rule exists), so: clear the way first, set it down to
    fight, or push it up in an ore cart on the rails. Cost: a goal "bring a thing to a place", rails for the cart.
23. **The top floor** (many ways in). Evening. The wanted man sits in the top room of the four-storey hotel. The
    front door and the stairs are a hard fight floor by floor; crates stacked to the porch roof, the kitchen door
    or the roof hatch are the clever ways. If he hears the fight coming he runs over the roofs. Cost: a wanted man
    who flees. The hotel exists.
24. **The man with the glass** (one far enemy). A canyon at golden hour, held by one sharpshooter (idea 15). A
    glint warns before his shot. Rock to rock while he loads, find him, answer with the scoped rifle. Slow and
    tense, the opposite of a street fight. Cost: the sharpshooter, a canyon with real heights.
25. **The bank** (shoot with care). Noon. The gang holds the bank with the townsfolk on the floor. Every outlaw
    down, no townsman hurt: through the windows (they break), the back door, the roof. Cost: people who are not
    outlaws, and question 13 answered (what a wrong shot costs).
26. **The powder and the bridge** (place it and get out). Night. Three charges set on a trestle bridge under the
    gang's camp, the fuse lit, off the bridge before it goes. Quiet if he can, a running fight if he is seen.
    Cost: dynamite (idea 6), a bridge, the blast.
27. **The dust storm** (nobody sees far). An old adobe mission at noon in blowing sand. Sight ends at 15 m for
    him and for them: they are heard before they are seen, and the bell in the tower gives a bearing. Cost: how
    far the outlaws see set by the level, a look (Virgil, AD) and a wind (Hank, SD). Few new rules.
28. **The noon train** (a level that moves). **Ordered by Robin, 2026-12-26, and built** (see "Decided"); what
    is left of the idea here is its second half: the broken bridge as a clock, and Ctrl for a tunnel. From the last car to the engine, through the cars and over the roofs,
    before the train reaches the broken bridge. Ctrl ducks for a tunnel. In the rules the train stands still and
    the land runs past. Cost: big (the land that runs, a train kit, its sound). The showpiece.
29. **Riding shotgun** (he does not walk). On the box of a stagecoach, riders coming up on both sides; the coach
    must reach the station with its team alive. Cost: big (horses that run, riders who shoot). Later.
30. **The draw** (a duel). Not a level: how a wanted man's level ends. The street empties, the bell tolls, hands
    off the gun till the last stroke, then the first true shot wins. Fits "an artistic dance of music and
    violence" (Robin, 2026-12-22) and the beat switch. Cost: a small rule, a piece of music, a moment for the
    camera. Could be how Josiah Crane ends.

    Wade, GD would build first: 19 (it makes the place that can be handled the heart of a level), 21 (the prison
    is there, and it is chapter 2's own subject) and 30 (small, and a western needs it).

31. **More sections in the Canyon Queen** (Virgil, AD, 2026-12-27, after Robin's "maybe it needs more sections in
    the hotel so it feels worth exploring and walking through?"; his map is `Art Director\out\canyon-queen\
    sections.jpg`, shown to Robin, not answered). Three parts, every new room with two ways out:
    (a) on the first floor's south side the three guest rooms west become a ballroom two floors high with a
    balcony for the band, the three east a billiard and smoking room;
    (b) two wings north off the stair halls with a garden court between them open to the canyon: west a library
    two floors high with a gallery and a shut-up wing above with a hole in its floor, east a winter garden all of
    glass;
    (c) under the steep roofs of his look 4: an attic along each side, a crawl behind the front gables, a lit
    tower room as a goal.
    The same day Robin sent the list of places the hotel should hold (in the brief). Virgil, AD's second map
    puts them: the restaurant, kitchen, saloon's bar, stable, storage, vault, basement and veranda seats are
    there; the engine room is the boiler room with a steam engine; more bars in the ballroom and the winter
    garden; cards and billiards and a smoking lounge in (a)'s east room; bedrooms of different sizes on the
    first floor north (a small and a big one west, two joined east); crawl ways behind the gables and up a coal
    chute from the engine room to the yard; seats out of doors in the court.
    **Part (a) was built on 2026-12-27**, with the engine, the coal chute, the bedrooms and the side doors of
    Robin's list (`docs/state/rules.md`, The Canyon Queen). **(b) was built the same day** (the wings one
    floor high, the shut rooms on the ground behind the library and not above it) **and of (c) the tower
    room**; the attic and the crawl behind the gables are open until the roof has a pitch.
    Wade, GD (mine): I would build all three, in the order a, b, c; c needs his roof's section first. Cost: the
    scene is at 780 000 of 900 000 triangles, so the wings must be plain; the bot's ways and the sight lines in a
    fight are not checked. Robin's to say whether all three.

Ten more places, asked for by Robin, 2026-12-27 ("What other places could make good levels? Give me 10
suggestions"). All Wade, GD's, none decided. Each has one thing the player does nowhere else.

32. **The riverboat** (night). A three-deck paddle steamer: casino, ballroom, cabins, engine room, the wheel
    turning at the stern. Fight up to the pilot house. Overboard he swims for a rope before the boat is gone.
    Cost: middling. The land that runs past (the train) and the swimming (the lake) exist, never used together.
33. **The pass in the snow** (white morning). A snowbound station, a stuck train, snow sheds, a frozen lake. A
    loud shot under the wrong slope brings the snow down, on them or on him; the knife is quiet. Cost: snow as
    a look, the slide, ice that breaks.
34. **The harbour of left ships** (fog, before dawn). A gold-rush port where the crews ran off and the ships
    became houses: a hull as a saloon, one as a jail, planks and rigging between. Cost: ships, a wharf town; the
    water exists.
35. **The copper works** (night, lit by the furnace). Furnace hall, molten metal on rails, ore buckets on a cable
    over a gorge: ride one across under fire. Cost: the cable ride, the furnace.
36. **The opera house** (evening, a show on). Boxes, balcony, trapdoors, ropes and painted scenery behind the
    stage; cut a rope and a backdrop or a chandelier falls. Cost: things that fall when shot; rooms as in the
    hotel.
37. **The circus** (night, lanterns). A big top, a high wire, animal wagons, a house of mirrors where he shoots
    at the wrong man. Cost: mirrors are dear to draw (perhaps painted men in frames instead). **Decided and built**
    (Robin, 2026-12-27: "Oh do the circus", with papercut figures): The Paper Circus, with a crooked house and a house of
    mirrors since the same day (Robin asked Virgil, AD for both). Not in it: walking the high wire. Virgil, AD's idea: in
    the leaning parlour the eye rolls three or four degrees with the floor (a thing Robin must feel: it can make one ill).
38. **The hot springs** (sunrise, steam). A fine bath house among geysers and coloured pools. The geysers blow on
    a beat: cover, a hurt, or a lift to a roof. Fits the beat switch. Cost: steam that hides men from both sides.
39. **The night of candles** (a border town on the Day of the Dead). Thousands of candles, marigolds, a parade,
    a graveyard on the hill. The outlaws wear the same painted masks as the townsfolk. Cost: people who are not
    outlaws (question 13).
40. **The oil field** (dusk, one well burning). Wooden derricks, mud, barrels, black pools. A shot lights the oil
    and the fire spreads and shuts ways off. Cost: fire that spreads, the biggest new rule here.
41. **The stockyards** (noon, dust). Pens, chutes, catwalks over the backs of a thousand cattle, an auction ring.
    Open the right gates and the herd runs through the gang. Cost: a herd that moves and is cheap to draw.

    Wade, GD would build first: 32 (most of it exists, and it looks like nothing else we have), then 33 (no
    level has snow), then 34.

    **One more level asked for** (Robin, 2026-12-27: "Lets add one more level. Any ideas? Something that feels different from the othera"). Offered to him that day, one to be
    picked: 33 (the snow, Wade, GD's first choice), 32 with a twist (the boat is sinking: the water climbs behind him, deck by deck, and the floors lean), and three new or changed:

    **He took the snow** the same day ("Snow seems great! Ideas for that? Whats a good location that would look bequtiful but also exciting to explorr?"). Sunrise, pink peaks, blue
    shadows. Three places offered, all Wade, GD's; Virgil, AD paints a still of each, for Robin to pick:
    - (a) **The ice castle**, Wade, GD's choice: a castle built of ice blocks on a frozen lake for a winter fair, as towns really did (Montreal 1883, St. Paul 1886, Leadville 1896). Men are dark
      shapes behind blue walls; a wall cracks and breaks when shot, so he makes his own doors. Dynamite opens the lake.
    - (b) **The town on the cliff**: a silver town hung on a mountainside over a gorge, stairs and bridges, ore buckets on a cable to ride across, a church bell that brings the snow down.
    - (c) **Behind the frozen waterfall**: a waterfall of ice as high as the hotel, wooden stairs up its side, and the outlaws' camp in the blue caves behind it, with a warm spring at the end.
    **He picked (b)** the same day, with a way in of his own: "I like town on a cliff. Would be cool if you enter by going in on a cable cart up the mountain". (a) and (c) stay ideas.
    The way in was to be the same for all: a train stuck in the snow, half buried, and the view opens as he climbs out of the last car. Whichever he picks can keep the best piece of the other two.
    The new weapon there: **the ice axe** (Mouse 1 chops; Mouse 2 bites into ice, and he climbs it). Cost: snow and ice as a look, ice one sees through cheaply (painted, with the men
    as shapes), walls that break, the slide of snow, climbing.

46. **The camp in the big trees** (green morning light, mist). A logging camp built up in giant trees: huts on platforms, rope bridges, lifts on ropes. The fight goes up and down
    instead of forward; the lasso is at home here. The boss is a woodsman who fells the tree one stands in. The way out is a ride down the log flume. Cost: a forest as a look, trees that
    fall, the ride.
47. **They come to your ranch** (idea 19, now that he has a ranch; night, a storm). His own yard, attacked: a while to push carts, carry crates and lay dynamite, then three rushes, and
    the boss with the last. What burns stays burnt till the next day. Cost: least of all; a goal "hold out", men who arrive in rushes.
48. **The ghost town in the dust** (idea 27 grown). A dead town in a sandstorm, brown and nearly blind: one hears them before one sees them, a bell gives the way, and the storm opens and
    shuts. The boss is never seen whole until the wind drops. Cost: sight that ends at 15 m for both sides, the wind.

Six more places, asked for by Robin, 2026-12-28 ("What are some more unique fun level ideas? I liked the moving train, city in mountains etc"). All Wade, GD's, none decided. Offered with 46 and
the sinking riverboat (32).

49. **The rolling town** (sunset, a salt plain wet with rain that mirrors the sky). A whole town on wheels, hauled by steam engines: saloon, bank, church and jail each on its own great wagon, planks
    and ropes between. He rides up beside it and jumps on. Wagons are cut loose and fall behind with whoever is on them. The boss is the mayor, in the front wagon. Wade, GD's first choice. Cost: big; the
    running land and the cars that part exist (the train); the wagons side by side and the mirror are new.
50. **The balloon fair** (early morning, over a canyon). Fifty bright balloons on ropes, with stands and walkways hung between them. A shot at the sandbags sends one up, a shot at the cloth lets it
    down. The boss flees by balloon and he goes after in another. Cost: big; platforms that rise and sink (the cable cart is a start), the fall.
51. **The town under the dam** (grey morning, then flood). **Ordered by Robin, 2026-12-28** (Low Water, `docs/plan-two-levels.md`). First a dry valley town under a huge wooden dam. Halfway the gang blows the dam: the water climbs, and the same streets are played again over
    the roofs, by raft and by swimming. The boss waits on the church tower, the last dry place. Cost: middling to big; the water and the swimming exist, a level that rises does not.
52. **The ship in the desert** (hot noon, dunes). An old sailing ship lies stranded in the sand, far from any sea, and a gang lives in it: decks, masts, a hold full of loot. He can load and fire its
    cannons. The boss is a captain who still thinks he is at sea. Cost: middling; one big model, the cannon.
53. **The house in the storm** (night). A big old house on a hill, all lamps out. Lightning shows the rooms for a second, and he must remember where the men stood. A lamp helps him see and helps them see
    him. The boss puts out the lights. Cost: the cheapest here; the lamps that go out exist, the lightning is new.
54. **The hall of inventions** (evening, a great fair under a glass roof). Steam machines, a giant wheel, the first electric lights, a walking iron horse. He switches the machines on to crush, block or
    lift; the glass roof comes down when shot. The boss is an inventor inside his own machine. Cost: big; machines that work, glass overhead.

More weapons (Robin, 2026-12-27: "what interestinf could we add?"; 42, 43 and 45, dynamite, the lasso and the pair, are decided
and built). The rest are Wade, GD's, none decided:

44. **Fireworks rockets**, from the paper circus. Mouse 1 sends one, whistling, and it bursts in colours: it blinds the men near it and lights up a dark place. Mouse 2 sends
    all of them, and they go where they like. Cost: middling: the flight, the burst, men who see nothing for a while.
46. **A bow.** Silent and far, where the knife is silent and near. Mouse 2 a burning arrow, for lamps, hay and canvas. Cost: the draw of the string; fire, if it is to spread.
47. **The wanted men's own things.** Bring one down and what he fought with is yours: Rook's sabre, Shrike's mallet. Virgil, AD has modelled both. Cost: a swing for each hand,
    and a save of what he has.
- **One step too many** (Hank, SD, 2026-12-29): in the lower dungeon under All Souls, twice at most, when he stops walking, one more step is heard behind him, and nobody is there. The sounds are in the game already. For Robin.

## Decided (moved to the brief; kept here as a record)

- 2026-12-27: **dynamite in his own hand, a lasso, a pair of six-shooters** (ideas 42, 43, 45), and a lady's pistol and a heavy revolver of Robin's own. In the brief
  under "How it plays".
- 2026-12-26: **a train level** (idea 28). Robin: "Build a train level. A moving train that you are on. You need
  to progress all the way ti the front to take down the leader of the train." In the brief under "How it plays";
  built the same day as The Noon Train.
- 2026-12-24: horses at the rails (it stood here as an idea for an hour): ordered by Robin in Virgil, AD's chat,
  now in the brief under "How it plays", with its open question 14.

## Turned down (so it is not raised twice)

- 2026-12-26: **one open land** (idea 18). Robin: "Maybe its better with levels. Then its easier making different
  kinds of levels and goals." A "maybe": it comes back only if he raises it.
