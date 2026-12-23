# The recordings the studio builds from (copied 2026-12-22, Hank, SD)

Nothing here was downloaded for Shooter. Every file is a copy of a recording already on Robin's PC, taken for his
earlier games with his go-ahead at the time (the Survival game, 2026-10-15 to 2026-10-24) or shipped with Sonic Pi.
The originals are untouched where they lie. All are **CC0** (public domain): none needs credit; the game may give it
anyway.

| Folder | What | Author and source | Licence | Copied from |
| --- | --- | --- | --- | --- |
| `bsb\` | whip cracks (`bsb_2949` to `2952`), thunder (`bsb_3180`, "Thunder #7"; the other eight rolls stay in the Survival game's studio), body falls (`bsb_2452` to `2456`), a rat trap snapping (`bsb_1235`, `1236`), a small chain (`bsb_0358`) | Joseph Sardin, BigSoundBank, https://bigsoundbank.com | CC0 | `C:\dev\SG\Sound Director\sfx\flesh\ref\bsb_hits`, `weather\ref\bsb_thunder`, `runes\ref\bsb_thunder_falls`, `runes\ref\bsb_traps` |
| `kenney\` | Impact Sounds and RPG Audio: metal, wood, plank, punch, soft and mining impacts, footsteps, creaks, cloth, leather handles, belts, books | Kenney, https://kenney.nl/assets/impact-sounds and https://kenney.nl/assets/rpg-audio | CC0 | `C:\dev\SG\Sound Director\sfx\world\ref\kenney`, `ui\ref\kenney` |
| `rubberduck\` | 100 CC0 metal and wood SFX: hammer taps, metal hits, keys, locks, a door, wood hits, slams, squeaks | rubberduck, https://opengameart.org/node/85875 | CC0 | `C:\dev\SG\Sound Director\sfx\world\ref\rubberduck\files` |
| `flesh\` | single hits cut by the Survival game's studio from CC0 recordings, here as FLAC: `slap_01`, `02`, `03`, `05`, `06` (a spanking, BigSoundBank 1152), `lowpunch_1` to `3` (punches, BigSoundBank 0444), `punch_2463`, `2465`, `2468` (BigSoundBank's single punches), `meat_1` to `5` (qubodup's punches), `splat_1`, `2`, `3`, `5`, `6` (Independent.nu's wet impacts) | Joseph Sardin, BigSoundBank, https://bigsoundbank.com; qubodup, https://opengameart.org/content/punch; Independent.nu (submitted by qubodup), https://opengameart.org/content/8-wet-squish-slurp-impacts | CC0 | `C:\dev\SG\Sound Director\sfx\flesh\ref\cut` |
| `pass\` | four arrows passing (`pass_1` to `4`), cut by the Survival game's studio from its bow recordings, here as mono FLAC | Still North Media's medieval weapon library (Ben Jaszczak, Brian Nelson), https://opengameart.org/content/medieval-sound-effects-weapon-textures, or USC Cinema's SSE Library on the Internet Archive: that studio's notes do not say which of the two | CC0 as that studio lists both (`sfx\bow\ref\README.md`) | `C:\dev\SG\Sound Director\sfx\bow\ref\cut` |
| `stone\` | four single clacks of stone on stone (`stone_1`, `2`, `3`, `5`), cut from "Fall of stone" (BigSoundBank 1022), the first 0.4 s of each; `grind_1.wav`, four seconds of stone grinding (from one of that studio's BigSoundBank stone recordings, most likely "Tombstone: opening", 0580; its notes do not say which) | Joseph Sardin, BigSoundBank, https://bigsoundbank.com | CC0 | `C:\dev\SG\Sound Director\sfx\runes\ref\cut` |
| `yell\` | nineteen of 63 men's yells and grunts, here as mono FLAC: `3grunt1`, `3grunt3`, `3grunt4`, `3grunt5`, `3yell3`, `3yell12`, `1yell1`, `1yell2`, `1yell6`, `1yell7`, `1yell8`, `1yell9`, `1yell14`, `1yell15`, `1yell16`, `2yell1`, `2yell6`, `yell7`, `yell13` | HaelDB, https://opengameart.org/content/male-gruntyelling-sounds | CC0 (also offered as OGA-BY 3.0; the studio takes CC0) | `C:\dev\SG\Sound Director\sfx\flesh\ref\oga_male_grunts\files\yelling sounds` |
| `library\` | Robin's picks from the Survival game's library, fetched 2026-12-23 with `tools\fetch-common-sounds.mjs`: `boxbreak_v_1` to `3` (a box breaking; his pick, "a nice snappy comforting sound"), `logthud_v_1` to `3` (a log's thud; pick), `creak_b_1` to `4` (a hull creaking; pick), `swing_e_1`, `swing_f_1` (a light and a heavy swing; picks, 2026-10-15) | the first three are that studio's own builds from CC0 wood recordings (Independent.nu, rubberduck, Kenney, a tree creak); the swings are remaxim's "3 melee sounds" from qubodup's "Swish", https://opengameart.org/content/3-melee-sounds | CC0; the swings free for any use (public domain, CC0 or WTFPL) | `C:\dev\SG\Sound Director\out\sfx\chapter1`, `C:\dev\SG\Game Developer\assets\sfx\ships`, `assets\sfx\free` |
| `woodcrack\` | seven of ten cracks of thick wood (`crack01`, `03`, `06`, `07`, `08`, `09`, `10`), here as FLAC | Independent.nu, "35 wooden cracks, hits and destruction", submitted by qubodup, OpenGameArt | CC0 | `C:\dev\SG\Sound Director\sfx\flesh\ref\oga_wood_cracks\files\wood_impact` |
| `glass\` | eleven recordings of glass. Breaking: `bsb_0649.ogg` "Recycling bin glass #1" (bottles thrown into a glass bin, 72 s, about twenty-seven throws), `bsb_2681.ogg` "Recycling bin glass #2" (drinking glasses thrown into a container, 26 s; not used yet), `bsb_0771.wav` "Broken glass" (a pane, four breaks), `bsb_0387.wav` "A Mirror Explodes", `bsb_0148.wav` "Glass Burst" (a drinking glass on a floor, its pieces scattering), `bsb_1591.flac` "Broken Glass of Champagne", `bsb_1121.ogg`, `bsb_1122.flac`, `bsb_1123.flac` "Broken Christmas ball #1" to "#3" (not used now). Whole: `bsb_0214.ogg` "Bottle on a table" (a bottle set down eleven times), `bsb_0487.ogg` "Bottle clink" (some thirty clinks) | Joseph Sardin, BigSoundBank, https://bigsoundbank.com. `bsb_1121` downloaded 2026-10-24 for the Survival game (Robin's yes the same day) and copied from it; **the other ten downloaded 2026-12-23 (Robin, 2026-12-23, to the list of thirteen: "Yeah")** from `/UPLOAD/ogg/<id>.ogg`, `/UPLOAD/flac/<id>.flac` and `/UPLOAD/bwf-en/<id>.wav`, nothing changed, 4.1 MB | CC0 | `C:\dev\SG\Sound Director\sfx\runes\ref\bsb_traps` (1121 only) |
| `cart\` | three recordings of small wheels rolling: `bsb_1316.ogg`, `bsb_1317.ogg` "Devil handling #1", "#2" (a hand truck handled and rolled on a path, 18 and 15 s; #1 not used yet), `bsb_2516.ogg` "Squeaky wheelbarrow #1" (44 s) | Joseph Sardin, BigSoundBank, https://bigsoundbank.com; **downloaded 2026-12-23 (Robin, 2026-12-23: "Yeah")** from `/UPLOAD/ogg/<id>.ogg`, nothing changed, 1.5 MB | CC0 | none: new on this PC |
| `sonicpi\` | drum and percussion samples that ship with Sonic Pi 5 (a low tom, snares, booms, a crow, a door) | freesound.org contributors, listed in Sonic Pi's `etc\samples\README.md` | CC0 | `C:\Program Files\Sonic Pi\etc\samples` |

## What the six-shooter uses (wave 1, the guns)

| Sound | Recordings |
| --- | --- |
| the shot, the fanned shot | `bsb\bsb_2949.flac` (the whip's crack), `sonicpi\drum_tom_lo_hard.flac` (the thump), `bsb\bsb_3180.flac` (thunder, in the roll); the rest is shaped noise |
| the hammer (the draw) | `kenney\handleSmallLeather.ogg`, `rubberduck\hammer_02` to `04.ogg`, `bsb\bsb_1236.ogg`, `kenney\impactMetal_medium_002.ogg`, `rubberduck\metal_hit_01.ogg` |
| the hammer back | `rubberduck\hammer_02` to `04.ogg`, `bsb\bsb_1236.ogg`, `kenney\impactMetal_medium_000`, `002`, `003.ogg`, `rubberduck\metal_hit_01`, `04`, `05.ogg` |
| one empty case (`revolver_shell`) | `rubberduck\metal_hit_04.ogg` |
| the gate open, the empties knocked out | `kenney\handleSmallLeather2.ogg` (the gun rolled over), `rubberduck\hammer_02.ogg`, `hammer_04.ogg`, `kenney\impactMetal_light_004.ogg`, `impactMetal_medium_004.ogg`; the brass: `rubberduck\metal_hit_02`, `04`, `05.ogg` |
| a round in | `rubberduck\hammer_02` to `04.ogg`, `kenney\impactMetal_medium_001`, `004.ogg`, `impactMetal_light_001.ogg`; the brass sliding is noise |
| the cylinder spun (`revolver_spin`) | `rubberduck\hammer_02` to `04.ogg`, `kenney\impactMetal_medium_001`, `004.ogg`; the whirr is noise |
| the fanning hand (`revolver_slap`) | `flesh\slap_02`, `03`, `06.flac` (skin), `rubberduck\hammer_02` to `04.ogg`, `bsb\bsb_1236.ogg`, `kenney\impactMetal_light_001`, `003`, `004.ogg` |
| the gate shut | `bsb\bsb_1235.ogg`, `kenney\impactMetal_medium_000.ogg`, `impactMetal_light_001.ogg`, `rubberduck\hammer_03.ogg` |
| the empty click | `bsb\bsb_1236.ogg`, `kenney\impactMetal_medium_000.ogg`, `003.ogg`, `rubberduck\metal_spring_01.ogg` |

## What the feet use (wave 1, the world)

| Sound | Recordings |
| --- | --- |
| a step on dirt | `kenney\footstep00`, `01`, `05`, `07.ogg`; the grit is noise |
| a step on boards | `rubberduck\wood_hit_07.ogg`, `wood_hammer_01.ogg`, `kenney\footstep_wood_000`, `002`, `003`, `004.ogg`, `kenney\impactWood_medium_000` to `004.ogg`, `kenney\footstep00`, `01`, `06`, `07.ogg` |
| a jump | `kenney\footstep05`, `06.ogg`, `kenney\cloth2`, `cloth4.ogg` |
| a landing | `kenney\footstep00`, `01`, `07`, `08.ogg`, `kenney\impactSoft_heavy_000`, `002`, `004.ogg` |

## What the hits use (wave 1, the hits)

| Sound | Recordings |
| --- | --- |
| a bullet into the street | `kenney\impactSoft_heavy_000`, `002`, `004.ogg`; the spit and the grains are noise |
| a bullet into wood | `rubberduck\wood_hit_04`, `07.ogg`, `kenney\impactWood_heavy_000`, `001`, `003.ogg`, `rubberduck\wood_cracking_01` to `03.ogg` |
| a bullet into stone | `stone\stone_1`, `2`, `3`, `5`, `kenney\impactMining_000` to `002.ogg`; the grit is noise |
| a bullet into cloth | `kenney\cloth1`, `2`, `4.ogg`, `kenney\impactSoft_heavy_000`, `001`, `003.ogg`; the puff is noise |
| a bullet passing | `pass\pass_2`, `3`, `4` |
| a man hit | `flesh\slap_01`, `02`, `06`, `punch_2463`, `meat_1`, `5`, `lowpunch_1` to `3`, `splat_1`, `6`; `yell\3grunt1`, `3`, `4` |
| a man killed | `flesh\slap_01`, `03`, `05`, `punch_2463`, `2465`, `2468`, `meat_2`, `3`, `lowpunch_1` to `3`, `splat_1`, `3`, `6`; `yell\3yell3`, `1yell8`, `2yell1` |
| the body landing | `bsb\bsb_2452`, `2453`, `2455.flac`; the dust is noise |
| a hit on the head | `rubberduck\wood_hit_04`, `07.ogg`, `flesh\punch_2463`, `2465`, `2468`, `splat_1`, `3`, `6` |
| the player hit | the hit's own layers (`flesh\`); `yell\1yell2`, `1yell7`, `1yell9` |
| the player fallen | the hit's layers; `yell\2yell6`; `bsb\bsb_2454.flac`; the dust is noise |
| an outlaw's shout; his "huh" | `yell\yell7`, `yell13`, `3yell12`; `yell\3grunt5`, `1yell6` |

## What the doors and the pickups use (wave 1, the world)

| Sound | Recordings |
| --- | --- |
| a door opening | `rubberduck\door_open_01.ogg`, `kenney\creak1`, `creak3.ogg`, `kenney\impactWood_medium_001`, `003.ogg` |
| a door shutting | `rubberduck\wood_close_01`, `02.ogg`, `rubberduck\metal_spring_01.ogg` |
| a locked door tried | `rubberduck\wood_close_02.ogg`, `rubberduck\metal_spring_02.ogg` |
| a key turning | `rubberduck\lock_open_01.ogg` |
| a key picked up | `rubberduck\keys_05`, `06.ogg` |
| rounds picked up | `rubberduck\metal_hit_02`, `04`, `05.ogg`, `kenney\bookPlace1.ogg` |
| a gun picked up | `kenney\impactWood_medium_002`, `004.ogg`, `kenney\impactMetal_medium_001`, `003.ogg`, `kenney\clothBelt2.ogg` |
| the hit that hangs (the film's take 3 only) | `flesh\splat_5`; the mist is noise |

Still in the Survival game's studio and not copied yet (for the world set): the other 48 men's yells (HaelDB,
OpenGameArt, CC0), wood cracks (Independent.nu, CC0), arrows
passing (Still North Media, CC0), wind and steps (BigSoundBank, CC0), a tree's creak (AntumDeluge, CC0).

## What the handled things use (wave 1, the things)

| Sound | Recordings |
| --- | --- |
| a bottle breaking | `glass\bsb_0649.ogg`: the throws at 44.09, 22.97 and 7.92 s, each cut plain |
| a drinking glass breaking | `glass\bsb_1591.flac` (whole); `glass\bsb_0148.wav` (its first third of a second, slowed to 0.7); `glass\bsb_0649.ogg` (the throw at 51.96 s, at 1.25) |
| a window cracking | `glass\bsb_0771.wav`: the first ticks of its breaks at 6.25 and 3.88 s |
| a window breaking | `glass\bsb_0387.wav` (whole, the first window; its pieces landing under the other two); `glass\bsb_0771.wav` (the breaks at 1.97, 0.18 and 3.88 s, slowed to 0.7 to 0.9); the pieces after: `glass\bsb_0148.wav` (from 0.8 s), `glass\bsb_0649.ogg` (the throw at 38.13 s); the frame `kenney\impactWood_medium_000`, `002`, `004.ogg` |
| a crate breaking | `library\boxbreak_v_1` to `3.wav`, `kenney\impactWood_heavy_001`, `003`, `004.ogg`, `rubberduck\wood_falling_01` to `06.ogg`, `kenney\impactPlank_medium_000`, `002`, `004.ogg` |
| a barrel breaking | `woodcrack\crack07`, `09`, `10.flac`, `kenney\impactPlank_medium_000`, `001`, `003.ogg`, `rubberduck\wood_falling_01`, `03`, `04`, `05.ogg`, `rubberduck\metal_falling_01`, `02.ogg` (the hoop) |
| a chair breaking | `rubberduck\wood_breaking_01`, `02.ogg`, `wood_cracking_02`, `04.ogg`, `wood_hit_02`, `06`, `08.ogg`, `wood_falling_02`, `04`, `06.ogg`, `kenney\impactWood_medium_000`, `001`, `003.ogg` |
| a crate taken up | `kenney\cloth2`, `3`, `4.ogg`, `rubberduck\wood_misc_03`, `06`, `08.ogg`, `yell\1yell14`, `1yell15` |
| a bottle taken up; set down; landing whole | `glass\bsb_0487.ogg` (the clinks at 1.43, 9.25; 3.90, 15.53; 0.16, 4.72 s), `glass\bsb_0214.ogg` (the set-downs at 5.58, 13.93; 8.24, 21.51 s), `kenney\cloth1`, `3.ogg` |
| a crate set down; no room | `library\logthud_v_1` to `3.wav`, `kenney\impactWood_heavy_000`, `002`, `003.ogg`, `kenney\impactSoft_heavy_001`, `003.ogg` |
| a thing thrown | `yell\1yell1`, `1yell15`, `1yell16`, `library\swing_e_1`, `swing_f_1.wav` |
| landing on the street | `library\logthud_v_1` to `3.wav`, `kenney\impactSoft_heavy_000`, `002`, `004.ogg`; the grit is noise |
| landing on boards | `kenney\impactPlank_medium_000`, `001`, `003.ogg`, `kenney\impactWood_heavy_000`, `002`, `004.ogg`, `rubberduck\wood_hit_03`, `05`, `07.ogg`, `wood_misc_03`, `04`, `08.ogg` |
| striking a man | `kenney\impactPunch_heavy_001`, `003.ogg`, `impactWood_medium_001`, `003.ogg`, `impactSoft_heavy_002`, `004.ogg`, `rubberduck\wood_hit_04`, `09.ogg` |
| the cart rolling | `cart\bsb_2516.ogg` (5.4 s from 2.75 s) and `cart\bsb_1317.ogg` (4.3 s from 6.3 s, slowed to 0.8); no noise in it any more |
| a wheel's knock | `kenney\impactWood_medium_000`, `002`, `004.ogg`, `impactPlank_medium_001`, `002`, `004.ogg`, `rubberduck\wood_hit_01`, `05`, `09.ogg`, `metal_hit_01`, `03`, `05.ogg`, `wood_misc_03`, `04`, `08.ogg` |
| the cart taking the weight | `library\creak_b_2`, `3`, `4.wav`, `kenney\impactWood_heavy_001`, `004.ogg` |
| the cart stopping | `kenney\impactWood_heavy_000`, `003.ogg`, `impactPlank_medium_000`, `002.ogg`, `rubberduck\wood_hit_02`, `06.ogg`, `metal_hit_02`, `04.ogg`, `wood_misc_04`, `09.ogg`, `library\creak_b_4.wav` |
