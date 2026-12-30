# Long Gone: the game

A first-person western in levels, for a computer's browser. "Shooter" was its working title and is still the folder's name. The design is `..\Shooter-brief.md`; how
we work is `..\CLAUDE.md` and `CLAUDE.md` here.

## Commands (in this folder)

| Command | What it does |
| --- | --- |
| `npm install` | fetches Three.js, Vite and Vitest (once) |
| `npm run dev` | the game at `http://localhost:5180`; a change shows after F5, the page never reloads itself |
| `npm test` | the rules, the levels and the bot through every level (prints the balance) |
| `npm run bot` | the bot plays from the command line: `npm run bot -- bitter-wells easy 3` |
| `npm run bot:many` | the bot on many seeds at once, for tuning: `npm run bot:many -- amber-lake hard 16`, or `-- all all` |
| `npm run roam` | a player who wanders where luck takes him, looking for holes and traps: `npm run roam -- canyon-queen 320` |
| `npm run stuck` | the places one can jump into and not get out of: `npm run stuck -- paper-circus` |
| `npm run build` | the page built into `dist\` |
| `npm run preview` | the built page at `http://localhost:4180` |

## To play

Double-click `C:\dev\Shooter\Play Long Gone.cmd`: it starts the game if it is not running and opens it in the browser
(leave its window open while you play). Or, with the server running, open `http://localhost:5180`. Then press "Play" or "Levels", put your weapons on the keys, and "Ride out". Every key can be changed in Settings. Mouse 1 fire · Mouse 2 the gun's second way · R or Mouse 4,
held, reload round by round · E use · Space jump · Shift sprint · Ctrl or C crouch · W A S D walk · 1 to 9 (0 the tenth) or the wheel for the weapons you brought, Q between the last two · Esc pause.
B steps through the beat test (the guns on the beat of a drum: off, in time, locked; `docs/state/rules.md`).

## Where things live

```
index.html            the page: the canvas, the HUD's boxes, the menu's sheet, the styles
src\main.js           the start and the loop: steps the game 60 times a second, draws between the steps
src\data\             the game as numbers: guns, outlaws, the player, pickups, props, skies, the levels
src\sim\              the game as rules, pure (no screen, no clock, no luck of its own): game, player, weapons,
                      enemies, collide, nav, level (reads and checks a level), bot, progress (the save), rand
src\view\             the picture, drawn from the state and the events: view (light, camera, passes), world (land,
                      buildings, plants, mesas), props, figures (outlaws), viewmodel (the gun in hand), fx, things
                      (pickups), sky, paint (textures made in code), batch
src\game\             input (mouse and keys into intents), settings, storage
src\ui\               hud, menu
src\audio\sound.js    the stand-in sounds, one per event
assets\look\          Virgil, AD's look file: the light of each time of day and the palette
test\                 the tests (docs\tests.md)
tools\bot.mjs         the bot from the command line (npm run bot)
tools\bot-many.mjs    the bot on one level and many seeds at once, for tuning (npm run bot:many)
tools\roam.mjs        a wandering player who looks for holes, traps and errors (npm run roam)
tools\stuck.mjs       every place one can jump into, and whether there is a way back (npm run stuck)
tools\bot-worker.mjs  plays the games of the bot's test, several at once
tools\paper.html      every papercut figure on one sheet, moving: http://localhost:5180/tools/paper.html
                      (?kind=lion,bear shows only those, ?back=1 their backs)
tools\guns.mjs        how fast each weapon fells a man, near and far
tools\cards.mjs       draws the pictures on the weapons' cards again (its top says how)
tools\film.js         a weapon's move as a sheet of moments, in the browser pane
tools\load.mjs        how a tool reads the game's modules: through Vite
docs\                 platform, chapters and the plan, tests, names, demands on art and sound, state\ per system
```

## A new level

Copy `src\data\levels\lantern-gulch.js`, change it, add it to `src\data\levels\index.js`. The top of
`bitter-wells.js` says how a level is written. `npm test` reads it and says in plain words what is wrong (a start
inside a wall, an outlaw nobody can walk to, a door nobody gets through, a star out of reach, no boss), then the bot plays it.
