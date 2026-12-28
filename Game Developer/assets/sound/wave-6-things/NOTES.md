# What takes a ball, and what falls: five small sounds for every level

Hank, SD, built and delivered 2026-12-27. Asked by Wade, GD the same day, after Virgil, AD's art went in: things now
take more balls and show them, lamps go out when shot, and a carried thing is put down. Every choice here is
**mine** until Robin has heard it. **Nobody has heard any of it**: I cannot hear. In the game since 2026-12-28 (Wade, GD, 3a4abfa).

Until now the game played stand-ins from my own files: a lamp and a pot used `smash_glass`, a picture and a
hatbox `smash_chair` quietly, a ball into a sofa the wood hit (Virgil, AD's notes,
`Game Developer\assets\models\train\NOTES.md`).

## To listen

- `preview.mp3` (50 s, one side). **First what the game plays today, then the new sound three times**, each as
  loud as the game would play it five metres off, with the six-shooter's shot before every hit:
  0:00 a ball into a crate: today's hit, then the new one at 0:01, 0:03, 0:04 · 0:06 a ball into a sofa: today's
  (the wood hit), then 0:07, 0:09, 0:10 · 0:12 a lamp shot out: today's (a drinking glass), then 0:13, 0:15, 0:16 ·
  0:19 a spittoon lands: today's (a thing of wood on boards), then 0:20, 0:22, 0:23 · 0:25 a suitcase lands:
  today's, then 0:26, 0:27, 0:28. **Then every new file alone and far louder**, from 0:31, one a second: the wood
  hit, the sofa, the lamp, the spittoon, the suitcase, three each.
- On the phone page: the Things tab, the six rows at its top.
- Headphones or the computer. A phone shows the lamp and the spittoon; it will not show the sofa's thump.

## The sounds

Gain: the six-shooter's shot is 1.0. "As played" is the loudest moment at that gain, by the hearing-weighted
measure; for comparison the shot is -10.7 dB, the ball into a plank wall (`bullet_wood`) -22.7.

| Key | Files | Length | Size | Gain | As played | What it is |
| --- | --- | --- | --- | --- | --- | --- |
| `worn_wood` | 3 | 0.20, 0.22, 0.24 s | 5.2, 5.4, 5.3 KB | 0.463 | -21.7 | a ball into wood that stands and does not break (a crate, a barrel, a table, a wardrobe, a desk, the piano): a hollow knock, not the crack of a plank wall. The ball tears in, the knock, the box of the thing answering, it jumps and sits back, a chip lands |
| `worn_cloth` | 3 | 0.15, 0.14, 0.15 s | 4.8, 4.9, 4.9 KB | 0.254 | -25.7 | a ball into a sofa, an easy chair, a bag, a sack: stuffing under cloth. The stuffing takes it, the cover is struck and tears, the frame knocks far down, a puff of dust and horsehair. Lower and heavier than a ball into hung cloth |
| `thud_metal` | 3 | 0.79, 0.89, 0.76 s | 9.1, 9.8, 8.8 KB | 0.285 | -20.7 | a spittoon falling over or landing; it does as well for a bucket, a pan, a copper pot. **A real thing of metal falling and coming to rest**, an octave lower so it is brass and not tin, with a bowl's two notes lifted and the floor under it |
| `thud_case` | 3 | 0.22, 0.24, 0.24 s | 5.7, 5.7, 5.9 KB | 0.398 | -22.7 | a suitcase landing (also a trunk, a hatbox): leather over board, packed. The flat side meets the floor (a real book set down), the weight in it, the board, the leather giving, the two catches, one small second touch |
| `smash_lamp` | 3 | 0.56, 0.56, 0.55 s | 9.0, 10.3, 9.3 KB | 0.468 | -22.7 | a lamp shot out: the thin chimney bursts (**real thin glass**: a Christmas ball breaking, three of them), the brass burner rings small, the flame goes out with one soft puff, the pieces come down. Thinner than the drinking glass, with brass in it |

**15 files, 104 KB in all** (the budget: 150 KB, and this set goes into the first load). The list with gains is
`game\wave-6-things.json`.

Where the energy is, in per cent under 250 Hz / to 1 kHz / to 4 kHz / over: the wood 11/66/22/1, 4/83/12/1,
9/50/40/2 (today's ball into a wall: 2/77/17/4); the sofa 48/23/23/6, 42/24/24/10, 51/16/26/7 (hung cloth:
36/23/37/4); the spittoon 6/4/59/31, 4/8/75/13, 8/17/56/19; the suitcase 61/31/7/1, 29/48/22/1, 32/56/11/1; the
lamp 7/29/19/45, 5/15/38/43, 3/13/57/27 (the drinking glass: 0/2/22/76).

## The names, and how I would play them (mine; Wade, GD's to take or change)

The names follow the game's own: `worn` is its event for a thing that took a ball and stands, as
`smash_<kind>` is for a thing that breaks and `thud_<what>` for a thing that lands.

- **`worn_wood`**: on `worn` for a thing of wood, in place of `bullet_wood`; placed at the thing, a moment
  after the shot as the other hits are. A wall, a door and a floor keep `bullet_wood`.
- **`worn_cloth`**: on `worn` for a stuffed thing (a sofa, an easy chair, a train seat, a bag, a sack, a
  bedroll, a heap of baggage), in place of the wood hit.
- **`thud_metal`**: on `thud` for a thing of metal (a spittoon, a bucket, a pan, a copper pot), on any
  ground, with the game's own speed factor; and when a spittoon is shot and falls over. Its loudest moment is not
  its first touch (`peak_ms` 91, 303 and 436): it is a tumble, so start it at the touch.
- **`thud_case`**: on `thud` for a suitcase, a trunk, a hatbox, with the speed factor.
- **`smash_lamp`**: on `smash` with kind `lamp` (the game's `smash_<kind>` finds it by its name), and for
  the lamps on a ball's way (`town.struck`), in place of `smash_glass`. A table lamp, a wall lamp, a hanging lamp.
- The billiard table's own knock of balls is in the hotel's folder (`billiard_balls`, `out\wave-4-hotel`).

## What I did differently from the request, and why

- **"A spittoon falling over" is `thud_metal`**, named by what it is made of: the game picks a landing's sound by
  the thing's stuff (`thud_glass`), and a bucket, a pan and a copper pot can be carried now too. One sound, four
  things.
- **"A suitcase landing" is `thud_case`**, for the same reason: a trunk and a hatbox land the same way.

## What is open

- All of it is for Robin's ear. What I would ask him: the wood: a crate hit, or a knock at a door; the sofa: a
  sofa, or a pillow fight; the spittoon: brass, or a dropped fork; the suitcase: a suitcase, or a book; the lamp:
  a lamp, or a glass.
- Still stand-ins after this: a picture (its glass and its frame), a hatbox or a basket breaking, a pan struck
  by a ball (it would ring), a bag or a sack landing (soft). Not asked; small if wanted.
- The weight: 104 KB into the first load, which Wade, GD has at 15.36 of 16 MB.

## Not tested

Not heard by anyone. Measured: lengths, peaks, where each file's loudest moment is, the bands, the
levels against the shot and against the sounds they replace, the weight.

## Where it comes from

Nothing was downloaded. All recordings are CC0 (no credit needed); the list by sound is in `ref\README.md`.
The common library first (Robin, 2026-11-01): it has nothing of cloth, brass, leather or a lamp, so these are from
the studio's reference folder: Kenney's impacts, cloth, leather and book; rubberduck's wood, metal and keys;
BigSoundBank's glass (Joseph Sardin; the Christmas balls came with the Survival game on 2026-10-24, the drinking
glass with Robin's "Yeah" of 2026-12-23). Made here: two small puffs of noise, the dust out of a sofa and the
flame going out.

## To build it again

```
node sfx\wave-6-things\build.js
copy work\sfx\wave-6-things\*.wav into out\wave-6-things\
node tools\sfx-level.js out\wave-6-things sfx\wave-6-things\_levels.json --weighted --anchor out\wave-1-guns\revolver_shot_1.wav:1.0
node tools\sfx-ogg.js out\wave-6-things
node sfx\wave-6-things\_listen.js      (preview.mp3 from work\things-listen.wav)
```
