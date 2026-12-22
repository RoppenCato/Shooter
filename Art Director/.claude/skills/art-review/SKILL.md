---
name: art-review
description: Review Shooter's art and say what needs improvement, with reasons and pictures, ranked. Use when Robin asks "what needs improvement?", "review the art", "what looks wrong", "how does it look now", or wants an opinion on the art direction itself.
---

# What needs improvement

An honest ranked list with pictures, not a wish list. Rank by how much of the screen a thing is on (the sky, the
ground and the walls first; then the gun in the hand, which is always on screen; then the outlaws; then the props; then
the interface) and how far it sits from the direction (`docs\direction.md`), in that order.

## 1. Look, at the judging size

- Open the game in the browser pane (the link or the local address in the game's docs; `?mute=1`) at 1280 by 720,
  the size the game's docs name for checks, and take screenshots through a level: the start, the street both ways,
  inside a house, each fight, an outlaw near and far, in sun and in shadow, the gun firing and reloading, each card of
  the interface. If the game cannot be played from here, render the same views in the stage
  (`stage\street.html` with a camera place) and say so.
- Each time of day the game uses.
- The sentence of the look and Robin's board (`work\board\`, his five paintings; never copied) beside them.
  `tools\measure.py` gives the main colours of a screenshot to set against the direction's table.

## 2. Judge

For every view and every asset, the points of the check in `docs\direction.md`. Write only what fails, and why,
against which point. Note what is right too, in one line, so Robin knows what not to touch.

Look especially for: a sky that is not the strongest colour in the view; grey or black shadows; a view with no lit
side or no sky; an outlaw standing dark against dark, or one who does not read as a shape at thirty metres; a windup
that does not change the shape; a wall of one flat colour as wide as the screen; a texture whose seam or stamp shows; a
thing that floats (no contact, no shadow); a thing in another hand than what stands beside it; more than one strong
red in a view; anything newer than 1880; a gun that hides the middle of the screen; interface pieces that do not
belong to the world; and anything that costs frames (a full-screen pass, a big shadow map, many draw calls: ask
Wade, GD for the frame log).

## 3. Report

- `docs\inventory.md`: update every row's state and "what needs work"; renew "The first three jobs, by value".
- The reply to Robin: the ranked list, each item one or two sentences with the point it fails and the picture that
  shows it (sent into the chat); then, separately and clearly marked as suggestions, anything about the direction
  itself, with a reason and a picture. Robin decides. Say what you could not see (his screen, the frame rate on a
  laptop, a level that needs playing through).
- A line in `docs\log.md`.
