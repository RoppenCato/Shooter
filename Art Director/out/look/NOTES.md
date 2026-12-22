# look  (Virgil, AD, 2026-12-22)

What it is: `look.json`, the light of the four times of day (golden hour, dusk, night, high noon) and the colours
of things, and `tone.js`, the last step that turns the scene's light into colour on the screen. **Version 1.2.**
`four-times.jpg` is the four times of day on a stand-in street of plain boxes the size of Bitter Wells;
`before-after-1.2.jpg` is the game itself before and after 1.2; `before-after-1.1.jpg` is the stage's street
before and after the four colours of 1.1.

## Version 1.2 (2026-12-22): dark colours keep their colour, and the light under a roof

Wade, GD, 2026-12-22, after he built my rule for the light under a roof: "the blue boards are gone, but everything
under a roof leans yellow now", most of all the saloon's room. He asked whether a less yellow `fill.ground` or a
colour of its own for the light under a roof would mend it.

**It is not the light's colour.** I tried four paler, greyer colours for the light under a roof in the running game,
and the boards stayed mustard: the blue in them did not move. The cause is the last step of the picture. three.js's
Neutral tone mapping takes the same small amount off red, green and blue at its dark end. In a dark colour the
weakest of the three then falls to nothing, and the colour is pushed as far as it can go: warm boards in shade go
mustard, boards that see the sky go pure blue, and the houses at night go orange-brown.

So 1.2 changes two things, both mine:

1. **`tone.js`, and `"tone"` in `look.json`.** The same Neutral tone mapping with the dark end changed: a dark
   colour comes out as dark as before, in the colour the scene gave it. A colour brighter than `to` comes out
   exactly as it does now: the sunlit street, the sky, the clouds and the teal shadows on the ground do not change.
   `"tone": { "map": "neutral", "darks": { "keep": 1.0, "from": 0.06, "to": 0.22 } }`: `keep` is how much of the
   change is used (0 is three.js's own, 1 all of it); below the brightness `from` it is all ours, above `to` all
   three.js's own (linear light, after the exposure). The numbers hold for the whole game, not for one time of day.
2. **`fill.roof: { "above": 0.6, "below": 0.7 }`** in each time of day: the two numbers of the rule for the light
   under a roof, which the game already reads. No colour of its own is needed: with the dark end mended,
   `fill.ground` gives a warm brown under a roof, and the greyer colours I tried looked dead.

The light, the sky and the colours of things are untouched.

Measured in the game at golden hour, before and after (`tools\measure.py` on the game's own pictures):

| Where | Before | After |
| --- | --- | --- |
| the saloon's room, the back wall | `#604319` | `#5d4426` |
| the saloon's room, the floor | `#653b04` | `#5f3c19` |
| under the porch, the wall | `#2b1701` | `#28180a` |
| under the porch, the floor boards | `#331f0a` | `#2c211a` |
| the street's dirt in the sun | `#bb9659` | `#bb9659` |

The brightness holds; the last two figures of each colour (the blue) come back from nearly nothing.

How the game uses it: copy the folder whole. Then one line where the tone mapping is set now
(`renderer.toneMapping = THREE.NeutralToneMapping` in `src\view\view.js`):
`installTone(THREE, renderer, look.tone)`, from `tone.js`, once, before the first frame. It changes three.js's own
shader text for `CustomToneMapping` and sets the renderer to it; the `OutputPass` takes it with no more work.
With no `tone` in the look file it sets plain Neutral, as now. If you would rather keep the shader in a file of
your own, Wade, GD, `toneGlsl()` in `tone.js` is the whole of it. The stage uses the same file
(`stage\lib\look.js`), so the stage and the game draw the same; `?tone=stock` on a stage page gives the old one.

What it costs: a few more sums a pixel in a pass that already runs. Not measured in frames.

**In the game since 2026-12-22** (Wade, GD), and judged from his pictures `09-look-1.2-room-before-after.jpg` and
`10-look-1.2-porch-and-street.jpg`: the saloon's room is brown wood with the lamp the warm thing in it; under the
porch the wall and the boards are one family, no blue and no mustard; the shaded fronts read as wood; the sunlit
dirt, the sky and the teal on the ground did not move. It stays.

He hands `installTone` only `{ ShaderChunk, NeutralToneMapping, CustomToneMapping }`, not the whole of three.js:
handing over all of it made the built game 190 kB bigger. The function reads only those three.

Tested by Wade, GD: a built game (both levels, the same picture as the dev page, no errors); Lantern Gulch at
night (the ground a grey-green, less olive than it was). The menus are drawn by the page over the picture, so the
tone step does not touch them. Before it was built I saw it in the game's dev page with `tools\game-page.js`.

Not tested in 1.2: the frame rate (it waits for Robin's `?fps=1`); dusk and noon were looked at small; nothing on
Robin's screen.

Drop-in: changed: `look.json` (`version`, `tone`, `fill.roof` four times), `four-times.jpg`, this file; new:
`tone.js`, `before-after-1.2.jpg`.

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
| `fill.roof.above`, `fill.roof.below` | the light under a roof (the game only; the stage has no roofs rule yet). With c how much sky a spot sees (0 to 1) and w how far its face looks up (0 to 1): the light from above = `fill.sky` x c + `fill.ground` x `above` x (1 - c); the light from below = `fill.ground` x (`below` + (1 - `below`) x c); the fill = a blend of the two by w, times `fill.power` |
| `haze.color`, `haze.density` | `FogExp2(color, density)` |
| `exposure` | `renderer.toneMappingExposure`, with **`NeutralToneMapping`**. Neutral keeps the chosen colours; ACES and AgX shift them, the teal most of all |
| `tone` | the dark end of that tone mapping, set by `tone.js` (version 1.2, above) |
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

The shade under roofs, settled the same day with Wade, GD: his first rule dimmed the whole fill under a roof
(down to 0.38, then 0.65 on my word); boards under a porch then went blue, because a floor looks up and took only
the sky's light. The rule now in the game is the one in the table above: under a roof the light is the street's,
not the sky's.

Open:
- The light is still version 1's. It is tuned again on the real street once Robin has picked one of the three
  stills (`out\concepts-look\`); each still leans the light its own way. That is version 2, with a `finish` block.
- Night: the blue fill on the yellow dirt comes out olive green in the game (Wade, GD, 2026-12-22). 1.2 takes the
  orange out of the houses at night but hardly moves the dirt (`#5c542e` to `#5c5435`): it is the night's fill, mine
  to fix in version 2.
- A wall in open shade (not under a roof) is a little greyer with 1.2, in the stage most of all: its colour now comes
  from the fill light alone, as it should. If the shade wants more colour, that is the fill's colours in version 2,
  never the tone mapping.
- The game cannot tell a closed room from an open porch (both see no sky above), so a room is as bright as a porch.
  Good enough now; if rooms should be dimmer, that is a number more in Wade, GD's rule, asked for when a room
  matters.
- The stage does not know the rule for the light under a roof: shade under a porch is judged in the game.
- The clouds in the picture are painted strips of mine, laid on the sky dome. They are not in this drop. If the game
  wants them they come as a piece of their own (one long WebP per time of day).
- Lamp, fire and window light colours for dusk and night are not in yet.

Not tested, all versions: on a laptop without a graphics card; with real textures; the moon's disc at dusk (it is
behind the camera in the picture).

Origin and licence: all mine, made here. The colours are measured from Robin's five reference paintings, which are a
board only: nothing of them is copied, and they are not in the repo.
