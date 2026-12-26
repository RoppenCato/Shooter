# The pictures of the three trains (2026-12-26)

`set.js` puts a train and its land in place of the stand-in (`use('lady' | 'hauler' | 'ironclad')`) and takes a picture
from anywhere (`look(name, [x, y, z, yaw, pitch, fov])`). `three.js` takes the engine and the roof for all three, `q.js`
the side, `film.js` 120 frames from the roof (put a train's name in quotes in place of `WHO`), `pages.py` lays out the
numbered pages.

They run through `tools\game-shot.js` in the studio's own copy of the game (`work\houses\game`, port 5199), on the level
`noon-train`. The copy's `src\view\view.js` needs one thing the game does not have: in `renderMenu`, a camera that
follows `window.eye = [x, y, z, yaw, pitch, fov]`, because anyone who stands on the land in that level is left behind.
