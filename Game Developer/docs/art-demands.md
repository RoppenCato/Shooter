# What art the game needs, in what order, for Virgil, AD

The Game Developer's list of what to make, in waves, each wave tagged with its chapter; the budgets at the top are the
Game Developer's to set and confirm, and the studio delivers inside them (or asks first). How the game reads the art
is in `docs\state\art.md`; the studio's own direction sheet is `..\..\Art Director\docs\direction.md`.

The game is 3D and first person, in the browser (Three.js). So the art is a look (colours, sky, sun, haze), painted
textures that tile, and low models, not sprites and atlases.

## The budgets (Wade, GD, 2026-12-22; mine until felt)

- **The judging size**: 1920 by 1080, a computer screen, full screen. Checked in the browser pane at 1280 by 720.
- **The frame rate**: 60 a second at 1920 by 1080 on a laptop without a graphics card of its own (to confirm with
  Robin: open question 4 of the brief).
- **Models**: `.glb` (glTF binary), in metres, y up, the front towards +z, the origin on the ground under the middle
  (a figure: between the feet; a gun in the hand: at the grip). One material where it can be.
  A figure under 6 000 triangles; a prop under 1 500; a building piece under 2 000. **A gun seen in the hand, with
  both hands: under 12 000** (Wade, GD, 2026-12-23, on Virgil, AD's ask; it was 8 000): it is the nearest thing on
  the screen and there is one of it. It may carry two painted pictures inside its file (one for the skin, one for
  the gun), each at most 1024 px square and 300 KB, colour only; the whole file under 1.5 MB, at most 8 draws. Its
  data file may say where it is held (`hold.at`, `hold.turn`) and the steps of light for each paint
  (`light.<paint>`): the game reads them.
- **Textures**: painted, tiling, 512 or 1024 px square, WebP (or PNG where it must be sharp), under 300 KB each.
  Colour only at first; a normal map only where the light needs it. Colours in sRGB.
- **Motion**: clips inside the `.glb`, named `idle`, `walk`, `run`, `aim`, `fire`, `hurt`, `die`; the gun in the
  hand: `idle`, `fire`, `alt`, `dry`, `draw`, `reloadStart`, `reloadRound`, `reloadEnd` (a gun that loads in one move:
  `reload`), with the moments inside each clip written down in seconds (the hammer's click, the round's seat): the
  game lays them on the rules' moments. Until a figure has bones, it may come as a still.
- **The look file**: `look.json`, one entry per time of day (`golden`, `dusk`, `night`, `noon`) in the shape of
  `src\data\skies.js` (`SKIES`), and the colours of things in the shape of `PALETTE` in the same file.
- **The first load**: under 15 MB with the sound. Never raw Mixamo files in the repo.

## Wave 1 (chapter 1): the look and the first street

| Piece | What | Big work? |
| --- | --- | --- |
| The direction | `docs\direction.md` from Robin's five paintings: the colours, the brush, the light at each time of day | no |
| The look | three stills of the first street at golden hour, a six-shooter in the hand and one outlaw in the street, at 1920 by 1080 | yes: three concepts, Robin picks |
| The look file | `look.json`: sky, sun, haze, fill and the colours of things, for golden hour, dusk, night and noon | no |
| The ground and walls | tiling paint: dirt, road, dry grass, planks, dark wood, plank floor, adobe, stone, shingle roof, rock | no |
| The six-shooter in the hand | hands and gun, with its clips | yes if Robin wants to pick; else no |
| The outlaw | one figure (the gunman) with its clips; hat, coat and neckerchief colours that can be changed per kind | yes: three concepts |
| The street kit | barrel, crate, trough, hitching rail, hay, wagon, well, lamp post, water tower, fence | no |
| The plants | sage, chamisa, dry grass tuft, prickly pear, cactus, a cottonwood | no |
| The UI kit | the letter's look, the crosshair, health and rounds, the cards (level start, cleared, fallen) | no |

What stands there now, as stand-ins made in code: boxes with painted-in-code textures, figures built from boxes, the
colours from `src\data\skies.js`. A drop replaces a stand-in; the game never waits for one.

## Wave 2 (chapter 2): the repeater, the coach gun, the other outlaws, the night camp

The repeater and the coach gun in the hand; the rifleman, the shotgunner and the wanted man; the rock, the cliff, the
tent, the campfire and the bedroll of the gulch; the title screen (big work: three concepts).

## Rules for every piece

Judged at the judging size in the real scene, under the game's own light; whole folders delivered into `out\<name>\`
with a NOTES.md and a picture into the chat; small files; nothing from other games; the origin and licence of
anything from outside written down. Robin's five paintings are a board for colour and light: nothing of them is
copied, and they stay out of the repo.
