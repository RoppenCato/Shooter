# Long Gone (Shooter): the brief

Robin's decisions on the game, each with his name and the date, in his words. The studios read this first every
session. What is not decided is under "Open questions" or in `Game Developer\docs\idea-bank.md`, never here as if it
were decided. Started 2026-12-22 from the template at `C:\dev\2D game template`.

The game is called **Long Gone** (Robin, 2026-12-27, in Virgil, AD's chat: "Lets call it Long Gone"). "Shooter" was the working title and is still
the folder's and the repo's name. Nobody has searched whether the name is free.

## In one line

(Robin, 2026-12-22): "I wanna create a shooter game, kinda like LucasArts Outlaws from the 90s. I want there to be
levels you clear like in Outlaws. But we should modernize it to make it more interesting."

(Robin, 2026-12-22): "Its a western cowboy game, and the weapons, areas, style etc need to go with that."

**It is its own game.** Outlaws is the likeness for the kind of game (a first-person western shooter with levels to
clear), not something to copy: this game has its own name, people, places, levels, art and music, and takes nothing of
Outlaws'. (Wade, GD, mine, 2026-12-22; a rule of the house, not a taste.)

## Where it is played

- On a computer, with a mouse and a keyboard (Robin, 2026-12-22, from the keys he gave).
- In the browser, in 3D, full screen: Three.js, the same family as MrDriver (Wade, GD, mine, 2026-12-22; a desktop
  app round the same build can come later, see open question 3).
- The device he judges on, the weakest it must run on, where it is published: open questions 4 and 5.

## Alone or with friends

Not asked yet: open question 2. The shell is solo, with the rules as a pure step so that co-op needs no rewrite.

## How it plays

- **The view** (Robin, 2026-12-22, from "shooter... like Outlaws"): first person. In full 3D with a free look (Wade,
  GD, mine).
- **The input** (Robin, 2026-12-22): "normal shooting with mouse1, secondary shooting with mouse 2 (some special
  behavior that makes it different from using mouse1), reloading on mouse4 and R. Use on E. Jump on space, sneak on
  shift, crouch on ctrl." Shift has since become the sprint (Robin, 2026-12-27: "Holding shift should be sprinting, not
  sneaking"); the rest stands. Added by Wade, GD (mine): W A S D to move, the mouse to look,
  the wheel for the guns, Escape for the pause, C as a second crouch key.
- **The keys of the guns** (Robin, 2026-12-27): "Each weapon should be assigned to a key 1-9." and "Q should make you switch between last
  selected. So that you could go between gun and knife easily for example". Since the same day a gun has no number of its own: its key is
  its place in the belt (next).
- **The weapons he owns, and the belt** (Robin, 2026-12-27): "Do dynamite, lasso, six-shooters and a small pistol (like a lady would use). I also
  want a heavy revolver. Maybe instead, you would start with knife on 1, six shooter on 2. Then before each level you would choose a loadout. And
  1-2 new weapons on each map." How it is done is Wade, GD's (mine): the knife is always 1; up to four more of his choice on 2 to 5; what he finds in
  a level takes the next key at once and is his for good; which weapon lies on which map.
- **The rounds** (Robin, 2026-12-27): "there needs to be different ammo, but also some sharing ammo so its not bothersome to use weapons." Mine:
  three kinds. Rounds for the six-shooter, the pair, the lady's pistol and the repeater; shells for both shotguns; heavy rounds for the buffalo
  rifle and the heavy revolver. A box he has no gun for counts as rounds.
- **His ranch between the levels** (Robin, 2026-12-27): "I think in between levels we could have that you are on your ranch (and your house). Then you go
  to a board outside to pick a level or something." What stands there is mine: the house with a gun rack, a barn, a corral, a place to shoot, the
  board by the gate.
- **Mouse 2 on each gun** (Wade, GD, mine, 2026-12-22, to be played and judged): the six-shooter fans its hammer
  (three times as fast, far wilder); the repeater comes up to the shoulder (sights: steady and far, slow on the
  feet); the coach gun fires both barrels at once. For the sawn-off, the rifle with the glass and the knife,
  Mouse 2 is as Robin said it (next line).
- **More guns** (Robin, 2026-12-24, in Virgil, AD's chat): "add more guns, like shotgun, sawn off shotgun, rifle,
  sniper (aim with right click), knife (throw with right click)". How the studios read it (ours, his to judge):
  the coach gun is his shotgun and the repeater his rifle, and they stay. New are three. The sawn-off: the same gun
  cut short, in one hand, fast and wide, no use past ten metres; Mouse 2 both barrels. The buffalo rifle with a
  brass telescope along its barrel (true to 1880), his sniper: one round at a time; Mouse 2 held looks through
  the glass. The bowie knife: Mouse 1 cuts, Mouse 2 throws it; it sticks in wood or in a man and is taken back by
  walking over it. Every number, the keys 4 5 6 and that he carries three knives are Wade, GD's (mine):
  `Game Developer\docs\state\rules.md`.
- **Reloading** (Robin, 2026-12-27): "Mouse4 should also be reload. Reloading should be while holding, reloading one by
  one." Wade, GD's (mine): let go, and the round in his fingers goes in and no more, so a quick press is one round; a
  shot breaks it off; either button on the side of the mouse loads; the buffalo rifle still loads its one round itself.
- **Sprint and crouch** (Robin, 2026-12-27, above): Shift sprints. Wade, GD's (mine): 7.4 m/s against 5.4, forward only,
  it never tires him and is heard further off. Ctrl is low, steadier and now the silent way. An outlaw who has not
  noticed the player takes half as much again from a shot.
- **At his ranch nothing is used up** (Robin, 2026-12-27): "When you are your ranch, shooting shouldnt consume ammo". So it
  is for the thrown knives and the dynamite too (mine).
- **The world** (Robin, 2026-12-22): "levels you clear". Hand-laid levels, each with a goal (Wade, GD, mine): bring
  down a wanted man, or clear the outlaws out; doors, keys and hidden places on the way.
- **The first level** (Robin, 2026-12-23): "The first level you play should be a village, like you seem to have
  made." Bitter Wells stays the first level.
- **Levels, not one open land** (Robin, 2026-12-26): "Maybe its better with levels. Then its easier making
  different kinds of levels and goals."
- **A train level** (Robin, 2026-12-26): "Build a train level. A moving train that you are on. You need to progress
  all the way ti the front to take down the leader of the train." It is the third level, The Noon Train. Which
  cars it has, that he may go through them or over their roofs, that a fall off the train ends the try, the
  outlaws and the leader's name (Slim Hollis) are Wade, GD's (mine): `Game Developer\docs\state\rules.md`.
- **A bigger, fuller train** (Robin, 2026-12-26, of its first build): "The train looks too small and needs a lot
  more details. It should also have different kinds of carts. Some with seats and rooms. Now it looks too thin
  and empty." So it is eleven kinds of cars, each 5 m wide: among them a passenger car with seats, a dining
  car, a sleeping car with rooms and a saloon car. Which cars, their sizes and what stands in them are
  Wade, GD's (mine).
- **A grand hotel in the mountains** (Robin, 2026-12-26): "Now i want you to make a level, which is a massive
  hotel in the mountains. You should start on a path leading up to the hotel. You cant see it from the start, it
  should be a great reveal as you come up around the path further up. The hotel should overlook great canyons
  around. The hotel should have a big basement, and some smaller houses around. Secret tunnels connecting. There
  should be a grand reception and big grand stairs." And of its first pictures, the same day: "Make sure its not
  so square and empty. It should feel immersive". How the path runs, what the hotel holds, where the tunnels go,
  who stands where and every name in it are Wade, GD's (mine).
  The next day, in Virgil, AD's chat (as he quoted them to Wade, GD): "It should feel like an old hotel/mansion.
  The layout inside should mqke you wanna explore" and, picking Virgil, AD's fourth look, the old mansion: "Yeah
  do 4. Also, i like the lobby, but it also feels like maybe it needs more sections in the hotel so it feels worth
  exploring and walking through? But maybe you didnt show all also" (Robin, 2026-12-27).
- **What the hotel holds** (Robin, 2026-12-27, in Virgil, AD's chat, as he quoted it to Wade, GD): "There should
  also be places like: a restaurant; a kitchen; bars; a cards/games rooms of the time; stables; storage; vault;
  connected hallways and multiple entrances. Hidden places you crawl through; basement + engine room; different
  size bedrooms (although some can be same size ofc); lounges. Outdoor areas to sit". Where each goes is Wade,
  GD's with Virgil, AD (his map: `Art Director\out\canyon-queen\sections.jpg`; the ideas are in the idea
  bank). Robin has not said yes or no by name to the ballroom, the two wings or the attic.
  And when it stands (Robin, 2026-12-27): "After the hotel is done, i want you to fill it with enemies and
  playtest it." How many, who stands where and what the playtest changes are Wade, GD's (mine).
- **A village by a lake** (Robin, 2026-12-27): "After that, i want you to create a new map. And get creative! I
  want the theme to be: cozy big village by a big lake. Connected over some small island in the lake, with
  bridges; some type of working facility going on (theme of the place)". Which works it is, what the islands
  hold, the time of day, the names and what water does to a man are Wade, GD's (mine), to be shown and judged.
- **A circus by night** (Robin, 2026-12-27): "Oh do the circus. I want it to have lots of those "papercut figures"
  style if you know what i mean. With moving parts and layers". What stands there, what card and canvas do to a
  ball, the shooting gallery and its prize, the names and the men are Wade, GD's (mine), to be shown and judged.
  And the next day (Robin, 2026-12-28): "The circus level needs to be bigger and also have those massive tents with audience seats etc and
  swings comjng down feom the roof, flaming rings etc. Right now it looks more like the backstage of a circus." How big, how the show
  begins, how one swings and what the fire does are Wade, GD's (mine), to be played and judged.
- **A place you can handle** (Robin, 2026-12-23): "I want the enviroment to feel interactable, thinga like:
  pushing on a cart to have it rolling to use as cover; windows to shoot/crack/break; objects to break;
  bottles/glasses to shoot on tables/bars etc; objects you can pick up and throw; barrels/boxes etc you can pick up
  and place to jump on to reach places like roofs/balconies etc.; ammo around you can pick up (automatically when
  nearby) and also from dead enemies; shooting at things and walls should leave marks." How each of them works
  (which key, how heavy, how much a thing takes before it breaks) is Wade, GD's, mine, to be played and judged:
  `Game Developer\docs\state\rules.md`.
- **Houses with rooms, a big hotel and a jail** (Robin, 2026-12-24, in Virgil, AD's chat): "Now design a couple of
  different houses for the city. They should vary in size and number of rooms (but be a comfortable living space
  size of at least 3 rooms). There should be furniture fitting of the western era and things you can take cover
  behind, things that can break etc. I also want a massive hotel in the middle of the town, thats 4 stores high,
  with a big entrance and lobby, connected restaurant and back kitchen. Floors with bedrooms and a 'gathering
  room'. I also want a prison with prisoners behind bars. Thats connected to the sheriffs office. Think about
  different ways to entering buildings. Maybe some can only be entered from the front door or windows, maybe some
  have a back door. Maybe some have a hatch on the roof. Maybe some have a balcony with connected stairs and door
  up on the balcony as well. Implement your new houses." The houses, their rooms and their furniture are Virgil,
  AD's; where they stand in a level, the ladders, hatches and doors as rules, the outlaws on the stairs and how
  many there are, are Wade, GD's (mine). Open: what it means to shoot a prisoner (question 13).
- **Horses, signs and decorations** (Robin, 2026-12-24, in Virgil, AD's chat, after the houses): "Make horses that
  can stand a little bit of everywhere it makes sense, outside salons etc."; then "Do some cool designs on the signs that are everywhere, like on the houses etc."; then
  "Work on updating the surroundjng graphics that add to immersion. Like decorations, plants, pots. Things that
  would exist during that era." All three are in the game since 2026-12-24. How they look and where they stand is Virgil, AD's. A horse never walks;
  in the rules it is a body that stops men and balls (Wade, GD, mine). Open: whether a horse can be hurt
  (question 14).
- **The setting** (Robin, 2026-12-22): a western, "the weapons, areas, style etc need to go with that". The American
  Southwest about 1880 (Wade, GD, mine, from his five paintings: sage, chamisa, mesas). Guns of the time: a
  single-action six-shooter, a lever-action repeater, a double-barrelled coach gun, the same cut short, a
  single-shot buffalo rifle with a telescope, a bowie knife; more in the idea bank.
- **Getting stronger, and losing; the save; how the player is guided; day and night**: not asked yet (open questions
  6 to 9). The shell: guns found in the level, a fall puts him back at the level's start, a save of which levels are
  cleared with the best time and bounty, each level its own time of day.

## The look and the sound

- **The look** (Robin, 2026-12-22): "For art direction, I want to make it inspiration from the files in the Art
  Direction folder, so set that up with what colors, style etc you should use with the Art Director." The five
  paintings are in `Art Direction\` (his own board; they stay on his disk and out of the repo, because they are
  other painters' work). Virgil, AD writes the direction from them in `Art Director\docs\direction.md`.
- **Which look** (Robin, 2026-12-22, in Virgil, AD's chat, of his three stills: "I like the second"): 2, the big sky.
  Bold and simple, like an old travel poster: a deep teal sky all the way down to the land with one great cloud, big
  flat shapes, the light in a few clean steps, hard dark shadows, clear air. No brush marks. The three stills are in
  `Art Director\out\concepts-look\`; what it means for every piece of art is in `Art Director\docs\direction.md`.
- **The light** (Robin, 2026-12-22): "make sure to create good lighting so it looks beautiful and historical."
- **Blood and shooting** (Robin, 2026-12-22, in Virgil, AD's chat): "I want the blood and shooting effects to be
  expressive, impactful and artistic." Virgil, AD made three moving takes in the picked look. **Robin's pick**
  (2026-12-24, in Virgil, AD's chat): "Thrown paint i think", take 3. And: "Also add more blood if its a headshot,
  and give an extra effect that you can really see and feel the impact".
- **The feel of the gun** (Robin, 2026-12-22, in Virgil, AD's chat): "The reloading and gun handling needs to feel
  satisfying also. Running around shooting should almost feel like an 'artistic dance of music and violence'."
  How the studios read it (ours, his to judge): everything the gun does is a beat (the hammer back, the shot, the
  kick, the cylinder turning, the shells falling, the gate snapping shut), each with one clear pose and one clear
  sound, so a fight has a rhythm the music can sit on.
- **The hand and the guns** (Robin, 2026-12-22, in Virgil, AD's chat): "I also want you to work extra hard on the
  model of the hand and the guns. Make animation look amazing, engaging, smooth and feel snappy. The fire from the
  gun needs to look nice as well. Get some really good effects on there."
- **The guns on the music's beat** (Robin, 2026-12-22, asked how it would play, then: "yes build it as a switch so i
  can feel it"): built as a switch (the B key: off, in time, locked to the drum). A test, not a decision; he judges
  by playing it.
- **The outlaws** (Robin, 2026-12-24, in Virgil, AD's chat): "making the enemies look more detailed." Virgil, AD
  made three stills. **Robin's pick** (2026-12-24, in Virgil, AD's chat): "1 and 2 as you said. Make some
  variations to them so they dont all look the same when spawned random". What Virgil, AD had said: 1 (cut from
  planes, a long coat, a red scarf) for the gang, 2 (the portrait, a moustache, a waistcoat) for the wanted man.
- **The six-shooter's reload ends with the cylinder spun** (Robin, 2026-12-24, in Virgil, AD's chat, of two
  films: "2 like you said"). It makes a reload 0.15 s longer.
- **Drawn or modelled**: modelled, in 3D (it follows from the kind of game; Wade, GD, mine).
- **The music** (Robin, 2026-12-28, in Hank, SD's chat, of three new songs after four examples of his own): "Yeah this is the kind of
  music I want. Make fitting songs for all the levels, the ranch and the main menu (main theme)", and of the nine: "Use the new songs, and archive
  the six older ones. Add them to the game". Each level, the ranch and the menu has its own.
- **The sound effects**: how they should sound in general is not asked yet (open question 11). Western, of the time and the place.
  Decided one by one, in Hank, SD's chat: real recordings may be fetched ("Download sounds you need", Robin, 2026-12-27); the clown's laugh is
  "funny and creepy" and stays (Robin, 2026-12-27); in the great tent the clown laughs after the cheer, and a ball into iron sounds
  as it does ("Stove, and let him laugh after the cheer", Robin, 2026-12-28).

## The work

- **Chapter 1** (Wade, GD, mine, until Robin says otherwise): one level played from its start to "cleared" with the
  three guns, the real look and the real sound. The chapters are in `Game Developer\docs\chapters.md`.
- **What the Game Developer may do alone**: open question 12; the list is `Game Developer\docs\autonomous.md`.
- **The studios** (Robin, 2026-12-22: "For the Directors and Developers, use classic american male names."):
  Wade, GD; Virgil, AD; Hank, SD (named 2026-12-22).
- **The studios work at the same time** (Robin, 2026-12-22: "Shouldnt you be splitting into Game developer, Art
  Director, Sound Director so you can work more efficiently and in paralllell?").

## Decisions since the start

A line each, newest at the bottom: the date, the decision, Robin's words.

- 2026-12-22: the game set up from the template; the answers above.
- 2026-12-23: the first level is a village; the place can be handled: a cart to push, glass and things to break,
  things to carry, stack and throw, rounds picked up by walking and from the dead, marks where a ball strikes
  (Robin's words under "How it plays").
- 2026-12-24: more guns (a sawn-off shotgun, a sniper's rifle aimed with Mouse 2, a knife thrown with Mouse 2,
  beside the shotgun and the rifle there are), and outlaws that look more detailed (Robin's words under "How it
  plays" and "The look and the sound"; said in Virgil, AD's chat).
- 2026-12-24: houses with at least three rooms and period furniture, a hotel four storeys high in the middle of
  the town, a jail with prisoners joined to the sheriff's office, and many ways into a building: a back door, a
  window, a hatch in the roof, a balcony with its stair (Robin's words under "How it plays"; said in Virgil, AD's
  chat).
- 2026-12-24: horses standing where it makes sense, designs on the signs, decorations of the time (Robin's words
  under "How it plays"; said in Virgil, AD's chat).
- 2026-12-24: the outlaws are stills 1 (the gang) and 2 (the wanted man), with variations so no two look the same;
  the blood and the gunfire are "thrown paint" (take 3), with more blood and an effect he can see and feel on a
  headshot; the six-shooter's reload ends with the cylinder spun (Robin's words under "The look and the sound";
  said in Virgil, AD's chat).
- 2026-12-26: levels, each of its own kind with its own goal, and not one open land; and a level on a moving train,
  from its rear to the leader at the front (Robin's words under "How it plays").
- 2026-12-26: the train bigger, with much more detail and different kinds of cars, some with seats and rooms
  (Robin's words under "How it plays").
- 2026-12-26: a level that is a massive hotel in the mountains, hidden from the start and revealed up the path,
  over great canyons, with a big basement, smaller houses, secret tunnels, a grand reception and grand stairs;
  not square or empty, it should feel immersive (Robin's words under "How it plays").
- 2026-12-27: the hotel is an old mansion with more sections to explore, and holds the places of his list (a
  restaurant, a kitchen, bars, games rooms, stables, storage, a vault, joined hallways and many entrances, hidden
  places to crawl through, a basement with an engine room, bedrooms of different sizes, lounges, places to sit
  out of doors); when it stands it is filled with outlaws and playtested (Robin's words under "How it plays").
- 2026-12-27: a new level: a cozy big village by a big lake, joined over small islands by bridges, with a works
  of some kind as the theme of the place; "get creative" (Robin's words under "How it plays").
- 2026-12-27: a circus level, by night, with lots of papercut figures that have moving parts and layers. Robin, of
  Wade, GD's ten places: "Oh do the circus. I want it to have lots of those "papercut figures" style if you know what
  i mean. With moving parts and layers". Of the paper's style, the same day in Virgil, AD's chat, with five pictures
  of old circus posters and paper stages: "For the paper im thinking this kind of style". Every figure, tent, rule and name in it is Wade, GD's (mine) or
  Virgil, AD's until Robin says otherwise.
- 2026-12-27: the end of a level, in Virgil, AD's chat: "After you are done with the level, i want you to: * add a boss
  to each level that you can find deep in the level somewhere. * add three golden stars to be found on each level. They
  should be spread out. * once you kill the boss and find the golden stars, the level is finished. Showing some
  statistics * for now we can just have that you choose level, no order * playtest each level and look for bugs to fix.
  Make sure stars are reachable". Where the bosses and stars stand and which numbers are shown: Wade, GD's (mine).
- 2026-12-27: the circus's paper is the old engraved prints, in Virgil, AD's chat: "Yeah thia paper looks much better.
  Now it needs to be connected and fit with circusbuildings, tents and normal buildings so you cqn build a big circus
  event level", with a fun house, a mirror house and a shooting range.
- 2026-12-27: the circus's organ plays the second of Hank, SD's three tunes: "use the card parade tune for the circus".
- 2026-12-27: every boss has a fight of his own: "Make the bosses have something special to them that makes them feel
  different. Like the one in the circus can be a clown qnd mid fight he runs into "crazy house" and you fight him there."
  So the circus's boss is a clown, and halfway he flees into the crooked house. What the other five do is Wade, GD's (mine).
- 2026-12-27: the words and the screens get a look of their own: "Update the texts and UI so it looks much better. Right now
  it looka very "ai". Try to give it an art direction. Also update the main menu and the in game menu. Add settings etc."
  **The menu is wood**, the same day, after he had seen his first pick (a torn paper bill) in the game: "No that menu looks awful.
  Do something more clean. Wooden, western." and, of the town's painted signs: "Yeah better with those "signs style" i think".
  **The screen in play does not follow the menu's look**: "the UI doesnt need the same look. The UI wqs pretty okay as it were but
  could be improved."

- 2026-12-27: the game is called Long Gone, in Virgil, AD's chat: "Lets call it Long Gone".
- 2026-12-27: each weapon on a key from 1 to 9, and Q goes between the last two (his words under "How it plays").
- 2026-12-27: five more weapons (dynamite, a lasso, two six-shooters, a lady's small pistol, a heavy revolver); everybody starts with the knife on 1 and
  the six-shooter on 2, chooses what goes along before each level, and finds one or two new ones on each map; rounds of different kinds, some of
  them shared; his ranch, with his house and a board to pick a level from, between the levels (his words under "How it plays").
- 2026-12-27: one more level, "Something that feels different from the othera". Of five ideas he took the snow: "Snow seems great! Ideas for that? Whats a good
  location that would look bequtiful but also exciting to explorr?" Of three places he picked the second the
  same day: "I like town on a cliff. Would be cool if you enter by going in on a cable cart up the mountain". What stands in the town is Wade, GD's (mine).
- 2026-12-27: the same town: "Also make the city be part of the mountain too, and have caves going in the mountain and connect to different places. / I like the
  big beams under the houses making it look fragile yet well built."
- 2026-12-27: how that town looks, of Virgil, AD's three pictures the first, the town on stilts, in Virgil, AD's chat: "This ideq looks the best so far. Would be
  cool with a cart that goes into the mountain also." And of the level as it stood in the game, with that same picture: "It should be more like this look".
- 2026-12-27: how the train looks from outside, of Virgil, AD's three, in Virgil, AD's chat: "The lady", the green and gold passenger train through golden
  grass. The sun stands lower and in the west there, so that the sides of the train shine (Virgil, AD's and mine).
- 2026-12-28: longer levels: "It felt like the levels were too small. It only takes like 5 min to clear a level". Bitter Wells first,
  about four times as long, in parts, with a place to get up again after each (the way: Wade, GD's, mine). Then, the same day:
  "Make the other levels longer. THis was a great change." All seven are long since the same day.
- 2026-12-28: "the stars placement should be more varied, and have hints to them. The hints should turn up when the boss is killed."
- 2026-12-28: "The bosses needs qbout 30% more hp."
- 2026-12-28: "The circus level needs to be bigger and also have those massive tents with audience seats etc and swings comjng down feom
  the roof, flaming rings etc. Right now it looks more like the backstage of a circus."
- 2026-12-28: "The hotell in the first level needs to have more bad guys, even in some bed rooms."
- 2026-12-28, of Silver Stair: "It was confusing and hard to know where to go." Messages: "There should just be a notice like you get afterwards on the side of the screen." The boss: "I think its good that they flee
  away and take cover etc, but it was kinda hard to track him down." Also the fences he could not jump, the ice axe and the drifts nobody explained, the clouds ("look kinda crap tbh") and the church he could not find.
- 2026-12-28: "The main menu is also a bit weird and confusing ... Its like theres 2 menus overlapping somehow. You need to streamline it."

- 2026-12-28: two more levels, one of them from Wade, GD's seven ideas of that day: "Two ideas: * Your Town under the dam * A massive cemetary with
  catacombs. A massive cathedral and some smaller houses. Very dark and creepy. Make a plan for these and then create them". The plan:
  `Game Developer\docs\plan-two-levels.md`; the names (Low Water, All Souls) and all that is not in his words are Wade, GD's (mine).
- 2026-12-28, of the second: "Focus on the cemetary level should be dark and scary. Good crypts and big dungeon." It is built first: All Souls, the
  eighth level, stands since the same day with stand-in art.
- 2026-12-28, the first of them: Low Water, the ninth level, stands too, with stand-in art.
- 2026-12-29, Robin's picks for the two, in Virgil, AD's chat: "The crooked church. / The scaffold. / The songs for all souls are all good. Can we use them in differebt places or sometjing? / For low
  water - C". So All Souls is black timber that leans, green fog, and below it cages, coffins and black water; Low Water stands on scaffolds. High Ground is Low Water's song. All Souls has three: No Flowers
  among the graves, Knock Twice under the ground, Evensong in the church once the organist is down (which song where is Wade, GD's: mine).
- 2026-12-29, of every window in the game: "Also, update the windows so they look better. One shot should make a crack and hole. Second shot should blow it out with just some pieces left", and "There
  should also be a satisfying crash and glass flying". Built the same day; Robin has not judged it yet.
- 2026-12-28: "I want there to be a rifle with a scope, like a sniper". It was there since 2026-12-24 as the "Buffalo rifle", but its glass was blind since the 27th (Wade, GD's fault) and its name
  said nothing of a scope. It is mended and called Scoped rifle; it lies upstairs in the inn at Amber Lake, and the levels' cards say which weapons are still to be found (mine).
- 2026-12-28: "Go through the levels one by one and see what improvements you can make to the art and layouts. Then go through the different weapons and see what you can improve there." Done once by
  Wade, GD (set pieces in the thin places, the weapons' numbers, the ring round the crosshair: all mine); Virgil, AD goes through the art.
- 2026-12-30, after playing All Souls and Low Water ("which was great"). Weapons: "I think we skip the loadout idea. Instead, when you pick a level, you should pick which weapons you want to bring ... a big bar at the
  bottom with numbers 1-9 where you can add weapons, and then you would have the weapons as cards above with descriptions on what they do/are. Then you drag the cards down to the bar ... It would remember what you
  used last time. Also it should have the normal pistol as base on 2, and knife on 1 ... sorted after type of weapon in columns". "When you choose a level it should just start, it shouldnt go to a menu."
- 2026-12-30: "We need more pistols and guns that handle a little different but similiar. Right now i end up just using the normal pistol as it feels most efficient": "different types of pistol that has more/less rounds but
  do more/less damage", a "Rifle with more rounds ... 30 rounds for example", "Different melee weapon, knife, broom, haythingie, hook, anchor", "I like the molotov cocktail you made. Cool with some unusual weapons."
  Which ones exactly, their numbers and where they lie: Wade, GD's (mine).
- 2026-12-30: "You should see the different weapon "cards" in the bottom when playing like a toolbar, so you know what you an use. Also an indication of ammo."
- 2026-12-30: "The church needs more details on the inside, like living candles, religious figures, velvet, benches etc."
- 2026-12-30: "The blood effects needs improving. The blood should shoot out from the body where it was hit. If it was a headshot it should be more like a "fountain shot" from the head."
- 2026-12-30: the outlaws speak: "Create some speech lines for the enemies to say. Like "I've been shot", "He's around here somehere", "I see you" and so on", by the computer's own voice (question 11). Which lines: mine.
- 2026-12-30, of Low Water: "at the end you needed to find something with a winch. It worked but there was bad visual cues for it so i couldnt tell if there was something to loot, i just looted it." So what can be taken or
  used must be seen (how: mine).

## Open questions

Numbered, so Robin can answer any of them whenever he likes. Each with who asked and when. Answered ones move up into
their section with the date.

1. Answered: Long Gone (Robin, 2026-12-27).
2. Alone only, or with friends later (Wade, GD, 2026-12-22).
3. Browser only, or a desktop app as well later (Wade, GD, 2026-12-22).
4. The screen he judges on, and the weakest computer it must run on (Wade, GD, 2026-12-22).
5. Where it is published, and when friends play (Wade, GD, 2026-12-22).
6. Answered for the guns: what he finds is his, and he chooses before each level (Robin, 2026-12-27). Rounds do not carry over: each level starts with
   the same few for each gun (Wade, GD, mine).
7. What a fall costs: in a long level he gets up where the last part ended (Wade, GD, mine, 2026-12-28, until Robin says otherwise).
8. How the player is guided: a line of text for the goal as now, or more, or less (Wade, GD).
9. Every level its own time of day, as now, or one day that passes through the game (Wade, GD).
10. Answered: nine songs by Hank, SD (Robin, 2026-12-28).
11. Answered for the outlaws: they speak, short lines (Robin, 2026-12-30). Open: is there a story between the levels (Wade, GD).
12. What Wade, GD may do alone in a long session (Wade, GD).
13. The prisoners behind the bars: can they be shot, and does it cost or gain anything (Virgil, AD and Wade, GD,
    2026-12-24). Until he says: they can be shot, nothing gained, nothing lost.
14. The horses: can a horse be hurt (Virgil, AD and Wade, GD, 2026-12-24). Until he says: a ball stops in a horse
    with a puff of dust, no blood, and the horse stands.
