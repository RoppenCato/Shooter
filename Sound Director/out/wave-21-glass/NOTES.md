# Windows: a crack, then the crash

Hank, SD, 2026-12-29, asked by Wade, GD the same day. Robin, 2026-12-29, in Wade, GD's chat: "Also, update the windows so they look better. One shot should make a crack and hole. Second shot should blow it out with just some pieces left", then:
"There should also be a satisfying crash and glass flying". Everything here is **mine** until Robin has heard it. **Nobody has heard it**: I cannot hear; it is measured.

## To listen

`preview.mp3` (0:56), headphones or the computer, as loud as in the game, with the six-shooter: 0:00 one window **as it was** · **0:05 the new ones, four windows, two shots each** · 0:22 a shop's big window · 0:27 three windows in a row, as fast as
he shoots. From 0:36 each alone: the old crash, the crack, the four crashes, the big ones, the last piece. On the phone page: the World tab, at the top. A phone shows this one well, but for the thump under it.

## The sounds

Gain: the six-shooter's shot is 1.0. `game\wave-21-glass.json` has the gains, the rate and `peak_ms`.

| Name | Files | Length | Size | Gain | How I would play it (mine; Wade, GD's to change) |
| --- | --- | --- | --- | --- | --- |
| `crack_pane` | 3 | 0.36 to 0.43 s | 24 KB | 0.243 | `crack`: a window's first ball: the tick (0), and the crack running out through the sheet for 0.4 s. In the place of the crack_pane in wave-1-things. Placed, reach 16 m |
| `smash_pane` | 4 | 1.25 to 1.47 s | 58 KB | 0.485 | `smash` with kind pane, the second ball: the burst (0), the sheet comes down (0.05 to 0.4 s), it breaks on the floor (0.45 to 0.7 s), pieces to about 1.4 s. In the place of the smash_pane in wave-1-things. Placed, reach 16 m, never the same take twice running |
| `smash_pane_big` | 2 | 2.00 to 2.02 s | 38 KB | 0.513 | the same for a window over 2 square metres, a shop's or a hotel's: more glass, lower, the floor at 0.6 s, 2 s in all. Placed, reach 22 m |
| `pane_last` | 3 | 0.29 to 0.36 s | 18 KB | 0.08 | one last piece out of the frame: it breaks on the floor at 0, so start it as the piece LANDS. Placed at the floor under the window, reach 12 m |

**12 files, 138 KB in all** (the most was 250). **In the game since 2026-12-29** (Wade, GD, 9076c4a), played as written here; its big pieces reach the floor about half a second after the ball, as this does. The five older files of the same names are out of `wave-1-things`, his and mine, and in `out\_archive\windows-2026-12-23\`.

- **The first ball:** a hard tick, the sheet struck, then the crack runs out: small ticks, thick at first, then farther apart, over 0.4 s. If the picture's crack grows, let it grow for 0.3 to 0.4 s.
- **The second ball:** 0 the burst, the loudest moment · 0.05 to 0.4 s the sheet comes down, 6 to 10 dB under it · **0.45 to 0.6 s it breaks again on the floor** (0.6 in the big one) · single pieces to 1.4 s. If your big pieces land at another time than that, tell me the time and I move it.
- **The last piece** has no fall in it: start it as the piece lands.
- It starts as the hits do, the distance / 250 m a second after the shot. When he empties the gun into a row of windows, two crashes over each other are fine; I would let the third take the place of the first.

## Measured

- **Under his own shot** (`tools\under-shot.js`, at 8 m): heard from 25 ms after the shot to the end, 1.1 to 1.35 s; the crack for 0.3 to 0.4 s, where the old one was gone in 0.05 to 0.08.
- 0.4 to 1 s after the shot, when the glass is on its own, it is 5 dB louder than the old crash. At its loudest it is 4.5 dB under the shot at the ear, the big one 3.5: the guns stay the loudest.
- Of a crash 78 to 86 % lies over 1 kHz and 2 to 7 % under 250 Hz: glass, with a knock of the frame under the burst only.
- All takes of one sound are equally loud. Every packed file is as long as its master and silent after it.

## For Robin's ear

Is the crash satisfying, or only loud? Does one hear the sheet come down and break on the floor? Does the crack run, or does it rattle? Is it too much when he shoots three windows in a row?

## Where it comes from

New, downloaded for this (Robin, 2026-12-27: "Download sounds you need"), all from the Internet Archive, **CC0**, no sign-in, sound effects of the USC cinema school and the Sunset Editorial collection. 13.4 MB, eight files:

| Recording | Size | Used |
| --- | --- | --- |
| "Red Library: Crashes" (https://archive.org/details/Red_Library_Crashes): R28-13 Glass Windows Smashed | 1.3 MB | leads crash 1 and 2, and is in the big one |
| R28-11 Glass Windows Break | 0.4 MB | leads crash 3 and 4, and is in the big one |
| R28-12 Glass Windows Break | 1.0 MB | leads the first big one |
| R28-09 Big Glass Breaks; R27-24 Crashes, Wood and Glass | 1.2 and 0.8 MB | no |
| "SSE Library: GLASS" (https://archive.org/details/SSE_Library_GLASS): Large pane of glass breaks | 0.7 MB | leads the second big one |
| Small and medium glass breaking, many takes | 6.6 MB | the hard front, the pieces on the floor, the ticks, the last piece |
| Small glass breaks | 1.5 MB | the sheet struck, some pieces |

Twenty-six cut pieces of them are kept, `sfx\ref\glass\ia_*.flac` (2.5 MB). The knock of the frame is Kenney's (CC0).

## To build it again

`node sfx\wave-21-glass\build.js`, `bash work/pack.sh wave-21-glass`, `node sfx\wave-21-glass\_listen.js`.
