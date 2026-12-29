# The songs: one for each level, three for All Souls, the ranch and the main menu

Hank, SD, 2026-12-28; the four for All Souls and Low Water 2026-12-29. Robin, 2026-12-28, in my chat: "Use the new songs, and archive the six older ones. Add them to the game". A set like every other: `game\songs.json` and thirteen OGG files, stereo, 48 kHz,
26.1 MB in all, one song at most 2.2 MB. Copy the folder to `assets\sound\songs\` and the loader finds it. What each song is, with an MP3: `out\music\<song>\`.

| Place | Key in the game | Song | File | Length | A beat |
| --- | --- | --- | --- | --- | --- |
| title | `song_title` | Long Gone | `long-gone.ogg` | 2:04 | 0.5357 s |
| bitter-wells | `song_bitter_wells` | Quick Hands | `quick-hands.ogg` | 2:17 | 0.5357 s |
| lantern-gulch | `song_lantern_gulch` | Short Fuse | `short-fuse.ogg` | 2:28 | 0.5769 s |
| noon-train | `song_noon_train` | Rail Gang | `rail-gang.ogg` | 2:14 | 0.6000 s |
| canyon-queen | `song_canyon_queen` | Ten Paces | `ten-paces.ogg` | 2:12 | 0.5172 s |
| amber-lake | `song_amber_lake` | Barrel Run | `barrel-run.ogg` | 2:17 | 0.5357 s |
| paper-circus | `song_paper_circus` | Paper Teeth | `paper-teeth.ogg` | 2:08 | 0.5000 s |
| silver-stair | `song_silver_stair` | Cold Iron | `cold-iron.ogg` | 2:13 | 0.5556 s |
| ranch | `song_ranch` | Porch Light | `porch-light.ogg` | 2:09 | 0.5769 s |
| all-souls, the hill | `song_all_souls_hill` | No Flowers | `no-flowers.ogg` | 2:16 | 0.6818 s |
| all-souls, under the ground | `song_all_souls_under` | Knock Twice | `knock-twice.ogg` | 2:14 | 0.6000 s |
| all-souls, the church | `song_all_souls_church` | Evensong | `evensong.ogg` | 2:09 | 0.5357 s |
| low-water | `song_low_water` | High Ground | `high-ground.ogg` | 2:04 | 0.4839 s |

Robin, 2026-12-29, of the one-minute songs, in Virgil, AD's chat: "The songs for all souls are all good. Can we use them in differebt places or sometjing? For low water - C".

## How the game plays them (mine, until Robin has heard it)

- **Fetch only the song of the place**, never all of them: `songs/song_bitter_wells` in the level's `sounds`, as the bosses' sounds are. The title's comes after the
  first load is done. **Unpacked, a song is about 50 MB in memory**: let go of the last place's when the next one is in.
- **Loop the whole file**, end to start (`src.loop = true`): it is cut to the sample. Never stretched or bent.
- **At the ear**, not placed, past the place's room (`around`). Gain 0.26 against the shot's 1.0, the same for all: about 15 dB under the six-shooter.
- **A level's song starts at bar one as the level starts.** Silver Stair's opening is written for the cart coming out of the cloud. The menu's starts at the first click or key,
  as the browser demands. From one place to the next: down in 0.8 s, then the new one from its start.
- **A level finished:** down to nothing in 0.7 s, so that `cleared` (0.75 s after the event) stands alone. It is in D and most songs are not. No song under the numbers.
- **He dies:** down to a third in 0.3 s, back up in 1 s as he stands again. It does not start over: a hard fight would have only the first ten seconds.
- **A pause:** down to 0.4 of its gain, and it goes on; on the Noon Train as the train's clock needs it.
- **Settings, Sound:** a slider of its own, "Music", under "Everything", from none to twice as loud; 0.26 is its middle, 100 % (Wade, GD's, so that Robin can find his own level).
- **The Noon Train** runs at 100, and the wheels follow the song's place, as Wade, GD laid down (55d124f).
- **The Paper Circus:** the carousel's organ plays The card parade in another key, so one gives way to the other. `d` is the metres to the carousel, each line straight, eased over 0.3 s:
  the song is nothing up to **17 m** and whole from **29 m**; the organ keeps its own law times a factor, 1 up to **9 m** (the carousel's roof) and 0 from **20 m**, with no floor. Where both are
  heard, each is 21 dB or more under its full. The factor holds only where a song is on: with the Music slider at nothing, or in the beat test, the organ is as it was, floor and all. When the level is
  won it stays where the song left it. (My first numbers, 8 and 25 m with the organ as it was, let both sound together 5 dB under full; Wade, GD found it.)
- **The stars and the hidden place** (`star`, `star_last`, `secret`) are in D. `star_rate` in the list says at which rate to play them from which second of the
  song, so that they ring in its key: `[[0, 0.8909], [47.14, 1], ...]`. Their gain stays.
  `cleared` goes at the last star's rate when that star ends the level, and in D when the wanted man falls last (Wade, GD's).
- **"Guns on the beat"** counts 100 a minute, and only the Noon Train's song does. With the test on no song plays (Wade, GD's).

## All Souls: three songs, three places

The places are Wade, GD's: **the hill** (yard, graves, terrace) No Flowers; **under the ground** (six crypts, both dungeons, Pell's hall) Knock Twice; **the church** Evensong. The rest here is mine.

- **From one to the next:** he must have been 3 s in the new place; then the old goes down in 0.8 s and the next begins. A song he comes back to goes on at the bar where he left it (Wade, GD's). Only the song of the place he is in, or walks towards, is
  fetched: 1.7 to 1.9 MB each, 5.2 MB for the three.
- **The organ and a song never sound together.** They are in different keys. Where `organ_loft` is heard, the song is at nothing; where the song plays, the organ is:

| Where, while the organist lives | The organ | The song |
| --- | --- | --- |
| the road, until the gates have shut behind him | far off and thin, about 0.3 | none |
| the yard, the graves | none | No Flowers, from the moment the gates have shut |
| the great stair up to the terrace (z under 26) | in between y 19.5 and 21.5 | gone between y 17 and 19.5 |
| the terrace, the doors | as its notes say, more the nearer the doors | none |
| crypts, dungeons, Pell's hall | none | Knock Twice |
| the long stair up into the church | in, as soon as the song is out | to nothing as he sets foot on it |
| the church | whole | none |

- **He falls** (`organ_stop`): stillness for **6 s**, then Evensong from bar one. After that there is no organ out of doors, and No Flowers plays on the terrace too.
- **The undertaker's hall:** Knock Twice goes down to a third while Pell is in a coffin, so that the creak tells where he is.
- **The breath** (`fright_breath`): the song goes down with everything else, 6 dB, while it lasts.

## Low Water: one song, two beginnings

High Ground from bar one as the level starts. It goes out at the fuse (Wade, GD's), so that `dam_break` stands alone, and comes back with the scow at **46.45 s**: `flood_from` in `songs.json`. After that it goes round whole, as ever.

All of this is in the game since 2026-12-29 (Wade, GD, 9076c4a), read off by him by name and time; nobody has listened.

## Measured

-18.1 LUFS or within 0.1 of it, peak under -1.5 dBFS, whole bars to the sample. **Nobody has heard them in the game, under the guns.**

Real players, one note at a time (VSCO 2 Community Edition, CC0); the guitars and the whistle made in code; six shouts by HaelDB (CC0). Written by Hank, SD.
