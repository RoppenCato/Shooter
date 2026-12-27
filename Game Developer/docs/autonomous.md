# What the Game Developer may do alone

Robin, 2026-11-04 (the template): a list the Game Developer works through on his own in a long session, while Robin is
away or asleep, asking the Art and Sound Directors for what is needed as he goes. The rules first, then the list.

## The rules of a session alone

1. Only items that need no decision of Robin's: a build, a fix, a test, a check, a doc, a request to a studio, a
   stand-in. Never a design change, a felt number set as final, a pick between concepts or songs, an install, a
   deploy, a cost, or anything that touches his save or his page.
2. One item at a time, in the order below. Tests, the typecheck or the parse checks, and the pane at the judging size
   before the commit. A commit per item, pushed. An item that fails twice is left with a note and the next is taken.
3. The studios are asked with the form in `requests.md`; a stand-in goes in the game meanwhile; a drop that lands during
   the session is copied in and committed.
4. Everything learnt goes where it belongs at once: a bug into a test, an idea into `idea-bank.md`, a mistake into
   `lessons.md`, a changed system into `docs\state\`.
5. The session ends with the morning report (the form in `requests.md`): done, asked, checked, waits for Robin, found,
   next. Robin's usage rule holds: at 90% of the weekly limit, switch to Opus.

## The list (kept current; from `plan-chapter-N.md`, the items marked "alone")

What Wade, GD may do alone is open question 12 in the brief. Until Robin answers, this is the list he would take
("mine"), top down:

- `[ ]` Copy in each drop from Virgil, AD and Hank, SD as it lands, replace its stand-in, update `state\art.md` or
  `state\sound.md`, commit. Proof: the pane's screenshot, the tests.
- `[ ]` Lantern Gulch is too easy for the bot (cleared in under half a minute): make the bot see as badly at night as
  an outlaw does, then tune the camp. Proof: the bot's printed balance.
- `[ ]` A press of Mouse 1 just before the gun is ready should still fire (idea 2). Proof: a test in `weapons.test.js`.
- `[ ]` A test that the built page stays under the first-load budget. Proof: the test.
- `[ ]` The outlaws in fewer draw calls (one mesh a figure). Proof: `dev.state().frame.calls` before and after.
- `[ ]` The frame log Robin can read out after a round (`?fps=1` shows it live today). Proof: the pane.

## Never alone

- Robin's keys (2026-12-22): Mouse 1, Mouse 2, R and Mouse 4, E, Space, Shift, Ctrl stay as he gave them (Shift is the sprint since 2026-12-27, his word).
- The pick of the look, of the outlaw, of any song; the game's name and the names of its people and places.
- A felt number set as final: the walk, the mouse, a gun, how deadly an outlaw is. First tries are marked "mine".
- Publishing anywhere, an install on his PC, anything that costs, anything on his accounts.

## The last report

None yet. The first session (2026-12-22) ended with the setup summary in Robin's chat and the open questions in the
brief.
