# The recordings the studio builds from (copied 2026-12-22, Hank, SD)

Most files are copies of recordings already on Robin's PC, taken for his earlier games with his go-ahead at the
time (the Survival game, 2026-10-15 to 2026-10-24) or shipped with Sonic Pi; the originals are untouched where they
lie. **What was downloaded for Shooter says so in its row**, with Robin's yes and the date (`glass\`, `cart\`,
`guns\`). All are **CC0** or public domain: none needs credit; the game may give it anyway (the Park Service asks
for its name).

| Folder | What | Author and source | Licence | Copied from |
| --- | --- | --- | --- | --- |
| `bsb\` | whip cracks (`bsb_2949` to `2952`), thunder (`bsb_3180`, "Thunder #7"; the other eight rolls stay in the Survival game's studio), body falls (`bsb_2452` to `2456`), a rat trap snapping (`bsb_1235`, `1236`), a small chain (`bsb_0358`), a man out of breath (`bsb_1103`, "Breathless man", 16 s; copied 2026-12-24; downloaded for the Survival game with Robin's yes of 2026-10-24) | Joseph Sardin, BigSoundBank, https://bigsoundbank.com | CC0 | `C:\dev\SG\Sound Director\sfx\flesh\ref\bsb_hits`, `weather\ref\bsb_thunder`, `runes\ref\bsb_thunder_falls`, `runes\ref\bsb_traps`, `runes\ref\bsb_fire_heart` |
| `kenney\` | Impact Sounds and RPG Audio: metal, wood, plank, punch, soft and mining impacts, footsteps, creaks, cloth, leather handles, belts, books | Kenney, https://kenney.nl/assets/impact-sounds and https://kenney.nl/assets/rpg-audio | CC0 | `C:\dev\SG\Sound Director\sfx\world\ref\kenney`, `ui\ref\kenney` |
| `rubberduck\` | 100 CC0 metal and wood SFX: hammer taps, metal hits, keys, locks, a door, wood hits, slams, squeaks | rubberduck, https://opengameart.org/node/85875 | CC0 | `C:\dev\SG\Sound Director\sfx\world\ref\rubberduck\files` |
| `flesh\` | single hits cut by the Survival game's studio from CC0 recordings, here as FLAC: `slap_01`, `02`, `03`, `05`, `06` (a spanking, BigSoundBank 1152), `lowpunch_1` to `3` (punches, BigSoundBank 0444), `punch_2463`, `2465`, `2468` (BigSoundBank's single punches), `meat_1` to `5` (qubodup's punches), `splat_1`, `2`, `3`, `5`, `6` (Independent.nu's wet impacts) | Joseph Sardin, BigSoundBank, https://bigsoundbank.com; qubodup, https://opengameart.org/content/punch; Independent.nu (submitted by qubodup), https://opengameart.org/content/8-wet-squish-slurp-impacts | CC0 | `C:\dev\SG\Sound Director\sfx\flesh\ref\cut` |
| `pass\` | four arrows passing (`pass_1` to `4`), cut by the Survival game's studio from its bow recordings, here as mono FLAC | Still North Media's medieval weapon library (Ben Jaszczak, Brian Nelson), https://opengameart.org/content/medieval-sound-effects-weapon-textures, or USC Cinema's SSE Library on the Internet Archive: that studio's notes do not say which of the two | CC0 as that studio lists both (`sfx\bow\ref\README.md`) | `C:\dev\SG\Sound Director\sfx\bow\ref\cut` |
| `stone\` | four single clacks of stone on stone (`stone_1`, `2`, `3`, `5`), cut from "Fall of stone" (BigSoundBank 1022), the first 0.4 s of each; `grind_1.wav`, four seconds of stone grinding (from one of that studio's BigSoundBank stone recordings, most likely "Tombstone: opening", 0580; its notes do not say which) | Joseph Sardin, BigSoundBank, https://bigsoundbank.com | CC0 | `C:\dev\SG\Sound Director\sfx\runes\ref\cut` |
| `yell\` | nineteen of 63 men's yells and grunts, here as mono FLAC: `3grunt1`, `3grunt3`, `3grunt4`, `3grunt5`, `3yell3`, `3yell12`, `1yell1`, `1yell2`, `1yell6`, `1yell7`, `1yell8`, `1yell9`, `1yell14`, `1yell15`, `1yell16`, `2yell1`, `2yell6`, `yell7`, `yell13` | HaelDB, https://opengameart.org/content/male-gruntyelling-sounds | CC0 (also offered as OGA-BY 3.0; the studio takes CC0) | `C:\dev\SG\Sound Director\sfx\flesh\ref\oga_male_grunts\files\yelling sounds` |
| `library\` | Robin's picks from the Survival game's library, fetched 2026-12-23 with `tools\fetch-common-sounds.mjs`: `boxbreak_v_1` to `3` (a box breaking; his pick, "a nice snappy comforting sound"), `logthud_v_1` to `3` (a log's thud; pick), `creak_b_1` to `4` (a hull creaking; pick), `swing_e_1`, `swing_f_1` (a light and a heavy swing; picks, 2026-10-15). **Fetched 2026-12-24 for the knife:** `swish_seax_1` to `3` (the seax's swish: his pick `swing_e` played 28 % faster; the Survival game plays it), `axe_throw_a_1` to `3` (an axe thrown; pick, 2026-10-24), `axe_catch_a_1` to `3` (the axe caught; pick), `sacrifice_stab_a_1` to `3` (a knife driven into a beast; delivered there, not judged), `hit_w_1` to `4` (a light hit on flesh, the slap; pick, 2026-10-20), `chop_a_1` to `3` (an axe in a tree; pick, 2026-10-15; **kept out of the repository** by `library\.gitignore`, see its licence: fetch it again with the tool) | the first three are that studio's own builds from CC0 wood recordings (Independent.nu, rubberduck, Kenney, a tree creak); the swings (and the seax's swish made from one) are remaxim's "3 melee sounds" from qubodup's "Swish", https://opengameart.org/content/3-melee-sounds; the thrown and caught axe are cut from part 2 of "Medieval sound effects: Weapon Textures" (Ben Jaszczak and Brian Nelson, Still North Media, https://opengameart.org/content/medieval-sound-effects-weapon-textures); the stab and the slap are that studio's builds from qubodup's punches, BigSoundBank's slaps and punches and Independent.nu's wet impacts; the axe in a tree is from the Wood Chopping Sound Pack (yuralria, https://yuralria.itch.io/wood-gathering-sound-pack) | CC0; the swings free for any use (public domain, CC0 or WTFPL); the Wood Chopping pack "free for any project, credit optional, not to be resold unaltered" (as that studio wrote its terms down) | `C:\dev\SG\Sound Director\out\sfx\chapter1`, `out\sfx\combat`, `out\sfx\flesh`, `C:\dev\SG\Game Developer\assets\sfx\ships`, `assets\sfx\free`, `assets\sfx\runes` |
| `woodcrack\` | seven of ten cracks of thick wood (`crack01`, `03`, `06`, `07`, `08`, `09`, `10`), here as FLAC | Independent.nu, "35 wooden cracks, hits and destruction", submitted by qubodup, OpenGameArt | CC0 | `C:\dev\SG\Sound Director\sfx\flesh\ref\oga_wood_cracks\files\wood_impact` |
| (in `library\`, fetched 2026-12-24 with `tools\fetch-common-sounds.mjs`) | `blood_drip_a_1` to `3` (blood dripping into a carving), `step_mud_a_1` to `4` (a step in mud; Robin's verdict there: play), `splash_a_1` to `4` (a puddle; play), `fish_land_a_1` to `3` (a wet fish landing; not yet judged) | the Survival game's studio, from CC0 recordings (its own notes name them) | CC0 | the Survival game's `assets\sfx\runes`, `weather`, `fishing` (see `library\manifest.json`) |
| (in `library\`, fetched 2026-12-24 for the town's small things) | `sail_flap_b_1` to `4` (a sail flapping: the shortest luffs of BigSoundBank's "Flag in the wind #2", 1633, as recorded; Robin's pick in the Survival game, 2026-10-23), `stone_break_a_1` to `3` (stone breaking: BigSoundBank's "Fall of stone", 1022, as recorded, two pieces each; his pick there) | Joseph Sardin, BigSoundBank | CC0 | the Survival game's `assets\sfx\ships`, `runes` (see `library\manifest.json`) |
| (in `library\`, fetched 2026-12-26 for the hotel in the mountains) | `gust_a_1` to `4` (a real wind: four gusts of five seconds from BigSoundBank's "Strong wind #1", 0146, faded in and out by the Survival game's studio; Robin's verdict there: it plays in that game, not picked by ear), `rain_water_a_1` (rain on water: a seamless 16 s of BigSoundBank's "Rain on puddle", 1290; his verdict there: it plays) | Joseph Sardin, BigSoundBank | CC0 | the Survival game's `assets\sfx\weather` (see `library\manifest.json`) |
| `earth\` | eight cuts, mono FLAC: earth and small stones running down a slope (`ia_dirt_1`, `2`), a heavy door slammed (`ia_slam_1`, `2`), wood booming (`ia_boom_1`, `2`), thick wood struck (`ia_knock_1`, `2`). Used in All Souls below the ground | USC Cinema's SSE Library: FOOTSTEPS and Red Library: Doors, Internet Archive; **downloaded for Shooter 2026-12-29** (`DOWNLOADS-2026-12-29.md`) | CC0 | the whole files are in `work\ia-earth\` |
| `glass\` | eleven recordings of glass. Breaking: `bsb_0649.ogg` "Recycling bin glass #1" (bottles thrown into a glass bin, 72 s, about twenty-seven throws), `bsb_2681.ogg` "Recycling bin glass #2" (drinking glasses thrown into a container, 26 s; not used yet), `bsb_0771.wav` "Broken glass" (a pane, four breaks), `bsb_0387.wav` "A Mirror Explodes", `bsb_0148.wav` "Glass Burst" (a drinking glass on a floor, its pieces scattering), `bsb_1591.flac` "Broken Glass of Champagne", `bsb_1121.ogg`, `bsb_1122.flac`, `bsb_1123.flac` "Broken Christmas ball #1" to "#3" (the lamp shot out, 2026-12-27). Whole: `bsb_0214.ogg` "Bottle on a table" (a bottle set down eleven times), `bsb_0487.ogg` "Bottle clink" (some thirty clinks) | Joseph Sardin, BigSoundBank, https://bigsoundbank.com. `bsb_1121` downloaded 2026-10-24 for the Survival game (Robin's yes the same day) and copied from it; **the other ten downloaded 2026-12-23 (Robin, 2026-12-23, to the list of thirteen: "Yeah")** from `/UPLOAD/ogg/<id>.ogg`, `/UPLOAD/flac/<id>.flac` and `/UPLOAD/bwf-en/<id>.wav`, nothing changed, 4.1 MB | CC0 | `C:\dev\SG\Sound Director\sfx\runes\ref\bsb_traps` (1121 only) |
| `cart\` | three recordings of small wheels rolling: `bsb_1316.ogg`, `bsb_1317.ogg` "Devil handling #1", "#2" (a hand truck handled and rolled on a path, 18 and 15 s; #1 not used yet), `bsb_2516.ogg` "Squeaky wheelbarrow #1" (44 s) | Joseph Sardin, BigSoundBank, https://bigsoundbank.com; **downloaded 2026-12-23 (Robin, 2026-12-23: "Yeah")** from `/UPLOAD/ogg/<id>.ogg`, nothing changed, 1.5 MB | CC0 | none: new on this PC |
| `guns\` | eighteen recordings of guns. **Used so far: only the cannon, in `boss_blast` and `heavy_shot`.** Black powder: `nri-MusketFireMIMA.mp3` (a musket, three shots at 0.8, 1.7 and 2.8 s, the third the nearest; 5.8 s), `nri-cannon.mp3` (a cannon, 2.7 s, a 16 kHz file, clipped), `nri-battlesounds.mp3` (many muskets at once, 5.3 s, no single shot in it). Modern guns outdoors: `bsb_0397.wav` (a Winchester shotgun, one shot at 1.0 s, stereo, clipped at its front), `bsb_2853.wav`, `bsb_2854.wav` (a shotgun over open land, one shot each, 1.1 s, clipped; three quarters of the energy under 250 Hz), `bsb_0532.wav` (five skeet shots further off, 5.8 s, clean), `bsb_0438.mp3` (a .357 revolver, 3 s, clipped; no WAV on the site). A hammer: `bsb_1992`, `1993.wav` (cocked), `bsb_1994`, `1995.wav` (let down). Brass: `bsb_1355` to `1360.wav` (a case falling on concrete, about 1 s each). `_sheet.js` lays them plain on one timeline for Robin's ear, `_sheet.mp3` is that (50 s) | the three `nri-` files: US National Park Service, its sound gallery, https://www.nps.gov/subjects/sound/gallery.htm (files under `/nps-audiovideo/legacy/mp3/nri/avElement/`); the `bsb_` files: Joseph Sardin, BigSoundBank, https://bigsoundbank.com, from `/UPLOAD/bwf-en/<id>.wav` (0438 from `/UPLOAD/mp3/`). **Downloaded 2026-12-24 (Robin, 2026-12-24, to the list of eighteen: "Yeah download both")**, no sign-in, nothing changed, 2.5 MB | the Park Service's: public domain (its gallery says so; it asks to be named: "NPS"); BigSoundBank's: CC0 | none: new on this PC |
| (in `library\`, fetched 2026-12-27 for the village by the lake) | `oar_a_1` to `4` (one man's slow oar stroke: BigSoundBank's "Rowing slowly", 1514, cut at the stroke; Robin's verdict there: pick), `oars_v_1` to `3` (a crew's oars, the Survival game's own from the same strokes), `fish_plop_a_1` to `3` and `fish_splash_a_1` to `3` (BigSoundBank's small stones into a pond; not yet judged there), `wave_v_1` to `3` (a wave on a shore, the Survival game's own; pick), `rain_heavy_v_1` (its heavy rain, layered from BigSoundBank's rain), `step_wetsand_v_1` to `4`, `keel_off_v`, `keel_sand_v` (its own; the keels not used), `fire_burn_man_a_1`, `2` (a fire's soft crackle, a loop of 2 s) | Joseph Sardin, BigSoundBank, and the Survival game's studio from CC0 recordings | CC0 | `C:\dev\SG\Game Developer\assets\sfx\ships`, `fishing`, `weather`, `runes`; `C:\dev\SG\Sound Director\out\sfx\chapter1` |
| `circus\` | what the papercut circus is built from: two wooden swings, a clock, a pendulum works, a ratchet, a chain hoist, a big spring, three tins, a counter bell, an arrow into a target, torn paper, a flag in the wind (`bsb_<number>`; the long ones cut to the part used, as FLAC) | Joseph Sardin (3357 with Axeline T.; the tins DenisChardonnet), BigSoundBank, https://bigsoundbank.com; **downloaded 2026-12-27 on Robin's "Download sounds you need"** | CC0 | names, sizes and what uses each: `DOWNLOADS-2026-12-27.md`; whole in `work\bsb\` |
| `strings\` | four single strikes of a guitar, cut 2026-12-27: one string sounding D (`gonze_string_d`, from "Frog In The Well" at 1:11.2), D and A open (`gonze_chord_d_open`, "Death Valley Waltz" at 0:00.15), a D chord ringing (`gonze_chord_d`, the same at 1:37.1), an A chord (`gonze_chord_a`, "Horace Weston's Old Time Jig" at 0:15.6). No tune of the pieces is used | Lucas Gonze, "Ghost Solos", https://freemusicarchive.org/music/Lucas_Gonze/Ghost_Solos/ (the files from Wikimedia Commons) | CC0 1.0 on the album's page and on the files' pages (Wikimedia's own licence review still open when read) | `work\dl-2026-12-24\ghost-solos`; downloaded 2026-12-24 with Robin's "Yeah download both" |
| `boss\` | what the bosses' sounds are built from: a man's laugh, four takes (`bsb_2094` to `2097`), a slow fuse (1307), a firecracker (1137), an army bugle (3263; single notes only, never its tune), a man blowing hard (1602), a gavel (1588), three sword sounds (0127 to 0129); and `sabre_draw_1`, `sabre_draw_3.flac`: two draws cut at 2.56 and 11.54 s from "Sabre Draw Fast.wav", brought to 48 kHz | `bsb_`: Joseph Sardin, BigSoundBank, https://bigsoundbank.com; **downloaded 2026-12-27 on Robin's "Download sounds you need"**. The sabre: Ben Jaszczak and Brian Nelson (Still North Media), "Medieval sound effects: Weapon Textures", https://opengameart.org/content/medieval-sound-effects-weapon-textures | CC0, both | `DOWNLOADS-2026-12-27.md`; whole in `work\bsb\boss\`. The sabre: copied 2026-12-27 from the Survival game, `C:\dev\SG\Sound Director\sfx\runes\ref\oga_medieval2\` |
| `ropes\` | what the lasso, the match and the lady's pistol are built from: a long rope swung (`bsb_1795`, `1796`), a rope sliding (1818 to 1820), a rope creaking (3420 to 3425), two matches (0004, 1271; not used now), a cap gun (1997, 1998) | BigSoundBank, Joseph Sardin, 3420 to 3425 with Axeline T. | CC0 |
| `ranch\` | the ranch's evening: wind in tall grass (`bsb_0908`, 85 s, stereo), a field cricket (1020), a hen at peace (0976) | BigSoundBank, Joseph Sardin | CC0 |
| `barn\` | hay and the barn: a man running in tall grass (`bsb_1843`), steps in long grass (0855), a barn owl's hisses (1400), a creaking barn door (0539), a cat purring (0436) | BigSoundBank, https://bigsoundbank.com, Joseph Sardin; downloaded 2026-12-27 on Robin's "Download sounds you need" | CC0 |
| `snow\` | the town on the cliff: a church bell (`bsb_0135`), strong winds (`bsb_0153`, `0154`, `0155`), a storm heard from indoors (`bsb_1714`), a wind turbine's mast recorded on the metal (`bsb_3224`), a hand winch (`bsb_0902`), a heavy chain (`bsb_0359`), falling stones (`bsb_1022`), ice cracking (`bsb_2205` to `2208`), all fetched 2026-12-27; thunder (`bsb_3115.flac`) and two single steps in snow (`snowB_1`, `4.wav`, cut from BigSoundBank's 3363) copied from the Survival game's studio | BigSoundBank, https://bigsoundbank.com (Joseph Sardin; 0359 DenisChardonnet; 3224 with Axeline T.) | CC0 | `DOWNLOADS-2026-12-27.md`; `C:\dev\SG\Sound Director\sfx\weather\ref` |
| `ore\` | the ore cart: a freight train going by (`bsb_3341`), an old Paris underground train braking (`bsb_3039`), a rusty gate (`bsb_0683`), single drops of water (`bsb_1385`, `1387`) | BigSoundBank, https://bigsoundbank.com (Joseph Sardin; 3341 with Axeline T.) | CC0 | `DOWNLOADS-2026-12-27.md` |
| `show\` | the show in the great tent: two crowds talking (`bsb_0642`, `3515`), teenagers cheering (0236, 0237), clapping (0020, 2363, 3518), a newspaper (1250), breath (1345, 1405), petrol set alight, once in a ring (1340, 1343), a wood fire (0987), a trampoline (1535), a net of ropes (3418); one man's long "oooh" (`oga_oooo`) | BigSoundBank (Joseph Sardin; 0236 and 0237 DenisChardonnet, 2363 Dorian Clair, 3418 with Axeline T.); the voice: AuraVoice, OpenGameArt; **downloaded 2026-12-28 on Robin's "Download sounds you need" (2026-12-27)** | CC0 | names, sizes and what uses each: `DOWNLOADS-2026-12-28.md`; whole in `work\bsb\show\` |
| `wells\` | the longer Bitter Wells: a barn's lock (`bsb_1539`, `1540`), two barn swallows (1015), a pigeon taking off (0840) | BigSoundBank, Joseph Sardin; downloaded as above | CC0 | `DOWNLOADS-2026-12-28.md` |
| `acts\` | the acts in the great tent: a bear's growl, two (`bear_01`, `bear_02`), a cat's roar, four (`bsb_1881` to `1884`), cloth shaken by hand (`bsb_1633`, 12.5 s from 44.5 s) | the bear: U.S. Fish & Wildlife Service, by way of OpenGameArt (AntumDeluge); the rest BigSoundBank, Joseph Sardin; downloaded as above | CC0 | `DOWNLOADS-2026-12-28.md` |
| `mine\` | the mine: a barrow of limestone tipped out (`bsb_1634`) and filled (`bsb_1635`, 14 s from 1 s), a trailer's iron handbrake (`bsb_1231`) | BigSoundBank, Joseph Sardin; downloaded as above | CC0 | `DOWNLOADS-2026-12-28.md`, `DOWNLOADS-2026-12-27.md` |
| `ways\` | the ways that open: an iron gate grinding (`bsb_0303`, `0304`), a pressure cooker let go (`bsb_0805_let`, 4 s from 22.2 s) | BigSoundBank: the gate DenisChardonnet, the cooker Joseph Sardin; downloaded 2026-12-27 | CC0 | `DOWNLOADS-2026-12-27.md` |
| (in `library\`, fetched 2026-12-28 for the hotel's guest book) | `book_open_b_1` to `4` (a book opening; Robin's pick B in the Survival game) | Kenney's RPG Audio | CC0 | `library\manifest.json` |
| `animals\` | a horse: four breaths, three neighs, chewing hay, four hoof beats (`bsb_1854_a` to `d`, half a second each, cut from 3.4, 10.5, 29.18 and 23.1 s); hens: 1040, 0453, 0282 (4 s of it), wings 2892 to 2894; `bsb_3247`, somebody drinking from a gourd | Joseph Sardin (3247 with Axeline T.), BigSoundBank, https://bigsoundbank.com; **downloaded 2026-12-27 on Robin's "Download sounds you need"** | CC0 | names, sizes and what uses each: `DOWNLOADS-2026-12-27.md`; whole in `work\bsb\` |
| `leaves\` | `bsb_2889.flac`, feet in dry leaves (12 s from 11.5 s) | Joseph Sardin, BigSoundBank, https://bigsoundbank.com; **downloaded 2026-12-27 on Robin's "Download sounds you need"** | CC0 | names, sizes and what uses each: `DOWNLOADS-2026-12-27.md`; whole in `work\bsb\` |
| `lake\` | birds at dawn (`bsb_0999_a` to `c`, from 127.4, 148.9 and 186.1 s), the water under a pontoon (`bsb_1444`, 18.8 s from 6 s), a watermill (`bsb_2768`, 10 s from 20 s), a pot of broth on the boil (`bsb_0491`), a pressure cooker (`bsb_0805`, 5 s from 22.4 s) | Joseph Sardin (the watermill Pierre Sibanarco), BigSoundBank, https://bigsoundbank.com; **downloaded 2026-12-27 on Robin's "Download sounds you need"** | CC0 | names, sizes and what uses each: `DOWNLOADS-2026-12-27.md`; whole in `work\bsb\` |
| `train\` | a steam locomotive under way (`bsb_3018`, 13 s from 200 s) and its whistle (`bsb_3011`, `3013`, `3017`, `3019`) | Joseph Sardin, BigSoundBank, https://bigsoundbank.com; **downloaded 2026-12-27 on Robin's "Download sounds you need"** | CC0 | names, sizes and what uses each: `DOWNLOADS-2026-12-27.md`; whole in `work\bsb\` |
| (in `library\`, fetched 2026-12-27 for the circus) | `book_close_c_1` to `4` (a book shutting: Kenney's; Robin's pick C for the Lore Book), `book_page_b_1` to `4` (a page turning; his pick B), `sail_fill_a_1` to `4` (a sail filling), `fish_cast_a_1` to `3` (a fishing rod cast) | the Survival game's studio, from CC0 recordings | CC0 | `library\manifest.json` says from where |
| (in `library\`, fetched 2026-12-27 for the heavy revolver's blow) | `heavyhit_club_v_1` to `3` (a club's heavy hit; Robin's pick in the Survival game: a wooden knock with two soft heavy impacts under it), `swish_club_1` to `3` (the club's swing: his picked heavy swing 5 % quicker; it plays there) | the Survival game's studio, from rubberduck's "100 CC0 metal and wood SFX" (https://opengameart.org/node/85875) and Kenney's Impact Sounds; the swing is remaxim's, from qubodup's "Swish" (https://opengameart.org/content/3-melee-sounds) | CC0; the swing free for any use | the Survival game's `out\sfx\chapter1`, `out\sfx\combat` (see `library\manifest.json`) |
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
| the gang's "huh" in the song Rail Gang | `yell\yell7`, `yell13`, `2yell1`, `1yell2`, `3grunt3`, `1yell7`, lowered and cut short (`music\_hands.js`) |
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

## What the new guns and the knife use (wave 2, the guns)

No gun recording is in the studio yet: the four shots are built as the six-shooter's is. Nothing was downloaded for
this set.

| Sound | Recordings |
| --- | --- |
| every shot, near and far | `bsb\bsb_2949.flac` (the whip's crack), `sonicpi\drum_tom_lo_hard.flac` (the thump), `bsb\bsb_3180.flac` (thunder, in the roll); the rest is shaped noise |
| the repeater's lever, down and home; the reload's end | `rubberduck\hammer_02` to `04.ogg`, `bsb\bsb_1235`, `1236.ogg`, `kenney\impactMetal_medium_000` to `004.ogg`, `kenney\impactWood_medium_000`, `001`, `003.ogg`, `rubberduck\metal_hit_02`, `04`, `05.ogg` (the empty case); the bolt's slide is noise |
| a round into the repeater | `kenney\impactMetal_light_000`, `001`, `002`, `004.ogg`, `bsb\bsb_1236.ogg`, `kenney\impactMetal_medium`, `rubberduck\metal_spring_01.ogg`; the brass sliding is noise |
| the repeater's reload begun, drawn, to the shoulder, its empty click | `kenney\handleSmallLeather2.ogg`, `cloth1` to `4.ogg`, `impactWood_medium`, `impactSoft_heavy_001`, `003.ogg`, `rubberduck\hammer`, `bsb\bsb_1236.ogg`, `kenney\impactMetal_medium`, `rubberduck\metal_hit_01`, `04`, `05.ogg` |
| the coach gun and the sawn-off broken open and shut | `bsb\bsb_1235`, `1236.ogg`, `kenney\impactMetal_medium`, `rubberduck\metal_slam_01.ogg` (the weight), `kenney\impactWood_medium`, `rubberduck\hammer`; the empty shells `rubberduck\misc_15.ogg` and `metal_hit_04.ogg`; the sawn-off's wrist `library\swish_seax_1` to `3.wav` |
| a shell into a barrel | `rubberduck\misc_15.ogg`, `kenney\impactMetal_medium_002.ogg`, `rubberduck\metal_hit_04.ogg`; the slide is noise |
| the hammers (the coach gun, the sawn-off, the buffalo rifle); the empty clicks; the guns drawn | `bsb\bsb_1236.ogg`, `kenney\impactMetal_medium`, `rubberduck\metal_hit_01`, `04`, `05.ogg`, `rubberduck\hammer`, `rubberduck\metal_slam_01.ogg`, `kenney\cloth2`, `4.ogg`, `handleSmallLeather.ogg`, `impactWood_medium` |
| the buffalo rifle's lever down and up, its case, its round | `bsb\bsb_1235`, `1236.ogg`, `kenney\impactMetal_medium`, `impactMetal_light_001`, `003.ogg`, `rubberduck\metal_slam_01.ogg`, `rubberduck\metal_hit_04.ogg` (the long case), `rubberduck\hammer`; the slides are noise |
| to the eye; the breath | `kenney\cloth3.ogg`, `impactSoft_heavy_002.ogg`, `impactWood_medium_004.ogg`, `impactMetal_light_003.ogg`; `bsb\bsb_1103.ogg` (what I take for two in-breaths, at 2.0 and 6.2 s, slowed to 0.8) |
| the knife's slash | `library\swish_seax_1` to `3.wav`, plain |
| the knife across a man | `library\hit_w_1`, `2`, `4.wav`, `library\sacrifice_stab_a_1` to `3.wav` (the first 0.19 s), `kenney\cloth1`, `2`, `4.ogg` |
| the knife thrown | `library\axe_throw_a_1` to `3.wav` (played 1.1 to 1.2 times as fast), `library\swish_seax_1` to `3.wav` (the turning: short slices) |
| the knife stuck in wood | `library\chop_a_1` to `3.wav` (played 1.45 times as fast), `kenney\chop.ogg`, `rubberduck\metal_hit_03.ogg` (the blade shaking) |
| the knife stuck in a man | `library\sacrifice_stab_a_1` to `3.wav`, `library\hit_w_1` to `3.wav`, `kenney\impactPunch_heavy_000`, `001`, `003.ogg`, `kenney\cloth` |
| the knife on stone | `rubberduck\metal_sheet_04.ogg`, `metal_hit_01.ogg`, `stone\stone_1`, `3`, `5.flac` |
| the knife drawn | `kenney\handleSmallLeather.ogg`, `library\axe_catch_a_1.wav`; the steel is noise |
| the repeater's reload over (second cut: the gate's snap, a hand on the wood) | `kenney\cloth1.ogg`, `impactSoft_heavy_001.ogg`, `impactWood_medium_003.ogg`, `rubberduck\hammer_04.ogg`; the gate: `bsb\bsb_1236.ogg`, `kenney\impactMetal_light_002.ogg`, `rubberduck\metal_spring_01.ogg` |
| the lever tried after an empty click (the repeater, the buffalo rifle) | `rubberduck\hammer_02` to `04.ogg`, `bsb\bsb_1235.ogg`, `kenney\impactMetal_medium`, `impactWood_medium_001`, `003.ogg`; the slides are noise |
| the knife's slash on a wooden wall | `kenney\chop.ogg`, `kenney\impactWood_medium_001`, `002`, `004.ogg`; the scrape is noise |
| the knife's slash on stone or iron | `rubberduck\metal_sheet_04.ogg`, `metal_hit_01.ogg`, `kenney\impactMining_000`, `001`, `003.ogg` (a pick on rock); the scrape is noise |
| a thrown knife into the dirt | `kenney\impactSoft_heavy_000`, `001`, `003.ogg`, `impactMetal_light_000`, `002`, `004.ogg`; the grit is noise |
| the knife taken back | `library\axe_catch_a_2`, `3.wav` (played 1.08 and 1.15 times as fast), `kenney\impactWood_medium_000`, `003.ogg`; the steel is noise |
| the big hit on the head (`outlaw_head_burst`, wave 1, the hits, 2026-12-24) | the hard hit: `rubberduck\wood_hit_04`, `07.ogg`, `woodcrack\crack07`, `10`, `01.flac`, `flesh\punch_2463`, `2465`, `2468.flac`; the burst: `library\sacrifice_stab_a_1` to `3.wav`, `flesh\splat_6`, `1`, `3.flac`, `flesh\lowpunch_1` to `3.flac`, `sonicpi\drum_tom_lo_hard.flac`; the air is noise |
| the paint on a wall behind him (`outlaw_head_wall`) | `flesh\slap_02`, `05`, `03.flac`, `flesh\splat_5`, `2`, `6.flac`, `library\fish_land_a_1`, `3.wav`, `library\splash_a_2.wav`, `kenney\impactSoft_heavy_001`, `003`, `000.ogg`, `library\blood_drip_a_1` to `3.wav` |
| a head hit he lives through (`outlaw_head_hurt`) | as the big hit's hard front (`rubberduck\wood_hit_04`, `07.ogg`, `woodcrack\crack10`, `01`, `07.flac`, `flesh\punch_2465`, `2463`, `2468.flac`), `library\sacrifice_stab_a_1` to `3.wav`, `flesh\splat_2`, `5`, `3.flac`; the air is noise |
| his gun on dirt (`outlaw_gun_land`) | `kenney\impactSoft_heavy_002`, `004`, `001.ogg` (played faster), `kenney\impactMetal_light_000`, `003`, `001.ogg` (dulled); the grit is noise |
| his gun on boards (`outlaw_gun_land_wood`) | `kenney\impactWood_medium_000` to `004.ogg`, `kenney\impactMetal_light_000` to `004.ogg`, `kenney\impactPlank_medium_000`, `002`, `004.ogg` |
| the hard landing from a roof (`outlaw_fall_hard`) | the body of `outlaw_fall` played slower (`bsb\bsb_2453`, `2455`, `2452.flac`), `kenney\impactPunch_heavy_001`, `003`, `000.ogg`, `flesh\punch_2463`, `2468`, `2465.flac`, `sonicpi\drum_tom_lo_hard.flac`, `kenney\impactSoft_heavy_003`, `000`, `002.ogg`; the grit and the dust are noise |
| the body on boards (`outlaw_fall_wood`) | the body of `outlaw_fall` (`bsb\bsb_2455`, `2453`, `2452.flac`), `kenney\impactWood_heavy_000`, `002`, `004.ogg`, `kenney\impactPlank_medium_001`, `003`, `000.ogg`, `kenney\impactWood_medium_000` to `004.ogg` |
| an outlaw's step on dirt (`outlaw_step`) | `kenney\footstep02`, `08`, `03`, `09.ogg` (played slower: a heavier boot), `kenney\footstep_concrete_000.ogg`, the spur from `rubberduck\keys_04`, `06`, `05`, `01.ogg` (60 ms, above 3 kHz); the grit is noise |
| an outlaw's step on boards (`outlaw_step_wood`) | `rubberduck\wood_hit_03`, `01`, `06.ogg`, `kenney\footstep_wood_001.ogg`, `kenney\impactPlank_medium_001` to `004.ogg`, `kenney\footstep02`, `03`, `08`, `09.ogg`, the spur from `rubberduck\keys_05`, `01`, `04`, `06.ogg` |
| his hat coming down (`outlaw_hat_land`) | `kenney\impactSoft_heavy_000` to `004.ogg` (played faster: lighter), `kenney\cloth1`, `2`, `4.ogg`; the dust is noise |
| the paint landing (`outlaw_head_rain`) | `library\blood_drip_a_1` to `3.wav` (every single drop cut out), `flesh\splat_1`, `2`, `3`, `5`, `6.flac`, `library\step_mud_a_1`, `2`, `4.wav`; the dust is noise |
| a man cut from behind, his quiet end | `yell\3grunt1`, `3`, `5.flac` (the outlaws' own grunts, played at 0.88 and cut to 0.17 s), `bsb\bsb_1103.ogg` (what I take for three out-breaths, at 21.1, 9.9 and 19.8 s, slowed to 0.85) |

## What the houses use (wave 1, the houses with rooms)

Nothing was downloaded for this set. All CC0, all from the folders above.

| Sound | Recordings |
| --- | --- |
| a ladder's rung (`ladder_rung`) | `rubberduck\wood_misc_06`, `wood_hit_07`, `wood_misc_08`, `wood_hammer_01.ogg`, `kenney\footstep_wood_000`, `002`, `001`, `004.ogg` |
| a cell's door opened (`cell_open`) | `rubberduck\metal_open_01.ogg`, `kenney\impactMetal_medium_003`, `000.ogg`, `rubberduck\wood_squeak_01`, `02.ogg` (the hinge, slowed), `metal_hit_01.ogg` |
| a cell's door shut (`cell_close`) | `rubberduck\metal_close_01.ogg`, `metal_slam_01.ogg`, `kenney\impactMetal_medium_000`, `003.ogg`, `rubberduck\metal_hit_03.ogg`, `lock_open_01.ogg` (its bolt), `metal_hit_01.ogg`, `wood_squeak_02`, `01.ogg` |
| a locked cell tried (`cell_locked`) | `kenney\impactMetal_medium_001`, `002`, `004.ogg`, `rubberduck\metal_spring_02.ogg`, `metal_hit_03.ogg`, `metal_slam_01.ogg` |
| a roof hatch lifted (`hatch_open`) | `library\creak_b_3`, `4.wav` (Robin's pick in the Survival game: a hull creaking, also a chest's lid and a wooden door), `rubberduck\wood_hammer_02`, `wood_hit_04.ogg`, `metal_hit_01.ogg`, `wood_close_02`, `01.ogg`, `kenney\impactWood_medium_002`, `004.ogg` |
| a roof hatch dropped (`hatch_close`) | `library\creak_b_4`, `3.wav`, `rubberduck\wood_slam_01`, `02.ogg`, `kenney\impactWood_heavy_003`, `000.ogg`, `rubberduck\wood_hit_08.ogg` |

## What the horses use (wave 1, the horses)

Real since 2026-12-27, on Robin's "Download sounds you need". Before that no horse was in it; the first versions are in
`out\_archive\made-before-the-recordings-2026-12-27\`.

| Sound | Recordings |
| --- | --- |
| a hoof set down (`horse_step`), a stamp (`horse_stamp`) | `animals\bsb_1854_a` to `d.flac` (a horse walking on a path; the stamp at 0.82 of its speed), `kenney\footstep07`, `01`, `08`, `00.ogg` above 650 Hz, `kenney\impactSoft_heavy_001`, `003`, `000`, `004.ogg` below 200 Hz; the stamp's grit `cart\bsb_1317.ogg` |
| pawing (`horse_paw`) | the hoof as above, `stone\grind_1.wav` (0.43 s from 0.3, 0.9, 1.5 s), `cart\bsb_1317.ogg` |
| the rope and the rail (`horse_pull`) | `kenney\cloth1`, `cloth3.ogg`, `rubberduck\wood_hit_08.ogg`, `library\creak_b_2`, `1`, `3.wav` (Robin's pick: a hull creaking), `kenney\clothBelt2.ogg` |
| a snort (`horse_snort`) | `animals\bsb_0286`, `0285`, `1543`, `0287.ogg`, as recorded |
| his cry (`horse_cry`) | `animals\bsb_0284`, `1541`, `1542.ogg`, as recorded |
| chewing (`horse_chew`) | `animals\bsb_0497.ogg` (from 0.56, 5.3 and 7.48 s), as recorded |
| drinking (`horse_drink`) | `animals\bsb_3247.ogg` (a person's gulps, at about 0.7 of their speed), `library\oar_a_1` to `3.wav` far under. **No horse in it** |
| the hooves on a wooden floor (`horse_step_wood`, `horse_stamp_wood`, `horse_paw_wood`, 2026-12-26) | `library\logthud_v_1` to `3.wav`, `kenney\impactPlank_medium_000` to `004.ogg`, `kenney\impactWood_heavy_000`, `001`, `002`, `004.ogg`, `sonicpi\drum_tom_lo_hard.flac`; pawing also `stone\grind_1.wav` |

## What the signs use (wave 1, the signs)

Nothing was downloaded for this set. All CC0, all from the folders above.

| Sound | Recordings |
| --- | --- |
| a hanging sign's creak (`sign_creak`) | `kenney\creak3`, `creak1`, `creak2.ogg` (the same creaks as the far sign in the street's bed), `rubberduck\wood_squeak_02`, `01.ogg` (the strap), `metal_hit_01.ogg` |
| a ball through the board (`sign_clang`) | `rubberduck\wood_hit_01`, `06`, `02`, `07`, `03.ogg`, `wood_cracking_02`, `04`, `01.ogg`, `kenney\impactMetal_light_000`, `003`, `002.ogg`, `rubberduck\metal_hit_03.ogg`, `metal_sheet_06`, `03.ogg`, `bsb\bsb_0358.ogg` (a small chain) |

## What the town's small things use (wave 1, the land)

Nothing was downloaded for this set. All CC0, all from the folders above.

| Sound | Recordings |
| --- | --- |
| a clay pot breaking (`smash_pot`) | `library\stone_break_a_1` to `3.wav` (Robin's pick in the Survival game: stone breaking), `stone\stone_1`, `3`, `5.flac`, `glass\bsb_1121.ogg`, `bsb_1122`, `bsb_1123.flac` (a glass's break at half speed: the hollow of fired clay), `cart\bsb_1317.ogg` (the earth spilling) |
| a pumpkin bursting (`smash_pumpkin`) | `library\logthud_v_1`, `3.wav`, `rubberduck\wood_cracking_03`, `01.ogg`, `flesh\splat_3`, `splat_6.flac`, `kenney\impactSoft_heavy_001`, `003`, `004`, `000.ogg` |
| the water jar breaking (`smash_jar`) | the pot's `stone\stone_3`, `1.flac`, `library\stone_break_a_3`, `1.wav`, `glass\bsb_1122`, `bsb_1123.flac`; `library\splash_a_1`, `3`, `4.wav` (the Survival game's puddle splash; Robin's verdict there: play) |
| a can of flowers going over (`tin_over`) | `rubberduck\metal_falling_01.ogg` at two thirds of its speed, `cart\bsb_1317.ogg` |
| a bush shaken (`bush_shake`) | `leaves\bsb_2889.flac` at 0.72 of its speed, `kenney\cloth2`, `cloth4.ogg`, `rubberduck\wood_cracking_01` to `04.ogg` (the twigs) |
| the hens (`hens_scatter`) | `animals\bsb_1040.ogg` (from 2.68 and 5.39 s), `bsb_0282.flac`, the wings `bsb_2892` to `2894.ogg`, the clucking after `bsb_0453.ogg` |
| the windmill's creak (`mill_creak`) | `library\creak_b_1`, `2.wav` (Robin's pick in the Survival game: a hull creaking) played slower, `rubberduck\metal_open_01.ogg`, `kenney\impactMetal_medium_000`, `003.ogg` at half speed |
| washing snapping on its line (`washing_flap`) | `library\sail_flap_b_1` to `4.wav` (Robin's pick in the Survival game: a sail flapping, from a flag in the wind), a tenth faster |

## What the train uses (level 3, "The Noon Train")

A first try without a recording of a train: the rumble, the wind (and until 2026-12-27 the engine's
chuff and the whistle) are shaped noise and sines. The rest is from the folders above, all CC0. Real recordings of a
steam train are found on BigSoundBank and listed in `out\wave-3-train\NOTES.md`; real since 2026-12-27: the engine and the whistle.

| Sound | Recordings |
| --- | --- |
| the wheels over a rail joint (in `train_bed`) | `kenney\impactMetal_medium_000` to `004.ogg` at 0.42 of their speed, `kenney\impactWood_heavy_000` to `004.ogg` at 0.7, `sonicpi\drum_tom_lo_hard.flac` at half speed, below 170 Hz |
| the wooden car working (in `train_bed`) | `library\creak_b_1` to `4.wav` (Robin's pick in the Survival game: a hull creaking) played slower, `kenney\creak1` to `3.ogg`, `bsb\bsb_0358.ogg` (a small chain), `kenney\impactPlank_medium_000`, `001`, `003.ogg` |
| the engine working (`train_engine`) | `train\bsb_3018.flac`, a sixth faster (its beat of 705 ms comes every 600 ms) |
| the whistle (`train_whistle`) | `train\bsb_3011`, `3013`, `3017`, `3019.ogg` at 0.53 of their speed (1154 Hz becomes 612); the open land's echo is made |
| the wind (`train_wind`) | no recording: noise |
| a man coming off the train (`fell_off`) | `bsb\bsb_2452` to `2455.flac` (body falls), `kenney\impactSoft_heavy_003`, `000.ogg`, `sonicpi\drum_tom_lo_hard.flac`, `cart\bsb_1317.ogg` (the grit of a hand truck on a path, for the gravel), `stone\grind_1.wav` |
| crossing between two cars (`coupling`) | `rubberduck\metal_slam_01.ogg`, `metal_hit_02`, `04`, `05.ogg`, `metal_sheet_03`, `06`, `01.ogg`, `kenney\impactMetal_medium_002`, `000`, `004.ogg`, `bsb\bsb_0358.ogg`, `sonicpi\drum_tom_lo_hard.flac` |
| the glasses rattling on a table or a bar (`car_rattle`, the new cars, 2026-12-26) | `glass\bsb_0487.ogg` (its clinks, each at its own speed), `glass\bsb_0214.ogg` (a bottle's foot on a table) |
| a plate breaking (`smash_plate`) | `glass\bsb_1122`, `bsb_1123.flac`, `bsb_1121.ogg` (a thin glass ball breaking, slowed to 0.75 to 0.85), `library\stone_break_a_1` to `3.wav` (Robin's pick in the Survival game: stone breaking, at 1.45 to 1.6 for the crack), `glass\bsb_0148.wav` (the pieces), `kenney\impactWood_medium_000`, `002`, `004.ogg` (the table) |
| a bullet into the piano (`piano_hit`) | the wires are sums of sines (no recording of a piano is in the studio); the wood: `kenney\impactWood_heavy_001`, `003`, `000.ogg`, `woodcrack\crack07`, `10`, `01.flac`, `sonicpi\drum_tom_lo_hard.flac` |

## What the hotel uses (level 4, "The Canyon Queen")

Nothing was downloaded for this set. The common library gave a real wind and real rain on water (the row above);
the rest is from the folders above, all CC0. Made, with no recording: the hollow under the wind, the bubbles in the
fountain, the drips and the air of the tunnels, the air going past in the player's own fall.

| Sound | Recordings |
| --- | --- |
| the mountain wind (`wind_mountain`) | `library\gust_a_1` to `4.wav` (the real wind), slower than recorded, five gusts chained round the loop; a low band of noise and a little dry air under it |
| the wind in the slot (`wind_slot`) | the same `library\gust_a_1` to `4.wav`, driven through two narrow bands (the moan, the whistle) |
| a gust (`wind_gust`) | `library\gust_a_3`, `4`, `1.wav`, two seconds from the middle of each, a little faster |
| indoors (`hotel_hush`) | `library\gust_a_1` to `4.wav` below 320 Hz (the wind outside the walls); the boards: `woodcrack\crack03`, `crack08.flac`, `rubberduck\wood_hit_05.ogg`, `library\creak_b_3.wav` (Robin's pick in the Survival game: a hull creaking) at 0.6 of its speed; the rooms' air is noise |
| the clock (`clock_tick`) | `rubberduck\lock_open_01.ogg` (its first small click, for the works), `kenney\impactWood_medium_001` to `004.ogg` (the case) |
| the fountain (`fountain`) | `library\rain_water_a_1.wav` at 0.62 of its speed (larger drops); the bubbles and the sheet of water are made |
| the tunnels (`tunnel_air`) | no recording: noise for the air, sums for the drips |
| a hidden door of stone (`secret_stone`) | `stone\grind_1.wav` (stone grinding, slower), `stone\stone_1`, `3`, `5.flac`, `cart\bsb_1317.ogg` (grit), `kenney\impactMining_000` to `002.ogg`, `sonicpi\drum_tom_lo_hard.flac` |
| a hidden door of wood (`secret_wood`) | `library\creak_b_1.wav` (Robin's pick: a hull creaking, also a wooden door) slower, `kenney\creak1`, `creak2.ogg` at half speed, `rubberduck\wood_squeak_01`, `02.ogg`, `wood_hit_04`, `08`, `02.ogg`, `wood_close_01`, `02.ogg`, `kenney\impactWood_heavy_000`, `001`, `003.ogg` |
| a man falls into the canyon (`fell_canyon`) | `yell\1yell7.flac`, `3yell12.flac` (one cry each, read slower and slower) |
| the player's own fall (`fell_canyon_own`) | `yell\3grunt3.flac` (his breath); the air is noise |

## What the village by the lake uses (level 5)

The common library gave real water (the row above); the rest is from the
folders above, all CC0. **Real since 2026-12-27** (Robin: "Download sounds you need"): the lake, three birds, the wheel's
water, the copper, the steam let off. Still made: the steam engine (but its valve's tick).

| Sound | Recordings |
| --- | --- |
| the lake (`lake_bed`) | `lake\bsb_1444.flac` (18.5 s, as recorded); a thread of air is noise |
| a far bird (`lake_bird`) | 1 to 3 `lake\bsb_0999_a` to `c.flac`; 4 `sonicpi\misc_crow.flac` |
| a wading step (`step_water`) | `library\splash_a_1` to `4.wav`, `library\oar_a_1` to `4.wav`, `library\step_wetsand_v_1` to `4.wav` |
| a swimmer's stroke (`swim_stroke`) | `library\oar_a_1` to `4.wav`, `library\fish_plop_a_1` to `3.wav` |
| a man into the water (`splash_in`) | `library\fish_splash_a_1`, `3.wav`, `library\splash_a_1`, `3.wav`, `library\oars_v_1`, `3.wav`, `library\rain_water_a_1.wav`; the thump is noise |
| a ball striking water (`ball_water`) | `library\fish_plop_a_1` to `3.wav`, `library\splash_a_2.wav`; the spray is noise |
| the water wheel (`water_wheel`) | `library\oar_a_1` to `4.wav` at about 0.74, `lake\bsb_2768.flac` (a watermill's water), `kenney\impactWood_medium_000` to `004.ogg`, `library\creak_b_1`, `2.wav` at half speed |
| the steam engine (`steam_engine`) | `kenney\impactMetal_light_001`, `003.ogg` (the valve); the rest is noise and a low tone |
| a copper on the boil (`copper_boil`) | `lake\bsb_0491.ogg` at 0.67 of its speed, `lake\bsb_0805.flac` at half speed (the steam), `library\fire_burn_man_a_1`, `2.wav` (the fire) |
| steam let off (`steam_off`) | `lake\bsb_0805.flac` at 0.42 and 0.36 of its speed; the spit at its start is noise |
| a step on a bridge (`step_bridge`) | `rubberduck\wood_hit_07`, `wood_hammer_01.ogg`, `kenney\footstep_wood_000`, `002` to `004.ogg`, `kenney\footstep00`, `01`, `06`, `07.ogg`, `kenney\impactWood_heavy_000`, `001`, `002`, `004.ogg`, `kenney\impactPlank_medium_000`, `001`, `003`, `004.ogg` |
| a barrel set down (`barrel_set`) | `kenney\impactWood_heavy_000`, `002`, `003.ogg`, `rubberduck\wood_hit_03`, `05`, `08.ogg`, `library\logthud_v_1` to `3.wav`, `kenney\impactPlank_medium_001`, `002`, `004.ogg`, `rubberduck\metal_hit_01`, `04`, `05.ogg` |
| a barrel rolling (`barrel_roll`) | `cart\bsb_2516.ogg` (2.9 s from 2.9 s), `kenney\impactWood_medium_000` to `004.ogg` |

## What the hotel's rooms use (level 4, added 2026-12-27)

Nothing was downloaded. Made, with no recording: the steam engine (but its valve, its knock and its belt) and the
pond's bubbles.

| Sound | Recordings |
| --- | --- |
| the hotel's steam engine (`hotel_engine`) | `kenney\impactMetal_light_002`, `004.ogg` (the valve), `kenney\impactMetal_medium_000`, `001`, `003.ogg` and `rubberduck\hammer_02` to `04.ogg` (the worn bearing), `kenney\clothBelt`, `clothBelt2.ogg` (the belt); the rest is noise and a low tone |
| the winter garden's pond (`garden_pond`) | `library\rain_water_a_1.wav` at 0.8 of its speed, above 900 Hz only; `library\fish_plop_a_1` to `3.wav` (the drops); the bubbles are sums of tones |
| a hearth's fire (`hearth_fire`) | `library\fire_burn_man_a_1`, `2.wav` (the crackle, in forty pieces), `rubberduck\wood_cracking_01` to `04.ogg` (the snaps), `library\logthud_v_2.wav` (the log); the roar, the flutter and the sparks are noise |
| billiard balls (`billiard_balls`) | `stone\stone_1`, `2`, `3`, `5.flac` at about twice their speed, `kenney\impactMining_000` to `002.ogg`, `kenney\impactSoft_heavy_000` to `003.ogg` (the cushion), `kenney\impactWood_heavy_000`, `002`, `003.ogg` (the table), `kenney\handleSmallLeather.ogg` (the pocket) |

## What takes a ball, and what falls (wave 6, the things)

Nothing was downloaded.

| Sound | Recordings |
| --- | --- |
| a ball into wood that stands (`worn_wood`) | `rubberduck\wood_hit_05`, `07`, `03.ogg` (the knock), `wood_hit_03`, `06.ogg` (the tick), `wood_cracking_04`, `02.ogg`, `kenney\impactWood_heavy_001`, `002`, `004.ogg` at about twice their speed (the box), `kenney\impactWood_medium_000`, `002`, `004.ogg`, `kenney\impactPlank_medium_000`, `002`, `003.ogg` |
| a ball into a sofa or a bag (`worn_cloth`) | `kenney\impactSoft_heavy_001`, `002`, `004.ogg`, `kenney\footstep_carpet_000`, `001`, `003.ogg`, `kenney\cloth1` to `3.ogg`, `kenney\impactWood_medium_001` to `003.ogg`; the puff is noise |
| a spittoon falling over (`thud_metal`) | `rubberduck\metal_falling_02.ogg` (whole, from its loud hit) and `metal_falling_01.ogg` (from 0.59 s and from 0.34 s) at 0.5 to 0.6 of their speed, `rubberduck\metal_sheet_01`, `03`, `06.ogg`, `kenney\impactWood_medium_001`, `003`, `004.ogg` (the floor) |
| a suitcase landing (`thud_case`) | `kenney\bookPlace1` to `3.ogg`, `kenney\impactSoft_heavy_000`, `002`, `003.ogg`, `kenney\impactWood_medium_001`, `003`, `004.ogg`, `kenney\handleSmallLeather`, `handleSmallLeather2.ogg`, `rubberduck\keys_02`, `03`, `05.ogg` |
| a lamp shot out (`smash_lamp`) | `glass\bsb_1121.ogg`, `bsb_1122.flac`, `bsb_1123.flac` (a Christmas ball breaking), `glass\bsb_0148.wav` (a glass's pieces), `rubberduck\metal_hit_02`, `03`, `05.ogg`; the flame going out is noise |

## What the papercut circus uses (level 6, wave 7)

| Sound | Recordings |
| --- | --- |
| a ball through card (`paper_hit`) | `circus\bsb_0548.ogg` (an arrow into a straw target), `library\book_close_c_1` to `3.wav` (the card), `circus\bsb_0018.ogg` (paper torn) |
| a target knocked flat (`target_down`) | `circus\bsb_0246`, `0247`, `0249.ogg` (tins), the card as above, `circus\bsb_2531.ogg` (a counter bell, tuned to E, G and A) |
| all of them down (`gallery_won`) | `circus\bsb_0795.flac` (the ratchet), `circus\bsb_2531.ogg` tuned, `circus\bsb_0246.ogg` |
| a card man snapping up (`card_up`) | `circus\bsb_0206.flac` (a big spring), `rubberduck\metal_spring_01`, `02.ogg`, `circus\bsb_0795.flac` (the catch), `library\fish_cast_a_1`, `3.wav` (the air), the card as above, `library\book_page_b_3`, `1.wav` (it shivers) |
| the clockwork (`clockwork`) | `circus\bsb_0007.ogg` (a clock), `bsb_0795.flac` lowered, `bsb_3357.ogg` (a pendulum works), `bsb_1133.flac` (a chain hoist at 0.42) |
| the carousel (`carousel`) | `circus\bsb_1094.flac` (a wooden swing), `cart\bsb_2516.ogg` (the platform rolling), `rubberduck\wood_hit_05`, `07.ogg`, `kenney\impactWood_medium_000`, `001`, `003`, `004.ogg`, `circus\bsb_1133.flac` |
| the big wheel (`wheel_creak`) | `circus\bsb_1093.flac` (a swing under a heavy load, at two thirds of its speed), `rubberduck\wood_hit_05`, `07`, `keys_03.ogg`, `circus\bsb_3357.ogg`; the low grumble is noise |
| the big tent (`canvas`) | `circus\bsb_1632.flac` (a flag in the wind, at 0.62), `library\sail_fill_a_2.wav`, `library\gust_a_1`, `3`, `4.wav`, `library\creak_b_3.wav`, `rubberduck\wood_hit_05.ogg` |
| the barrel organ (`music\circus\`, three versions) | no recording: every pipe is made |

## What the gold stars and the end of a level use (every level, wave 8)

| Sound | Recordings |
| --- | --- |
| a gold star found (`star`), the last one (`star_last`) | `strings\gonze_string_d.flac` at 1.5 to 4 times its speed, twice, a little apart; `circus\bsb_2531.ogg` (a counter bell) tuned; under the last one `strings\gonze_chord_d_open.flac` |
| a hidden place found (`secret`) | `strings\gonze_string_d.flac` at 0.5 to 2.2 times its speed; `circus\bsb_2531.ogg` lowered, faint |
| the level finished (`cleared`) | the same string and bell, the three chords, `music\samples\stomp1`, `stomp2`, `clap1.wav` |

## What the bosses use (wave 9, each with his own level)

| Sound | Recordings |
| --- | --- |
| the clown's laugh (`boss_laugh`) | `boss\bsb_2096`, `2094`, `2097`, `2095.ogg`, a twelfth quicker |
| the fuse (`boss_fuse`) | `boss\bsb_1307.ogg` |
| dynamite (`boss_blast`) | `guns\nri-cannon.mp3` lowered (**NPS, to be named**), `boss\bsb_1137.ogg` lowered, `bsb\bsb_2949`, `2951.flac` (a whip's crack, the front), `bsb\bsb_3180.flac` (thunder), `rubberduck\wood_falling_01`, `03`, `05.ogg`, `stone\stone_1`, `3`, `5.flac`; the blast itself is noise |
| the steam (`boss_steam`) | `train\bsb_3011.ogg` (the burst), `lake\bsb_0805.flac` at half its speed (the hiss) |
| the bugle (`boss_whistle`) | `boss\bsb_3263.ogg`, six single notes in another order |
| the sabre drawn (`boss_sabre`) | `boss\sabre_draw_1`, `3.flac`, `boss\bsb_0129.ogg`, `kenney\handleSmallLeather.ogg` |
| the sabre swung (`boss_cut`) | `boss\bsb_0128`, `0127.ogg`, `library\swish_seax_1`, `3.wav` |
| a full barrel bursts (`boss_cask`) | `kenney\impactWood_heavy_000`, `003.ogg`, `rubberduck\wood_hit_05`, `wood_falling_01`, `03`, `metal_falling_01`, `02.ogg`, `woodcrack\crack07`, `10.flac`, `library\splash_a_1`, `3`, `fish_splash_a_1`, `3`, `rain_water_a_1.wav` |
| the mallet (`boss_slam`) | `boss\bsb_1588.ogg` (a gavel at 0.42), `rubberduck\wood_hit_02`, `05`, `wood_falling_06.ogg`, `kenney\impactPlank_medium_002.ogg`, `woodcrack\crack09.flac` |
| the lamps blown out (`boss_snuff`) | `boss\bsb_1602.ogg`; the flames are noise |

## What the new weapons use (wave 10)

| Sound | Built from |
| --- | --- |
| the heavy revolver's shot (`heavy_shot`) | the studio's own shot (noise, `sonicpi\drum_tom_lo_hard.flac`, `bsb\bsb_2949.flac`, `bsb_3180.flac`), and small under it `guns\nri-cannon.mp3` (**NPS, to be named**) |
| the lady's pistol's shot (`derringer_shot`) | the same recipe, small, with `ropes\bsb_1997`, `1998.ogg` (a cap gun) lowered as its front |
| the left hand's six-shooter (`pair_left`) | the game's own `revolver_shot`, 7 % slower |
| all the iron and leather | `kenney\impactMetal_*`, `handleSmallLeather*`, `beltHandle*`, `bsb\bsb_1235`, `1236`, `rubberduck\hammer_*`, `metal_hit_*`, `metal_slam_01` |
| the blow with the barrel | `library\swing_f_1`, `swish_club`, `heavyhit_club_v` (the Survival game's; the last is Robin's pick there), `rubberduck\wood_hit_*` |
| dynamite in the hand | `boss\bsb_1308.ogg` (a slow wick), `library\axe_throw_a`, `kenney\bookPlace*`, `impactSoft_heavy_*` |
| the lasso | `ropes\bsb_1795`, `1796` (swung), `1818` to `1820` (sliding), `3420` to `3425` (creaking), `flesh\slap_02`, `06.flac`, `rubberduck\wood_hit_01`, `03` |
| a man pulled off his feet, dragged, getting up | `yell\3grunt3`, `5`, `1.flac`, `bsb\bsb_1103.ogg` (breath), `kenney\cloth*`, `footstep0*`, `impactSoft_heavy_*`; the dirt is noise |
| a weapon found (`weapon_found`) | `strings\gonze_string_d.flac` at 0.5 to 1.26 times its speed; leather and iron as above |

## What the ranch uses (wave 11)

| Sound | Built from |
| --- | --- |
| the air (`ranch_air`) | `ranch\bsb_0908.ogg`, two stretches of it for the two sides; `ranch\bsb_1020.ogg`, faint |
| the hens (`ranch_hens`) | `ranch\bsb_0976.ogg`, four stretches, plain |
| the board (`board_pick`) | `rubberduck\wood_hit_01`, `03`, `kenney\impactPlank_medium_001`, `003`, `bookFlip1`, `2` |
| into the hay (`land_hay`) | `leaves\bsb_2889.flac` at half its speed and at 0.3, `barn\bsb_0855`, `1843.ogg`, `kenney\impactSoft_heavy_000`, `002`, `004.ogg` under 260 Hz |
| a boot in hay (`step_hay`) | `barn\bsb_1843.ogg`, `leaves\bsb_2889.flac` at 0.62, a breath of `kenney\impactSoft_heavy_001` to `004.ogg` |
| the owl (`barn_owl`) | `barn\bsb_1400.ogg`, slower and softer |
| a beam (`barn_creak`) | `library\creak_b_2` to `4.wav` (Robin's pick in the Survival game), `barn\bsb_0539.ogg` at a third of its speed |
| the cat (`barn_cat`) | `barn\bsb_0436.ogg`, plain, joined into a loop |

## What Silver Stair uses, the town on the cliff (wave 11, the snow)

| Sound | Built from |
| --- | --- |
| the cable cart (`cable_`) | `snow\bsb_3224.ogg` (the hum), `ropes\bsb_3426.ogg`, `3420` to `3423.ogg` (the creaks), `snow\bsb_0153.ogg` (the air), `snow\bsb_0359.ogg` (chain), `snow\bsb_0902.ogg` (the wheel's teeth), `cart\bsb_2516.ogg` at 0.4 (the brake), `rubberduck\metal_slam_01`, `metal_hit_02.ogg`, `kenney\impactMetal_medium_*`, `impactWood_medium_*` |
| the cloud and the cliff | `snow\bsb_1714.ogg`, `0154.ogg`; `snow\bsb_0153.ogg`, `0155.ogg`, and noise for the running snow |
| steps in snow (`step_snow`, `land_snow`) | `library\step_snow_b_1` to `4.wav` (Robin's pick in the Survival game, 2026-10-23; BigSoundBank 3363), `snow\snowB_1`, `4.wav` |
| the bell (`bell_snow`) | `snow\bsb_0135.ogg`, its last stroke at 0.64 of its speed |
| the slide (`slide_`) | `bsb\bsb_3180.flac`, `snow\bsb_3115.flac` (thunder), `snow\bsb_1022.ogg` (stones), `library\rock_split_a_1.wav`, `step_snow_b_*`, `rubberduck\wood_falling_01`, `03`, `05.ogg`, `kenney\impactSoft_heavy_*`, noise |
| the ore cart (`ore_`) | `ore\bsb_3341.ogg` (the wheels, at 0.72), `cart\bsb_1316.ogg` (the box shaking), `cart\bsb_2516.ogg` (the dry wheel, the axle), `ore\bsb_3039.ogg` and `0683.ogg` (the brake), `rubberduck\metal_slam_01`, `metal_hit_02`, `metal_sheet_*`, `wood_hammer_01`, `wood_falling_01.ogg`, Kenney's metal, wood, steps and cloth, `ropes\bsb_342*.ogg` |
| the great hall (`hall_bed`) | `ore\bsb_1385.ogg`, `1387.ogg` (drops), `snow\bsb_1714.ogg`, `0153.ogg` (air), `snow\bsb_2206.ogg` (ice), `ropes\bsb_3421`, `3423.ogg` |
| the ice axe (`axe_`), the spike (`spike_ice`) | `snow\bsb_2205` to `2208.ogg` (ice), `library\swing_e_1`, `sacrifice_stab_a_1`, `3`, `chop_a_1`, `2.wav`, `flesh\slap_02`, `06.flac`, `stone\stone_1`, `3.flac`, `rubberduck\metal_hit_04`, `05.ogg`, Kenney's metal, wood and leather |
| the bear trap (`trap_`) | `bsb\bsb_1235`, `1236.ogg` (a rat trap, his pick for a trap in the Survival game) at half their speed, iron and chain as above |
| the trapper gone (`snow_whirl`) | `ropes\bsb_1796.ogg`, `library\step_snow_b_3.wav`, `kenney\cloth2`, `4.ogg`, noise |

## What the show in the great tent uses (level 6, wave 12)

| Sound | Built from |
| --- | --- |
| the audience (`crowd_`) | `show\bsb_0642.flac` at 0.92 and `3515.flac` at 1.07 (the murmur), `0236`, `0237.ogg` at 0.68 to 0.86 (the shouts, the "oooh"), `oga_oooo.ogg` at 0.6 to 1.8 (the "oooh"), `1345.flac`, `1405.ogg`, `bsb\bsb_1103.ogg` (breath), `0020`, `2363`, `3518.ogg` (clapping), `library\book_close_c_1` to `4.wav` (paper hands), `1250.ogg` (every rustle) |
| the rope, the winch (`show_rope`, `winch`) | `ropes\bsb_1818` to `1820`, `3421`, `3423.ogg`, `circus\bsb_1093`, `1094.flac` (a block's squeak), `wells\bsb_1540.ogg` (the catch), `snow\bsb_0902.ogg` (the pawl), `cart\bsb_2516.ogg` (the drum), `rubberduck\wood_hit_*` |
| the rings (`ring_`) | `show\bsb_1343.flac` (petrol lit in a ring), `1340.ogg`, `0987.flac`; `kenney\cloth2`, `4.ogg` and `boss\bsb_1307.ogg` where it burns him |
| the swing, the net | `circus\bsb_1093.flac` (a loaded swing), `show\bsb_3418.flac` (a net of ropes), `1535.flac` (a trampoline at 0.72), `snow\bsb_0154.ogg` (the air), `ropes\` and Kenney's leather, cloth and soft falls |
| the tent's air (`tent_air`) | `circus\bsb_1632.flac` at 0.47, `library\gust_a_1` to `4.wav`, `circus\bsb_1093.flac` at 0.4 |
| the drum (`act_drum`) | `music\samples\band\`: `snare_soft_*`, `snare_1`, `drum_1`, `drum_big_1`, `cymbal_swell_1.ogg` (VSCO 2, CC0) |

## What the longer Bitter Wells uses (level 1, wave 13)

| Sound | Built from |
| --- | --- |
| a part done (`part_done`) | `strings\gonze_string_d.flac`, `gonze_chord_d_open.flac`, a boot (`music\samples\stomp1.wav`) |
| the star shot, and landing | `kenney\impactMetal_light_*`, `circus\bsb_2531.ogg` tuned, the string cut short, `kenney\impactSoft_heavy_*` |
| the gate | `barn\bsb_0539.ogg` at 0.55 to 0.8 (the groan), `wells\bsb_1539`, `1540.ogg` (the bar), `rubberduck\wood_slam_*`, `kenney\impactPlank_medium_*`; the drag on the dirt is noise |
| the church, the court, the well | `snow\bsb_1714.ogg`, `rubberduck\wood_hit_05`, `07.ogg`, `wells\bsb_0840.ogg`; `ranch\bsb_0908.ogg`, `wells\bsb_1015.flac`; `ore\bsb_1385`, `1387.ogg` |

## What the acts in the great tent use (level 6, wave 14)

| Sound | Built from |
| --- | --- |
| the curtain (`curtain_up`) | `acts\bsb_1633.flac` at 0.6 to 0.78, `ropes\bsb_1818` to `1820.ogg` read faster and slower with the curtain, `circus\bsb_1093.flac` at 1.2 to 1.35 (the blocks), `rubberduck\wood_hit_01`, `03`, `05.ogg`; the swish and the tent's echo are noise |
| a white horse (`mare_canter`) | `animals\bsb_1854_a` to `d.flac` (a real hoof, its knock taken off), `kenney\impactSoft_heavy_*`, `handleSmallLeather*`, `animals\bsb_0287.ogg` (her breath), `show\bsb_1250.ogg` (the card); the sawdust is noise |
| a lion (`lion_growl`) | `acts\bsb_1882` to `1884.ogg` at 0.47 to 0.56, `acts\bear_01`, `02.flac` at 0.6 to 0.68, `acts\bsb_1881.ogg` at 0.7 (the teeth), `show\bsb_1250.ogg` (the paper) |

## What the mine uses (level 2, wave 15)

| Sound | Built from |
| --- | --- |
| the rock coming down (`rock_fall`) | `mine\bsb_1634.ogg` at 0.42, 0.55 and 0.75 of its speed, `snow\bsb_1022.ogg` (single stones, at 0.4 to 0.87), `mine\bsb_1635.flac` (gravel), `woodcrack\crack09.flac`, `rubberduck\wood_breaking_01.ogg` (the props); the shake, the dust and the echo are noise |
| the lever (`lever_throw`) | `mine\bsb_1231.ogg` at 0.62 to 0.7, `kenney\impactMetal_medium_002`, `004.ogg`, `impactWood_heavy_002`, `004.ogg`, `rubberduck\metal_hit_01`, `03`, `metal_slam_01`, `metal_sheet_03`, `05.ogg` |
| the mine's air (`mine_air`) | `snow\bsb_1714.ogg` (the draught), `ore\bsb_1385`, `1387.ogg` (drops), `barn\bsb_0539.ogg` at 0.36 (the timber's groan), `rubberduck\wood_hit_05`, `07.ogg`, `mine\bsb_1635.flac` (grit), `snow\bsb_1022.ogg` (pebbles); the echo is noise |

## What the ways that open use (four levels, wave 16)

| Sound | Built from |
| --- | --- |
| the steam engine starts (`engine_start`) | strokes cut from my own loop (`out\wave-5-lake\steam_engine_1.wav`), `ways\bsb_0805_let.flac` at 0.62 (steam), `mine\bsb_1231.ogg` at 0.4 (the wheel's groan), `rubberduck\metal_slam_01.ogg`, `kenney\impactMetal_medium_002.ogg` |
| the loft's gate on its chains (`gate_chains`) | `ways\bsb_0303.ogg` at 0.5 to 0.6, `snow\bsb_0359.ogg` at 0.42 to 0.54 (chain), `circus\bsb_1133.flac` at 0.34 (the chain's wheel), `rubberduck\metal_hit_01` to `03`, `metal_slam_01.ogg`, `kenney\impactWood_heavy_002`, `impactMetal_medium_004.ogg` |
| a bolt drawn (`bolt_draw`) | `wells\bsb_1540.ogg` (a barn's lock), `ways\bsb_0303.ogg`, `kenney\impactMetal_medium_000`, `002`, `impactWood_heavy_002`, `004.ogg`, `rubberduck\metal_hit_01` to `03.ogg` |
| the cab's iron doors (`cab_doors`) | `ways\bsb_0303.ogg`, `bsb_0304.ogg`, `mine\bsb_1231.ogg`, `wells\bsb_1540.ogg`, `rubberduck\metal_slam_01`, `metal_sheet_02`, `05`, `metal_hit_03.ogg`, `kenney\impactMetal_medium_001`, `004.ogg` |
| the guest book (`page_turn`) | `library\book_open_b_1.wav` at 0.62, `book_page_b_1`, `3.wav` at 0.78 and 0.72, `kenney\bookFlip1`, `2`, `bookPlace1`, `handleSmallLeather2`, `impactWood_medium_002.ogg` |
| the drift goes (`drift_go`) | `library\step_snow_b_1` to `4.wav` at 0.5 to 0.8, `kenney\impactSoft_heavy_000` to `004.ogg`, `impactPlank_medium_001.ogg`, `barn\bsb_0539.ogg` at 0.7; the weight and the powder are noise |

## What digging and climbing use (wave 17)

| Sound | Built from |
| --- | --- |
| the ice axe into a drift (`dug`) | `library\step_snow_b_1` to `4.wav` and `snow\snowB_1`, `4.wav` at 0.7 to 1.3, `kenney\impactSoft_heavy_000` to `004.ogg`, `impactWood_medium_001` to `004.ogg` (the shaft); the powder is noise |
| over a fence (`over`) | `flesh\slap_02`, `06.flac` at 0.56 to 0.66 (his palms), `kenney\impactWood_medium_000` to `004.ogg`, `impactSoft_heavy_000` to `002.ogg`, `cloth1`, `2`, `4.ogg`, `handleSmallLeather`, `handleSmallLeather2`, `clothBelt.ogg`, `footstep_wood_001` to `003.ogg` (the boot), `bsb\bsb_1103.ogg` at 9.88, 21.13 and 19.8 s (what I take for three out-breaths) |

## `water\` and `graves\` (2026-12-28, waves 18 and 19)

| File | What it is | Origin, licence |
| --- | --- | --- |
| `water\bsb_0651.ogg` | "Stir in water #2", water stirred by hand in a sink, from the Survival game's fishing set | BigSoundBank 0651, Joseph Sardin, CC0; was on this PC |
| `water\tree_creak.flac` | a tree that creaks | AntumDeluge, from Department64, OpenGameArt (node 132362), CC0; was on this PC |
| `water\wave_01` to `wave_04.flac` | single waves | jasinski (Freesound 18363), cut by qubodup, OpenGameArt, CC0; were on this PC |
| `graves\bell_0830.flac` | one stroke of a church bell, 360 Hz, cut at 64.72 s | BigSoundBank 0830, Joseph Sardin, CC0; was on this PC |
| `graves\bsb_0306.ogg` | "Long creaking door" | BigSoundBank 0306, Joseph Sardin, CC0; was on this PC |
| `graves\bsb_0580.ogg` | "Tombstone: opening" | BigSoundBank 0580, Joseph Sardin, CC0; was on this PC |
| `graves\yews_1051.flac` | wind and trees that squeak, 44 to 80 s of it | BigSoundBank 1051, Joseph Sardin, CC0; was on this PC |

## What All Souls uses (wave 19)

| Sound | Built from |
| --- | --- |
| the gates (`fright_slam`) | `ways\bsb_0303.ogg`, a long creaking door (`graves\bsb_0306.ogg`), `rubberduck\metal_slam_01`, `metal_hit_01` to `05.ogg`, `mine\bsb_1231.ogg`, `kenney\impactMetal_medium_002.ogg` |
| the crows (`fright_crows`, `crow_far`) | `sonicpi\misc_crow.flac`, `wells\bsb_0840.ogg` (a pigeon that takes off), `animals\bsb_2892` to `2894.ogg` (a hen's wings) |
| the candles, Pell's dark (`fright_candles`, `pell_dark`) | noise; `library\gust_a_2.wav` |
| the figure in white (`fright_ghost`) | `kenney\footstep_carpet_000` to `004.ogg`, `cloth1` to `4.ogg`, noise |
| the breath (`fright_breath`, and in `grave_rise` 3 and 4) | `show\bsb_1405.ogg`, `bsb_1345.flac`, `bsb_1340.ogg` |
| the bell (`fright_bell`) | `graves\bell_0830.flac` at 0.43 |
| stone (`fright_lid`, `lid_drag`, `stone_shift`) | `mine\bsb_1634.ogg`, `graves\bsb_0580.ogg`, `stone\stone_1` to `5.flac`, `grind_1.wav`, `library\rock_split_a_1.wav`, `mine\bsb_1635.flac` |
| coffins (`coffin_open`, `coffin_slam`, `pell_step`, `fright_knock`) | `graves\bsb_0306.ogg`, `ways\bsb_0304.ogg`, `woodcrack\*`, `rubberduck\wood_slam_*`, `wood_hit_*`, `kenney\impactPlank_medium_*`, `impactWood_medium_*`, `footstep_wood_*` |
| chain, iron door, keys (`chain_far`, `keys_ring`) | `snow\bsb_0359.ogg`, `ways\bsb_0304.ogg`, `rubberduck\metal_hit_02`, `metal_slam_01`, `keys_01`, `04`, `06.ogg` |
| men who get up (`grave_rise`) | `cart\bsb_1317.ogg`, `ropes\bsb_342*`, `kenney\impactPlank_medium_*`, `mine\bsb_1635.flac` (earth); `rubberduck\wood_hit_0*`, `kenney\impactWood_medium_*` (bones), `footstep_concrete_*`, `show\bsb_1345.flac` |
| the lantern, lamp oil (`lantern_*`, `oil_*`) | `ropes\bsb_1271`, `0004.ogg`, `show\bsb_1340.ogg`, `0987`, `1343.flac` (fire), `glass\bsb_0487`, `0649.ogg`, `ways\bsb_0303.ogg`, `rubberduck\metal_hit_0*`, `kenney\impactMetal_light_*`, `library\swing_e_1.wav` |
| the airs | `graves\yews_1051.flac`, `snow\bsb_1714.ogg` (the draught), `ore\bsb_1385`, `1387.ogg` (drops), `lake\bsb_1444.flac`, `snow\bsb_0359.ogg` (the prison's chain), noise |
| the organist | VSCO 2 CE's organ (`music\samples\band\organ_full_*`, `organ_pedal_*`) |

## What Low Water uses (wave 18)

| Sound | Built from |
| --- | --- |
| the dam (`dam_break`, `dam_crack`, `dam_air`) | `woodcrack\crack*.flac`, `kenney\impactWood_heavy_*`, `rubberduck\wood_breaking_0*`, `wood_falling_0*`, `barn\bsb_0539.ogg` and `water\tree_creak.flac` (the groan), `bsb\bsb_3180.flac` (thunder), `mine\bsb_1634.ogg` (stones), `water\wave_01` to `04.flac`, `lake\bsb_2768.flac`, `library\fish_plop_a_*` (drops), `graves\bell_0830.flac`, noise |
| the valley, thunder (`valley_air`, `thunder_far`) | `ranch\bsb_0908.ogg`, `snow\bsb_1714.ogg`; `bsb\bsb_3180.flac`, `snow\bsb_3115.flac` |
| the flood, the scow, the sluice (`flood_air`, `scow_*`, `sluice_open`) | `lake\bsb_1444.flac`, `water\bsb_0651.ogg`, `water\wave_0*`, `library\logthud_v_*`, `oar_a_*`, `splash_a_*`, `ropes\bsb_1818`, `bsb_342*`, `kenney\impactPlank_medium_*`, `impactWood_heavy_*`, `impactMetal_medium_003.ogg`, `rubberduck\metal_slam_01.ogg`, `ways\bsb_0303.ogg`, `snow\bsb_0902.ogg` |
| the bell in the water (`bell_drown`) | `graves\bell_0830.flac`, `ways\bsb_0304.ogg` |
| Enoch Tarr (`tarr_*`) | `library\fish_splash_a_*`, `splash_a_*`, `lake\bsb_0491.ogg`, `kenney\footstep_wood_*`, `bsb\bsb_1103.ogg` (a man out of breath) |
| the harpoon gun (`harpoon_*`) | the shot: `bsb\bsb_29*`, `bsb_3180.flac`, `rubberduck\metal_slam_01.ogg`, `ropes\bsb_1795`, `1820.ogg`; wood: `circus\bsb_2531.ogg`, `library\logthud_v_*`; a man: `library\sacrifice_stab_a_*`, `flesh\lowpunch_*`, `slap_0*`, `kenney\beltHandle1.ogg`; loading: `kenney\handleSmallLeather2`, `impactWood_medium_002`, `impactMetal_medium_001.ogg`, `rubberduck\metal_hit_01`, `metal_slam_01`, `hammer_03.ogg`, `ways\bsb_0303`, `ropes\bsb_1819`, `bsb\bsb_1236.ogg` |
| the bridge from the mill (`bridge_*`) | the drum and the ropes: `kenney\impactMetal_medium_001.ogg`, `impactWood_medium_*`, `impactSoft_heavy_*`, `cloth2.ogg`, `snow\bsb_0902.ogg` (the catch), `water\tree_creak.flac`, `barn\bsb_0539.ogg`, `cart\bsb_2516.ogg` (the axle), `ropes\bsb_1818` to `1820.ogg`; the blow: `woodcrack\crack*.flac`, `rubberduck\wood_slam_02.ogg`, `wood_hit_02`, `04.ogg`, `wood_falling_0*`, `kenney\impactPlank_medium_*`, `impactWood_heavy_*`, `impactSoft_heavy_*`, `stone\stone_2.flac`, `mine\bsb_1634.ogg`, `library\fish_plop_a_*`, `fish_splash_a_*` |

The layers, line by line, are in `sfx\wave-18-low-water\build.js`.

## `steps\` (2026-12-28, wave 20)

`tile_1` to `tile_8.flac`: a man in hard shoes on a tiled floor, one step each, 0.36 s, its heel at 20 ms and its sole near 130 ms; `leather_1` to `leather_6.flac`: a leather shoe that creaks. Cut from "R10-05 Footsteps on Hard Tile Floor" and "R10-23 Steady Leather Shoe",
"Red Library: Footsteps 1", Internet Archive (USC cinema school and the Sunset Editorial collection), **CC0**, https://archive.org/details/Red_Library_Footsteps_1. The whole files are in `work\ia-red-steps\` on this PC. The same item has boots and heels on wood, gravel and stairs.

| Sound (wave 20) | Built from |
| --- | --- |
| his step on stone (`step_stone`, and the source of `step_vault`, `step_nave`) | `steps\tile_1`, `2`, `3`, `5.flac`, `kenney\footstep_concrete_001` to `004.ogg`, `stone\stone_1`, `2`, `3`, `5.flac`, `mine\bsb_1635.flac` (sand) |
| an outlaw's (`outlaw_step_stone`) | `steps\leather_1` to `6.flac`, `kenney\footstep_concrete_*`, `stone\stone_*`, `mine\bsb_1635.flac`, the spur from `rubberduck\keys_04`, `06`, `05`, `01.ogg` |
| wet stone (`step_stone_wet`, `outlaw_step_stone_wet`) | the same, `library\step_wetsand_v_2.wav`, `splash_a_2`, `4.wav`, `ore\bsb_1385`, `1387.ogg` (drops) |
| a landing (`land_stone`) | `steps\tile_2`, `3`, `5` to `8.flac`, `kenney\footstep_concrete_*`, `impactSoft_heavy_001` to `003.ogg`, `stone\stone_*`, `mine\bsb_1635.flac` |

## `glass\ia_*.flac` (2026-12-29, wave 21)

Windows and panes being smashed, twenty-six stretches cut from eight recordings, mono, 48 kHz: `ia_window_1`, `2` ("R28-13 Glass Windows Smashed"), `ia_window_3`, `4` ("R28-11 Glass Windows Break"), `ia_big_1` ("R28-12 Glass Windows Break"), all from "Red Library: Crashes",
https://archive.org/details/Red_Library_Crashes ; `ia_big_2` ("Large pane of glass breaks"), `ia_hit_1` to `7`, `ia_tick_1` to `7` ("Small & medium glass breaking; many takes"), `ia_tonk_1` to `3`, `ia_pieces_1` to `3` ("Small glass breaks"), from "SSE Library: GLASS",
https://archive.org/details/SSE_Library_GLASS . Internet Archive (USC cinema school and the Sunset Editorial collection), **CC0**. The whole files are in `work\ia-glass\` on this PC. The other items of the two libraries have doors, crashes of wood, metal and cars.

| Sound (wave 21) | Built from |
| --- | --- |
| a window's first ball (`crack_pane`) | `glass\ia_tick_1` to `3` (the tick, and the crack that runs), `ia_tonk_1` to `3` (the sheet struck) |
| a window blown out (`smash_pane`) | led by `glass\ia_window_1` to `4`, one each; the front `ia_hit_1`, `4`, `3`, `5`; the floor `ia_hit_2`, `7`, `3`, `ia_pieces_1`; the last pieces `ia_tick_4` to `7`; the frame `kenney\impactWood_medium_*` |
| a big one (`smash_pane_big`) | `glass\ia_big_1` over `ia_window_1`, `ia_big_2` over `ia_window_3`, both slower; the rest as above |
| the last piece (`pane_last`) | `glass\ia_tick_6`, `5`, `ia_hit_3` |
| the church's air, since 2026-12-29 (`nave_air`) | `barn\bsb_0539.ogg` at a third of its speed, `water\tree_creak.flac`, `library\creak_b_1.wav` (the beams), `kenney\impactWood_medium_*`, `rubberduck\wood_hit_07.ogg` |

## `arms\` and `wet\` (2026-12-30, waves 23 and 24)

Real revolvers' iron and brass, a real Winchester's lever, a broom, a chain, iron, real rockets (`arms\`), and wet things (`wet\`), mono, 48 kHz, cut from twenty-eight recordings of the Internet Archive's "SSE Library" and "Red Library" (USC cinema school and the Sunset Editorial collection), **CC0**. Each recording's page: `DOWNLOADS-2026-12-30.md`.
`colt_*` the .38 Colt · `lever_*` the Winchester · `cases_*` cases thrown out · `load_*` rounds into a rifle · `shot_dry_1`, `shot_big_*`, `shot_30_*` shots, only low under the recipe's · `straw_1`, `broom_2` · `chain_*` · `iron_floor_*`, `iron_hit_*` · `stab_*` swords · `rocket_go_*`, `whiz_*`, `pete_1`, `candle_1`, `bursts` fireworks · `suck_*`, `spray_1`, `drips_1`.

| Sound (waves 23, 24) | Built from |
| --- | --- |
| the shots (`quick_`, `marshal_`, `nine_shot`, `nine_under`, `thirty_shot`) | the wave 1 recipe, shared since then as `sfx\_guns.js` (`bsb\bsb_2949`, `3180.flac`, `sonicpi\drum_tom_lo_hard.flac`, noise), and under it `arms\shot_dry_1`, `shot_big_1` to `3`, `shot_30_1` to `3.flac` (not in `nine_under`) |
| their iron | `arms\colt_2`, `3`, `4`, `6`, `7`, `9`, `cases_1` to `5`, `lever_2` to `7`, `load_1`, `2`, `3`, `6.flac`, `bsb\bsb_1235`, `1236.ogg`, Kenney's metal, wood, leather and cloth, `rubberduck\hammer_*`, `metal_hit_*`, `misc_15.ogg` |
| the broom | `arms\straw_1`, `broom_2.flac`, `library\swing_e_1.wav`, `flesh\slap_*`, `lowpunch_*`, `rubberduck\wood_hit_*.ogg` |
| the hayfork, the hook | `library\sacrifice_stab_a_*`, `swish_seax_*`, `chop_a_*` (altered; the raw files stay out of the repository), `arms\stab_1`, `3`, `6.flac`, `flesh\splat_*`, `lowpunch_*`, `yell\3grunt3`, `5.flac`, `rubberduck\metal_hit_*`, `wood_cracking_*.ogg` |
| the anchor | `arms\iron_hit_1` to `6`, `iron_floor_1`, `2`, `chain_1` to `3.flac`, `library\heavyhit_club_v_*`, `swing_f_1.wav`, `earth\ia_boom_*`, `ia_dirt_*`, `flesh\meat_*`, `lowpunch_*`, `woodcrack\crack01`, `07`, `10`, `stone\stone_*`, `yell\3grunt*.flac` |
| fireworks | `arms\rocket_go_1`, `2`, `whiz_1`, `4`, `6`, `8`, `9`, `pete_1`, `candle_1`, `bursts.flac`, `bsb\bsb_2949`, `2950.flac`, `earth\ia_dirt_*`, `out\wave-10-weapons\dynamite_match_*` |
| the blood | `wet\suck_2`, `3`, `spray_1`, `drips_1.flac`, `library\blood_drip_a_*`, `flesh\splat_1`, `3`, `6.flac` |
| what the outlaws say (wave 22) | no recording: Kokoro 82M's voices (Apache 2.0), two mixed for each man, `sfx\wave-22-voices\speak.py` |
