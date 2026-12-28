# What the browser pane can open

The dev server: the launch config `game` (`C:\dev\Shooter\.claude\launch.json`), port 5180. Always with `?mute=1`
when the AI tests.

| Address | What it is for |
| --- | --- |
| `http://localhost:5180/` | the game as Robin plays it |
| `…/?mute=1` | the same, silent |
| `…/?mute=1&level=bitter-wells` | straight into a level (ids: `bitter-wells`, `lantern-gulch`, `noon-train`, `canyon-queen`, `amber-lake`, `paper-circus`) |
| `…/?mute=1&drive=1&level=<id>&seed=7` | no mouse lock; the game is driven from `window.dev` (below) |
| `…/?mute=1&bot=1&level=<id>` | the test bot plays in the real picture |
| `…&beat=0` · `1` · `2` | the beat test set for this visit: off, in time, locked (not kept; without it the saved setting holds) |
| add `&q=low` / `medium` / `high` | the picture's setting for this visit |
| add `&fps=1` | frames a second, draw calls, triangles and sharpness in the corner |

## `window.dev` (with `?drive=1` or `?bot=1`)

- `dev.start('lantern-gulch')` · `dev.sky('dusk')` (the same level under another time of day: golden, dusk, night, noon)
- `dev.place(x, z, yawDeg, pitchDeg, y?)` stands the player somewhere, looking a way (0 north, 90 west)
- `dev.play(levelData, plans?)` reads and starts a level that is in no file of the game (the shape of a file in
  `src/data/levels`), with house plans laid over the game's own (`dev.plans`); it returns the level's id, or the
  list of what is wrong with it in plain words. How Virgil, AD tries a layout or a plan from outside.
- `dev.held.fwd = 1` (also `strafe`, `crouch`, `sprint`, `fire`, `alt`, `reload`) · `dev.press('fire')` (also `alt`, `jump`,
  `reload`, `use`, and `dev.press('weapon', 'rifle')`)
- `dev.frames(60)` draws frames now (a hidden pane draws almost none by itself) · `dev.step(60)` steps the game only
- `dev.paused = true` stops the game's clock · `dev.god = true` keeps the player alive
- `dev.view.setFinish({ steps: [0, 0, 0, 0, 0.16, 0.4, 0.72, 1], stepLamps: false })` tries the light in steps (look 2) in the
  running game; `dev.view.setFinish(null)` is the smooth light again
- `dev.start('ranch-home')` or `?level=ranch-home`: his ranch · `?guns=1`: every weapon in the belt · `dev.keep({ found: [...], belt: [...] })` changes the save in
  memory only, `dev.save()` shows it
- `dev.song()` tells which song plays, how far into it and how loud, and on a train how its wheels lie to it (with `?vol=0`, after a real click)
- `dev.beat(2)` sets the beat test (0 off, 1 in time, 2 locked) without keeping it
- `dev.state()` where the player is, the stats, what the last frame cost · `dev.game()` the whole state

The pane cannot take the mouse: a level started from the menu there pauses itself at once. That is the guard working.
A save made in the pane is not Robin's.
