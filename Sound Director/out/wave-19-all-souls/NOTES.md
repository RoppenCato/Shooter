# All Souls: the hill of graves, the crypts, the dungeon, the cathedral

Hank, SD, built and delivered 2026-12-28, asked by Wade, GD the same day. Robin, 2026-12-28, in Wade, GD's chat: "A massive cemetary with catacombs. A massive cathedral and some smaller
houses. Very dark and creepy.", and then: "Focus on the cemetary level should be dark and scary. Good crypts and big dungeon." All the sounds are **mine** until Robin has heard them.
**Nobody has heard them**: I cannot hear; they are measured. In the game since the same day (Wade, GD, f1de9ab), played as written here.

What I went by (mine): scary because it is really there, and because it is still before it. No whisper out of nowhere, no jab of music, nothing from a film. The white figure is a man in a sheet, so one hears
a sheet and bare feet. Every fright is a thing: iron, stone, wood, wings, breath.

## To listen

`preview.mp3` (2:52), headphones, one walk through the level, as loud as in the game: 0:04 the gates fall shut behind you · 0:09 the crows, and an organ far off · 0:16 a man gets up out of a grave, the lantern ·
0:23 a crypt: the stone lid pushed off, 0:28 three knocks from inside, 0:31 a slab falls · 0:34 the dungeon, and **0:41 somebody breathes behind you** · 0:44 one gets up out of the wall · 0:46 the old prison: a chain, the turnkey's keys ·
0:54 the figure in white · 0:58 the candles go out towards you · 1:02 lamp oil · 1:08 the cathedral and the organist, 1:17 he falls · 1:20 the bell · **1:24 the undertaker among his coffins: a lid shuts, another opens; can you say where?** From 1:38 each alone and louder.
On the phone page: the World tab, at the top. A phone hides the low half of it and all the left and right.

## The sounds

Gain: the six-shooter's shot is 1.0. `game\wave-19-all-souls.json` has the gains, the rate, `loop`, `twice` and `pair`.

| Name | Files | Length | Size | Gain | How I would play it (mine; Wade, GD's to change) |
| --- | --- | --- | --- | --- | --- |
| `graves_air` | 1 | 28.00 s | 90 KB | 0.065 | All Souls, out of doors: the hill at night, wind in the yews, boughs that squeak. A loop of 28 s with one side: play it twice |
| `cata_air` | 1 | 28.00 s | 84 KB | 0.066 | the crypts and the upper dungeon: a draught from deep in that comes and goes, drops. A loop of 28 s with one side: play it twice, in the place of graves_air |
| `deep_air` | 1 | 28.00 s | 85 KB | 0.111 | the lower dungeon, the old prison: lower, wider, wet; black water, a chain. A loop of 28 s with one side: play it twice, in the place of cata_air |
| `nave_air` | 1 | 28.00 s | 82 KB | 0.054 | the church: a high still room of leaning timber, a beam groans every eight seconds or so. Not Pell's hall under it (cata_air there: a creak must be his lid). A loop of 28 s with one side: play it twice |
| `organ_loft` | 1 | 38.40 s | 159 KB | 0.38 | the organist, until he falls: a loop of whole bars with the church in it. Placed in the loft: reach 30 m in the nave (never under 0.25); out of doors on the hill the same loop through a low-pass at 700 Hz, at 0.12 to 0.3, nearer the doors the more; in the long stair up at 0.2 to 0.6 |
| `organ_stop` | 1 | 3.26 s | 15 KB | 0.872 | the organist is down: he falls over the keys (0), and from 1.1 s the bellows run out of wind. In the place of organ_loft at that instant, where the organ is, reach 40 m |
| `crow_far` | 3 | 0.90 to 1.46 s | 20 KB | 0.073 | the hill: a crow in the dead trees. One every 20 to 50 s, placed 20 m or more away, reach 25 m |
| `gate_far` | 3 | 1.07 to 1.53 s | 23 KB | 0.096 | the hill: an iron gate moves in the wind. One every 15 to 35 s, placed at a crypt's gate or the yard's, reach 40 m |
| `stone_shift` | 3 | 1.25 to 1.49 s | 26 KB | 0.141 | the crypts and the upper dungeon: a stone moves. One every 25 to 50 s, placed 6 to 12 m off where he is not looking, reach 12 m. Not within 5 s of a man who rises: it must stay a stone |
| `chain_far` | 3 | 1.30 to 2.10 s | 25 KB | 0.232 | the lower dungeon: 1 and 2 a chain that turns on its hook, 3 a door of iron, far down. One every 20 to 45 s, placed 10 to 20 m off, reach 14 m |
| `fright_slam` | 1 | 1.99 s | 15 KB | 1 | fright slam: the iron gates fall shut: they swing from 0, they strike at 0.7 s. Placed at the gate, reach 25 m, never under 0.6 |
| `fright_crows` | 1 | 4.48 s | 23 KB | 0.537 | fright crows: they all go up, 5 s. Placed at x, y, z (and up with them), reach 25 m |
| `fright_candles` | 1 | 3.29 s | 17 KB | 0.468 | fright candles: eleven, the farthest first, the last beside him at 2.8 s, 3.2 s in all. At the ear: the coming nearer is in it |
| `fright_ghost` | 1 | 4.07 s | 21 KB | 0.328 | fright ghost: a sheet, bare feet on stone, the air behind him, 4 s. Placed on the figure and moved with it, reach 12 m |
| `fright_lid` | 1 | 1.17 s | 8 KB | 1 | fright lid: a slab of stone falls (0) and rocks still. Placed, reach 18 m, never under 0.5 |
| `fright_knock` | 1 | 2.14 s | 10 KB | 0.55 | fright knock: three from inside, at 0, 0.8 and 1.6 s. Placed at the coffin, reach 12 m, never under 0.35 |
| `fright_breath` | 2 | 2.90 s | 27 KB | 0.372 | fright breath: his lantern gutters (0), somebody breathes in (0.25) and slowly out (1.1 to 2.3) at his left ear, the lantern takes again at 2.6 s. Both files at the same moment, 1 to the left and 2 to the right (`pair`), at the ear. Everything else 6 dB down while it lasts |
| `fright_bell` | 1 | 5.76 s | 17 KB | 0.485 | fright bell: one stroke, far up. Placed at the tower, reach 60 m; under the ground at the ear at 0.4 |
| `lid_drag` | 2 | 2.51 to 2.51 s | 28 KB | 0.351 | a stone lid pushed off (the founders' crypt): 2.0 s until it drops. Placed, reach 14 m |
| `grave_rise` | 4 | 1.52 to 1.74 s | 46 KB | 0.442 | `rises`: he gets up, 1.6 s. 1 and 2 out of earth (the yard, the graves), 3 and 4 out of the wall among bones (crypts, dungeon). Placed, reach 14 m, never under 0.35: it is the warning |
| `keys_ring` | 3 | 0.27 to 0.34 s | 17 KB | 0.335 | unasked: the turnkey's ring of keys, one with every second step of his while he does not fight. Placed at him, reach 12 m: he is heard before he is seen |
| `coffin_slam` | 3 | 1.22 to 1.29 s | 22 KB | 0.639 | Pell, `enter`: the lid falls to (0) and two steps go off behind the wall. Placed at that coffin, reach 18 m. Any other coffin's lid too |
| `coffin_open` | 3 | 1.41 to 1.43 s | 35 KB | 0.569 | Pell, `creak`: a lid opens slowly, 1.25 s. Placed exactly at that coffin, reach 20 m, never under 0.6: the player must hear WHERE. A real panner (HRTF) for this one if you can. Any other coffin's lid too, at 0.5 |
| `pell_step` | 2 | 0.75 to 0.75 s | 12 KB | 0.842 | Pell, `step`: the lid thrown back (0), his boots (0.17, 0.42 s). Placed at him, reach 18 m, never under 0.5 |
| `pell_dark` | 1 | 2.39 s | 13 KB | 0.61 | Pell, `dark`: a wind through his hall, the lights go near to far, 0.42 to 1.9 s. At the ear |
| `lantern_on` | 2 | 0.73 to 0.77 s | 17 KB | 0.351 | `lantern` on: at the ear. The light at 0.45 s |
| `lantern_off` | 2 | 0.18 to 0.18 s | 9 KB | 0.193 | `lantern` off: at the ear. The light gone at 0.1 s |
| `oil_throw` | 2 | 0.44 to 0.45 s | 10 KB | 0.229 | lamp oil: the bottle leaves his hand, at the ear |
| `oil_break` | 2 | 0.85 to 0.96 s | 21 KB | 0.768 | the bottle breaks and the oil takes fire: where it lands, reach 18 m. oil_burn comes in at 0.4 s |
| `oil_burn` | 1 | 5.00 s | 26 KB | 0.502 | lamp oil burning on stone or earth. A loop of 5 s, placed, reach 12 m, while it burns; down over the last half second, with oil_out |
| `oil_out` | 1 | 0.47 s | 5 KB | 0.168 | the oil has burnt out. Placed, reach 10 m |

**55 files, 1006 KB in all**, a folder of its own, fetched when the level opens; nothing in the first load. That is more than the 0.5 MB I aim at and less than Silver Stair (1091) and the train (1120): four
airs (341 KB) for four kinds of place, and the organ (159 KB). If it must shrink: `deep_air` out (the prison then uses `cata_air`), 85 KB.

## The church is timber (2026-12-29)

Robin picked the look (2026-12-29, in Virgil, AD's chat): "The crooked church.": black timber, roof over roof, all of it leaning. Three files changed, same names, new gains; mine until he has heard them; in the game the same day (Wade, GD, 9076c4a), Pell's hall too:

- **`nave_air`:** no longer a hall of stone. High and still, and every eight seconds or so a beam groans as it takes the weight from another.
- **`organ_loft`, `organ_stop`:** the same organ in a wooden room: 2.4 s to nothing where it was 4.5, warmer. It plays Evensong's tune.
- **A boot in the church:** `step_church` (new, in `wave-20-stone`) in the place of `step_nave`.
- **Pell's hall under the altar wants `cata_air` and `step_vault` now, not the church's.** A creak in there must be his lid and nothing else. (Your `ward(g)` says `nave` for both; the hall is where `p.y < e.floor - 1.5`.)

Not changed: what is below. The founders' lid, the slab, the gates and the chains are stone and iron until Virgil, AD says which of them became wood or earth.

## Your events

| Event | Sound |
| --- | --- |
| `lantern` { on } | `lantern_on`, `lantern_off`, at the ear. With `fright` breath and Pell's `dark` neither: it is in those sounds |
| `rises` { id, x, y, z } | `grave_rise` 1 or 2 out of doors, 3 or 4 under the ground |
| `fright` slam, crows, candles, ghost, lid, knock, bell | `fright_<what>`, started with the event. The strike of the gates is at 0.7 s, as the gate in your picture; the candles go out farthest first over 2.8 s; the ghost lasts 4 s and wants to be moved along its way |
| `fright` breath | `fright_breath` 1 and 2 together, left and right, at the ear; the lantern takes again at 2.6 s. The rest of the world 6 dB down while it lasts: that is half of the fright |
| `boss` enter | `coffin_slam` at that coffin: the lid falls to at 0, as you send it when the lid is shut |
| `boss` creak | `coffin_open` exactly at that coffin, 1.25 s |
| `boss` step | `pell_step` at him |
| `boss` load | the coach gun's own: `shotgun_open`, two `shotgun_shell`, `shotgun_shut`, placed at him |
| `boss` dark | `pell_dark` at the ear |

**Where a creak comes from** can only be heard as well as it is placed. All of it lies between 0.5 and 4 kHz and has many small ticks, which is what an ear needs. With Three.js: `panner.panningModel = 'HRTF'` for this one sound tells front
from back on headphones; plain left and right does not. And let the song go down to a third while he is gone.

**The organist** plays `organ_loft`: 16 bars, 38 s, on a real organ with the church in it. **Changed on 2026-12-29:** it is the tune of Evensong now, broad and an octave down, since that is the church's song (Robin, 2026-12-29: "The songs for all souls are all good"); it was Knock Twice's. Same file names, new gains: take `organ_loft_1.ogg`, `organ_stop_1.ogg` and the list again.
**While he plays, no song in the church**, and none wherever he is heard: the places are in a table in `out\songs\NOTES.md`. He falls, 6 s of stillness, then Evensong from its first bar.

Not made, since we have them: the drowned gallery's steps (`step_water`, the lake's), the lever (`lever_throw`), the bars it lifts (`gate_chains`), a bolt (`bolt_draw`), a match for a wall lamp (the lamps'). An owl from the ranch (`barn_owl`) would suit the yews.

## Measured

Every master peaks at -1 dBFS. The hill is as quiet as the canyon by night (-40 dBFS in the listening file), the crypts 3 dB over it. The gates and the slab are the loudest, a dB under a shot and at a distance lower: the guns stay the
loudest. The breath is 20 dB over the prison's air and 12 under a shot. All loops join without a step (`tools\loop-joins.js`). The packed files have the masters' length and level.

## For Robin's ear

Is the breath too much, or the best of them? Is the figure in white a man in a sheet, or wind? Does the creak tell you where he is? Is it scary, or only dark?

## Where it comes from

Nothing downloaded for this set but the organ's notes (VSCO 2 Community Edition, CC0; `music\samples\README.md`). The rest was on this PC, all CC0; which recording is in which sound is in `sfx\ref\README.md`.

## To build it again

```
node sfx\wave-19-all-souls\build.js
node sfx\wave-19-all-souls\organ.js all-souls-church
copy work\sfx\wave-19-all-souls\*.wav out\wave-19-all-souls\
node tools\sfx-level.js out\wave-19-all-souls sfx\wave-19-all-souls\_levels.json --weighted --anchor out\wave-1-guns\revolver_shot_1.wav:1.0
node tools\sfx-ogg.js out\wave-19-all-souls
node tools\sfx-small.js wave-19-all-souls
node sfx\wave-19-all-souls\_listen.js
```
