# The sound, as it stands

## In the game from the Sound Director

Nothing yet.

## Stand-ins made in code by Wade, GD (`src/audio/sound.js`)

Every sound is noise and tones made in the browser, one small function per event of the game, by the names in
`docs/sound-demands.md`: the three guns (near; the outlaws' from left or right and duller with distance), dry fire,
reloads, the gun swap, steps (dirt or planks, quiet when sneaking), jump and land, hurt, the fall, an outlaw hit and
down, spotted and alert, door, locked, unlocked, pickup, secret, cleared, and a wind for each level. Nobody has
judged them by ear: the AI tests with `?mute=1`. No music.

## How a real sound goes in

A file from `Sound Director\out\<name>\` is copied whole into `assets/sound/<name>/`, loaded once at the start, and
its event's function in `sound.js` plays it instead of the tones. Budgets in `docs/sound-demands.md`: OGG Vorbis
48 kHz, effects mono under 60 KB with 2 to 4 variations and a far version of each gun, music loops under 2.5 MB.

## The settings

One volume (Settings → Sound), kept in the browser. `?mute=1` on the address turns the sound off altogether.
