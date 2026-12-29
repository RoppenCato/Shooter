# The windows of 23 December, replaced

Hank, SD. `crack_pane` (2) and `smash_pane` (3) were in `wave-1-things` and in the game from 2026-12-23 to 2026-12-29. Robin, 2026-12-29, in Wade, GD's chat: "There should also be a satisfying crash and glass flying". `out\wave-21-glass\` took their place
the same day (Wade, GD, 9076c4a). Why: the crash was one thin tick with single pieces after it, no sheet that comes down; the crack was gone 0.08 s after the shot.

Gains: `crack_pane` 0.324, `smash_pane` 0.661. The source stays in `sfx\wave-1-things\build.js`, marked `replaced`: it is only built when asked for by name. `sfx\wave-21-glass\_listen.js` plays them from here, for before and after.
