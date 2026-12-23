# The outside review

Robin, 2026-12-23: "Pull in a new agent to look at the animations and graphics of the hands and weapons. It should
observe and judge them objectively like an art designer from another company. Then it should give you feedback and
ideas on improvement. Make those improvements."

A fresh agent, told only that it was an art designer from another company, looked at pictures and films of the first
cut, and later at the rebuilt version. It judged frames, not play. Marks of ten are its own. After the second look its
points were worked through once more; **that last round it has not seen**.

| | First cut | Rebuilt | Its word on the rebuilt one | What was done after |
| --- | --- | --- | --- | --- |
| The hand | 3 | 6 | one hand now, but blotchy, dark slashes on the back | spots gone, the tendons softer |
| The gun | 6 | 7 | better curve and planes; the notches like a torn comb | six short, even cuts; the chamber a clean round hole |
| Light and paint | 4 | 5 | the frame like camouflage, the steel changes colour | a few soft colours close to each other; the steel stays blue in every pose; the hammer plain steel |
| Where it stands in the picture | 4 | 5 | the hold is right, the reload hides the target | the reload moved right and down: none of the outlaw covered at the three moments measured |
| Outline | 5 | 6 | reads at once; the hooked thumb spoils it | the gun rolls up in the palm, the thumb arches over |
| `idle` | 2 | 5 | drifts and breathes, still plain | not touched |
| `fire` | 6 | 7 | a snappy kick, the thumb really cocks | the new thumb |
| `alt` (fan) | 3 | 4 | the hand's path is broken; no hand on the first shot | one flat loop, touched with the fingertips, the hand smaller and waiting nearer |
| `dry` | 4 | 6 | has a character of its own | the new thumb |
| `draw` | 4 | 6 | a real arc; the first frames barely move | comes into the picture a frame sooner |
| `reloadStart` | 5 | 6 | the cases are excellent; the roll takes two frames | about six frames, a little past and back |
| `reloadRound` | 3 | 7 | "The best part of the rework" | left alone |
| `reloadEnd` | 4 | 5 | a freeze, then a roll of two frames | the freeze is a spun cylinder; the roll slower |

Still open from its list: on the very first fanned shot the left hand is not there for three frames (the game cannot know the
shot is coming; a shorter fade into `alt`, 0.03 for 0.06, would help). `idle` is still one plain float.

Not done, and why (mine): a stretched "smear" hand in the fan (in this flat look it would read as a fault); a scar on one
hand only (both hands share one picture); a rare longer idle (later, if Robin wants one).
