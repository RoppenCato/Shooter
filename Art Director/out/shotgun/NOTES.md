# The shotgun: a double-barrelled coach gun

Virgil, AD, 2026-12-24. Robin asked for a "shotgun" (2026-12-24); that it is a coach gun with outside hammers is mine. What
is the same for all the new guns: `out\armoury\NOTES.md`.

Two long barrels of twisted steel with the pattern showing, blue and straw-coloured locks, two tall
hammers. Since 2026-12-29 a coyote runs after a hare on the lock plates, bright steel on a dark ground (the thin vine before it was only scratches from where he looks); paint only, the same shape, clips and hold. **You can count your shots on it:** a fired hammer stays down until you reload.

| File | What |
| --- | --- |
| `shotgun.glb`, `shotgun.json` | the model with its clips, its numbers |
| `shotgun.jpg` | six pictures: alone, held, one barrel, both barrels, the empties, two shells |
| `shotgun.mp4` | six seconds, with sound. Not in git |

| Clip | Length | Moments |
| --- | --- | --- |
| `idle`, `idle1`, `idle0` | 2.40, loop | two, one or no hammers standing (`holds` in the JSON) |
| `fire` | 0.45 | the first shot: **the right barrel** (place `muzzle0`), as the front trigger of such a gun did. I had said left before; this is right |
| `fireB` | 0.45 | the second: the left barrel (`muzzle1`) |
| `alt` | 0.55 | both at once; it kicks almost twice as hard |
| `dry` | 0.40 | the click at 0 |
| `draw` | 0.42 | the hammers back at 0.24 |
| `reload` | 1.50 | open **0.15**, the empties fly 0.25, one shell in **0.60**, the other **0.75**, shut **1.05**, both hammers back **1.25** |
| `reloadOne` | 1.50 | when only one was fired (`empties` is 1): one empty flies, one shell goes in at **0.75**. The rest is the same |
