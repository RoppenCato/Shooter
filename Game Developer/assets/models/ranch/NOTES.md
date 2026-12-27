# His ranch

Virgil, AD, 2026-12-27. Robin: "I think in between levels we could have that you are on your ranch (and your house). Then you go to a board
outside to pick a level or something." (2026-12-27). How it looks is **mine** until he has judged it; where things stand is Wade, GD's.

## The board and the gate (`ranch-board.jpg`)

- **The board**: two posts, boards of their own widths, a small shingle roof, a lantern to read by. One bill for each level with the engraved
  man, his name, his price and his place. A paid man fades and gets the red stamp PAID, the same red as in the menu. **A knife holds the next
  man's bill.** Over them "PAYING WORK" (mine).
- **The gate**: two trunks and a beam lashed on, a steer's skull, a wheel that has done its work, a lantern. The sign hangs in it and moves a
  little in the wind: "LONG GONE", the game's name (Robin, 2026-12-27), as the ranch's name (mine).

The words are two lines at the top of `ranch.js` (`WORDS`).

**How the game uses it**

1. The folder `models\ranch\` to `assets\models\ranch\`. No picture files: the paper is drawn in the page from the menu's engraved men and its
   letters, so a new name, a new price or an eighth man needs nothing from me (up to eight).
2. `ranch.patch`, against your `src` of this evening: `view\view.js` (builds it, leaves the two stand-ins out, `setWork(men)`), `ui\menu.js`
   (`work()`: who hangs there and who is paid), `main.js` (one line in `home`), `data\ranch.js` (the lamp post before the board is gone: it
   stood in front of the bills, and the board and the gate have lanterns now). Your boxes that stop a man are as they were.

**Numbers:** 5 900 triangles, 5 draws, 29 KB of code. The 365 tests pass with it in a copy of the game.

**Not tested:** a man paid by really clearing his level (I told the board who is paid); a weak laptop.

Everything is drawn from nothing; no photo and no other game's board.
