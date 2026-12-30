# The studio's tools

Shooter is 3D and first person, so the studio's eye is **the stage**: pages under `stage\` that draw with the game's
own three.js under `look.json`, photographed by `shot.js`. Run everything from the studio folder. Every script's header
says what it does and its command; this is the short list.

## The tools this game uses

| Tool | What it does | Command |
| --- | --- | --- |
| `shot.js` | the camera: opens a stage page in Chrome without a window, lets the page save its pictures under `work\` or `out\`, prints the page's log and errors, closes. Serves the studio folder, the game's three.js at `/three/` and the game's `src` at `/game/`. Two can run at once; with more the graphics card may hand back a black picture (a file of about 40 KB): look at the size it prints and run it again | `node tools/shot.js "stage/street.html?hand=1"`; `--wait 60`; `--serve` for a browser at `http://localhost:4610/stage/...` |
| `clouds-paint.py` | paints the game's clouds, shapes only, into `out\look\clouds.webp`; about 45 seconds | `python tools/clouds-paint.py` |
| `clouds-soft.py` | the same clouds smoothed over their single balls, a quarter of the size, for a sky that must be calm (`clouds.calm` in `look.json`) | `python tools/clouds-soft.py out/look/clouds.webp out/look/clouds-soft.webp` |
| `game-shot.js` | photographs the running game from the command line: opens it in a Chrome without a window, runs your lines there with `game-page.js` at hand as `g`, prints what they return, closes; about five seconds. The game's dev server must be up (`--port` for one on another port). `--q low` picks the game's picture setting; `--soft` draws without the graphics card (slow; for comparing costs). `--try` puts the guns from `out\` in place of the game's own, in that page only. If Wade, GD changes a file at that moment the page loads again: run it once more | `node tools/game-shot.js "await g.things(); await g.shot('bar', [-17.75, 3.6, 78, -10])" --size 1920x1080` into `work\game\` |
| `game-page.js` | photographs the game itself and tries `tone.js` and the look file in it, with no file of the game touched: it runs inside the game's dev page, loaded from the stage's server. The steps are at the top of the file | `node tools/shot.js --serve`; open `http://localhost:5180/?mute=1&drive=1&level=bitter-wells` in the browser pane at 1280 by 720; there: `const g = await import('http://localhost:4610/tools/game-page.js'); await g.shot('porch', [-7.9, 9, 0, 0])` into `work\game\` |
| `measure.py` | the main colours of a picture with their share, or the colour of a box in it: how Robin's board and our renders are compared in numbers | `python tools/measure.py picture.png [--k 8] [--box x0,y0,x1,y1]` (the box as 0..1) |
| `blender.js` | runs a Blender Python script headless (models, bones, the `.glb`) | `node tools/blender.js build/model.py -- args` |
| `hand-thin.py` | thins the sculpted hand to so many triangles and lays it flat for its picture (in Blender) | `node tools/blender.js tools/hand-thin.py -- 2440`, between `stage/hand.html?step=1` and `?step=2` |
| `board.js` | a contact sheet of a folder of pictures (reference boards, screenshots) | `node tools/board.js <dir> board.jpg [columns] [cell px]` |
| `concepts.js` | two to four stills side by side with a big number and a label each, as one picture | `node tools/concepts.js pick.png --labels "a\|b\|c" 1.png 2.png 3.png` |
| `shrink.py` | every PNG of a folder to a palette PNG, about a third the size; not for soft gradients | `python tools/shrink.py out/<name> [--skip glow] [--dry]` |
| ffmpeg | scales, stacks and converts pictures (PNG to JPEG or WebP), makes a short MP4 of frames | `C:\dev\ffmpeg\bin\ffmpeg.exe -i a.png -vf scale=1440:-1 a.jpg` |

## The stage

| Page | What it shows | Saves to |
| --- | --- | --- |
| `stage\street.html` | a level of the game as a still at 1920 by 1080, from the player's eye, with the outlaw and the gun in the hand. `hand=1..3` (the three hands of the look), `time=golden\|dusk\|night\|noon`, `level=`, `name=` (the file's name), `plain=1` (no outlaw, no gun), the camera `cx, cy, cz, yaw, pitch, fov`, the outlaw `ox, oz, oyaw`, the gun `gx, gy, gz, grx, gry` | `work\stills\` |
| `stage\look.html` | the four times of day of `out\look\look.json` on plain boxes, and all four on one picture | `work\look\` |
| `stage\surfaces.html` | every painted surface, tiled, in the light, per hand | `work\surfaces\` |
| `stage\model.html` | one model alone and in its place, with its triangle count: `lib=` a file of `stage\lib\`, `fn=` its builder, `mode=hand\|figure` | `work\<lib>\` |
| `stage\gun.html` | one clip of the gun in the hands as a sheet of moments: `clip=`, `n=`, `cols=`, `t0=` (one moment), `whole=1` (the whole picture), `time=`, `load=yaw,pitch,roll,x,y,z` (another loading pose); `glb=1` draws the file itself, `check=1` measures it against the model | `work\sixgun\` |
| `stage\hand.html` | the hand: `step=1` sculpts it, `step=2` paints it | `stage\assets\` |
| `stage\grip.html` | closes the fingers on the grip and finds the thumb's places on the hammer, by measuring: `solve=1`, `show=rest\|over\|reach\|half\|pulled` | `work\hand\` |
| `stage\pinch.html` | finds how a cartridge is held between thumb and finger and pushed home | `work\hand\` |
| `stage\fx.html` | a gunfight frame by frame with the blood and the gunfire: `take=`, `at=`, `film=1`, `slow=`, `from=`, `to=`, `rig=1` (the hands with their clips) | `work\fx\` |
| `stage\arms.html` | one of the new guns (`gun=rifle\|shotgun\|sawnoff\|longrifle\|knife\|heavy\|pair\|derringer\|dynamite\|lasso\|axe\|oil\|harpoon\|quick\|marshal\|nine\|thirty\|broom\|hayfork\|hook\|anchor\|rocket`): held, a clip as moments (`clip=`, several with commas, `n=`, `at=`), `alone=1`, `aimed=1` (right button), `glb=1` (the finished file, measured against the rig) | `work\arms\` |
| `tools\glb-small.mjs` | makes a `.glb` about 40 % smaller with nothing seen (directions, picture places, weights and turns in small whole numbers): `node tools/glb-small.mjs in.glb [out.glb]`. Run it after `arms-export.html` and `export.html`, for every gun, and write the new size into the `.json` |
| `stage\arms-bend.html` | how hard each wrist is bent in every clip (`hand=L\|R`, `gun=`, `clip=`; `spins=1&at=` tries a hand turned round what it holds) | the terminal |
| `stage\pinch-point.html` | finds how a round is held to point on past the fingers | `work\hand\` |
| `stage\arms-before-after.html` | the hold and reload of any gun file, frame by frame; `python tools\before-after.py <old folder> <film> [guns]` runs it for old and new and cuts the film | `work\fx\ba-*\` |
| `stage\arms-grip.html` | closes the fingers on a new gun by measuring | `stage\assets\grips.json` |
| `stage\arms-export.html` | writes a new gun's `.glb` and `.json` (the knife's flying one too) | `out\<gun>\` |
| `tools\arms-out.sh` | a weapon written out small, its hands lent from the six-shooter: `bash tools/arms-out.sh quick marshal` (three at a time at most) | `out\<gun>\` |
| `stage\turns.html` | how far each hand is turned round what it holds, clip by clip (`gun=`): for things that are swung | the terminal |
| `stage\arms-film.html` | a short fight with one gun: `at=` moments, `film=1` every frame and the list of sounds; then `python tools\arms-film.py` (the films with Hank, SD's sounds) and `python tools\arms-sheet.py` (the still sheets) | `work\fx\` |
| `stage\outlaw.html` | the three outlaws to pick from: `man=1..3` (0: the man of boxes), `view=face\|round\|head`; `tools\outlaw-sheet.py` puts them on one sheet | `work\outlaw\` |
| `stage\export.html` | writes the six-shooter's `.glb` and `.json`; `out=` for a trial elsewhere | `out\six-shooter\` |

`stage\lib\`: `boot.js` (log, save, done, the query, a seeded random), `look.js` (the sky dome and the lights from one
entry of look.json), `clouds.js` (the cloud strip and the far-land strip, painted on a canvas), `paint.js` (the
surfaces, each a canvas that tiles), `town.js` (houses and props built from the game's level data, and their
dressing), `plants.js` (sage, chamisa, grass as crossed cards), `figure.js` (the outlaw), `gun.js` (the six-shooter in
the hand), `still.js` (the three hands and the finish of a still).

The coordinates are the game's: x east, z south, y up, metres; yaw 0 looks north, 90 west.

Every page draws with the look file's `tone` (`out\look\tone.js`: the dark end of the tone mapping); `tone=stock` on
a page's address draws with three.js's own, for a before. The stage has no rule for the light under a roof: shade
under a porch or in a room is judged in the game, with `game-page.js`.

## What they need

- **Node** (24 on Robin's PC) and **Chrome** (found under Program Files, or `CHROME` in the environment) for `shot.js`.
  Three.js comes from the game's `node_modules`; nothing is installed in the studio.
- **Python 3 with PIL and numpy** for `measure.py` and `shrink.py` (Robin's PC has Python 3.14 with both).
- **Blender** for models: `blender.js` finds the newest install under `C:\Program Files\Blender Foundation` (5.2 on
  Robin's PC), or `BLENDER` in the environment, or `"blender"` in `paths.json`.
- **`@napi-rs/canvas`** for `board.js` and `concepts.js`: `"canvas"` in `paths.json` points at a copy on Robin's PC.
- To look at a picture, use the Read tool on the PNG or JPEG. The Read tool cannot open WebP: convert it with ffmpeg
  into the scratch folder first.

## From the template, not used here

The template's sprite tools came with the studio and stay for the lessons in them: `rig.js`, `pack.js`, `sheet.js`,
`compare.js`, `look.js`, `player.js`, `chrome.js`, `paint.js`, `anim_gif.js`, `gif.py`, `sprites.js`. They make 2D
atlases; Shooter has none. The template's pages in `viewer\`: `pick.html` (numbered pictures to pick from on a phone; copy it beside the
pictures, fill its JSON block, publish the folder as an artifact) is of use; `moving.html` plays sprite atlases and
is not. `blender\` holds an earlier game's Blender scripts for sprites; its Mixamo binding is the part worth reading.

`signs-pack.py`: the signs' sheet made small for the game: `node tools/shot.js "stage/signs.html?view=atlas"`, then `python tools/signs-pack.py`.

`land-places.mjs`: where the town's small things stand: `node tools/land-places.mjs` writes `stage/lib/land/dressing.js` and the solid ones into
`work/land/solid-level.txt` for the level's data. It says which stand in a wall or in the air. `land-life.txt` is its list of what moves by itself.
Every piece alone: `node tools/shot.js "stage/kit.html"`; the plants: `stage/land.html`.

- `node tools/circus-out.mjs`: packs what `stage/circus-export.html` left in `work\circus\out\` into `out\circus\models\` (sheets as WebP, still light, rules for the game). **After any change to `stage\lib\houses\shell.js`** (or anything else three of the town's houses in the circus are drawn with) their light must be worked out again: `node tools/shot.js "stage/circus-export.html?part=light" --wait 110`, 15 seconds.
- `node tools/show-out.mjs`: packs what `stage/show-export.html` left in `work\show\out\` into `out\circus-show\models\` (the audience, the fire, the beasts of the great tent, with their code).
- `node tools/mission-out.mjs <folder> [path to mission.js] [--count]`: writes the old mission's code and its light (`light.bin`) from `stage\lib\mission\` and Wade, GD's plan; says how many triangles each part has.
- `bash tools/game-patch.sh out/<name>/game.patch src/view/view.js ..`: what my copy of the game changes in Wade, GD's files, as one patch, tried on a clean copy. `LIVE=work/circus/live` before it: from another copy.
- `node tools/train-light.mjs [cars.js] [light.bin]`: the still light of the whole train, inside and outside, written where you say. `node tools/train-export.mjs [--try]`: the rooms alone, as the game reads them.
- `node tools/train-words.mjs`: the words painted on the train, cut into triangles from our own letters, into `stage/lib/train/words.js`.
- `node tools/lake-light.mjs [--lake lake.js] [--out light.bin]`: the still light of Amber Lake's houses, two seconds. After any change to a wall, a door or a lamp there, or to `stage\lib\amber`.
- `stage/lake-names.html`, then `python tools/lake-names.py`: the names painted on the lake's boards, one small `.webp` each.
- `node tools/queen-light.mjs [grand.js]`: the still light of the Canyon Queen's rooms, and its hour as `sky.json`, into `out\canyon-queen\models\` (two seconds). After any change to a wall, a door or a lamp.
- `tools\queen-shots\`: the hotel in my own copy of the game (`work\hotel\game`, port 5201). `sync.sh` lays my files in it, `r.sh` takes rooms, `v.sh` takes any view at the hotel's own metres, `see.sh` compares 1 644 pictures with the whole hotel drawn (is anything hidden that ought to be seen) and counts their triangles, `cull.sh <level>` does the same for chairs and outlaws, `countall.sh` says which meshes make up a view, `merge.sh` brings Wade, GD's newest commit into my copy, `map2.py` and `rooms2.py` make the map and the page of rooms, `drawn.sh` says what a view costs and why, `solid.mjs` lists what I draw and the rules let a man walk through, `stages.py` lays the drops one on the other for their patches. They were run from `work\hotel\`, where they look for each other.
- `tools\town-shots\`: what a level costs and whether a change can be seen, with two copies of the game side by side (before on port 5204, after on 5203, each with its own `cacheDir` in `vite.config.js`). `survey.sh` counts triangles and draws from every open spot of a level, `count.sh` says which meshes make up one view, `ab.sh` puts the same views before and after next to each other, `cmp.sh` compares hundreds of them by numbers, `cull.sh` tells whether anything is left out that should be seen, `pop.sh` walks and tells whether anything jumps, `crop.py` cuts a piece out at full size.
- `bash tools/cliff-shots/c.sh stilts "0,0,5,12" name`: a town on the cliff (stilts, rock, crown) in my copy of the game; then `python tools/cliff-shots/page.py` makes the numbered page.
- `stage/found.html`: what lies about to be found, one by one and as they lie; `stage/down.html`: a man pulled off his feet, dragged and up again, as moments; `stage/arms-film.html?fight=<gun>`: a weapon's clips in a fight, frame by frame.

`ranch-export.mjs`: the houses of his ranch (the barn) as the game reads them: writes `ranch.json` and `light.bin` into `out\ranch\models\ranch`. After any change to `stage\lib\ranch-plans.js` or `stage\lib\ranch\barn.js`.
- `python tools/bedrock.py stage/assets/bedrock.webp`: the paint of the rock in beds, drawn from numbers (7 metres a square, no colour of its own to speak of: the beds give it).
- `node tools/game-shot.js "$(cat tools/twice.js)" --level amber-lake`: floors that lie at one height and would flicker, by the triangles as they are drawn; square metres, which mesh and paint, and where.
