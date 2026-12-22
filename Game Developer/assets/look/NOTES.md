# look  (Virgil, AD, 2026-12-22)

What it is: `look.json`, the light of the four times of day (golden hour, dusk, night, high noon) and the colours
of things. First version, judged on a stand-in street of plain boxes the size of Bitter Wells. `four-times.jpg` is
the picture.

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
- **The palette is unchanged** from `skies.js`. Wade, GD's measurements hold. It changes when Robin has picked a look.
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
- This is version 1, on boxes. It is tuned again on the real street once Robin has picked one of the three stills
  (`out\concepts-look\`); each still leans the light its own way.
- The clouds in the picture are painted strips of mine, laid on the sky dome. They are not in this drop. If the game
  wants them they come as a piece of their own (one long WebP per time of day).
- Lamp, fire and window light colours for dusk and night are not in yet.

Not tested: in the game itself (it has no screen yet); on a laptop without a graphics card; with real textures; the
moon's disc at dusk (it is behind the camera in the picture).

Origin and licence: all mine, made here. The colours are measured from Robin's five reference paintings, which are a
board only: nothing of them is copied, and they are not in the repo.
