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
| `stone\` | four single clacks of stone on stone (`stone_1`, `2`, `3`, `5`), cut from "Fall of stone" (BigSoundBank 1022), the first 0.4 s of each | Joseph Sardin, BigSoundBank, https://bigsoundbank.com | CC0 | `C:\dev\SG\Sound Director\sfx\runes\ref\cut` |
| `yell\` | fifteen of 63 men's yells and grunts, here as mono FLAC: `3grunt1`, `3grunt3`, `3grunt4`, `3grunt5`, `3yell3`, `3yell12`, `1yell2`, `1yell6`, `1yell7`, `1yell8`, `1yell9`, `2yell1`, `2yell6`, `yell7`, `yell13` | HaelDB, https://opengameart.org/content/male-gruntyelling-sounds | CC0 (also offered as OGA-BY 3.0; the studio takes CC0) | `C:\dev\SG\Sound Director\sfx\flesh\ref\oga_male_grunts\files\yelling sounds` |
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
