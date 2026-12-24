# The five new guns: what is the same for all

Virgil, AD, 2026-12-24. Read this with the short `NOTES.md` in each gun's own folder.

Robin, 2026-12-24: "add more guns, like * shotgun * sawn off shotgun * rifle * sniper (aim with right click) * knife
(throw with right click)". And from before, for all handling: "amazing, engaging, smooth and feel snappy"
(2026-12-22). Everything else here is mine, for him to judge.

| Folder | Robin's word | What it is |
| --- | --- | --- |
| `out\rifle\` | rifle | a brass-framed lever repeater |
| `out\shotgun\` | shotgun | a long double-barrelled coach gun with two hammers |
| `out\sawnoff\` | sawn off shotgun | the same gun cut short, in one hand |
| `out\longrifle\` | sniper | a single-shot buffalo rifle with a brass telescope |
| `out\knife\` | knife | a bowie knife, and the one that flies |

Here: `sheet.jpg` (all five in the street) and `armoury.mp4` (32 seconds, with Hank, SD's first sounds; not in git).

## How the game uses a gun

- As the six-shooter: `<gun>.glb` with its clips, `<gun>.json` with its numbers. **The paint is the six-shooter's
  `steppaint.js`, unchanged.** The same six paints: `steel`, `brass`, `walnut`, `skin`, `cuff`, `sleeve`. The steps of
  light are in the JSON under `paint`.
- `hold.at` and `hold.turn`: where it is held, in the gun's own camera of 54 degrees, turned half round, as the
  six-shooter. `hold.aim`: where it goes when the right button is held (rifle and buffalo rifle only).
- `moments`: when things happen in each clip, in seconds, for the sounds and the rules.
- `places`: the muzzles and the chambers, in the model's own metres, in the resting pose. In a clip, read the part of
  that name in the file: it moves with the gun.
- `holds` (the two shotguns): which hold to breathe in for how many shells are left. 2 is `idle`, 1 is `idle1`, 0 is
  `idle0`. A fired hammer stays down.
- The loose shells and rounds are in the file, shrunk to nothing until a clip needs them. Nothing for the game to do.
- The recoil of the picture is the game's. The recoil of the gun in the hands is in the clips.

## The arms put right (2026-12-24)

Robin, 2026-12-24: "His left arm is twisting in some weird ways when holding and reloading. Like the arm posisiton bends
unnatural to the hand". He was right. The elbow hung from a fixed place under the gun, so the wrist had to make up the
rest: bent back as far as 106 degrees when the shotgun was loaded.

- **Now the arm hangs from a real shoulder** beside the eye, with an upper arm of 30 cm and a forearm of 26.5, and the
  elbow goes where the wrist is easiest. The left wrist never bends back more than about 56 degrees. All mine.
- **A new way to hold a round** while loading: between the thumb and two fingers, pointing on past them. Both shotguns
  and both rifles load with it, so the right arm no longer comes in folded either.
- The shotgun is held with the muzzle higher while it is open. The sawn-off's left hand comes in from the left. The
  buffalo rifle's round now comes from the belt, not from the cuff on the stock. The empties fly clear of the hands.
- **Every clip has the same name, length and moments.** The guns, their paint and the way they are held are the same.
  In the six-shooter only the left forearm moved.
- `arm-before-after.jpg` is in git; `arm-before-after.mp4` (31 seconds, real speed and then half speed) is not.

## The numbers

| Gun | File | Triangles, with the hands | Draws | Parts | Length |
| --- | --- | --- | --- | --- | --- |
| rifle | 782 KB | 8 510 | 6 | 44 | 1.09 m |
| shotgun | 1 019 KB | 9 732 | 6 | 47 | 1.11 m |
| sawn-off | 953 KB | 9 484 | 6 | 47 | 0.43 m |
| buffalo rifle | 773 KB, and 139 KB for the glass | 9 280 | 6 | 42 | 1.22 m |
| knife | 321 KB | 3 461 | 6 | 18 | 0.39 m |
| the knife that flies | 35 KB | 162 | 3 | | its point is the origin |

One picture in each file, 1024 by 1024: the gun. **The hand's picture is only in `six-shooter.glb`** (asked for by Wade,
GD, 2026-12-24, for memory): in these five the paint `skin` comes without one. Take the map of `skin` from the
six-shooter's file and give it to all of them; it fits point for point. Without it the hands are one flat colour.

All five are 3.8 MB. Of that the hands' own model is about 1.1 MB, the same in each long gun; it stays, for the bones.

## What was looked at, and what was not

- Every clip in the street at golden hour at the game's view. The hold at dusk (rifle), night (shotgun, buffalo rifle)
  and noon (knife).
- The finished files against the rig, 13 moments of every clip: within 1.3 mm. The bigger numbers in that check are
  a shell or the knife shrinking away at that very instant.
- The new arms: held and in the reload in the running game, on a porch by day, with the new files put in for that page
  only: right on all five.
- Open: in the plain holds and the draws the right wrist still measures too bent. It lies outside the picture, and what
  is seen of the hand reads right, so it is left as it was.
- The frame rate is not measured. Nobody has felt these in the hand.
- **In the running game** (2026-12-24, stills at 1280 by 720): all six in the saloon by day, right. At night the hands were
  grey in the street and cold and nearly black in the lamplit saloon. The answer is a rule for the light, not for the
  models: `night-light.jpg`, and "At night the lamps count too" in `out\six-shooter\NOTES.md`.
- The film's blood and gunfire are take 1 (Robin has not picked), its outlaws are the old stand-ins, and its movement
  of the eye is mine, not the game's.

## Two things for the effects, from making the film (mine)

- The shotguns want more fire: one barrel 1.5 times the six-shooter's flash, the sawn-off 1.65, both barrels a third
  more again, and as much more smoke.
- Through the glass, the flash must not fill the picture or the hit is lost. In the film it only licks up from the
  bottom edge.

## Where it comes from

All of it is the studio's own: modelled, painted and moved in code. No model, motion or picture from outside. The
sounds in the films are Hank, SD's; their origins are in Hank, SD's notes.

## To make it again

```
node tools/shot.js "stage/arms.html?gun=rifle&clip=fire"             a clip, moment by moment
node tools/shot.js "stage/arms-export.html?gun=rifle"                the .glb and the .json
node tools/shot.js "stage/arms.html?gun=rifle&clip=fire&glb=1"       the file against the rig
node tools/shot.js "stage/arms-bend.html?hand=L"                     how hard each wrist is bent, in every clip of every gun
python tools/before-after.py work/before-arm out/armoury/arm-before-after.mp4    old files against the new ones, as a film
node tools/shot.js "stage/arms-film.html?gun=rifle&film=1" --wait 600    the frames; then python tools/arms-film.py
python tools/arms-sheet.py                                           the sheets, from the frames
python tools/scope.py                                                the glass
```
