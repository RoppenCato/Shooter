# The bill on the wall: the pieces from my side

Robin picked look 2 on 2026-12-27 (in Wade, GD's chat): "The second one". Wade, GD builds the screens from
`stage\menu-ideas.html`; here is what he asked me for.

## The six wanted men, `men\`

`crane.webp`, `varn.webp`, `hollis.webp`, `rook.webp`, `shrike.webp`, `quill.webp`: 29 to 37 KB each, 194 KB in all.
And `marten.webp`, Abel Marten (2026-12-27), 44 KB: his wolf's ears begin at 133 from the top; he stands where the other five stand.
`pell.webp` and `tarr.webp`, Lazarus Pell and Enoch Tarr (2026-12-28), 32 and 38 KB: Pell's tall hat and Tarr's two irons go up to the top, as Quill's hat, so
`hat(man)` in `ui\menu.js` counts them too (`out\harpoon\game.patch`). Drawn from two busts made only for the bills (`stage\lib\gang-late.js`): neither man has a figure yet.

- **720 by 920 dots**, one ink `#21161f` on clear ground, no other colour. Sharp up to about 1 dot to 1 on the screen.
- **The head is at the same place in every one:** 1 dot is 1 millimetre of the man, the eyes about 415 from the top, the middle of the face
  about 295 from the left, all looking to the left. So one place on the bill fits all.
- **Quill's hat and daisy go up to the top of the picture (3); the others begin at 215 to 272.** On the main menu he stands
  at a share of 0.60 with his left upper corner at 572, 590; the other five at 0.86 and 470, 392 (on 1920 by 1080, before the paper is turned).
- **The chest runs out in thin lines by itself** from about 800 down: he needs no frame and no line under him.
- Made by `stage\engrave.html` from the men as they stand in the game, then `tools\menu-men.py`. If a man's clothes change, both are run again.
- `men.jpg`: all nine on the paper.

## The big letters, for a name in two lines

`stage\menu-ideas.html?idea=2&page=main&name=1` to `6`: the list `BILL` has the face, the height and the gap of each line. A short word
is never drawn out in a thin face: four letters over the whole width want `wide`, eight or nine want `tall`.

Not tested: how they look in the game's own page and on a small screen; that is looked at when Wade, GD's screens stand.

Virgil, AD, 2026-12-27.
