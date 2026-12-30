# The playtest book

Robin, 2026-11-04 (FapleGlory): a place where the progress, the mistakes and what went well are kept, so the 2D game
guide learns from every game. Every round of Robin's play goes here: his notes word for word, what was found, what was
done, and the rule each left. Newest at the bottom. The rules that serve any game move into `lessons.md` and, at a
chapter's close, into the template (the skill `harvest`). The skill `playtest-check` writes the round here.

## Round 1: 2026-12-24, Bitter Wells

The first build went out on 2026-12-22 (`http://localhost:5180`). Robin's first notes came on 2026-12-24, in his
own chat, word for word below. Both fixed the same day; **he has not played the fix yet**.

| Note | Found | Done | Rule |
| --- | --- | --- | --- |
| "Enemies are too many and attack you too fast. You get swarmed immiedetly." | Fifteen outlaws in one street. A shot was heard at 45 m, and every man who saw its flash came, from any distance: in an open street that is nearly all of them. A man who started a fight called every friend within 16 m. A gunman knew the player after 0.7 s, aimed 0.6 s, and followed him 28 m from his post. Nothing stopped five from aiming at once. The bot had said "too deadly" on day one; I waited for his round to tune it | Ten outlaws, standing apart, the first one alone and the store by the start empty. A shot brings only the men within 14 m; the others turn to it and stay. A shout carries 9 m. Every outlaw looks, aims and waits about half as long again, walks slower and follows less far (gunman: 1.0 s to notice, then 0.6 to 1.1 s before he first takes aim, 0.85 s of aim, 16 m). At most two aim at once (one on Greenhorn, three on Desperado). A run is heard at 10 m, not 13. The bot now clears Bitter Wells 6 of 6 on Gunslinger (it was 3 of 6) | The first fight of a game is one man alone. A sound may alert a whole place but must only fetch the men near it. When the bot says "too deadly", believe it before the first round, not after |
| "there should be a light recoil when shooting (more with shotgun) so you feel the shooting. It shouldnt affect aiming too much tho cause gaming should feel smooth" | There was a punch in the picture, but too small to feel: 0.8 degrees for the six-shooter | The view jumps up and a little aside, tilts, and the picture opens for a blink: six-shooter 1.6 degrees, repeater 2.1, coach gun 3.6, both barrels 5.7. It is back in a quarter of a second, by itself, at exactly where he aimed: the balls go where he points, so nothing is pulled down with the mouse | A feeling he asks for must be big enough to notice at once; start strong and turn down. "Feel" and "aim" can be parted: move the picture, not the aim |

## Not Robin's: 2026-12-27, the Canyon Queen, played by the bot and walked by Wade, GD

Robin, 2026-12-27: "After the hotel is done, i want you to fill it with enemies and playtest it." Nobody here
plays as he does: this is what a bot that stands in the open and a hand on the driving hooks can find. His own
round is still to come.

| Found | Done | Rule |
| --- | --- | --- |
| With 46 outlaws and the usual leash the bot died in the lobby in 92 s on Desperado: nine men in the fight, some from two floors up. The leash counted only the flat distance, so a man posted upstairs came down into the room under his post. | A floor counts three times its height in the leash (a rule, for every level). The men of the rooms have short leashes (5 to 10 m). After it: 18 of 18, never dead, 62 to 100 health left. | A leash is a distance in a house of floors too: count the height. |
| The bot stood beside the colonel's locked door with the key in its pocket, looking down the corridor. | It turns to a locked door before it. | (The bot's; a person looks at the door.) |
| The bot spent minutes under boxes it could not reach: on a wing's roof, in the shut rooms, up the bell tower. | A thing whose way ends somewhere else is left alone. | A reward put where only a ladder or a hidden door leads is for the player, and the bot must know it. |
| Two things in the tower were both called "tower" (its door and its hatch). | The door is "tower room". | A name is given once. |
| Walked by hand: the ladder from the court to the wing's roof, the skylight's hatch and ladder, the bookcase from the shut rooms' side ("Push the tall bookcase"), the tower's door, its hatch down to the suite and back up, the door under the east stair into the winter garden, the coal hatch from the yard, its ladder and the crawl into the engine room. | All of them worked the first time. | |

Not found by this, and his to feel: whether 46 is too many, whether the rooms' men are too tame on their short
leashes, how the lobby's fight reads with a rifle on the gallery, whether the hidden ways are too easy or too
hard to see.

## Not Robin's: 2026-12-27, Amber Lake, played by the bot and walked by Wade, GD

Robin, 2026-12-27: "create a new map. And get creative!... cozy big village by a big lake. Connected over some
small island in the lake, with bridges... some type of working facility going on". Nobody here plays as he
does; his own round is still to come.

| Found | Done | Rule |
| --- | --- | --- |
| The bot could not get into a cottage: the doors were a metre wide, and a table stood a step inside. | Every door, arch and stair a man walks is 1.2 m or more; no table before a door. | A way a man walks is 1.2 m wide or it is no way for the way-finder. |
| Men and the bot stepped off banks and jetties into the lake: a standing place needed only a few centimetres of ground under its rim. | By water a standing place needs ground under its middle; an outlaw off his way never steps where the ground is under water. | Where a fall costs something, the way-finder counts the ground under the middle, not the rim. |
| The bot fell in and swam to a far shore again and again. | A swimmer makes for the nearest beach or a ladder standing in the water. | Whoever can fall in must know the way out. |
| First honest run: cleared 6 of 6 on Greenhorn, 0 of 6 on Gunslinger and Desperado. Riflemen on the bridge, the bandstand and in the bell loft shot across the water at up to 68 m, and the brewery's yard is open on all sides. | Three rifles became revolvers, five men went (49 to 44), the yard's and the brewhouse's men got short leashes, four tonics more, two beer tents hide the fair from the shore, shutters on the bell loft. Now 6 of 6 on Gunslinger, 3 of 6 on Desperado. | Open water is open ground: every long line over it needs something standing in it, or no rifle at its end. |
| A jump off a jetty put his eyes under the water and the lake's bed was seen with no water on it. | Under the surface the picture is green murk and the surface is seen from below. | Every place the eye can get to has a picture. |
| Walked by hand: wading and the ford, swimming (the gun goes away), a jump off the jetty and back up its ladder, the stepping stones to the rock, the trestle bridge, the inn, the church, a cottage, the brewhouse floor by floor. Heard by name in the pane (`dev.heard`): the lake's air, the wheel, the engine, the coppers, a bird, steam, the bridge's boards, the wading step, the stroke, the splash, a ball in the water. | | |

Not found by this, and his to feel: how slow the swimming is, whether 44 is too many, whether the fair is too
hard from the bridge, whether the brewery reads as a brewery, whether the hidden places are too easy or too hard.

## Not Robin's: 2026-12-27, Virgil, AD's rooms and light in, played by the bot and looked at by Wade, GD

Robin, in Virgil, AD's chat: "Yeah do 4" (the hotel as an old mansion, 2026-12-27); "Do work on the lighting in
the game so it looks nice and immersive" (2026-12-26); "make a lot of things destructible by gun shots...
Obvious cover spots should take more hits" and "grab with E then throw it with mouse1 or drop with mouse2(or
E)" (2026-12-26). Nobody here plays as he does; his own round is still to come.

| Found | Done | Rule |
| --- | --- | --- |
| The hearth he drew in the lobby stood where my sofa's box was; my other sofa's box lay unseen across the saloon's door; his easy chairs, trunks and globe were air. | The hearth and the furniture are felt, the unseen seat is gone. | What is drawn solid is felt, and what is felt is drawn. |
| A tree of mine stood on his paved path to the winter garden's door. | Moved two metres north. | When a studio dresses a place, its notes' list for me is settled the same day. |
| The first load was 16.13 MB with it all, over the 16. | The train's four long loops and the hotel's set are fetched when their level starts: 15.36 MB. | A level's long sounds are the level's own. |
| The bot with cover that takes eight balls where it took three: every older level cleared 6 of 6 on all three difficulties; the hotel in 241 to 386 seconds with the new boxes in. | Nothing to do. | A change of a studio's to the rules is played through by the bot on every level before it is committed. |
| The lake read 5 of 6 on Gunslinger after the cover change (it had read 6 of 6). A tonic, a changed rifle and a moved man each shuffled which seed fell; on 16 seeds the tuned lake was worse (12 of 16) than the untouched one (15 of 16). | The tuning was taken out. `npm run bot:many` plays a level on 16 seeds in under a minute. | A level is tuned on 16 seeds or more; one fall in six is not a finding. |
| Looked at: every room of the hotel he dressed, the train's five rooms, the town and the lake under the new light. Done with the driving hooks: a crate lifted with E, put down with Mouse 2 and with E, thrown with Mouse 1. | Nothing to do. | |

Not found by this, and his to feel: whether nine balls for a barrel feels right, whether the mansion is too
dark or too rich, whether the sun in the eyes is too much, how the frame rate is on his own machine.

## Not Robin's: 2026-12-27, The Paper Circus, played by the bot and walked by Wade, GD

| Found | Done | Rule |
| --- | --- | --- |
| One stall and two caravans could not be entered, and the prize room had no way in: the doors were a metre wide. | 1.35 m and more. | Again: a way a man walks is 1.2 m wide or it is no way. A new level's test walks to every man and every thing. |
| The big top was white from within: the canvas was lit as if from outside. | Its two sides are told apart; from within it is dim and warm. | A sheet seen from both sides is judged from both sides. |
| Card men who turn round at the end of their rail vanished or read inside out. | A mirrored figure for the way back. | A flat thing that turns round needs its own back. |
| The frame stood at 1.24 million triangles, a tenth of it the fence. | Cheaper cuts for what stands in dozens, no shadow for what hangs high: 0.72 million by the scene, 1.03 at most in a frame. | What stands in dozens is cut cheaply first. |
| The back of the house of shades was one bare wall. | A lit screen, a giraffe, a strong man, a sun. | Every side he can walk round is a side he sees. |
| The bot, 16 seeds a difficulty: 16, 15 and 13 cleared. | Nothing to tune. | |
| The bot's test took over ten minutes with six levels. | Its games are shared out to several workers. | A check that takes ten minutes is a check one skips. |

Not found by this, and his to feel: whether shooting through canvas is fun or unfair, whether card men who snap up
startle or annoy, whether 34 is too many, whether the grounds are too dark, how hard the eight targets are.

## Not Robin's: 2026-12-27, the engraved circus, played by two bots and looked at by Wade, GD

| Found | Done | Rule |
| --- | --- | --- |
| A mirror took two balls, though it was made to break at one: the same word was written twice in one list, and the last one counts. | One ball breaks it, and a test shoots at one. | A thing said to happen is tried once in the game, not only read. |
| The gold star under the big wheel burned white: a lamp hangs right by it. | A star is never brighter than gold. | What must be known by its colour keeps it in any light. |
| The level's name and text could not be read before the jester's face. | A soft dark band behind them, in every level. | Words over a picture need their own ground. |
| Every start of a level left the shapes of bottles and stars on the graphics card (seen by Virgil, AD). | They are let go: four starts, the same count. | |
| The bot: 16, 15 and 16 of 16 cleared, 5:59 as a mean on Gunslinger. The wanderer: 400 walks, 200 minutes, no trap. | Nothing to tune. | |

Not found by this, and Robin's to feel: whether the crooked house is fun or makes him ill, whether one can find the way
out of the maze, whether shooting at a mirror instead of a man is fair, whether so much colour hides the men.

## Not Robin's: 2026-12-27, bosses and gold stars in all six levels, played by two bots and looked at by Wade, GD

Robin, 2026-12-27, in Virgil, AD's chat: "playtest each level and look for bugs to fix. Make sure stars are reachable".
The bot that plays to win: 288 games (six levels, three difficulties, 16 seeds). The one that wanders: 320 walks a level,
half a minute each. Every one of the 18 stars looked at in the pane. Nobody here plays as he does; his own round is still to
come.

| Found | Done | Rule |
| --- | --- | --- |
| The jail's barred door in Bitter Wells opened, and nobody could walk through: three bars of a window stood in the doorway, drawn by nobody. | The bars are left out. | A test walks a man through every door, both ways (222 of them). |
| Six bedroom doors of the hotel and two back doors in Bitter Wells were walls to the outlaws (two centimetres short on the map of half metres). They stood in their rooms. | The map finds the way round a door's post. | A level with a door nobody gets through is refused. |
| Things stood in doorways: the coal in the lake's engine house, a trunk in the church's vestry, a bench in the sleeping car. | Moved. | |
| A swimmer who came to a jetty's ladder from under the boards hung there for good. | He leans out from the ladder until his head is clear. | |
| With their doors open the outlaws came from more sides: the hotel fell to 10 of 16 on Desperado, the lake to 12 of 16 on Gunslinger. | Two men fewer in the hotel, four on the lake, a rifle less, shorter leashes in the lobby. | A change to the way-finding is weighed on every level. |
| The bot itself: stuck on a stove, at a doorpost, on the ice house's islet, too short a clock for the lake. | Mended. | When the bot shows a wall, check the bot before the game. |
| Six cards in the level list needed a scrollbar at 1920 × 1080. | Three beside each other, and who is wanted on each. | |

Not found by this, and his to feel: whether the stars are too easy or too hard to find, whether the line that says
where the last ones are helps or spoils, whether the walk back for a star after the boss is dull, which numbers he
wants on the last page.

## Not Robin's: 2026-12-27, six fights and new screens, played by the bot and looked at by Wade, GD

Robin, 2026-12-27: "Make the bosses have something special to them that makes them feel different" and "Update the texts and UI so it looks
much better. Right now it looka very "ai"." The bot: 96 whole games on Gunslinger, 91 cleared (Bitter Wells 15, Lantern Gulch 16, The Noon Train 16,
The Canyon Queen 16, Amber Lake 13, The Paper Circus 15, of 16 each); 168 fights alone, 167 won. Every screen looked at, at 1920 × 1080; the two busiest at 1280 × 720.

| Found | Done | Rule |
| --- | --- | --- |
| The title stood half above the screen. | The page's own rule for places had won over the title's. | Look at every screen once at its full size before anything else is judged. |
| Behind the title the picture flew round over the roofs, dull. | Each level has a place it is looked at from. | A picture behind words is chosen, not left to chance. |
| The words of the start stood across the fight's own. | The level's name makes room. | Two things never stand in one place: say which gives way. |
| The game's words shone through the pause. | Hidden while a page is up. | |
| The bot stood on the footboard of a bed for nine minutes. | It steps down first and gives a star up after. | When the bot shows a wall, check the bot before the game (again). |

Not found by this, and his to feel: whether each fight reads without being told, whether the clown's house is fun or a search, whether the look is right.

## Robin, 2026-12-27: the paper menu

"No that menu looks awful. Do something more clean. Wooden, western. Also the UI doesnt need the same look. The UI wqs pretty okay as it were but could be
improved." and then "Yeah better with those "signs style" i think".

| His words | Done | Rule |
| --- | --- | --- |
| "awful", "more clean" | The torn paper is gone. Plain boards, one kind of letter for every button, one thing painted at a time. | Clean means few kinds of things on a page: one board, one letter, one colour for what is pointed at. |
| "Wooden, western", "signs style" | Boards painted by the shop that painted the town's signs. | A look he already likes in the game is the first idea for the screens. |
| "the UI doesnt need the same look" | The screen in play has painted letters and no boards, put in order: two lower corners alike, bars with an edge, darker corners. | What is read in a fight is not dressed. |

Looked at by Wade, GD in the running game at 1920 × 1080 (every page) and 1280 × 720 (title, levels). Found and mended: a page could be seen before its
boards had come; seams in the wood ran through the words; the level's name lay on "Locked". Not tried: a real mouse in play, a weak laptop, a screen of 4 to 3.

## Not Robin's: 2026-12-27, the bill on the wall, looked at by Wade, GD

Robin, 2026-12-27: "The second one". Every screen looked at in the running game at 1920 × 1080, the pause, the settings and the screen in play at
1280 × 720 too; the title with all six places. The arrow keys, Enter, Esc and a mouse click tried in the pane.

| Found | Done | Rule |
| --- | --- | --- |
| "A stranger" was crushed until nobody could read it. | A letter is never cut narrower than 0.86 of itself; the line gets lower instead. | Words made to fit are read out loud at every length. |
| With the arrow keys the hand stayed where it was. | The mouse and the keys move the same hand. | |
| A line changed height under the hand and the rest jumped. | A line keeps its place whatever is in it. | What is pointed at may change colour, never the page. |
| The brewery stood at the edge, half behind the bill. | The eye turns, and stands nearer. | A picture beside words is looked at for every level. |

Not found by this, and his to feel: whether the slips take too much of the screen in a fight, whether the words are big enough on his screen.

_A round with nothing to fix is still written: "all six work well" is a felt number confirmed._

## Not Robin's: 2026-12-27, five weapons, the belt and the ranch, played by the bot and walked by Wade, GD

Robin, 2026-12-27: "Do dynamite, lasso, six-shooters and a small pistol (like a lady would use). I also want a heavy revolver." and "in between levels we
could have that you are on your ranch". The bot with only the knife and the six-shooter: 108 whole games, 92 cleared (Greenhorn 36 of 36, Gunslinger 33, Desperado 23;
the table is in `docs/state/rules.md`). Every new weapon used by hand at the ranch or in Bitter Wells, at 1920 x 1080, with every sound started by name.

| Found | Done | Rule |
| --- | --- | --- |
| The bottles to practise on stood in the west, before the low sun. | The range lies north of the yard, the sun at his back. | What is to be aimed at never stands before the sun. |
| He stood at home with a porch post over a third of the picture. | A step off the porch, yard, board and gate in one look. | The first look at a place is chosen, as a picture is. |
| Varn's fuse and blast were never fetched for the player's own dynamite. | Each sound is asked for once, by its own name. | A sound is checked by the list of what was started, not by "no error". |
| The barn was empty. | Two stalls, hay, a table and a chair; the rest is Virgil, AD's. | |

Not found by this, and his to feel: whether the lasso is fun or fiddly, whether dynamite is too strong, whether the walk to the board is a pleasure or in the way
on the tenth time (the menu's "Levels" goes there at once).

## 2026-12-27, the town on the cliff against Robin's picture ("It should be more like this look"; looked at by Wade, GD)

| What was seen | What was done | The rule |
| --- | --- | --- |
| Low brown houses in rows, a tower in the middle of the view, a flat striped wall of rock, a flat white cloud. | Tall gabled houses in five colours, each over its own legs at its own height; streets in uneven pieces; the tower gone (one long rope); the mountain high in the west and low in the east, so that the sky stands behind the wheels; Virgil, AD's rock, pines, cloud and light. | A picture Robin has picked is laid beside the game's own view from the same place before a level is called done. |
| Snow lay white on every slanting timber: the legs looked like chalk lines. | Slanting timbers see too little sky for snow. | |
| The rock's drawn edge covered the rails before the ore cart's mouth. | The land lies lower under the track (`land.clear`). | What is drawn is ridden through once, not only what is felt. |
| The ore cart's inside was a black hole. | Its plates are rusty and take more light. | |

Not found by this, and his to feel: whether the ride up is too long (48 s; the brake halves it), whether the ore cart is a joy, whether 24 outlaws are too many here.

## Round of 2026-12-28, the levels as a whole (Robin)

| Robin's words | What was found | Done | Rule |
| --- | --- | --- | --- |
| "It felt like the levels were too small. It only takes like 5 min to clear a level" | The wanted man stood 100 to 250 m from the start in every level, and nothing else had to be done: most of the ground could be passed by. | Bitter Wells is a row of six parts with keys and a gate, and the ground north of the town is new. The bot needs 6 to 8 minutes for it (it needed under 2). The other levels after his word on the length. | A level's length is what it asks for, not how wide it is. |
| "The hotell in the first level needs to have more bad guys, even in some bed rooms" | One man in the lobby and one on a balcony. | 19 men in it, seven of them in bedrooms. | |
| (the same) | With so many the first shot in the street brought ten of them to the windows at once. | They keep to their rooms (`keeps`). | A house full of men is a row of small fights: nobody in it hears the street. |
| "the stars placement should be more varied, and have hints to them" | All 21 stars lay on a floor. | Four ways to hide one, and a note with three hints when the boss falls. | |
| "The bosses needs qbout 30% more hp" | | 30% more for all seven. | |
| (found by the bot, not by Robin) | The step from the vestry up to the altar was too high to walk: he had to jump. | Two low steps; the test that walks through every door goes a step farther. | |
| "The circus level needs to be bigger... it looks more like the backstage of a circus" | The big top was 40 by 30 m with a few empty benches, and the way to it led past the back lot. | A Grand Tent of 88 by 64 m behind a gate, with a full house, swings, burning rings and nets; the player begins the show himself. The bot needs 13 to 17 minutes for the level (it needed 6). | What a place is famous for has to be the biggest thing in it, and he has to do it, not look at it. |
| (found by Wade, GD) | Taking a swing whistled like the knife: two things that happen had one name. | Own names, and a test that no two sounds share one. | A new event's name is looked up in the sounds and the picture first. |

## Round of 2026-12-28, after the longer Bitter Wells and the great show (Robin)

| Robin's words | What was found | Done | Rule |
| --- | --- | --- | --- |
| "Couldnt find the star in "the trunk in the hotel". I Searched all over in the hotel." | The star was there, but its trunk looked like the hotel's five others, nothing said it had to be broken, and that took nine balls. "Third floor" can be counted two ways. | Gold light comes out under the lid, E opens it, two balls break it, and the hint says how many stairs and which room. The same for the box stars in five other levels. | What is hidden may be hard to reach, never hard to recognise. A hint counts stairs, not floors. |
| "Make the other levels longer. THis was a great change." | His yes to the length. | One level after the other, in parts, as Bitter Wells: Lantern Gulch from 1:12 to about 5:30 for the test player, the Noon Train from 1:00 to about 3:00, the Canyon Queen from 4:11 to 5:23 (and it falls no more), Silver Stair from 4:05 to 6:00, Amber Lake with a way through all of it (about 7 minutes to the boss; before, the test player wandered). A person needs two to three times as long. | A test player that does what the corner of the screen says finds the holes: the church bell could be rung through the shut door, the Grand Tent entered round the end of its fence, the crooked house beside its nailed door. All shut, with a test each. |

## Round of 2026-12-28, Silver Stair and the main menu (Robin)

| Robin's words | What was found | Done | Rule |
| --- | --- | --- | --- |
| "I tried the level in the mountains. It was confusing and hard to know where to go." | Ten long parts, up and down between the square and the streets, places named that he had never seen, and nothing in the picture that pointed. | Thirteen short parts, each to a place that can be seen or is next door; five signposts; a small gold mark with the metres left, in every level. | A level says where to go in the picture, not only in a sentence. |
| "the way the messages are recieved is a little too fast and uncomfortable to read. There should just be a notice like you get afterwards on the side of the screen" | A new task stood in capitals in the middle for 3.5 s. | Nothing in the middle any more: the notice at the side, larger and gold for nine seconds, every other line as long as it takes to read. | How long a line stands is counted from its letters. |
| "the boss was fleeing away too far ... it was kinda hard to track him down" | His six places lay up to 54 m apart, on two streets. | A ring round his den; the next place never far; a red mark once he is out of sight. | He who flees may be lost from sight for a moment, never lost. |
| "I could sometimes jump on top of things, but i couldnt jump fences to reach lower areas" | Every fence was 1.05 m, the jump 1.00 m. | He heaves himself over anything to 1.45 m, in every level; a fall in snow hurts less than half; the unseen wall over a rail is gone wherever there is ground to land on. | A thing that looks like it can be climbed can be. |
| "I also didnt figure out if there was a use for the pick" · "how to get rid of those piles of snow. Instead i broke a window and jumped inside" | Only the slide or dynamite took a drift, and nothing said so. What the axe does on ice was never said. | The axe digs a drift away in four blows, taught at the first one, before the mine; E takes the axe into the hand there. | A tool is needed once where it is found, before it is needed where it matters. |
| "The clouds were also buggy at the start. The clouds look kinda crap tbh." | Two things. The sea of cloud was thousands of little balls with hard edges, and the cart went through them. And an unseen wall at the lower station struck everybody 2 m up out of the cart four seconds into the ride (found by Virgil, AD). | The wall is open where the carts pass, and a test holds the whole ride to no jolt. New clouds by Virgil, AD, in the game the same day: mist he rides up through, a soft sea of cloud, a calm sky (picture 218). | What moves is ridden from end to end in a test that looks for jolts, not only for arriving. |
| "I couldnt find the star that was in the church, cause i couldnt find a church" | The church was optional and nothing showed the way to it. | The way leads through the church, signposts name it, the star's trunk is beside the man with the key. | A hint names only places the way has shown him. |
| "The main menu is also a bit weird and confusing ... Its like theres 2 menus overlapping somehow. You need to streamline it." | The title's "Continue" led to the ranch, the ranch had a menu of its own with other words for the same things, and the levels could be reached from both. | "Play" plays; the ranch has its own board; the same words mean the same thing on every page; a level left halfway can be gone on with. | A button is named after where it leads. |

## Of the weapons, 2026-12-28 (Robin)

| Robin's words | What was found | Done | Rule |
| --- | --- | --- | --- |
| "I want there to be a rifle with a scope, like a sniper" | There was one, from Robin's own wish of 2026-12-24. Its glass was filled with cream since the new menus of the 27th: the HUD's rule for a key's sign met it. It was called "Buffalo rifle", and only the wall at the ranch said where it lay. | The glass is clear, with a test. The name is Scoped rifle, what it does is said in the belt, the card of each level names the weapons still to be found there. No "Open the door" across the glass. | Asked for a thing that is there? Look at it in the game before a word is said or built: it may be broken, or hidden. |

## The levels and the weapons gone through, 2026-12-28 (Robin's request; played by Wade, GD and the test player, not yet by Robin)

| Robin's words | What was found | Done | Rule |
| --- | --- | --- | --- |
| "Go through the levels one by one and see what improvements you can make to the art and layouts." | A walk along each level's way (`tools/walk.mjs`) named the stretches with neither a man nor a thing: the gully and the yard behind the freight office in Bitter Wells, the first valley and the wash in Lantern Gulch, the bridge's end and the cellar at the Canyon Queen, the meadow and the hop floor at Amber Lake, the road down to Low Water. In All Souls one could see out through a wall. | Nine set pieces and what lies about them, in seven levels; no wall moved and no outlaw added. The wall is shut. The train and the circus were left as they are. | Measure where it is empty before filling anything. |
| "Then go through the different weapons and see what you can improve there." | All fourteen side by side (`tools/guns.mjs`): the heavy revolver was best at every distance; the sawn-off was the coach gun's lesser at each; two barrels did less than one at 12 m; the repeater was two short of a gunman; the harpoon loaded while its line drew him; nobody could know what the lasso would catch. | Each is best at something now; the sawn-off throws men off their feet; a ring tells what the rope will do and how much fuse is left. | Lay all the weapons in one table: a weapon that is best nowhere needs a use, one that is best everywhere needs a limit. |

## The windows, 2026-12-29 (Robin)

| Robin's words | What was found | Done | Rule |
| --- | --- | --- | --- |
| "update the windows so they look better. One shot should make a crack and hole. Second shot should blow it out with just some pieces left" | Three painted pictures, the same for every window and wherever the ball went: whole, cracked, teeth. In 65 lit windows a glowing sheet stood behind the glass, so they looked whole after two balls. | Each window is cut up where the ball strikes it: an open hole, cracks to the frame; the second ball lets those very pieces go, and some stay in the frame. A lit window goes dark in the hole and out with its glass, and one sees into the room. | What breaks must break where it was hit, and nothing whole may stand behind it. |
| "There should also be a satisfying crash and glass flying" | 34 like flecks that were gone after nine seconds, and a crash of under a second. | The window's own pieces fly, most the way the ball went, some back at him; they break again on the floor and lie there. New sounds by Hank, SD, from real windows: the crack runs, the crash bursts and comes down. | The eye and the ear count the same moment: the glass meets the floor when it is heard to. |

## All Souls, Low Water, the weapons and the menus, 2026-12-30 (Robin)

| Robin's words | What was found | Done | Rule |
| --- | --- | --- | --- |
| "This wall is buggy, theres texture here so you cant see the path" (the organ loft) | A painted arch hung where the way goes through. | Open again (Virgil, AD); the church is of timber inside now. | After new art over old boxes: walk every way once with the eyes open. |
| "I think the menus are still confusing. I think we skip the loadout idea ... pick which weapons you want to bring ... drag the cards down to the bar" | Two pages stood between the level and the game, and the belt did not say what a weapon was for. | One page: cards in columns by kind, a bar with 1 to 9, it remembers; then the level starts. | A page asks one thing, and shows what it asks about. |
| "Right now i end up just using the normal pistol as it feels most efficient" | It was good at everything, and the others cost a step of thinking. | Nine weapons more, each best at one thing; three of them pistols. | A weapon needs a moment it is made for, and the player must be able to see it. |
| "You should see the different weapon "cards" in the bottom when playing" | A list came up for two seconds. | The cards stand there all the time, with the rounds. | What one can use is always in sight. |
| "The church needs more details on the inside" | Walls and benches. | 358 candles that burn, duck and can be shot out, velvet, saints, a painted altar (Virgil, AD). | |
| "When you choose a level it should just start" | The level waited behind "Click to play", as the browser refused the mouse. | The mouse is asked for first, and again for four seconds. | |
| "The blood should shoot out from the body where it was hit ... a "fountain shot" from the head" | The paint flew off beside him, once, and was over in a third of a second. | It spurts out of the wound itself, in beats, and goes with him; a head is a fountain. Sounds by Hank, SD. | An effect hangs on the thing it comes from. |
| "Create some speech lines for the enemies to say" | They shouted and grunted. | 128 lines by four men (Hank, SD); who speaks and when is ruled in `src/audio/voices.js`. An outlaw now truly loads, and says so. | |
| "at the end you needed to find something with a winch ... bad visual cues for it so i couldnt tell if there was something to loot" | The handle was not drawn at all: a bare wall. The winch was a plain box. | The handle on a lit board, plates at the sawyer's doors, a winch with its sign and rope; everything E is for shines. | What is asked for must be seen before it is read about. A stand-in may be plain, never invisible. |

## The great tent, 2026-12-30, the second round (Robin)

| Robin's words | What was found | Done | Rule |
| --- | --- | --- | --- |
| "I couldnt figure out how to open the curtains." | The rope hung on the band's balcony, 60 m from the curtain and behind him, and only a line of text said so. | The rope hangs beside the curtain, under a lit board "PULL", and shines. | What opens a thing stands beside it. |
| "I went on the side and jumped in and then i got softlocked (cant get out)." | From the top seat it was one jump over the stage's side wall, with every door still shut. The test player walks and does not jump over walls, so it had never been there. | Walls and a roof round the stage. Who gets in all the same begins the show, and the doors open. A new check looks for every place one can jump into (`tools/stuck.mjs`). It found six more in the nine levels: the train's cab, the circus's north half, four balconies in the snow. The first two have a bolt inside now, the balconies a ladder. | Every place one can get into has a way out, also for who came by the wrong way. |
| "It was also odd that i could attaack the clown boss from the side before jumping in." | From 112 of 126 places on the side seats there was a clear shot at him. | None now, held by a test. If he is hurt before his time in any way, the show begins. | A boss is met when his door opens, or the fight begins there and then. |
