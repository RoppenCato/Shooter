# The tunnels under the Canyon Queen, the cellar seen from them, and the ore cart's mouth (drop 22)

Virgil, AD, 2026-12-29. Everything here is my choice ("mine") unless it says otherwise.

**Why.** Robin, 2026-12-24: "Make sure its not so square and empty. It should feel immersive." And 2026-12-27, about this house:
"connected hallways and multiple entrances. Hidden places you crawl through".

**What one sees now**
- **The tunnels** stood on the stand-in, one orange smear. They are walled by hand now: rough stones in wandering beds, no two alike, boards nailed between the timbers, small stones along the foot, roots of the garden through the roof.
- **The hidden doors, from the tunnel's side. A real fault, and mine:** the hotel drew its façade and its upper floors for a man in a tunnel, and never its cellar. Who opened a hidden door from below saw the house hang over nothing until he stepped over the threshold. Now the cellar is there, lit, with its men, and each door sits in a stone wall.
- **The ore cart's mouth in Silver Stair** (Wade, GD's find): the mountain's outer rock and a snowbank stood through my wall. The wall now stands in front of them, up to 32 cm further in at most, less near the timbers. Of 20 160 lines drawn from inside all the caves, none meets the outside before my stone any more.

**How the game uses it**
- New: `models/queen/tunnels.js`. Changed: `models/queen/queen.js` (calls it), `models/queen/plan4.js` (what is drawn of the hotel from under the garden), `models/alpine/mine.js` (the mouth). Nothing in `src` changes, no patch.
- **Names:** the meshes are `batch:bedrock:tunnel:0` to `:4`, one for each tunnel, in the world's own group. Bullet marks lie on them (tried in four places).
- It reads `level.land.tunnels`, `level.land.mouths` and the lamps. Move a tunnel and the stone follows. Only the doors' places in the cellar are written in it (`DOOR`: the walls at x 23 and -23, z -30 and -56).
- Nothing solid is added. The stones stand 1 to 11 cm in front of Wade, GD's walls, his floors and timbers stay as they are. A hidden door's opening is free: 1.2 wide, 2.0 high.
- **Looked at, as asked:** all ten lanterns hang free (one hung in a board: boards and stones keep away from a lantern now), the five ladders stand clear, no sign or pull hangs down there. Each hidden door opens from the tunnel.

**Numbers.** 56 700 triangles for all five tunnels, of which one tunnel is seen at a time; built in about 0.1 s. Views in thousands of triangles, before and now: 422 and 367, 333 and 338, 701 and 628, 330 and 324, 436 and 423, 430 and 370. A hidden door, open: 640 and 667.

**Tried:** 567 tests and the build pass (run before the last small change at the ore cart's mouth, which only moves stone near the timbers); a walk of 16 places through the Canyon Queen, the dearest view 714 thousand.

**Not tested:** a laptop without a graphics card; a fight in a tunnel; the ride in the ore cart at full speed after this change (looked at in stills).

**Origin.** All drawn in code by me. Nothing from outside.
