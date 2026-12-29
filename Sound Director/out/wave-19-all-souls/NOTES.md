# All Souls: the hill of graves, the crypts, the dungeon, the cathedral

Hank, SD, built and delivered 2026-12-28, asked by Wade, GD the same day. Robin, 2026-12-28, in Wade, GD's chat: "A massive cemetary with catacombs. A massive cathedral and some smaller
houses. Very dark and creepy.", and then: "Focus on the cemetary level should be dark and scary. Good crypts and big dungeon." All the sounds are **mine** until Robin has heard them.
**Nobody has heard them**: I cannot hear; they are measured. In the game since the same day (Wade, GD, f1de9ab), played as written here.

What I went by (mine): scary because it is really there, and because it is still before it. No whisper out of nowhere, no jab of music, nothing from a film. The white figure is a man in a sheet, so one hears
a sheet and bare feet. Every fright is a thing: wood, iron, earth, wings, breath.

## To listen

`preview.mp3` (3:34), headphones, one walk through the level, as loud as in the game: 0:04 the gates of planks fall shut behind you · 0:09 the crows, and an organ far off · 0:16 a man gets up out of a grave, the lantern ·
0:23 a crypt: the stone lid pushed off, 0:28 three knocks from inside, 0:31 a coffin's lid falls to the earth · 0:34 the miser's iron gate drops, 0:37 it is wound up again · **0:40 the upper dungeon: your boots on trodden earth**, 0:43 a prop gives, 0:47 somebody breathes behind you, 0:50 one
gets up out of the wall · 0:54 the bars of poles go up · **0:58 the old prison: your boots in the mud**, 1:00 a chain, 1:04 a cage, 1:06 the turnkey comes through the mud with his keys · 1:10 the figure in white · 1:13 the candles go out towards you · 1:16 lamp oil · 1:22 planks over the black water, 1:28 the last gate ·
1:31 the church and the organist, 1:41 he falls · 1:43 the bell · 1:45 the undertaker's hall: a lid shuts, 1:50 another opens; can you say where? From 2:02 each alone and louder.
On the phone page: the World tab, at the top. A phone hides the low half of it and all the left and right.

## The sounds

Gain: the six-shooter's shot is 1.0. `game\wave-19-all-souls.json` has the gains, the rate, `loop`, `twice` and `pair`.

| Name | Files | Length | Size | Gain | How I would play it (mine; Wade, GD's to change) |
| --- | --- | --- | --- | --- | --- |
| `graves_air` | 1 | 28.00 s | 90 KB | 0.065 | All Souls, out of doors: the hill at night, wind in the yews, boughs that squeak. A loop of 28 s with one side: play it twice |
| `cata_air` | 1 | 28.00 s | 83 KB | 0.066 | the crypts, the upper dungeon and the undertaker's hall, dug in dry earth: a draught from deep in that comes and goes, and now and then earth runs down a wall. No drops, and no wood: a creak in his hall is his lid. A loop of 28 s with one side: play it twice, in the place of graves_air |
| `deep_air` | 1 | 28.00 s | 83 KB | 0.112 | the lower dungeon, the old prison, dug in wet earth: lower, near and dull; black water under loose planks, drops that fall in mud, a prop, a chain. A loop of 28 s with one side: play it twice, in the place of cata_air |
| `nave_air` | 1 | 28.00 s | 82 KB | 0.054 | the church: a high still room of leaning timber, a beam groans every eight seconds or so. Not Pell's hall under it (cata_air there: a creak must be his lid). A loop of 28 s with one side: play it twice |
| `organ_loft` | 1 | 38.40 s | 159 KB | 0.38 | the organist, until he falls: a loop of whole bars with the church in it. Placed in the loft: reach 30 m in the nave (never under 0.25); out of doors on the hill the same loop through a low-pass at 700 Hz, at 0.12 to 0.3, nearer the doors the more; in the long stair up at 0.2 to 0.6 |
| `organ_stop` | 1 | 3.26 s | 15 KB | 0.872 | the organist is down: he falls over the keys (0), and from 1.1 s the bellows run out of wind. In the place of organ_loft at that instant, where the organ is, reach 40 m |
| `crow_far` | 3 | 0.90 to 1.46 s | 20 KB | 0.073 | the hill: a crow in the dead trees. One every 20 to 50 s, placed 20 m or more away, reach 25 m |
| `gate_far` | 3 | 1.12 to 1.70 s | 24 KB | 0.091 | the hill: a gate of planks moves on its iron hinges in the wind. One every 15 to 35 s, placed at a crypt's gate or the yard's, reach 40 m |
| `stone_shift` | 3 | 1.42 to 2.07 s | 29 KB | 0.157 | the crypts and the upper dungeon: a prop gives and earth runs down after (the name is from when it was a stone). One every 25 to 50 s, placed 6 to 12 m off where he is not looking, reach 12 m. Not within 5 s of a man who rises, and not in the undertaker's hall |
| `chain_far` | 3 | 0.87 to 1.84 s | 24 KB | 0.235 | the lower dungeon: 1 and 2 a chain that turns on its hook, 3 a cage of lashed poles that swings on its chain and touches the wall. One every 20 to 45 s, placed 10 to 20 m off, reach 14 m |
| `fright_slam` | 1 | 1.62 s | 13 KB | 1 | fright slam at the front gates: two heavy leaves of planks with iron bands: they swing from 0, the first strikes at 0.72 s, the second at 0.84, the latch drops at 1.2. Placed at the gate, reach 25 m, never under 0.6. Not for the miser's gate: that is gate_drop |
| `fright_crows` | 1 | 4.48 s | 23 KB | 0.537 | fright crows: they all go up, 5 s. Placed at x, y, z (and up with them), reach 25 m |
| `fright_candles` | 1 | 3.15 s | 17 KB | 0.468 | fright candles: eleven, the farthest first, the last beside him at 2.8 s, 3.2 s in all. At the ear: the coming nearer is in it |
| `fright_ghost` | 1 | 4.01 s | 21 KB | 0.372 | fright ghost: a sheet, bare feet on trodden earth, the air behind him, 4 s. Placed on the figure and moved with it, reach 12 m |
| `fright_lid` | 1 | 1.29 s | 9 KB | 1 | fright lid: a coffin's lid falls to the earth: one end (0), then all of it flat (0.24). Placed, reach 18 m, never under 0.5 |
| `fright_knock` | 1 | 1.84 s | 7 KB | 0.556 | fright knock: three from inside, at 0, 0.8 and 1.6 s. Placed at the coffin, reach 12 m, never under 0.35 |
| `fright_breath` | 2 | 2.90 s | 27 KB | 0.372 | fright breath: his lantern gutters (0), somebody breathes in (0.25) and slowly out (1.1 to 2.3) at his left ear, the lantern takes again at 2.6 s. Both files at the same moment, 1 to the left and 2 to the right (`pair`), at the ear. Everything else 6 dB down while it lasts |
| `fright_bell` | 1 | 5.76 s | 17 KB | 0.485 | fright bell: one stroke, far up. Placed at the tower, reach 60 m; under the ground at the ear at 0.4 |
| `gate_drop` | 1 | 1.67 s | 16 KB | 1 | fright slam at the miser's gate, in the place of fright_slam: iron on chains, they run out from 0, it is down at 0.72 s and rings once. Placed at the gate, reach 25 m, never under 0.6 |
| `poles_lift` | 1 | 2.64 s | 16 KB | 0.408 | the bars the lever lifts (door `bars`), in the place of gate_chains: poles lashed together, on iron chains. Four pulls, up at 1.6 s as in the picture. Placed at the gate and followed, reach 25 m |
| `iron_lift` | 1 | 2.63 s | 15 KB | 0.479 | the miser's gate goes up again (door `miser`), in the place of gate_chains: the same wheel and chains, but iron hangs on them. Up at 1.6 s as in the picture. Placed at the gate and followed, reach 25 m |
| `gate_iron` | 1 | 1.81 s | 10 KB | 0.394 | the last gate and the gate behind the altar, in the place of gate_open: iron that has stood shut for years. It sticks (0), groans round and rests on its stop at 1.5 s. After the key, as gate_open. Placed, reach 20 m |
| `step_mud` | 4 | 0.17 to 0.19 s | 20 KB | 0.118 | his step on the wet earth of the lower dungeon (`where` low), off the planks and out of the water, in the place of step_stone_wet: it sucks at the boot |
| `outlaw_step_mud` | 4 | 0.19 to 0.21 s | 21 KB | 0.116 | an outlaw's there, with his spur, in the place of outlaw_step_stone_wet |
| `land_mud` | 2 | 0.25 s | 11 KB | 0.227 | land there, both boots. Scaled by the fall's speed, as land |
| `step_dug` | 2 | 0.23 to 0.25 s | 8 KB | 0.05 | what a room dug in the earth gives back to a step: hardly anything, near and at once. Started with the step, the same scale, in the place of step_vault: the crypts, both dungeons, the undertaker's hall. The great hall is high and open: step_church there. No step in it |
| `lid_drag` | 2 | 2.51 s | 28 KB | 0.351 | a stone lid pushed off (the founders' crypt): 2.0 s until it drops. Placed, reach 14 m |
| `grave_rise` | 4 | 1.52 to 1.58 s | 44 KB | 0.442 | `rises`: he gets up, 1.6 s. 1 and 2 out of the ground (the yard, the graves), 3 and 4 out of a wall of earth, among bones (crypts, dungeon). Placed, reach 14 m, never under 0.35: it is the warning |
| `keys_ring` | 3 | 0.27 to 0.34 s | 17 KB | 0.335 | unasked: the turnkey's ring of keys, one with every second step of his while he does not fight. Placed at him, reach 12 m: he is heard before he is seen |
| `coffin_slam` | 3 | 1.06 to 1.09 s | 19 KB | 0.61 | Pell, `enter`: the lid falls to (0) and two steps go off behind the wall. Placed at that coffin, reach 18 m. Any other coffin's lid too |
| `coffin_open` | 3 | 1.41 to 1.43 s | 35 KB | 0.569 | Pell, `creak`: a lid opens slowly, 1.25 s. Placed exactly at that coffin, reach 20 m, never under 0.6: the player must hear WHERE. A real panner (HRTF) for this one if you can. Any other coffin's lid too, at 0.5 |
| `pell_step` | 2 | 0.53 to 0.57 s | 10 KB | 0.725 | Pell, `step`: the lid thrown back (0), his boots (0.17, 0.42 s). Placed at him, reach 18 m, never under 0.5 |
| `pell_dark` | 1 | 2.38 s | 13 KB | 0.596 | Pell, `dark`: a wind through his hall, the lights go near to far, 0.42 to 1.9 s. At the ear |
| `lantern_on` | 2 | 0.73 to 0.77 s | 17 KB | 0.351 | `lantern` on: at the ear. The light at 0.45 s |
| `lantern_off` | 2 | 0.18 s | 9 KB | 0.193 | `lantern` off: at the ear. The light gone at 0.1 s |
| `oil_throw` | 2 | 0.44 to 0.45 s | 10 KB | 0.229 | lamp oil: the bottle leaves his hand, at the ear |
| `oil_break` | 2 | 0.85 to 0.96 s | 21 KB | 0.768 | the bottle breaks and the oil takes fire: where it lands, reach 18 m. oil_burn comes in at 0.4 s |
| `oil_burn` | 1 | 5.00 s | 26 KB | 0.502 | lamp oil burning on earth or wood. A loop of 5 s, placed, reach 12 m, while it burns; down over the last half second, with oil_out |
| `oil_out` | 1 | 0.47 s | 5 KB | 0.168 | the oil has burnt out. Placed, reach 10 m |

**71 files, 1113 KB in all** (it was 55 files, 1006 KB before the gates and the floors below), a folder of its own, fetched when the level opens; nothing in the first load. That is more than the 0.5 MB I aim at, about what the train is (1120): four
airs (341 KB) for four kinds of place, and the organ (159 KB). If it must shrink: `deep_air` out (the prison then uses `cata_air`), 85 KB.

## The church is timber (2026-12-29)

Robin picked the look (2026-12-29, in Virgil, AD's chat): "The crooked church.": black timber, roof over roof, all of it leaning. Three files changed, same names, new gains; mine until he has heard them; in the game the same day (Wade, GD, 9076c4a), Pell's hall too:

- **`nave_air`:** no longer a hall of stone. High and still, and every eight seconds or so a beam groans as it takes the weight from another.
- **`organ_loft`, `organ_stop`:** the same organ in a wooden room: 2.4 s to nothing where it was 4.5, warmer. It plays Evensong's tune.
- **A boot in the church:** `step_church` (new, in `wave-20-stone`) in the place of `step_nave`.
- **Pell's hall under the altar wants `cata_air` and `step_vault` now, not the church's** (`step_dug` once the earth is in, below). A creak in there must be his lid and nothing else. (Your `ward(g)` says `nave` for both; the hall is where `p.y < e.floor - 1.5`.)

## Below the ground it is earth and timber (2026-12-29)

What is made of what is **Virgil, AD's choice** (his answer to me, 2026-12-29, e7f3a6e), until Robin has judged it: below it is earth held up by timber, and only four things stay stone or iron. How it sounds is mine. **Nobody has heard it.**

| What | Made of | Sound |
| --- | --- | --- |
| the front gates | planks with iron bands | `fright_slam`, new: two leaves, 0.72 and 0.84 s, the latch at 1.2 |
| gates that creak on the hill | planks on iron hinges | `gate_far`, new: more wood, hardly any ring |
| the miser's gate | iron on chains | **`gate_drop`** when it falls (0.72 s), **`iron_lift`** when it is wound up |
| the founders' lid | stone | `lid_drag`, as it was |
| the lid that falls | a coffin's boards, on earth | `fright_lid`, new: one end, then all of it flat at 0.24 s |
| the bars the lever lifts | lashed poles on iron chains | **`poles_lift`** |
| the last gate, the gate behind the altar | iron | **`gate_iron`** |
| a stone that moves | a prop that gives, and earth runs down | `stone_shift`, new (the name stays, so nothing in the code has to) |
| the cages | lashed poles on iron chains | `chain_far` 3, new (it was an iron door); 1 and 2 are the same chain, nearer and duller |
| the figure in white | bare feet on trodden earth | `fright_ghost`, new feet |
| the wall a man comes out of | earth, with bones in it | `grave_rise` 3 and 4: earth runs before the bones |
| the coffins, Pell, the knocking, the candles, his wind | wood, as before | the same sounds in a close dull room |
| the air of the crypts, and of Pell's hall | dry earth | `cata_air`: no drops any more; now and then earth runs down a wall. Nothing of wood in it: a creak in Pell's hall must be his lid |
| the air of the prison | wet earth, black water | `deep_air`: drops that fall in mud, water under planks, a prop, a chain |

**The rooms hardly ring now.** The vault gave an answer of a second and a half; a dug room gives one of a third of a second, at once and dull. So everything below is shorter and nearer, and the silence between is deeper.

### The floors (by the place, not by the box: the boxes still say stone)

| Where | His step | An outlaw's | The room's answer, at the same moment | A landing |
| --- | --- | --- | --- | --- |
| the six crypts, the upper dungeon (`crypt`) | `step_dirt` | `outlaw_step` | **`step_dug`** | `land` |
| the lower dungeon (`low`) | **`step_mud`** | **`outlaw_step_mud`** | `step_dug` | **`land_mud`** |
| the great hall and the way over the black water, on the planks | `step_bridge` (`wave-5-lake`) | `outlaw_step_wood` | `step_church` (`wave-20-stone`): the one high open room down there | `land` |
| in the water | `step_water`, as now | as now | none | as now |
| Pell's hall | `step_planks` | `outlaw_step_wood` | `step_dug` | `land` |

After that nothing in the game asks for `step_stone_wet` and `outlaw_step_stone_wet` (`wave-20-stone`, 38 KB): tell me, and they go to the archive. `step_vault` stays for the hotel's cellar and the tunnels.

### For Wade, GD

- **When:** with the picture. Virgil, AD has only the outside in the new look so far (dfdb6fc); the crypts and the dungeon come after the church. Taken all at once, sound and picture change together. Nothing breaks if you take it sooner: every old name is here.
- **New names to call:** `gate_drop` for the `slam` that shuts `miser` (the rest of `slam` stays `fright_slam`); in `gates`, `sound: 'poles_lift'` for `bars`, `sound: 'iron_lift'` for `miser`, `sound: 'gate_iron'` for `last-gate` and `altar-gate`, all three with the reach of `gate_chains`, 25 m; and the floors above.
- **The lifts now last as long as your picture:** up at 1.6 s, as `world.js` winds a `grate`. `gate_chains` was home at 3.34 s, long after the bars stood still.
- **`gate_iron` comes to rest at 1.5 s.** The last gate is over 3 m wide and takes 1.8 s in your picture: right. The gate behind the altar is 2.6 m and swings open in half a second: if it may be `heavy` too, it fits.
- **`stone_shift` not in Pell's hall** (your `where` is `nave` there, so it is so already).

The sounds as they were in stone and iron are in `out\_archive\all-souls-stone-2026-12-29\`.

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

Not made, since we have them: the drowned gallery's steps (`step_water`, the lake's), the lever (`lever_throw`), a bolt (`bolt_draw`), a match for a wall lamp (the lamps'). An owl from the ranch (`barn_owl`) would suit the yews.

## Measured

Every master peaks at -1 dBFS. The hill is as quiet as the canyon by night (-40 dBFS in the listening file), the crypts 3 dB over it, the prison 2 under it. A step in the mud is as loud as one on earth. The gates are the loudest, about as loud as a shot and at a distance lower: the guns stay the
loudest. The breath is 20 dB over the prison's air and 12 under a shot. All loops join without a step (`tools\loop-joins.js`). The packed files have the masters' length and level.

## For Robin's ear

Is the breath too much, or the best of them? Is the figure in white a man in a sheet, or wind? Does the creak tell you where he is? Is it scary, or only dark? Is it earth down there now, and does the mud suck at the boot, or only squeak?

## Where it comes from

Downloaded for this set: the organ's notes (VSCO 2 Community Edition, CC0; `music\samples\README.md`) and, on 2026-12-29, five recordings of running earth and heavy wood (Internet Archive, CC0, 12.6 MB; `sfx\ref\DOWNLOADS-2026-12-29.md`, cuts in `sfx\ref\earth\`). The rest was on this PC, all CC0; which recording is in which sound is in `sfx\ref\README.md`.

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
