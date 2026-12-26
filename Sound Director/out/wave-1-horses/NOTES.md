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

**This is a first try, and there is no horse in it.** No recording of a horse is on this PC.

- **The hooves are stand-ins**: recorded steps on dirt, the log's thud Robin picked in the Survival game and a heavy
  soft impact. They should be made again from a real horse walking.
- **The snort is not made.** A horse blowing cannot be made from anything but a horse.
- **The rope and the rail** need no horse and are meant to stay.

Free recordings of a real horse are found (below). The download waits for Robin's yes.

**Listen:** `preview.mp3` (29 s), the horse played about 10 dB louder against the shot than the game would. 0:00 a
calm horse at the rail: he shifts a foot (0:00.5, 0:01.7), stamps (0:03), shifts (0:04.6), paws twice (0:05.8,
0:06.9), shifts (0:08.3), stamps (0:09.4). 0:11 a shot beside him: the rope and the rail 0.3 s after, his forefeet
landing 0.84 and 0.92 s after (Virgil, AD's motion), his feet for a while. 0:14.6 again. From 0:18.2 each alone:
four hooves, three stamps (0:20.6), three times pawing (0:23), the rope and the rail three times (0:26).

A phone shows the pawing and the rail's creak fairly. The hooves are low: use headphones or the computer.

## What they are

| Sound | What is heard | Made from |
| --- | --- | --- |
| `horse_step` | a hoof set down on packed dirt: lower and rounder than a boot, no scuff | the library's `logthud_v` (Robin's pick: a log's thud) for the horn's dry knock, Kenney's recorded footstep played a tenth slower for the dirt, a soft heavy impact low under it |
| `horse_stamp` | a forefoot put down hard: the same hoof, harder and heavier, a little grit thrown | the same, the knock leading and slower; the grit is a moment of a small wheel on a gravel path (`cart\bsb_1317`) above 1.2 kHz |
| `horse_paw` | the hoof put down lighter and drawn back through the dirt for half a second | the hoof; the drag is 0.43 s of stone grinding (`stone\grind_1`) between 450 Hz and 4 kHz, and the same gravel |
| `horse_pull` | the rope snapping tight, the rail knocking in its posts and creaking under his weight, the bridle's leather after, one more knock | Kenney's cloth low (the rope), rubberduck's `wood_hit_08` (the rail), the library's `creak_b` (Robin's pick: a hull creaking, a chest's lid), Kenney's belt (the leather) |

Nothing is made from noise.

## The files, the gains, the moments

The game's files are in `game\`: OGG Vorbis quality 4, 48 kHz, mono, with `game\wave-1-horses.json`. **Play one of a
sound's files at random, multiplied by its gain.** The gains are set against the six-shooter's shot at 1.0, by the
hearing-weighted measure; a sound's files are equally loud.

| Sound | Files | Length | Gain | Against the shot | Virgil, AD's moment |
| --- | --- | --- | --- | --- | --- |
| `horse_step` | 4 | 0.14 to 0.16 s | 0.202 | -19 dB | `step`, strength 0.35 to 1 |
| `horse_stamp` | 3 | 0.18 to 0.20 s | 0.372 | -14 dB | `stamp` with strength 1 |
| `horse_paw` | 3 | 0.46 to 0.47 s | 0.248 | -17 dB | `stamp` with strength 0.5 (he paws: the moment is the hoof touching down, the drag follows in the picture) |
| `horse_pull` | 3 | 0.54 to 0.61 s | 0.403 | -13 dB | `pull`, strength: how near the shot was |

Thirteen OGG files, 82 KB together, the largest 9 KB (the budget is 60 KB a file).

The measures (the masters, share of the energy under 250 Hz / 250 to 1000 / 1 to 4 kHz / over 4 kHz): the hoof
39 to 54 / 37 to 55 / 4 to 21 / 0; the stamp 49 to 65 / 26 to 42 / 6 to 21 / 0; pawing 29 to 40 / 34 to 52 /
18 to 29 / 1 to 3; the rope and the rail 20 to 46 / 16 to 65 / 9 to 37 / 0 to 2. A boot on the street is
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
- **`snort`**: nothing yet. When it is made: at its moment, calm or frightened (told as the head comes up, 0.2 to
  0.35 s after the shot).
- **Not too many** (asked of Wade, GD after his count of an outlaw shooting by the saloon for 10 s: 173 hooves and
  the rope 10 times): the feet of the nearest three horses only; a horse's rope and his snort not again within 5 s.
  In the game since his aa299df: the same fight now gives 88 hooves and the rope 4 times. That is still about nine
  hooves a second from three frightened horses; whether it is a horse dancing or a rattle is for Robin's ear.
  Later the same day Virgil, AD's newest files hold a frightened horse to one hoof in 0.9 s and the rope once in
  4 s: the same fight gives 52 hooves and the rope 4 times.
- **`chew`, `drink`** (new moments, once when he starts a bout at the hay or the trough): nothing yet; they need
  recordings. The game looks for `horse_chew`, `horse_drink`, `horse_snort` and `horse_cry` (on `rear`) and is
  silent without them; chewing and drinking to nothing at 12 m, the cry as the snort (Wade, GD's, until I say).
- **A ball into a horse** sounds as a ball into cloth: left so until Robin says whether a horse can be hurt.

## The recordings of a real horse (found, not downloaded)

All by Joseph Sardin, BigSoundBank (https://bigsoundbank.com), CC0, no sign-in, as the studio's other BigSoundBank
recordings. Nine files, 3.9 MB together.

| Recording | Number | Length | Size (OGG) | For |
| --- | --- | --- | --- | --- |
| Breath of a horse #1 | 0285 | 1 s | 24 KB | the snort |
| Breath of a horse #2 ("a horse's snort") | 0286 | 1 s | 28 KB | the snort |
| Breath horse #3 | 0287 | 1 s | 21 KB | the snort |
| Breath Horse #4 | 1543 | 1 s | 26 KB | the snort |
| Neighing of a Horse #1 | 0284 | 2 s | 52 KB | a short cry when a shot is very near and he rears |
| Horse neighing #4 | 1541 | 2 s | 41 KB | the same |
| Horse neighing #5 | 1542 | 2 s | 53 KB | the same |
| Horse Walking on a Path | 1854 | 48 s | 3.3 MB | real hooves, to make the hoof, the stamp and the pawing again |
| Horse chewing hay | 0497 | 10 s | 0.3 MB | the horse at the hay, if Virgil, AD gives him a moment |

## What is open

- The snort, and the hooves from a real horse: wait for Robin's yes to the download.
- A cry when he rears: mine to propose; Virgil, AD agrees (fright, not pain) and will tell a moment of its own,
  `rear`, since a strong fright no longer always brings him up. Whether a horse can be hurt is Robin's (the brief's
  open question 14).
- The two that drink and the one that eats now tell `drink` and `chew`. The chewing is in the list of recordings;
  there is no recording of a horse drinking in it.
- The film with sound (`out\horses-film\horses.mp4`) has the hooves, the stamps, the pawing and the rope from
  Virgil, AD's list of moments; its nine snorts and the horse drinking are silent.

## For Robin's ear

1. **The hooves**: a horse's foot, or a man's boot? (They are made without a horse.)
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
`node tools\sfx-ogg.js out\wave-1-horses`, and the preview from `sfx\wave-1-horses\_tour.json` with
`tools\sfx-preview.js`. `build.js` here is a copy of the source.
