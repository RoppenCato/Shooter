---
name: improve-asset
description: Improve one of Shooter's art assets (the light at a time of day, a surface, a model, a figure's motion, a gun in the hand, the dressing of a level, a piece of the interface). Use when Robin says "the night is too dark", "make the planks better", "fix the outlaw's arms", "the gun looks like a toy", "the street feels empty", or names any piece of the game's art to be improved. Renders the before in the stage, reworks a copy, delivers a before/after into out\.
---

# Improve an asset

The copy-work-judge-deliver loop. Never touch `C:\dev\Shooter\Game Developer`.

## 1. Know what is wrong before touching anything

- Read the asset's row in `docs\inventory.md`, and Robin's own words about it: take them literally, find out what made
  him say it, measure it if you can ("too dark" is a number in the picture: `tools\measure.py` on the shadow; "a toy"
  was a gun a fifth too thick).
- Render the **before** in the stage at 1920 by 1080, in the real street under the real light, from where Robin saw
  it: `work\<name>\before.png`. Read the picture. Write down in `work\<name>\NOTES.md` three to five things that are
  wrong, each against a point of the check in `docs\direction.md`. Lead with the light and the shape.
- In grey and at a quarter size: does it still read? Write the answer down. The after must pass what the before
  failed.

## 2. Work on the copy

- Change the copy only: the painter in `stage\lib\`, the model's source, a copy of `look.json`.
- **Find which of the three it is: the light, the surface or the shape.** A wall that looks dead in shadow is the fill
  light; a wall that looks flat in sun is the surface; a thing that reads as a box is the shape. Fix the one it is.
- If the shared look is the problem (`look.json`, the palette, a paint every house wears), change it and say so: it
  reaches everything. Render the whole street again, at all four times of day, not only the piece.
- If the fault is the construction (a model in the wrong proportions, a town of one-offs where a kit is needed), no
  finish pass will fix it: rebuild, and show concepts first if it is big work.
- If Robin said "correct it, don't redesign it", make local corrections only.
- A quick check first (one view, one time of day), look, iterate; then the full set.

## 3. Judge

- `work\<name>\compare.png`: before and after side by side, the same view, the same light (ffmpeg stacks two
  pictures). Read it. Then the check, each point answered in the notes, honestly.
- At the game's distances; in sun and in shadow; at all four times of day if the light or a surface changed; tiled
  3 by 3 if it tiles; at real speed if it moves.
- The weight: not heavier than before without a reason; inside the budgets in the game's `art-demands.md`.

## 4. Deliver

- `out\<name>\` whole, with the changed files, their data, `compare.png` and `NOTES.md`: what changed and why, in
  plain words with the date; the drop-in steps (copy the whole folder; list what changed); anything Robin must decide.
- A line in `docs\log.md`; the asset's row in `docs\inventory.md`.
- Tell Robin: the picture (sent into the chat), the moving page or MP4 if it moves, what changed in three lines, and
  what is his to decide. Tell Wade, GD the folder changed.
