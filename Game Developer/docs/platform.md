# The platform: where Shooter runs and how it is checked

Wade, GD's choices ("mine", 2026-12-22) from Robin's keys (mouse and keyboard, so a computer). What Robin has not
answered yet is marked "open" with the brief's question number.

## Where it runs

- **A computer's browser** (Chrome or Edge), mouse and keyboard, the whole screen. Not phones, not a gamepad (ideas).
- **The stack**: Three.js 0.187 for the picture, Vite 8 to build, Vitest 5 to test, plain JavaScript modules, Node 22.12
  or newer. No server: the game is a page; the save is in the browser.
- **A desktop app** round the same build: open (question 3).

## How Robin plays it

- At home on this PC: `http://localhost:5180` while the dev server runs (the launch config `game` in
  `C:\dev\Shooter\.claude\launch.json`, or `npm run dev` in this folder). Every game has its own port: Shooter is 5180,
  the built preview 4180.
- **By himself, without us**: he double-clicks `C:\dev\Shooter\Play Long Gone.cmd` (mine). It starts the server if it is
  not running and opens the game. The server dies when the PC restarts, and so does the link: on 2026-12-27 Robin was
  given a link and the PC had restarted since. **Before a link goes to him, ask it for an answer.**
- From another computer on the home Wi-Fi: this PC's address with `:5180`, while the server runs; Windows lets it through
  on a home ("Private") network. Tried from this PC only.
- A link for friends: not set up. Where it is published is open (question 5), and publishing is done only on his ask.

## The size it is judged at

- **1920 × 1080, full screen** (mine until question 4 is answered). The browser pane checks at **1280 × 720**.
- The words on screen are sized for that: the smallest is 12 px (hints), the HUD numbers 54 px.

## What it may cost

| What | Budget | Now |
| --- | --- | --- |
| Frame rate | 60 a second on a laptop without its own graphics card, on "Medium" | not measured on Robin's computers |
| First load | under 16 MB with art and sound (mine; it was 15 until 2026-12-26, and the build had passed it) | **about 10.6 MB on 2026-12-28**: 6.9 MB to the title, 3.7 MB of sounds at the first click, read off in the page itself (`performance.getEntriesByType('resource')`, its list made longer than 250 first). The numbers below were worked out from the build and count some of what a level fetches. The nine songs (2026-12-28, 18.7 MB; the whole build is 52 MB) are not in it: only the song of the place is fetched, about 2 MB, after the first load. **15.2 MB on 2026-12-27 with the wooden menu** (Virgil, AD's six engraved men 0.19 MB, the boards 0.05 MB, the board with the name 0.07 MB). Before it: **14.9 MB on 2026-12-27 with the new screens** (Virgil, AD's letters 0.16 MB, the rest code; the clown's 0.22 MB and the six men's sounds, 0.16 MB, come with their levels). Before it: **14.6 MB on 2026-12-27 with the six wanted men**: the build's 23.0 MB less what a level fetches when it starts (the men 2.92, the circus 2.93, the sounds and lights named below). `outlaws.glb` went from 1.77 to 0.77 MB. Before it: **Virgil, AD's engraved circus adds 24 KB to it (2026-12-27)**: its 2.93 MB of paper, light and code come when that level opens, as does its sound (0.22 MB). Before it: **15.45 MB on 2026-12-27 with the circus** (its figures are code, 0.09 MB). Before it: **15.36 MB on 2026-12-27 with Virgil, AD's rooms, look 1.3 and the old mansion in: 0.64 MB is left.** Counted: the build's files added up (17.70 MB) less what a level fetches when it starts: the lake's sound (0.42 MB), the hotel's sound (0.41 MB, its own set since that day), the train's four long loops (0.95 MB; a level may name single sounds of a set) and the hotel's still light (0.56 MB). The houses' light (0.48 MB) is fetched when a level with his houses opens and is counted in, since the first level has them; the train's light (0.12 MB) is fetched at once. The code is 2.21 MB (it was 1.78: his rooms are code). When it is full again: each level's data and each place's drawing code fetched when the level is picked (Virgil, AD counts 0.18 MB for the hotel's and 0.05 for the train's). Before his drops: 15.99 MB on 2026-12-27 with the lake level, where a level's own sound was first fetched at its start (the level's `sounds`). Before the lake: 15.9 MB on 2026-12-27 with the hotel level and its sound (the sound 4.7 MB in 413 files, the code 1.7 MB). 15.5 MB on 2026-12-26 with the hotel level alone. Before it, 15.4 MB on 2026-12-26, the build's own files added up: the models 7.6 MB, the sound 4.3 MB (395 files), the code 1.6 MB, the pictures 1.4 MB, the light 0.5 MB. The sound comes in after the game has started. Earlier figures here were added up by hand and came out low: 14.5 MB on 2026-12-26 (13.5 and the train's sound, 1.0 MB). 13.5 MB on 2026-12-24 (the files' own sizes added up): the six guns, the things and the outlaws 6.9 MB (the outlaws 1.8 of it), the houses' paint and light 0.9 MB, the horses 0.4 MB, the signs' sheet 0.4 MB, the sound 3.0 MB (367 files), the code 1.5 MB (the house plans are 0.2 of it, the plants and the small things 0.13), pictures 0.6 MB (the thrown paint's sheet is 0.4 of it). The guns' files come in after the game has started; the outlaws' file is waited for before a level runs |
| Triangles in view | under 1 million on "High" | about 670 000 on level 1 |
| Draw calls | under 1000 | 420 to 720 on level 1 |

**The picture's three settings** (`QUALITY` in `src/view/view.js`): Low (shadow 1024, no bloom, half the plants),
Medium (shadow 2048, bloom), High (shadow 4096, sharper edges, plants cast shadows). When the game runs under 42
frames a second for four seconds it draws 75% of the dots, once (the "sharpness" in the `?fps=1` corner).

## A browser's habits a shooter must stop

- **Mouse 4 is "back"**: refused on the page, and the page keeps one step of history under itself.
- **Ctrl+S, Ctrl+D, Ctrl+R** (crouch and a key): refused.
- **Ctrl+W shuts the tab** and a page cannot refuse it. So the game asks for the whole screen and holds the keyboard
  when a level starts (then Ctrl+W is the game's), asks "leave the page?" as a last guard, and **C crouches too**.
- **Esc** always gives the mouse back; the game pauses. For about a second after Esc the browser will not hand the
  mouse over again: the game stays paused until it does.

## How it is tested

- `npm test`: the rules, the levels, a bot through every level (`docs/tests.md`).
- The page takes these on its address: `?mute=1` (no sound: how the AI tests), `?hold=0` (a hit of the player's own ball sounds at once, as before Hank, SD's 0.15 s: to compare by ear), `?vol=0` (the sound runs and nothing is heard: to check the sound's own code; with `?drive=1` every file it starts is listed in `dev.heard`), `?level=<id>` (a level, or a trial that is on no card of the menu: `?level=trial-houses` is the seven new houses round a street), `?drive=1` (no mouse
  lock; driven from `window.dev`; `dev.sky('night')` puts the level under another time of day, also `'golden'`,
  `'dusk'`, `'noon'`: how a light is judged in a room at night), `?bot=1` (the test bot plays in the real picture), `?q=low|medium|high`, `?fps=1`,
  `?seed=<n>`, `?guns=1` (every gun from the start). `docs/state/pages.md` has them with examples.
- **The browser pane cannot take the mouse**, so the mouse lock, the whole screen and the feel of the mouse are
  Robin's to check. A hidden pane draws almost no frames by itself: `dev.frames(n)` draws them on demand.
