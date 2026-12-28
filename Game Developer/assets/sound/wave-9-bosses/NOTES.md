# The bosses, each with a fight of his own: their sounds

Hank, SD, built and delivered 2026-12-27. Asked by Wade, GD the same day. Robin, 2026-12-27, in Wade, GD's chat: "Make the
bosses have something special to them that makes them feel different. Like the one in the circus can be a clown qnd mid
fight he runs into "crazy house" and you fight him there." Every choice here is **mine** until Robin has heard it.
**Nobody has heard any of it**: I cannot hear. **In the game since the same day** (Wade, GD, 57c2810), each with its own level.

Built from real recordings: a man laughing, a burning fuse, an army bugle, a sabre leaving its sheath.

## To listen

- `preview.mp3` (0:57), as loud as the game would play it: 0:00 a shot, for the measure · **0:02 the clown, four
  laughs**, 6 m off · 0:14 the clown two rooms away · 0:21 a fuse, and the dynamite goes off · 0:27 the second blast,
  farther · 0:32 the steam · 0:39 the bugle · 0:43 the sabre drawn, then two cuts · 0:48 a full barrel bursts, twice ·
  0:52 the mallet, twice · 0:56 the lamps blown out.
- On the phone page: the Things tab, the eleven rows at its top.
- Headphones or the computer for the blast and the mallet: a phone loses their weight. The laugh, the fuse, the bugle,
  the sabre and the steam are fair on a phone.

## The sounds, and where the game plays them

One set for all six; each level names only its own man's sounds in its `sounds` list ("wave-9-bosses/boss_laugh").
Nothing in the first load. Gain: the six-shooter's shot is 1.0. The events are those I read in `src\sim\bosses.js`
while Wade, GD was writing it.

| Key | Files | Length | Size | Gain | Reach | When |
| --- | --- | --- | --- | --- | --- | --- |
| **The Paper Circus** (Quill) | | | **51 KB** | | | |
| `boss_laugh` | 4 | 2.1 to 2.3 s | 51.4 KB | 0.872 | 30 m | his `flees` and `laugh`. It goes with him while he runs. Never the same file twice running |
| **Lantern Gulch** (Varn) | | | **35 KB** | | | |
| `boss_fuse` | 1 | 2.2 s, a loop | 12.0 KB | 0.38 | 14 m | from `thrown` until `blast`, on the stick as it flies. Seamless, so 2.3 s is no trouble |
| `boss_blast` | 2 | 1.14, 1.09 s | 17.4 KB | 0.823 | 25 m | `blast` with kind dynamite; the fuse stops there |
| `boss_snuff` | 1 | 0.48 s | 5.6 KB | 0.376 | 14 m | **0.3 s after** his `snuff`: the flames then go as `lampsOut` comes |
| **The Noon Train** (Hollis) | | | **22 KB** | | | |
| `boss_steam` | 1 | 5.06 s | 22.4 KB | 0.427 | 10 m | `steam`, once. It thins as the cloud does (5.5 s) |
| **The Canyon Queen** (Rook) | | | **27 KB** | | | |
| `boss_whistle` | 1 | 1.43 s | 8.3 KB | 0.306 | 30 m | his `whistle` and `alone` |
| `boss_sabre` | 1 | 0.82 s | 9.1 KB | 0.313 | 14 m | his `raise`; the blade is free and rings at 0.5 s, he runs at 0.8 |
| `boss_cut` | 2 | 0.27 s | 9.4 KB | 0.289 | 8 m | his `cut`, and `spent` when he missed |
| **Amber Lake** (Shrike) | | | **22 KB** | | | |
| `boss_cask` | 2 | 0.87, 0.94 s | 16.3 KB | 0.717 | 14 m | `blast` with kind cask. **Leave out the `smash_barrel`** that its `smash` event would play in the same moment |
| `boss_slam` | 1 | 0.43 s | 5.3 KB | 0.708 | 14 m | `slam` |

**157 KB in all, of 160.** Crane (Bitter Wells) needs nothing.

Two things to look at in the game:

- **The words on the screen say Rook "whistles" for his guards.** It is a bugle: "calls his guards" would fit.
- **The laugh while he waits in his room** comes every 6.5 s. If that tires, play those at 0.7 of the gain and keep the
  full one for when he runs.

## What each one is, and why

- **The laugh.** A plain man's laugh, four takes of the same man: he winds up, a high "HAAA", then ha, ha, ha, falling,
  and a long one as he goes. No instrument: a voice says "a man, there" at once. An ear finds a row of sharp starts
  best, so there are five to eight in each. On the recordings the last ha's are far under the first; they are brought
  up, or two rooms off only the first would be left. It lies between 700 Hz and 4 kHz. A twelfth quicker than the man
  laughed: thinner and sillier, not an ogre.
- **The fuse.** A real one, spitting. Some of its powder's rush is brought up so it is not only a thin hiss.
- **The blast.** Big by being low and long, not by being sharp, for Robin's ears. In its loudest moment it is no louder
  than the buffalo rifle, a little under both barrels of the shotgun; but there is about twice as much of it. A real
  cannon and a real firecracker are in it, then thunder, and boards and stones coming down.
- **The steam.** A real locomotive's steam for the burst, a real pressure cooker for the hiss, slowed. It loses its
  weight first, then its width.
- **The bugle.** Single notes cut from a real army bugle, set in an order of mine: two short and one long, twice, the
  second longer. It is not the tune of the recording, and no call that I know.
- **The sabre.** A real one drawn, a fifth slower, and it rings when it is free. The cuts: air, and a thin edge of steel.
- **The barrel.** `smash_barrel` breaks empty, so this is a new one: it comes down heavy, bursts, and the beer goes over
  the boards.
- **The mallet.** A judge's gavel at under half its speed, and the floor rattling after it.
- **The lamps.** A man blowing hard, then five soft low puffs as the flames go, one on top of the other. It ends short.

## For Robin's ear

- The clown: **"Clown is funny and creepy." (Robin, 2026-12-27, in my chat).** The laugh stays as it is. Still open: does it tire over a whole fight?
- The dynamite: big enough, or should it hurt more?
- Rook: a bugle, or should he have a whistle?

## Not tested

Not heard by anyone. Started in the game without an error (Wade, GD). Measured: no file over -1 dBFS as the game plays it; the fuse's seam makes no
click (its step there is a ninth of the largest step inside); per cent under 250 Hz / to 1 kHz / to 4 kHz / over: laugh 0/14/84/2, blast
38/35/24/3, slam 66/27/7/0, sabre 0/0/37/63. Whether the laugh really says which way through the rooms of the crooked
house is for the game: the game lowers a sound by distance and side, and walls change nothing.

## Where it comes from

34 recordings were downloaded for this, 4.6 MB, all from BigSoundBank (https://bigsoundbank.com), **CC0, free for any use, no
credit needed**; no sign-in, nothing accepted. Robin, 2026-12-27, in my chat: "Download sounds you need". Every file with
its number, name, author and size: `sfx\ref\DOWNLOADS-2026-12-27.md`. Twelve are used, kept in `sfx\ref\boss\`.
The sabre being drawn: Ben Jaszczak's "Medieval sound effects: Weapon Textures" (OpenGameArt, CC0), copied from the Survival
game's shelf, where Robin let it be downloaded on 2026-10-23. The rest the studio had: `sfx\ref\README.md`.

The cannon in the blast: US National Park Service, public domain, on this PC since 2026-12-24 (Robin: "Yeah download both").
**They ask to be named**: "NPS", if the game gets a page of credits.

The common library first (Robin, 2026-11-01): the cuts' edge (`swish_seax`), the barrel's water (`splash_a`,
`fish_splash_a`, `rain_water_a`) are from it. It has no laugh, fuse, blast or bugle.

## To build it again

```
node sfx\wave-9-bosses\build.js
copy work\sfx\wave-9-bosses\*.wav into out\wave-9-bosses\
node tools\sfx-level.js out\wave-9-bosses sfx\wave-9-bosses\_levels.json --weighted --anchor out\wave-1-guns\revolver_shot_1.wav:1.0
node tools\sfx-ogg.js out\wave-9-bosses
node sfx\wave-9-bosses\_small.js
node sfx\wave-9-bosses\_listen.js      (preview.mp3 from work\bosses-listen.wav)
```
