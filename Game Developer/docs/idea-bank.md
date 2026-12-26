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
8. **Sneaking shown**: a small mark for "heard" and "seen" before the shooting starts. Cost: a HUD piece.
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
16. **The knife as the sneak's reward** (Wade, GD): it is in already that a cut on a man who has not noticed ends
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

## Decided (moved to the brief; kept here as a record)

- Nothing yet.
- 2026-12-24: horses at the rails (it stood here as an idea for an hour): ordered by Robin in Virgil, AD's chat,
  now in the brief under "How it plays", with its open question 14.

## Turned down (so it is not raised twice)

- Nothing yet.
