# The sniper: a buffalo rifle with a telescope

Virgil, AD, 2026-12-24. Robin asked for a "sniper (aim with right click)" (2026-12-24). That it is a single-shot buffalo
rifle with a brass telescope is mine: that was the long shot of 1880. What is the same for all the new guns:
`out\armoury\NOTES.md`.

A heavy barrel, honey-coloured curled wood, a buffalo cut into the frame, a leather cuff on the stock with five long
rounds, and a long brass telescope on top. One shot, then a round by hand.

| File | What |
| --- | --- |
| `longrifle.glb`, `longrifle.json` | the model with its clips, its numbers |
| `scope.png` | the view through the glass: 1080 by 1080, see-through, 139 KB |
| `longrifle.jpg` | six pictures: alone, held, to the eye, through the glass, the shot, one long round |
| `longrifle.mp4` | nine seconds, with sound. Not in git |

| Clip | Length | Moments |
| --- | --- | --- |
| `idle` | 2.60, loops | the hammer stands back |
| `fire` | 0.45 | the shot is the first frame |
| `reload` | 1.50 | the lever down **0.20**, the long case flies 0.25, the round in **0.75**, the lever home **1.05**, the thumb draws the hammer **1.32** |
| `dry` | 0.40 | the click at 0; the lever a third down at 0.20 to look, shut again at 0.30 |
| `draw` | 0.60 | the hammer back at 0.42 |

## The glass

- `hold.aim` brings the telescope to the eye. In the film: 0.30 s from the hold to the eye, and at about four fifths of
  the way the picture changes to the glass and the gun is hidden.
- `scope.png` is square. Draw it as high as the screen, in the middle, and fill the sides with `rgb(13, 11, 16)`. The
  clear round hole takes **0.86** of its height (`scope.glass` in the JSON). The wires are in the picture; their
  crossing is the middle of the screen.
- 4.5 times larger is Wade, GD's number; the film uses it and an outlaw 45 metres off stands about a sixth of the
  glass high.
- Three small marks under the crossing are only a drawing now. If the bullet drops with distance they could mean
  something.
- After the shot the film stays on the glass for 0.45 s, so you see the hit, then comes down to load.
