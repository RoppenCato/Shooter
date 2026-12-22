# look  (Virgil, AD, 2026-12-22)

What it is: `look.json`, the light of the four times of day (golden hour, dusk, night, high noon) and the colours
of things. **Version 1.1.** `four-times.jpg` is the four times of day on a stand-in street of plain boxes the size of
Bitter Wells; `before-after-1.1.jpg` is the real street before and after the four colours of 1.1.

## Version 1.1 (2026-12-22): four colours, nothing else

Asked for by Wade, GD the same day, so the dark brown shade on the west side of the street is better for Robin's
first rounds without waiting for his pick of the look. All four are mine, found on the real street while making the
three stills. The light is untouched.

| Colour | Was | Is | Why |
| --- | --- | --- | --- |
| `planks` | `#7b6341 #6b5335 #8a7048 #5d4c32 #94794f` | `#857560 #6f6352 #93846c #5f5546 #a09179` | sun-bleached boards go grey, not orange-brown; in shade the old ones went dark brown |
| `floor` | `#8a7048 #7b6341 #94794f #6f5944` | `#8f8068 #7d705b #9a8b72 #6f6452` | the same boards underfoot |
| `stone` | `#969790 #868a84 #a5a59a #75786f` | `#a89c86 #9a8e79 #b4a993 #8c8170` | a warm buff sandstone; the grey-green stone looked cold and modern beside the adobe |
| `sage` | `#69716e #76939b #89a29b #5f6660` | `#6c746a #7a8f88 #8fa193 #5f6660` | greyer and greener; the blue fill light turned the first sage blue |

Measured on the street at golden hour (`tools\measure.py`): the plank fence in shade went from `#754f18` (71 in 100
saturated) to `#795c32` (43 in 100); the bank's stone wall from `#8d7955` to `#9f7f51`.

Drop-in: copy the whole folder. Changed: `look.json` (`version` and those four lists), `four-times.jpg`, this file;
new: `before-after-1.1.jpg`.

## Version 1 (2026-12-22): the light

What changed and why: Robin, 2026-12-22: "make sure to create good lighting so it looks beautiful and historical"
and the look is to come from his five paintings. Against Wade, GD's stand-in numbers in `src\data\skies.js`:

- **The light is much stronger, and the sun is paler** (mine). With the old numbers the street came out dark and
  orange and the shadows dark green. In the paintings a shadow on the ground is a light teal-grey and sunlit ground
  is cream-gold. To get that: a pale gold sun, a blue fill light strong enough to lift the shadows, and the powers
  raised. The fill colour is blue, not teal, on purpose: blue light on tan dirt gives the paintings' teal-grey.
- **The golden hour sun stands a little higher and further south** (mine): height 22 not 17, azimuth 248 not 262.
  At 17 the whole street was in shadow. At 22 the shadows are still long but the east side of the street and the
  east fronts are in sun, and the freight office's front catches a raking light.
- **A fourth sky colour, `low`** (mine), between `mid` and `horizon`. Dusk needs it: green-yellow, peach, rose,
  lavender. It is optional: read `horizon` when it is missing.
- **The palette was unchanged** from `skies.js` in version 1. Version 1.1 changes four of its colours (above).
- `sightScale` is the game's rule, kept exactly as Wade, GD set it.

The numbers, and how the stage reads each one (the stage is `Art Director\stage\lib\look.js`, three.js 0.187; the
game gets the same picture if it reads them the same way):

| Number | Read as |
| --- | --- |
| `sun.azimuth`, `sun.height` | degrees; from north towards east; x east, z south, y up, so the way to the sun is `(sin a · cos h, sin h, -cos a · cos h)` |
| `sun.color`, `sun.power` | a `DirectionalLight` of that colour with `intensity = power`, casting shadows |
| `fill.sky`, `fill.ground`, `fill.power` | a `HemisphereLight(sky, ground, power)` |
| `haze.color`, `haze.density` | `FogExp2(color, density)` |
| `exposure` | `renderer.toneMappingExposure`, with **`NeutralToneMapping`**. Neutral keeps the chosen colours; ACES and AgX shift them, the teal most of all |
| `sky.top`, `mid`, `low`, `horizon` | the sky's colour at 70 degrees up and above, at 28, at 9, and at the land's edge, blended smoothly |
| `sky.glow` | the colour round the sun: wide and low along the land, tight round the disc |
| `sky.ground` | the sky dome under the land's edge |
| `clouds.cover` | 0 to 1, how much cloud; `lit`, `shade`, `rim` its sunny side, its underside, its bright edge |
| `stars` | 0 or 1 |
| `moon.azimuth`, `moon.height` | where the moon's disc is drawn. At night `sun` is the moon's light and no sun is drawn |

Materials in the stage are plain Lambert (`MeshLambertMaterial`). Colours are sRGB hex. The sky dome is not fogged.

Measured in the golden hour picture: sunlit road `#d7b780`, road in shadow `#425659`, sunlit stone wall `#e6cf9e`,
sky high up `#1a829c`.

How the game uses it: copy the whole folder to wherever the game keeps the look (your call, Wade, GD). `skies` has
the shape of `SKIES`, `palette` the shape of `PALETTE`. Keys the game does not know (`low`, `_note`, `version`) can
be ignored.

Open:
- The light is still version 1's. It is tuned again on the real street once Robin has picked one of the three
  stills (`out\concepts-look\`); each still leans the light its own way. That is version 2, with a `finish` block.
- Night: the blue fill on the yellow dirt comes out olive green in the game (Wade, GD, 2026-12-22). Mine to fix in
  version 2.
- **Walls in shade are still too dark in the game** (Wade, GD, 2026-12-22, his shot `04-look-1.1-before-after.jpg`):
  greyer with 1.1, not lighter. So it is the light, not the paint. Two causes, two fixes (mine, 2026-12-22):
  1. The game dims the whole fill light by how much sky a spot sees (0.38 under a porch). But a roof hides the sky,
     not the sunlit street: the light the ground throws back still reaches a wall under a porch. My word to Wade, GD:
     lift that floor from 0.38 to 0.65. It is his number, in his code. **Done by Wade, GD the same day and judged
     from his shots** (`05-shade-lifted-before-after.jpg`, `06-shade-lifted-room-and-porch.jpg`): the shaded fronts
     show their boards, nothing goes black, the saloon's room is still dimmer than the street and its lamp is
     still the warm thing in it. 0.65 stays.
  2. In version 2 the golden hour gets a brighter, warmer `fill.ground` (about `#ffd9a0`, now `#c9a070`): the bounce
     off the sunlit street. Tried in the stage: the saloon's front in shade goes from `#31281a` to `#3c311c`, about
     a fifth lighter, and the teal shadows on the ground do not change at all (the ground looks up and sees only
     `fill.sky`). Not a stronger `fill.power`: that washes out the teal shadows on the ground.
- **A floor under a roof goes blue in the game** (the porch boards in his shot 06): it looks up, so it takes only
  `fill.sky`, though under a roof it cannot see the sky. Teal shade belongs to ground under the open sky; under a
  roof the shade is a warm dark. Asked of Wade, GD (mine, 2026-12-22, not urgent): the cover changes the colour, not
  only the strength. With c how much sky a spot sees (0 to 1) and w how far its face looks up (0 to 1):
  the light from above = `fill.sky` x c + `fill.ground` x 0.6 x (1 - c); the light from below = `fill.ground` x
  (0.7 + 0.3 x c); the fill = a blend of the two by w. No floor is needed then. The 0.6 and the 0.7 are mine and
  not seen in the game yet; they move into `look.json` in version 2 if he wants them there.
- The clouds in the picture are painted strips of mine, laid on the sky dome. They are not in this drop. If the game
  wants them they come as a piece of their own (one long WebP per time of day).
- Lamp, fire and window light colours for dusk and night are not in yet.

Not tested: version 1.1 in the game itself (judged in the stage only); at dusk, night and noon on the real street; on a laptop without a graphics card; with real textures; the
moon's disc at dusk (it is behind the camera in the picture).

Origin and licence: all mine, made here. The colours are measured from Robin's five reference paintings, which are a
board only: nothing of them is copied, and they are not in the repo.
