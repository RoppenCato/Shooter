# What this game taught

Numbered, one paragraph each, with the why: what worked, what went wrong and the rule it left. Robin's decisions
"(Robin, date)", ours "mine". Anything here that would serve any game goes back into the template
(`C:\dev\2D game template\lessons\`, the page of its subject; its `README.md` says how) with a line in its `CHANGELOG.md`: at every chapter's close,
the skill `harvest` does it (Robin, 2026-11-04). The rounds of Robin's play are in `playtests.md`.

## The felt numbers (the next game of this kind starts from these)

Units first (the screen in units, the figure's height), then one row per number Robin has felt, with his word and the
date. A number he has not judged is marked "pending".

| What | Number | Robin's word | Date |
| --- | --- | --- | --- |
| The size of things | a metre is a metre; the player's eye at 1.65 m, an outlaw 1.75 m tall, a door 2.15 m | pending | |
| The run | 5.4 m/s (sprint 7.4, crouched 2.6) | pending | |
| The jump | 6.5 m/s up, gravity 20: about 1.05 m, 0.65 s in the air | pending | |
| The mouse | 0.0022 radians a dot at speed 1; the width of view 95° on a 16:9 screen | pending | |
| The six-shooter | a shot every 0.4 s, 34 a hit, fan every 0.13 s | pending | |
| The outlaws | gunman: 0.7 s to notice, 0.6 s of aim before a shot, 7 a hit; 15 in the first town | "Enemies are too many and attack you too fast. You get swarmed immiedetly." | 2026-12-24 |
| The outlaws, after that | gunman: 1.0 s to notice, 0.85 s of aim, 16 m of chase; 10 in the town; two aim at once; a shot fetches the men within 14 m | pending | |
| The punch of a shot in the picture | six-shooter 0.8 degrees up | "there should be a light recoil when shooting (more with shotgun) so you feel the shooting. It shouldnt affect aiming too much" | 2026-12-24 |
| The punch, after that | six-shooter 1.6 degrees, coach gun 3.6, both barrels 5.7; back in 0.25 s; the aim untouched | pending | |

## What worked

1. **The rules first, pure, with a bot.** Two levels were played through by a bot in Node before one frame was
   drawn. The bot found that a shot pulled every outlaw in the level, that a key carrier's key was never fetched, and
   that level 1 was too deadly, each in seconds. (Wade, GD, 2026-12-22)
2. **A level file that is read and checked in plain words** ("the start is inside something solid") made laying out
   a town by numbers safe.
3. **The Art Director's light as a data file** in the shape the game reads (`look.json`): it went into the game in
   minutes, and his notes say how each number is meant.
4. **`?drive=1` with `dev.place` and `dev.frames`**: the pane cannot take the mouse and a hidden pane draws no
   frames, so a first-person game is checked by standing the player somewhere and drawing frames on demand.

## What went wrong, and the rule each left

1. **The setup ran long before Robin saw a picture.** The rules, the levels and the whole screen were written before
   the first screenshot. Rule: for a 3D game, get one room on the screen and into the chat in the first hour, then
   build out. (Wade, GD, 2026-12-22)
2. **Colours chosen on paper are wrong under a strong sun.** The hand on the gun came out pink: the sun's power is 9,
   so a mid colour is blown out. Rule: pick a surface's colour dark and judge it in the level's own light.
3. **A screenshot of a hidden pane showed no gun**: the frames had not been drawn. Rule: draw the frames on demand
   before a screenshot (`dev.frames`), never trust a wait.
4. **Shade went black** where the sky's light was cut to a fifth under a roof. Rule: shade is never darker than about
   0.4 of the open, because the sunlit ground lights it.

5. **A count that is a whole number of the game's steps can run out a step late.** The reload's end set to 0.45 s
   (27 steps exactly) took 28 on some runs: the count is a decimal taken down a sixtieth at a time. The picture
   and the sound tell that step ahead, and a test caught them a step apart. Rule: a time in the rules is never an
   exact number of steps (0.44, not 0.45), or the count is kept in whole steps. (Wade, GD, 2026-12-24)

6. **A sound started at the player's own shot is heard only by what is left of it a third of a second later.**
   A sign's hit of 0.35 s, played as the ball struck, was 15 to 30 dB under the shot's body and gone before the
   gun was: only the gun was left. Rule: what answers the player's own shot (a hit on iron, a bell, a bottle)
   rings for half a second or more, or starts after the shot. Measure it laid beside the shot, never alone.
   (Hank, SD, 2026-12-24) The same day he measured every hit so: a ball into wood at 8 m was heard for 0.025 s
   of 0.2 s. The game now starts what the player's own ball causes 0.15 s after his shot; whether that sounds
   late is Robin's to hear.
7. **A first build of a place is square and empty, and its maker does not see it.** The mountain's first
   pictures were flat walls with knife edges and a bare path: every rule of the level held and nothing looked
   lived in. Robin, 2026-12-26: "Make sure its not so square and empty. It should feel immersive". What it took:
   nothing ends in a straight edge (rough ground beyond every edge, walls that lean and bulge, loose rock at
   their feet), the outline of the land in more than one rect, something to find every 20 m of a path (a camp,
   a wagon, a tree), roofs that slope, pictures on indoor walls. Rule: before the first picture of a new place
   goes to Robin, look at it for straight edges and for bare stretches, and fill them first.
8. **A rect written backwards draws nothing and says nothing.** One tunnel had no walls and joined nothing
   because its rect ran from the larger z to the smaller. Rule: a test walks every way the level promises (from
   the cellar to each ladder), so a missing piece is a failed test and not a hole found in play.
9. **A change to the bot is a change to every level's numbers.** Three small changes to the bot for the big
   level left it standing at a locked door in the first level, and its numbers there fell from 6 of 6 to 4 of 6
   with every test still green (the balance is printed, not asserted). Rule: after any change to the bot, read
   the printed balance of every level against the last one in `docs/state/rules.md`, not only the test's tick.
10. **More doors, more ways to dither.** A new side door gave the bot a second way to a box, and a walk that
    had worked for days became a walk to and fro. What a walker wants must not change with every step it takes
    toward it. Rule: a new way into a house is a change to the bot's test; run the whole run before the commit.
11. **A way a man walks is 1.2 m wide, or the way-finder does not see it.** The lake's cottages had doors a
    metre wide: the bot and the outlaws could not go in, and a table a step inside a door shut a whole house.
    Rule: doors, arches, stairs and the gap round a bar are 1.2 m or more, and nothing stands within a step of a
    door; the level's test asks for a way to every man and every box.
12. **Open water is open ground.** A lake between two shores is a field with no cover: rifles shot across it at
    68 m and the bot died on the first bridge on every try. Rule: every long line over water gets something
    standing in it (a tent, a shutter, a boat house), or no rifle at its far end.
13. **Where a fall costs something, count the ground under a man's middle.** Standing places held up by a few
    centimetres of a bank's rim dropped walkers into the lake. Rule: by water (or a cliff) a standing place needs
    ground under its middle; and whoever can fall in is taught the way out before the level is tuned.
14. **A level's own sound is fetched when the level starts.** The first load was full (16 MB); the lake's sounds
    are named by the level (`sounds: [...]`) and come in when it starts. Rule: a new place brings its sound as
    its own set, never into the first load.
15. **A studio's patch goes in from the repo's root.** `git apply` run inside `Game Developer` said nothing,
    ended well and skipped every file, because the patch's paths start at the repo's root. Rule: from the
    root, `git apply --directory="Game Developer" <patch>`, then read `git status`: a patch that changed
    nothing was not applied.
16. **When the look changes, every level is looked at again.** Look 1.3 put great clouds before the lake's low
    sun and hid it; Virgil, AD had seen it and set the lake's sky to have none. Rule: after a drop that
    touches the sky or the light, open every level in the pane, not only the one the drop was made for.
17. **What is drawn solid must be felt, and what is felt must be drawn.** His hearth stood where my sofa's box
    was, and my other sofa's box lay unseen across a door. Rule: after a studio dresses a room, run its list
    of "drawn and not solid" and of "solid and not drawn", and settle each one.
18. **Six seeds are too few to tune a level by.** After the cover rule changed, the lake read 5 of 6 on
    Gunslinger where it had read 6 of 6. I added a tonic, changed a rifle, moved a man: each change shuffled
    which seed fell, and on 16 seeds the level I had "fixed" was worse (12 of 16) than the one I started from
    (15 of 16). Rule: before a level is tuned, and after, the bot plays it on 16 seeds or more
    (`npm run bot:many`); one fall in six is not a finding.

19. **A way-finder that never says "no way" hides broken doors.** Asked for a way to a room behind a door nobody could
    pass, it gave the way to the nearest place it could reach, and every test that asked "is there a way?" was happy.
    Nine doors in three levels were walls for the outlaws, one for everybody (three window bars nobody saw stood in
    it). Rule: a level is refused when the two sides of a door are not joined, and a test walks a man through every
    door, both ways.
20. **The bot walks the shortest way, so it never finds the holes.** A player who runs, jumps and presses E as luck has
    it, from 320 places in each level, found a swimmer who hung under a jetty's ladder for good. Rule: beside the bot
    that wants to win there is one that wanders (`npm run roam`), and what it calls a trap is tried again from the same
    game before it is believed.
21. **Mending a way for the outlaws makes a level harder.** With the doors open the hotel fell from 16 to 10 of 16 on
    Desperado. Rule: a change to the way-finding is weighed on every level like a change to a gun.
22. **A drop that says "one ball breaks it" is shot at once.** Virgil, AD's mirrors took two: in a list the same word stood
    twice, and the last one counts. All 275 tests passed. Rule: every "what is new" in a delivery's notes is done once in
    the running game before it is committed, and gets a test if it is a rule.
23. **A look picked from a still was turned down when it stood.** Robin picked the paper menu of three stills; all seven screens were built, and
    it was "awful" the same hour. The boards like the town's own signs, which he already liked, were right at once. Rule: of three ideas for the screens
    one is made of what he already likes in the game; and a picked look is built as **one** page and shown before the others are.
24. **A studio goes on working in the folder it delivered.** The freight office was named by its commit; minutes later three of its files in `out\` were already half of the next piece, and I had
    copied them. It showed only because a file changed that no note named. Rule: a drop is taken from the commit the message names (`git archive <commit> "Art Director/out/<name>" | tar -x -C <temp>`),
    never from the folder on the disk, and every changed file must be one the notes name.
25. **A tool that cries wolf hides the wolf.** On the first level one rides into, the wanderer took the cable's lower station for home and called
    every place in the town a trap; in the same list stood a true one: who fell off the cliff lay alive on the unseen ground with no way up.
    Rule: when a checking tool lists what cannot be right, mend the tool before reading on; and a level one can fall out of has a test that throws him off.
26. **A lock is only as good as the wall beside it.** The longer levels hang on keys, and three locks could be passed: a gap of 1.9 m at the end of the
    circus's fence, a nailed door that stood before its steps and not in its doorway, a bell rung through the shut church door. The pictures looked right,
    every test was green, and one of them was green only because of a hole. Rule: for every lock a test shuts that one, opens all the others, and
    asks whether a man can come to both sides (`test/locks.test.js`); what one pulls is never had through a wall (`test/pulls.test.js`).
27. **What is hidden may be hard to reach, never hard to recognise.** Robin searched a whole hotel for a star in "the trunk"; six trunks looked alike. Rule: the
    thing itself shows it (light under the lid), the key that works everywhere opens it, and a hint counts stairs, not floors.
28. **A task in words is not a way.** Robin had thirteen lines telling him where to go in the mountain town, and got lost: the lines named places he had never seen, and stood for 3.5 s in the middle of a fight.
    Rule: a place is named only when it can be seen or has a sign; a quiet mark in the picture shows the way; a line stands as long as it takes to read, at the side.
29. **The test player knows too much.** It walked every level through without one question, because it asks the code where the key is. What it cannot find: a tool nobody explained, a fence 5 cm too high, a button
    whose name says nothing. Rule: before a level goes to Robin, walk it once in the pane reading only the screen, and write down every moment where it does not say what to do.
30. **"Stuck" in a log is a question, not an answer.** The test player was "still at" the black water after 25 minutes; it looked like a trap in the level. A line every six seconds showed it walking to and fro between two
    men, one over the other, for each was nearer on the map from where it stood. Rule: before a place is called a trap, or let go, trace the one game that failed and read where he goes, not only where he ended.
31. **Eight levels, one list of names.** The gravedigger got the name a sexton had two levels before, and the undertaker shared his first name with a brewer; nobody would have noticed but Robin. Rule: a test reads all
    names in the game and refuses the same one twice (`test/level.test.js`).

32. **What the rules know, the picture may not.** Sofas and clocks stood in the new town for the outlaws to hide behind and for nobody to see; under All Souls a gun rack had stood unseen since the day before. Each half was right by itself.
    Rule: when a list of kinds is drawn in two places, a test walks every level and asks of each thing who draws it (`test/drawn.test.js`).
33. **A clue must be seen from where the player stands.** The bubbles that say where Tarr swims were true to life, and from a roof fifteen metres off they were four white dots. Rule: judge a clue at its real distance, in the rain, with the
    fight's own light, before the fight is balanced; the bot does not need to see it, so it will not tell.

34. **Words written for one level.** Who fell into the canyon read "The train went on without you": the page knew that he fell, not out of what. Rule: such words are tied to the level, and each way to lose is tried once in each level.

35. **He asked for what he had.** The scope was blind for a day and a half: a style rule for every `b` in the HUD met the glass, all tests of the rifle were green (it hit what it was pointed at), and nobody had looked through it since. Rule: after a
    change to the look of the screens, every thing that covers the picture is opened once and looked at: the scope, the map, the hurt, each page (`test/scope.test.js`).

36. **A build is not a start.** One wrong line in a level's data stopped every level from loading, and Robin's link with it, for some minutes; the build said all was well, for it does not run the data. Rule: after a change to a level, load all levels
    in Node before the next step, not only build.
37. **A limit in a test is a guess too.** The test player was "still at" a door in All Souls after 900 seconds; its trace showed it on its way out, 14 seconds from the end. Rule: before the level is changed, or the limit, trace that one game; and write
    beside a raised limit what it was measured from.
38. **A stand-in hides what is missing.** Two new levels never fetched the sounds of wading and swimming; the old made noise played in their place, no error, no silence, for a day. Rule: what a place needs is asked by what is in it (water, stone, hay), not
    by a list each level keeps by hand; and a check in the page writes down which sounds really play.
39. **The first load is the only one the player sees.** Thinned flowerpots were drawn from a picture made before they were in it: gone on a first visit, there again as soon as a level had been loaded twice, which is how the studio looks at things. Rule: a check of
    what is seen begins on a fresh page, in the level it is about; and old against new, the same place, dot by dot, finds what the eye calls "the same".
40. **A switch to compare shows only what it switches.** Art was left out behind the houses, with a switch that puts it back; 843 pictures with and without were the same. Two changes of the same drop did not hang on the switch (the hotel's upper halls, the inner doors), and there a stair
    window showed the sky. Rule: list everything a change leaves out, and check that the switch puts each of it back; what it does not is put back by hand. And a test that finds nothing is first shown something it must find.
41. **An old page does not stay old.** To compare, one page was opened before the new files went in. What the game loads only when a level opens (the lake's water) came in new there too, so new was compared with new, and "no difference" was a wrong answer.
    Rule: before believing a comparison, ask the page itself which version it runs; or put both versions in one page and switch between them.
42. **A wall must be as high as it looks.** The bluff round Amber Lake was drawn four metres high and was two in the rules: with one crate one stood inside the hill, and a shot at its upper half left nothing. Nobody saw it, because the picture looked shut.
    Rule: wherever the picture is higher than the rules, shoot at the top of it and climb it with a crate (`work/low.js` finds every rock that low within reach); and a check that finds nothing is run once on the version that had the fault.
43. **The ear is quicker than the eye.** The picture found out that a wall was brick, and the sound was to use it. For an outlaw's shot it did; for the player's own it still said wood, because his mark waits until the gun is drawn, and by then the sound has played.

44. **Test a new thing on every kind of the thing, not on the first one.** The windows broke well in the first town, where the glass is clear. In five levels a lit window has a glowing sheet behind it, and there two balls changed nothing one could see. A list of what is drawn close to each of the game's windows found them all in a minute; walking round would not have.

45. **A patch that says nothing may have done nothing.** `git apply` run from this folder passes over every path that is not named from the repo's root, and still answers that all is well. From the root, with `--directory="Game Developer"`, it works; then look at `git diff --stat` before going on.
    Rule: what two parts of the game both need is found out once, when the thing happens, and kept; and a sound is checked by the name of the file it started, for the player's shot and for an outlaw's.
46. **A stand-in may be plain, never invisible.** The winch's handle in the hotel stood in the rules and in the words, and was drawn by nobody: "i couldnt tell if there was something to loot, i just looted it" (Robin, 2026-12-30).
    Rule: when a thing is given to E, it gets a shape the same hour; and all that E answers to now shines.
47. **A held button is held in the test too.** `dev.press('alt')` is one step long; the sights came up for nobody, and I was about to mend a gun that was right. Held is `dev.held.alt = true`.

48. **A walking test player never finds what a jump finds.** The bot cleared the circus time and again; Robin climbed the seats, jumped over a wall and sat behind the curtain with every door shut (2026-12-30). Now `tools/stuck.mjs` takes every place, every jump, drop and ladder, with the doors that are locked in that part, and asks for a way back. And the thing that opens a door stands beside the door.

## Harvested

- 2026-12-22: the setup's lessons for a 3D first-person game (see the template's `CHANGELOG.md`).
- 2026-12-27: the lake's lessons 11 to 14 (the template's mistakes 111 to 113, and a line in its `CHANGELOG.md`).
- 2026-12-27: lessons 19 to 21, from the playtest of all six levels (the template's mistakes 119 to 121).
- 2026-12-27: lessons 15 to 18, from taking in Virgil, AD's art (the template's mistakes 114 to 117, and two lines in its `CHANGELOG.md`).
- 2026-12-27: lesson 22, from Virgil, AD's circus (the template's mistake 122).
- 2026-12-27: lesson 23, from the menu he turned down (the template's mistake 123).
- 2026-12-28: lessons 26 and 27, from the longer levels (the template's mistakes 124 and 125).
- 2026-12-28: lessons 28 and 29, from Robin's round in the mountain town (the template's mistakes 126 and 127).
- 2026-12-28: lesson 30, from the graveyard (the template's mistake 128).
- 2026-12-28: lessons 32 to 34, from the town under the dam, and Hank, SD's rule on sites that ask AI not to fetch (the template's mistakes 129 to 132).
- 2026-12-28: lesson 35, from the scoped rifle (the template's mistake 133).
- 2026-12-28: lesson 36 and the weapons' table, from the round through the levels and weapons (the template's mistakes 134 and 135).
- 2026-12-29: lesson 38, from the boots on stone (the template's mistake 136).
- 2026-12-29: lesson 39, from the lighter plaza (the template's mistake 137).
- 2026-12-29: lesson 40, from what stands behind a house (the template's mistake 138).
- 2026-12-29: lesson 41, from Amber Lake's shore (the template's mistake 139).
- 2026-12-29: lesson 42, from Amber Lake's bluff (the template's mistake 140).
- 2026-12-29: lesson 43, from the marks on brick (the template's mistake 141).
- 2026-12-29: lesson 44, from the lit windows (the template's mistake 142).
- 2026-12-29: lesson 45, from taking in the crooked church (only ours).
- 2026-12-30: lesson 46, and two from the weapons and the start of a level (the template's `world-and-levels.md`, `screen-and-input.md`, `fighting-and-balance.md`).
- 2026-12-30: lesson 48, from the great tent's curtain (the template's `world-and-levels.md`).
