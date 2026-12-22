# The look: three stills for Robin to pick from

Virgil, AD, 2026-12-22. Big work, so three concepts. **Waiting for Robin's pick.** Everything here is mine until he
has judged it.

Robin, 2026-12-22: "I want to make it inspiration from the files in the Art Direction folder" and "make sure to
create good lighting so it looks beautiful and historical."

## What is here

| File | What |
| --- | --- |
| `sheet.jpg` | all three on one picture, numbered |
| `1.jpg`, `2.jpg`, `3.jpg` | the stills at 1920 by 1080 |
| `pick.html` | the same as a page for the phone (tap a picture for full size); as an artifact, private to Robin: https://claude.ai/artifact/X2Y1zB1qK9dtHKsCK5dArH |

The same view in all three: the first street of Bitter Wells at golden hour, from the player's eye, looking north.
The six-shooter in the hand, one outlaw eight metres off. The street is Wade, GD's layout, read from the game's level
data. The pictures are drawn with the game's own three.js under `out\look\look.json`, so the game can show what they
show.

## The three

**1. The gallery oil.** Fine and real. Soft light and soft shadows, warm dust in the air, a pale green and peach
horizon, lavender under the clouds, thin high cloud. The calmest of the three. After the first and the fifth
painting.

**2. The big sky.** Bold and simple. A deep teal sky right down to the land, one great cloud, clear air, hard dark
shadows across the street, clean flat shapes. Like an old travel poster. After the second painting.

**3. The loose brush.** Thick paint. A turquoise sky with the brush showing, violet in every shadow, yellow in the
grass, every edge a little broken. After the fourth painting.

**What I would pick:** 2 for the light and the sky, with the brush of 3 kept in the sky and on the surfaces. In 2
the sky is the strongest thing in the picture, as in the paintings, and the outlaw stands clearest against the
street, which a shooter needs. Robin decides.

## What each costs in the game

| | How it is made | The cost |
| --- | --- | --- |
| 1 | soft shadows, more haze, a light brush filter over the whole picture, a faint layer of brush marks, a little glow | one extra pass over the whole screen every frame (light) |
| 2 | hard shadows, clear air, surfaces shaded in four flat steps, no filter | the cheapest: nothing extra |
| 3 | a strong brush filter over the whole picture, a layer of brush marks, rougher painted surfaces | one extra pass over the whole screen every frame (heavy: about three times the work of 1's) |

**Wade, GD's answer, 2026-12-22 (his sum, not a measurement: the laptop is not here): the brush filter is not
run over the whole screen at full size, whichever is picked.** At 1920 by 1080 the filter of 1 is 75 million texture
reads a frame and the filter of 3 is 207 million; on a laptop without a graphics card he expects 1's to take a
third to a half of a frame's time and 3's more than all of it. It also swims on thin things when the player
walks, and smears a far outlaw's hat and gun. I agree: silhouette first.

**So in the game, whichever is picked:**

- The brush goes into the painted textures, the sky and the clouds. It costs nothing a frame and holds still when
  the player moves.
- The layer of brush marks over the screen stays (cheap), on the middle and high settings.
- On the high setting only, a light brush filter may be laid over a half-size copy of the picture and mixed back, so
  edges and the crosshair stay clean. If it swims in motion it goes.
- 2's flat shading in four steps costs nothing.

**What that means for the pick: 2 will look in the game as it does here. 1 will look nearly as here. 3 will look a
little less loose than its still:** the paint will be on the things, not laid over the whole picture.

## What is a stand-in in all three

Robin is picking **the light, the colour and how painted it is.** Not the models. In all three:

- The houses, the props, the plants, the outlaw, the gun and the hand are quick models built in code for these
  stills. The real ones are wave 1, in the picked hand. The outlaw and the gun get their own pick if he wants one.
- The hand wears a leather glove (mine): the quick hand is too smooth for bare skin.
- The letters on the signs are a stand-in (Georgia).
- No interface is drawn (no crosshair, no health).

## The numbers

The light of each still is `look.json`'s golden hour, leaned its own way. The lean of the picked one goes into
`look.json` version 2.

| | Sun | Sky, top to land | Shade under clouds | Fill light | Haze |
| --- | --- | --- | --- | --- | --- |
| 1 | `#ffdfa6`, 8.4 | `#0b5a76` `#2a8fa3` `#a5cdbc` `#f0d6ac` | `#8a8fa8` | `#8fb4ea`, 2.2 | `#e2c9a4`, 0.0052 |
| 2 | `#ffe9bc`, 10.2 | `#01384f` `#015f77` `#0a7f97` `#6fb7b9` | `#3f6f86` | `#6fa6e0`, 1.75 | `#c9c3a6`, 0.0022 |
| 3 | `#fff0c4`, 9.2 | `#04507c` `#0580a7` `#0b9ab4` `#9fd6cf` | `#7f93c4` | `#9a9ff2`, 2.35 | `#cfd6c0`, 0.0032 |

Found on the real street while making these, and in `look.json` since version 1.1: the planks greyer (sun-bleached,
not orange-brown), the stone a warm buff sandstone instead of grey-green, the sage greyer and greener (the blue fill
light turned the first sage blue).

The view: the eye at x 4.4, z 30.2, 1.65 m up, looking north and 5 degrees west, 60 degrees tall. The outlaw at
x 4.1, z 22.3.

## How to make them again

```
node tools/shot.js "stage/street.html?hand=1&name=f1"
node tools/shot.js "stage/street.html?hand=2&name=f2"
node tools/shot.js "stage/street.html?hand=3&name=f3"
```

They land in `work\stills\`. The three hands are in `stage\lib\still.js` (`HANDS`).

## How the game uses it

Nothing to drop in. After Robin's pick: `out\look\` version 2 with the picked light, and wave 1 in the picked hand.

## The pick

**2, the big sky** (Robin, 2026-12-22: "I like the second"). As it is: bold, clean, no brush marks. My mix with the
brush of 3 is left out. What it means for everything made is in `docs\direction.md`.

## Since they were made

The three stills were made with look 1.1. Look 1.2 (2026-12-22) changes the dark end of the tone mapping: the darkest
colours keep their own colour and no longer go mustard. In the stills that is the saloon's shaded front, the wagon,
the crate's dark side and the glove: a little calmer, the same pictures otherwise. They are not rendered again, so
Robin picks from what he was sent. `node tools/shot.js "stage/street.html?hand=2"` draws with 1.2;
`&tone=stock` gives the stills' own.

## Not tested

- The frame rate of any of the three in the game.
- The three hands at dusk, at night and at noon: only golden hour is shown.
- Robin's own screen: I judged at 1920 by 1080 on pictures, not on his monitor.
