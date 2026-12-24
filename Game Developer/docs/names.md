# Everything in the game that carries a name

All placeholders until Robin names them (or says the placeholders stay). The studios read this for the words they put
on screen and in files; a change here is a change everywhere, so the Game Developer keeps it current.

## The game

| What | Name now | Whose | Since |
| --- | --- | --- | --- |
| The game | Shooter | working title (open question 1) | 2026-12-22 |

## Places

| Id (in the data) | Name shown | Whose | Since |
| --- | --- | --- | --- |
| `bitter-wells` | Bitter Wells (level 1, a town at golden hour) | mine | 2026-12-22 |
| `lantern-gulch` | Lantern Gulch (level 2, a camp at night) | mine | 2026-12-22 |
| `trial-houses` | The new houses (a trial, no level of the game: the seven house plans round a street) | mine | 2026-12-24 |
| signs in Bitter Wells | GENERAL STORE, SALOON, FREIGHT & HAULING and the others in `src/data/levels/bitter-wells.js` | mine | 2026-12-22 |

## Guns, outlaws and things

| Id | Name shown | Whose | Since |
| --- | --- | --- | --- |
| `revolver` | Six-shooter | mine | 2026-12-22 |
| `rifle` | Repeater | mine | 2026-12-22 |
| `shotgun` | Coach gun | mine | 2026-12-22 |
| `sawnoff` | Sawn-off | Robin's word ("sawn off shotgun"), 2026-12-24 | 2026-12-24 |
| `longrifle` | Buffalo rifle (his "sniper") | mine, from Virgil, AD's reading | 2026-12-24 |
| `knife` | Bowie knife | mine, from Virgil, AD's reading | 2026-12-24 |
| `gunman`, `rifleman`, `shotgunner` | Gunman, Rifleman, Shotgunner (not shown on screen yet) | mine | 2026-12-22 |
| `prisoner` | Prisoner (a man behind the bars, no outlaw; not shown on screen yet) | mine | 2026-12-24 |
| doors of a house | "Open the door", "Open the cell door", "Open the hatch" (and "Close ...") by E | mine | 2026-12-24 |
| furniture (`THINGS`) | table, round table, small table, dresser, wardrobe, washstand, bench, trunk, screen, stool, lamp, jug, plate, mirror (not shown on screen) | Virgil, AD's kinds | 2026-12-24 |
| `tonic`, `canteen` | Tonic (+25 health), Canteen (+10) | mine | 2026-12-22 |
| `ammo-*` | Revolver rounds, Rifle rounds, Shotgun shells, Buffalo rounds | mine | 2026-12-22, 2026-12-24 |
| `key-iron`, `key-brass` | Iron key, Brass key | mine | 2026-12-22 |
| difficulties | Greenhorn, Gunslinger, Desperado | mine | 2026-12-22 |

## People

| Id | Name shown | Lines marked | Whose | Since |
| --- | --- | --- | --- | --- |
| `boss` (level 1) | Josiah Crane, the wanted man | none | mine | 2026-12-22 |
| the key carrier (level 1) | Big Lem | none | mine | 2026-12-22 |

Made-up names, not people or characters from anywhere else.

## The screen's own words

As written in `src/ui/menu.js` and `src/ui/hud.js`, so the voice stays one: plain, of the time, short.

- Title: "A western in levels" · "Play" · "How to play" · "Settings" · "Back"
- Level list: "Wanted" · "Pick a job" · "Not cleared yet" · "Locked: clear <level> first"
- Playing: "Bring down <name>" / "Clear out the outlaws" · "<n> outlaws left" · "Sneaking" · "Crouched" ·
  "Open the door" · "Close the door" · "Locked. It needs the iron key" · "A secret: <name>" · "<name> is down."
- Pause: "Paused" · "Back to it" · "Start the level again" · "Leave"
- The end: "Level cleared" · "Bounty" · "Next level" · "Play it again" · "You fell" · "Try again"
