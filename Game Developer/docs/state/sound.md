# The sound, as it stands

## In the game from the Sound Director

Nothing yet.

## Stand-ins made in code by Wade, GD (`src/audio/sound.js`)

Every sound is noise and tones made in the browser, one small function per event of the game, by the names in
`docs/sound-demands.md`: the three guns (near; the outlaws' from left or right and duller with distance), dry fire,
reloads, the gun swap, steps (dirt or planks, quiet when sneaking), jump and land, hurt, the fall, an outlaw hit and
down, spotted and alert, door, locked, unlocked, pickup, secret, cleared, and a wind for each level. Nobody has
judged them by ear: the AI tests with `?mute=1`. No music.

## The drum of the beat test (a stand-in for the music)

With the beat test on (the B key; `docs/state/rules.md`) a plain drum plays at 100 beats a minute: a low drum on
beats 1 and 3, a rim on 2 and 4, a soft tick on every small step (0.15 s). It runs on the game's own clock, so a
pause holds the drum and a step of the game is a step of the drum; its hits are laid 0.14 s ahead on the sound's
clock. The small sounds of the guns (the hammer, the lever, a round going in, the gate, the gun coming up, the
empty click) are then moved onto the drum's step when it is less than half a step (0.075 s) ahead; a shot is never
moved. On the beat the hammer comes back two steps after a careful shot (Hank, SD, 2026-12-22), the lever works on
steps 1 and 2, the coach gun opens on step 1 and takes its shells on steps 3 and 5 of its ten. Checked by the
numbers (where each sound was laid, with a clock of the test's own); nobody has heard it. Hank, SD's music takes
the drum's place: his tempo is 100 for the first town and the title, and 100, 100 in half time or 150 after
(Hank, SD, 2026-12-22, his choice).

## How a real sound goes in

A file from `Sound Director\out\<name>\` is copied whole into `assets/sound/<name>/`, loaded once at the start, and
its event's function in `sound.js` plays it instead of the tones. Budgets in `docs/sound-demands.md`: OGG Vorbis
48 kHz, effects mono under 60 KB with 2 to 4 variations and a far version of each gun, music loops under 2.5 MB.

## The settings

One volume (Settings → Sound), kept in the browser. "Guns on the beat (a test)" in Settings is the same switch as the
B key. `?mute=1` on the address turns the sound off altogether.
