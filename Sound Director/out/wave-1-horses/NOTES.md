# Wave 1, the horses: a hoof, a stamp, pawing, the rope and the rail (Hank, SD, 2026-12-24)

Robin, 2026-12-24, in Virgil, AD's chat: "Make horses that can stand a little bit of everywhere it makes sense,
outside salons etc." Virgil, AD's twelve horses stand in Bitter Wells and tell four moments for the ear
(`Art Director\out\horses\NOTES.md`): `herd.on(what, [x, y, z], strength, id)` with `stamp`, `step`, `snort`, `pull`.
Four sounds, thirteen files. Everything here is **mine**; nobody has heard it.

**In the game** since Wade, GD's 5b247a9, and since his aa299df with my limits and no wait, played as written
below.
In Bitter Wells, with the sound on: stand by the horses at the saloon's rail and wait for a stamp, or fire a shot
beside them and hear the rope and their feet. **With the sound on it:** `out\horses-film\horses.mp4`, Virgil, AD's
film of the horses.

**There is a real horse in it since 2026-12-27.** Robin, 2026-12-27, in my chat: "Download sounds you need". (The game still plays the made
hooves until Wade, GD copies this folder; the first versions are in `out\_archive\made-before-the-recordings-2026-12-27\`.)

- **The hooves** (`horse_step`, `horse_stamp`, `horse_paw`) are made again from a horse walking on a path.
- **New, and silent in the game until now**: `horse_snort` (4), `horse_cry` (3, when he rears), `horse_chew` (3),
  `horse_drink` (3). The game already looks for these names.
- **`horse_drink` has no horse in it**: no recording of one drinking was found. It is a person's gulps from a gourd, slower,
  with a little water.
- **The rope and the rail**, and the hooves on a wooden floor, are as they were.

**Listen:** `preview.mp3` (31 s), the horse played about 10 dB louder against the shot than the game would. 0:00 a calm
horse at the rail: he shifts a foot (0:00.5, 0:01.7), stamps (0:03), snorts (0:05.4), paws (0:06.6, 0:07.7), chews (0:09.6).
0:12 a shot beside him: he blows, the rope and the rail, his feet. 0:15.6 a shot very near: his cry as he rears, and he comes
down (0:17). From 0:20 the made hooves beside the real ones, two and two: a foot set down (made 0:20, real 0:21.7), a stamp
(0:23.8, 0:25.5), pawing (0:27.6, 0:29.3).

A phone shows the pawing and the rail's creak fairly. The hooves are low: use headphones or the computer.

## What they are

| Sound | What is heard | Made from |
| --- | --- | --- |
| `horse_step` | a hoof set down on packed dirt: a dry clop | a real horse walking on a path (BigSoundBank 1854), its four cleanest beats; the top of a step on dirt and a little weight under it |
| `horse_stamp` | a forefoot put down hard, a little grit thrown | the same beats, slower and heavier; the grit is a hand truck on a path |
| `horse_paw` | the hoof put down lighter and drawn back through the dirt for half a second | the hoof; the drag is 0.43 s of stone grinding (`stone\grind_1`) between 450 Hz and 4 kHz, and the same gravel |
| `horse_pull` | the rope snapping tight, the rail knocking in its posts and creaking under his weight, the bridle's leather after, one more knock | Kenney's cloth low (the rope), rubberduck's `wood_hit_08` (the rail), the library's `creak_b` (Robin's pick: a hull creaking, a chest's lid), Kenney's belt (the leather) |

Nothing is made from noise.

## The files, the gains, the moments

The game's files are in `game\`: OGG Vorbis quality 4, 48 kHz, mono, with `game\wave-1-horses.json`. **Play one of a
sound's files at random, multiplied by its gain.** The gains are set against the six-shooter's shot at 1.0, by the
hearing-weighted measure; a sound's files are equally loud.

| Sound | Files | Length | Gain | Against the shot | Virgil, AD's moment |
| --- | --- | --- | --- | --- | --- |
| `horse_step` | 4 | 0.15 s | 0.257 | -19 dB | `step`, strength 0.35 to 1 |
| `horse_stamp` | 3 | 0.19 to 0.21 s | 0.452 | -14 dB | `stamp` with strength 1 |
| `horse_paw` | 3 | 0.47 s | 0.32 | -17 dB | `stamp` with strength 0.5 (he paws: the moment is the hoof touching down, the drag follows in the picture) |
| `horse_pull` | 3 | 0.54 to 0.61 s | 0.403 | -13 dB | `pull`, strength: how near the shot was |
| `horse_snort` | 4 | 0.50 to 0.63 s | 0.191 | -16 dB | `snort`, calm or frightened |
| `horse_cry` | 3 | 0.93 to 1.47 s | 0.221 | -11 dB | `rear` |
| `horse_chew` | 3 | 1.5 to 1.7 s | 0.082 | -26 dB | `chew`, one bout at the hay |
| `horse_drink` | 3 | 1.2 to 1.3 s | 0.045 | -26 dB | `drink`, three swallows |

With the wooden floor's: 36 OGG files, 243 KB together (it was 23 files, 139 KB). The four new ones are at 24 kHz
(`_voice.js`), the rest at 48. The largest is 10 KB.

The measures (the masters, share of the energy under 250 Hz / 250 to 1000 / 1 to 4 kHz / over 4 kHz): the hoof
15 to 47 / 52 to 80 / 0 to 4 / 0; the stamp 33 to 47 / 50 to 66 / 1 to 7 / 0; pawing 9 to 30 / 49 to 54 /
19 to 33 / 2 to 5; the snort 1 to 34 / 9 to 45 / 21 to 88 / 0 to 1; the cry 4 to 31 / 26 to 31 / 37 to 64 / 0 to 4; the rope and the rail 20 to 46 / 16 to 65 / 9 to 37 / 0 to 2. A boot on the street is
49 / 40 / 9 / 2. The first build of the hooves kept up to 83 % under 250 Hz: the weight was turned down and the
knock raised.

## On a wooden floor (2026-12-26): the horses in the Noon Train's stock car

Wade, GD's longer train (Robin, 2026-12-26, in his chat: "The train looks too small and needs a lot more details.")
has a stock car with two of the town's horses in stalls. A hoof on boards is not a hoof on dirt: the same horn and
iron, and the boards answer. Three keys more, mine, **in the game since Wade, GD's ff6d196 (2026-12-26), heard by
nobody**:

| Key | Files | Length | Gain | Against the shot | Played as |
|---|---|---|---|---|---|
| `horse_step_wood` | 4 | 0.18 to 0.19 s | 0.216 | -19 dB | `horse_step`, when the horse stands on a wooden floor |
| `horse_stamp_wood` | 3 | 0.26 s | 0.355 | -14 dB | `horse_stamp`, the same; a loose board jumps after it |
| `horse_paw_wood` | 3 | 0.42 s | 0.272 | -17 dB | `horse_paw`, the same; the shoe drawn back over the planks, ticking on two edges |

Ten OGG files, 56 KB together, the largest 7 KB; the thirteen older files are byte for byte as they were, and
`game\wave-1-horses.json` has the three entries more. **How to play them (my suggestion):** a horse that stands on
a car of the train (or any wooden floor) plays the `_wood` key in place of the plain one, everything else as it
is (the same fades, the nearest three). The rope and the rail (`horse_pull`) stay.

**In the game (Wade, GD, ff6d196):** a horse on a car of a train, or with wood under him (the same ray an outlaw's
step uses), plays the `_wood` file for step, stamp and paw. Counted silent by him: in the stock car a shot gave
`horse_step_wood` and `horse_pull`; in Bitter Wells a horse in the street gave the plain `horse_step`. **To try
it:** on the computer, `http://localhost:5180/?level=noon-train` (or Play, then The Noon Train); the stock car is
the second from the back; stand by the stalls and wait for a hoof, or fire a shot beside them.

Made of: the hoof's own knock as before (the library's `logthud_v`), Kenney's plank and heavy wood knocks for the
boards, Sonic Pi's low tom far down for the hollow of the floor; pawing has the stone grind kept dull and two
small plank ticks. All CC0, nothing downloaded. Share of the energy under 250 Hz / to 1 kHz / to 4 kHz: the hoof
25 to 51 / 30 to 61 / 13 to 34; the stamp 47 to 64 / 23 to 38 / 10 to 24; pawing 21 to 44 / 32 to 63 / 16 to 31.
The first build kept up to 85 % under 250 Hz: the hollow was turned down and the knock raised.

**Listen:** `preview-car.mp3` (20 s, in the stock car 3 m from the horses, the train's bed under it, as loud as
the game would play it, so turn it up): 0:01, 0:02.6 a hoof set down · 0:04.2, 0:06.4 a stamp · 0:08.4, 0:10.6
pawing · then the same three on dirt as in the town, to compare: 0:12.5, 0:14.2, 0:16. A phone shows the knock
on the boards; the weight under it needs more than a phone.

Still a stand-in: no horse is in these either. Made by `node sfx\wave-1-horses\build.js`, the listening file by
`node sfx\wave-1-horses\_car.js`.

## How I would play them (for Wade, GD; all mine)

- **Placed at the horse**, faded as an outlaw's step is: a hoof and pawing to nothing at 25 m, a stamp and the rope
  at 35 m.
- **`step`**: `horse_step`, its gain times (0.5 + 0.5 × strength), so a calm shift is not lost and a landing is full.
- **`stamp`**: `horse_stamp` when the strength is 1, `horse_paw` when it is 0.5.
- **`pull`**: `horse_pull`, its gain times the strength, **at its moment, no wait**. Virgil, AD's first motion told
  it at the shot itself, under the gun, and I asked for a wait of 0.3 s; his new one tells it as the weight comes on
  the rope, 0.25 to 0.4 s after the shot, each horse with his own nerve. No wait in the game since Wade, GD's aa299df (he
read the rope 0.35 and 0.38 s after a shot beside four tied horses).
- **A fright in the whole street**: the nearest two horses only (Virgil, AD's word), for the pull and later the snort.
  The feet of the others may play: they are short and come at different moments.
- **`snort`**: `horse_snort`, its gain times the strength, at its moment, calm or frightened (told as the head comes up, 0.2 to
  0.35 s after the shot). As the game has it.
- **`rear`**: `horse_cry`, at its moment, the nearest two, to nothing at 35 m. As the game has it.
- **Not too many** (asked of Wade, GD after his count of an outlaw shooting by the saloon for 10 s: 173 hooves and
  the rope 10 times): the feet of the nearest three horses only; a horse's rope and his snort not again within 5 s.
  In the game since his aa299df: the same fight now gives 88 hooves and the rope 4 times. That is still about nine
  hooves a second from three frightened horses; whether it is a horse dancing or a rattle is for Robin's ear.
  Later the same day Virgil, AD's newest files hold a frightened horse to one hoof in 0.9 s and the rope once in
  4 s: the same fight gives 52 hooves and the rope 4 times.
- **`chew`, `drink`** (once when he starts a bout at the hay or the trough): `horse_chew`, `horse_drink`, to nothing at
  12 m. As the game has it: **right as it stands, nothing to change in the code** for any of the four.
- **A ball into a horse** sounds as a ball into cloth: left so until Robin says whether a horse can be hurt.

## What is open

- The hooves on the train's wooden floor still have no horse in them. If Robin hears a horse in the new ones, those are next.
- `horse_drink`: a horse, or a man? If a man: it comes out, and the horse at the trough is silent again.
- Whether a horse can be hurt is Robin's (the brief's open question 14). There is no cry of pain, on purpose.
- The film with sound (`out\horses-film\horses.mp4`) has the made hooves and no snort; it can be laid again.

## For Robin's ear

1. **The hooves**: a horse's foot, or a man's boot? Better than the made ones (side by side from 0:20)?
1. **The cry**: a horse frightened, or a horse in a film? Too loud?
2. **The pawing**: a hoof drawn through dirt, or a stone dragged?
3. **The rope and the rail**: a horse pulling at a rail, or a chair creaking?
4. **In a gunfight by the horses**: their feet under the shots, a horse dancing or a rattle? Too many?

## Not tested

Nobody has heard any of it, and I cannot hear. Wade, GD counted at no volume: four tied horses and one loose,
calm for 15 s: one stamp, two times pawing; one shot beside them: the rope for the nearest two, then 65 hooves in
6 s. Checked by measure: lengths, the files of a sound equally loud, every file inside the budget.

## Made again

`node sfx\wave-1-horses\build.js`, the masters copied from `work\sfx\wave-1-horses\` into this folder, then
`node tools\sfx-level.js out\wave-1-horses sfx\wave-1-horses\_levels.json --weighted --anchor out\wave-1-guns\revolver_shot_1.wav:1.0`,
`node tools\sfx-ogg.js out\wave-1-horses`, `node sfx\wave-1-horses\_voice.js` (the four new ones and the hens at 24 kHz), and the preview from `sfx\wave-1-horses\_tour.json` with
`tools\sfx-preview.js`. `build.js` here is a copy of the source.
