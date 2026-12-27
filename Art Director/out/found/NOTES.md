# What lies about to be found

Virgil, AD, 2026-12-27. Asked by Wade, GD: the five new weapons as they lie, one look for both boxes of rounds, a bundle of
sticks. All the others that were stand-ins are in it too, so the whole street speaks one language. Mine until Robin has judged it.

One file, `found.glb` (one paint, one picture), with a shape for each kind **by your own names**:

- **Weapons:** `weapon-rifle`, `weapon-shotgun`, `weapon-sawnoff`, `weapon-longrifle`, `weapon-heavy`, `weapon-revolver` (the six-shooter alone), `weapon-pair` (two, crossed),
  `weapon-derringer`, `weapon-dynamite` (an open case with sticks in straw), `weapon-lasso` (a bound coil), `weapon-axe` (the ice axe), `knife`. They are the
  guns of his hand, made with half the sides, so what he sees on the ground is what comes up in his fist.
- **Ammunition, told apart by the colour of the box:** `ammo-revolver` buff ("ROUNDS, for rifle & pistol"), `ammo-shotgun` green
  ("SHELLS"), `ammo-longrifle` blue ("HEAVY ROUNDS", long ones standing), `ammo-dynamite` two sticks tied. `ammo-rifle` is the same
  shape as `ammo-revolver`: `same` in the `.json`. What lies in the box is what he gets: 12, 6, 5, 2 (`ammo-rifle` gives 8 out of the same box).
- **The rest:** `tonic`, `canteen`, `key-iron`, `key-brass`.

**How to use it.** As `things.glb`: take each geometry by its name, `MeshLambertMaterial({ map, vertexColors: true })`. Real size,
in metres, each round its own middle, a gun's muzzle towards +z. In `found.json` every shape has `show`: `tilt` (radians about x, inside
your turning) and `scale` (how much bigger than life it floats, so it is seen across a street). A gun rack wants scale 1.

**Numbers.** 678 KB, 19 shapes, one draw each. A weapon 800 to 2 000 triangles, the pair 3 300, a box 400 to 750, a key 250 to 400.
Sizes and counts of each: `found.json`. It can come after the first picture: your stand-ins fill the time.

Names on the labels are made up (MESA CARTRIDGE Co., QUAIL BRAND, CANYON QUEEN, OLD HOLLOW TONIC). Nothing from outside.

**Not checked:** in the running game, at night. Built in `stage\lib\found.js`, seen with `stage\found.html`.
