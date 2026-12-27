# The direction: the look of Shooter

Written by Virgil, AD, 2026-12-22, from Robin's five paintings in `C:\dev\Shooter\Art Direction\`. Robin's words are
quoted with the date. Everything else is mine until he has judged it. He picked the look on 2026-12-22: the big sky
(under "How painted, how real"). The budgets and the file forms are the game's:
`..\Game Developer\docs\art-demands.md`.

## The sentence

**A painting of the Southwest in 1880 that you can walk into: a deep teal sky with towering cream clouds over warm
golden land, a low sun, long shadows, and one red thing.** (mine)

Robin, 2026-12-22: "I want to make it inspiration from the files in the Art Direction folder" and "make sure to
create good lighting so it looks beautiful and historical."

## What the five paintings say

1. **The sky is the strongest colour in the picture.** Deep teal, never baby blue. It is twice as strong as anything
   on the ground.
2. **The land is warm and soft.** Golden grass, tan dirt, blue-grey sage, yellow chamisa. Never grey.
3. **The light is low and comes from the side.** Lit sides go cream and gold. Shadows go teal, or a warm near-black.
   A shadow is never grey, and never the same colour made darker.
4. **The clouds are towers.** Cream on the sun's side, blue-grey underneath, a bright rim where the sun catches them.
5. **One red thing.** A neckerchief, a saddle blanket. Everything else stays quiet round it.
6. **People carry a rim of light.** A bright edge along the hat, the shoulder, the horse's back.
7. **It is paint.** You see the brush. Nothing looks like a photo. (In the game the paint is flat and firm, after
   Robin's pick: see "How painted, how real".)

## The colours

Measured from the paintings (`tools\measure.py`). These are the game's colours. The full lists are in
`out\look\look.json`.

| What | Colours |
| --- | --- |
| Sky by day | deep teal `#02465f`, teal `#0a7c9c`, turquoise `#0b97b2` |
| Clouds | cream `#fff0d2`, warm cream `#c7bea0`, underside `#5f7f8c`, rim `#ffcf96` |
| Sunset sky | green-yellow `#b9cc8f`, peach `#ecb878`, rose `#dba3a6`, lavender `#c9bcd3` |
| Night sky | `#03323e`, `#0a5560`, `#2f7576`; moonlight `#b7dcd2` |
| Dirt and road | `#b89a6a`, `#a6824d`, `#c9b48a`; in sunlight up to `#e8cf7e` |
| Dry grass | `#c2b07f`, `#d8c27a`, `#a6824d` |
| Sage | `#69716e`, `#76939b`, `#89a29b` |
| Chamisa | yellow `#e8cf7e`, `#d9b84f`, its green `#8a8a4a` |
| Wood | `#7b6341`, `#5d4c32`, dark `#462e1e`; sun-bleached `#9f9f96` |
| Adobe | `#c9a57c`, `#bd9468`, `#d4b48c` |
| Red rock and mesas | `#a8705a`, `#985b4b`; far away they go purple `#7d6f8e` |
| Shadow | teal `#567176`, cool `#242b37`, warm dark `#2a1815`. The darkest thing allowed is `#120708` |
| The one red | `#a03a2c` |
| Steel, brass, walnut | `#2a2f36`, `#b08a3e`, `#5a3320` |

How strong: the sky is about 90 in 100 saturated. The land sits at 25 to 50. Only the sky and the one red go higher.
No pure black, no pure white.

## The light at each time of day

- **Golden hour** (the first level). The sun is low in the west, gold. Shadows are long and teal and cross the whole
  street. Sunlit walls go cream and gold. Dust in the air glows peach towards the sun. Hats and shoulders carry a rim
  of light. This is the game's signature hour.
- **Dusk.** The sun is down. The sky is the lamp: green-yellow on top, then peach, then rose, then lavender at the
  land. Light is soft, shadows are faint. The mesas are purple. A pale moon is up. Windows and lamps begin to glow.
- **Night.** Teal, never black. The moon is the light, cool and pale. The sky is full of stars. The only warm things
  are lamps, fires and lit windows, and they pull the eye.
- **High noon.** A white sun, high but west of overhead, so it reaches in through a window. Dark shadows under porches and hat brims. The deepest teal sky and the
  tallest clouds. Colours at their plainest and brightest.

Robin, 2026-12-26: "Do work on the lighting in the game so it looks nice and immersive". What came of it (mine, until he
has judged it): **light is a thing that happens, not only a colour.** The sun comes in through windows and doors as beams;
the shade of a cloud passes; the eye needs a moment out of the dark; a lamp that is shot goes out and the room with it. By
day a room is dimmer than the street, so the sun in it counts. At night the light stands behind the enemy.

## How painted, how real

**The big sky** (Robin, 2026-12-22: "I like the second"). He picked it from three stills of the first street
(`out\concepts-look`); the other two were the gallery oil (soft, fine, a pastel horizon) and the loose brush (thick
strokes everywhere, a turquoise sky).

**Bold and simple, like an old travel poster.** What that means for everything made, mine until he judges it:

- **The sky is deep teal all the way down to the land**, and one great cloud stands in it, cream on the sun's side
  with one flat blue shadow underneath. A few small clouds far off. Clear air: little haze.
- **Big flat shapes.** A wall is one field of colour with a few clean marks: the gaps between the boards, a knot, a
  mended plank. No grain drawn into every board, no speckle, no dirt for its own sake.
- **The light falls in a few clean steps**, not a soft slope: lit, half lit, shade, deep shade. Shadows have a firm
  edge and go dark. The shade keeps its colour: teal on open ground, a warm dark under a roof.
- **Edges are firm and shapes are plain.** A thing is drawn with as few planes as say what it is. The silhouette
  does the work.
- **Colour is a little stronger and the picture has more contrast** than the look file alone gives. Still only the
  sky and the one red are strong.
- **No brush marks are laid over the picture.** The paint shows in the flat fields and the firm edges. (I had put
  forward a mix with the loose brush's strokes; Robin picked the second as it is, so the strokes are left out.)

How it is built is in `out\look\NOTES.md` (the light and the finish) and in each delivery's notes. The four
steps of light go into how surfaces are lit, not into a pass over the screen (Wade, GD and mine, 2026-12-22: a
filter over the whole picture costs too much on a laptop and swims when the player walks).

## Blood and gunfire

Robin, 2026-12-22: "I want the blood and shooting effects to be expressive, impactful and artistic." And the same
day: "The reloading and gun handling needs to feel satisfying also. Running around shooting should almost feel like
an 'artistic dance of music and violence'." And: "I also want you to work extra hard on the model of the hand and the
guns. Make animation look amazing, engaging, smooth and feel snappy. The fire from the gun needs to look nice as
well. Get some really good effects on there."

**Picked: 3, thrown paint** (Robin, 2026-12-24: "Thrown paint i think"). Soft and wet: glowing fire, rolling smoke, red
paint flung off a brush. He said "i think", so it stays easy to change until he has played with it.

**A headshot is more** (Robin, 2026-12-24): "Also add more blood if its a headshot, and give an extra effect that you can
really see and feel the impact".

What that is (mine, until he has felt it): a great burst behind him so he is one dark shape in front of it, a ring swept
once round him with a dry brush, the world held still for 0.07 s, the picture punching in. `out\effects\`.

**The six-shooter's reload ends with the cylinder spun** (Robin, 2026-12-24, ending 2).

What holds beside it (mine):
- **Blood is the red.** The one red of the picture belongs to the outlaw's neckerchief and to blood, and to nothing
  else. That is what makes a hit strike.
- **It is art, not anatomy.** Shapes, marks and paint: never wounds, never flesh.
- **A hit is read at once.** Big and clear in its first moment, at the distance of a fight, then gone or settled.
  What stays on the ground and the walls tells where the fight was.
- **1880.** Black powder: a great flash and a cloud of white smoke at every shot.
- **Everything the gun does is a beat.** The hammer back, the shot, the kick, the cylinder turning, six shells
  falling one by one, the gate snapping shut. Each is one clear pose held for a moment, not a blur, so a fight has
  a rhythm the music can sit on. The reload is a small performance, never a pause. (The beat itself, and how the
  music follows it, are Wade, GD's and Hank, SD's; the poses and the marks are mine.)
- **The hand and the guns are the most looked-at things in the game**, so they get the most work: a real hand
  with fingers that grip, cock and load; a gun with every working part. Smooth and snappy together means: fast into
  a pose, a small settle after it, never a slow drift (mine).
- **The fire from the gun is more than a flash:** a tongue of fire towards the target, fire out of the sides at
  the cylinder, burning grains of powder flying on, then the smoke (mine; all true to a black powder revolver).

## The enemies and the armoury

Robin, 2026-12-24: "making the enemies look more detailed", and "add more guns, like * shotgun * sawn off shotgun * rifle
* sniper (aim with right click) * knife (throw with right click)".

- **The outlaws: 1 for the gang, 2 for the wanted man** (Robin, 2026-12-24: "1 and 2 as you said. Make some variations to
  them so they dont all look the same when spawned random"). From three stills, `out\concepts-outlaw\`.
  Mine, in `out\outlaws\`: the variations are dealt like cards, so a hat or a coat comes back only when the others are
  used; what tells the kinds apart is the gun and how it is held, never a colour; they move by live code, not clips, so
  no foot slides and no two are in step; every head stays inside the game's head zone.
- **Each weapon is known by one thing at a glance (mine):** the rifle by its brass frame, the shotgun by its two long
  twisted barrels and tall hammers, the sawn-off by its raw cut wood in one hand, the sniper by the brass
  telescope, the knife by its bare blade.
- **A gun shows its own count where it can (mine):** a fired hammer of the shotguns stays down.
- Robin, 2026-12-24 (to Wade, GD): "there should be a light recoil when shooting (more with shotgun) so you feel the
  shooting. It shouldnt affect aiming too much tho cause gaming should feel smooth". The clips kick the gun in the
  hands; the eye's kick is Wade, GD's.

## The Canyon Queen

**The old mansion** (Robin, 2026-12-27: "Yeah do 4"; and before it: "I like the wooden brick look. It should feel like an old
hotel/mansion. The layout inside should mqke you wanna explore"). How I read it (mine):

- Brown brick below, weathered boards above, steep roofs, one lit tower room. The last sun outside, lamps inside.
- Below it is rich and worn: walnut, green damask, gold. The higher and the further back, the poorer: thin paper, old newspapers, laths.
- Something always leads on: light under a door, a door ajar, a room seen before one can get into it.
- No red in it. The red is the outlaw's and the blood's.

## Amber Lake

**The village on stilts** (Robin, 2026-12-27: "I guess village on stilts, for the earlier question"; he picked it from three
lakes, `out\concepts-lake\`; and before it: "cozy big village by a big lake"). How I read it (mine):

- The hour before the sun. A blue lake, snow mountains, and warm windows everywhere: the cozy is the light in the houses.
- Painted board houses on piles, no two the same colour, boardwalks, boats, lamps on posts.
- The brewery is a timber tower with a great water wheel, and the wheel turns everything inside.
- It is the darkest of the levels. An outlaw always has a lamp, a window or the bright water behind him.
- No red in it. The red is the outlaw's and the blood's.

## The Paper Circus

**Old circus prints, cut out and stood in layers.** Robin sent five pictures of his own (2026-12-27: "For the paper im thinking
this kind of style"; before it: "lots of those "papercut figures" style if you know what i mean. With moving parts and layers"),
and said yes to the still made from them, `out\concepts-circus\4.jpg` (Robin, 2026-12-27): "Yeah thia paper looks much better. Now
it needs to be connected and fit with circusbuildings, tents and normal buildings so you cqn build a big circus event level", with
a fun house ("scale is weird. Optical illusions. Uneven. Walking inside feels weird and crooked"), a mirror house and a shooting
range. How I do it (mine):

- Engraved ink lines that follow the form, a pale cut edge round every card, a shadow on the card behind.
- Houses, tents, floors and doors in the same ink: every wall is a printed sheet, every corner has its cut edge, every flat piece is
  a card. Nothing in the place is painted in the town's way but the men, the guns and the glass.
- Faded print colours: wine red, old gold, sea green, cream. A violet night with ruled lines and rays.
- Rows of small glass lamps in amber, sea green, rose and violet. Lamps are what one walks towards.
- Here the cloth may be wine red, and a nose may be red. Everywhere else red stays the outlaw's and the blood's.
- What tricks the eye keeps the hand honest: a floor that looks crooked is walked as it is, a mirror breaks with one ball, and a way
  through is never hidden by a trick alone.
- His pictures are a board. Nothing in them is copied, and they never go into git.

## The menus and the screen in play

**The town's painted signs** (Robin, 2026-12-27, in Wade, GD's chat). He turned the paper bill down when he saw it built: "No that menu
looks awful. Do something more clean. Wooden, western.", and to the signs: "Yeah better with those "signs style" i think". The screen in
play does not have to match: "the UI doesnt need the same look. The UI wqs pretty okay as it were but could be improved".

- **The game is called Long Gone** (Robin, 2026-12-27: "Lets call it Long Gone"). On the board it is one long line, with no ornament: the letters are the picture. (the line is mine)
- One title board on chains, the shape and the gilding of the town's SALOON (`out\menu\title\`), and plain painted boards under it. (mine and Wade, GD's)
- Clean: planks, one gold line, big gilt letters, almost no wear, two ornaments at most. (mine)
- What the bill taught: a clever idea with many papers, tears and sizes of letter was too much. A menu is one thing, said once.

## What "beautiful and historical" means on the screen

**Beautiful: the light does the work.**
- Every view has a lit side, a shadow side and a piece of sky.
- The sun stays low wherever the level allows. Low sun gives long shadows and warm walls.
- Distance comes in layers: the street sharp and warm, the land behind paler, the mesas purple, then the sky.
- Something bright sits behind something dark. An outlaw stands against a lit wall or the sky, never lost in shadow.

**Historical: 1880, and nothing newer.**
- Sawn planks, square nails, adobe, tin, canvas, rope, leather, iron. Hand-painted signs in the letters of the time.
- Oil lamps and fires. No electric light.
- Dyes of the time, faded by sun: indigo blue, madder red, butternut, black gone brown.
- Guns of the time: blued steel, brass, walnut. Worn bright at the edges.
- Everything is used. Sun-bleached, dusty, mended. Nothing is new and nothing is perfectly straight.

## What the game never looks like

- Never a grey or brown shooter. Never a baby-blue sky.
- Never pure black shadows or pure white light.
- Never neon, plastic or chrome. No lens flares. No orange filter over everything.
- Never a photo. No photo textures.
- Never cartoon-cute: no big heads, no toy guns.
- Nothing from another game or a film. Everything is ours.

## The form the art takes

The game is 3D and first person (Three.js). So:

- **The look** is `look.json`: the sky, the sun, the haze and the fill light for golden hour, dusk, night and noon,
  and the colours of things. The game reads it straight in.
- **Surfaces** are painted textures that tile: 512 or 1024 px, WebP, under 300 KB.
- **Things** are low models as `.glb`: metres, y up, front towards +z, origin on the ground. A prop under 1 500
  triangles, a figure under 6 000, a gun in the hand under 8 000, a building piece under 2 000.
- **Figures and guns** carry their clips inside the `.glb`: `idle`, `walk`, `run`, `aim`, `fire`, `hurt`, `die`;
  the gun in the hand `idle`, `fire`, `alt`, `reload`, `draw`.
- **Wade, GD lays out the levels. Virgil, AD decides how everything looks and dresses the levels.**

**The judging size is 1920 by 1080**, a computer screen. Everything is judged in the stage (`stage\`, drawn with the
game's own three.js) under the game's light at golden hour, at the distance it is seen from in the game.

## Arms

- **An arm hangs from a real shoulder** (from Robin's word on the left arm, 2026-12-24; the numbers mine). The elbow is
  worked out from the shoulder and the hand (`stage\lib\armbend.js`), never set by eye. A wrist bends to about 60
  degrees back or forth and 25 to the side. `stage\arms-bend.html` measures every clip; above 1.3 is changed.
- If a hand can only reach a thing with a folded wrist, the thing is held differently. The wrist is not forced.

## Before anything is shown

1. It reads as one shape at a quarter size, in grey.
2. It has a lit side and a shadow side. The shadow is teal or warm dark, never grey.
3. Nothing is strong in colour but the sky and the one red.
4. It was judged at 1920 by 1080 in the stage, under the golden light, at the game's distance, beside a figure.
5. A texture tiled 3 by 3 shows no seam and no stamp.
6. Nothing in it is newer than 1880.
7. It is inside the budget, and its `NOTES.md` says what was not tested.
8. It is ours: nothing copied.
