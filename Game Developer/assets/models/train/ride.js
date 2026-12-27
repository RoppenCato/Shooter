// The Noon Train under way, "The lady" (Robin's pick, 2026-12-27): all of her that moves, and the land that runs past. The cars themselves are plans
// (plans.js) that the houses' drawer builds; here are the wheels and rods, the track, the telegraph, the ground with its grass, brush, river and trees, the smoke.
//   const ride = makeRide({ skyLit, paint: houses.material, plans: CARS, lean });     once
//   round = ride.build(level); scene.add(round.group);                    each time a level with a train is built
//   round.update(camera.position, null, t, gone, speed)                   every frame; gone: how many metres of land have gone by on the game's clock
//   round.dispose();                                                                                                         Virgil, AD, 2026-12-27.
import * as T from 'three';
import { makeRun } from './run.js';
import { makeLand } from './land.js';
import { makeSmoke } from './smoke.js';
import { LADY } from './lady.js';
import { makeHalt } from './halt.js';

export function makeRide({ skyLit, paint, plans, lean = false }) {
  return {
    build(level) {
      const group = new T.Group(), cars = level.view.houses.map((h) => ({ plan: plans[h.plan], x: h.at[0], z: h.at[1] })).filter((c) => c.plan), run = makeRun({ cars, paint, rail: level.train.rail, lean }), land = makeLand({ dress: skyLit, lean }), halt = makeHalt({ paint, height: land.height }), e = cars.find((c) => c.plan.car === 'engine');
      const smoke = e ? makeSmoke({ dress: skyLit, speed: level.train.speed, lean, stack: [e.x, LADY.stack.top, e.z + LADY.stack.z] }) : null;
      group.name = 'ride'; group.add(land.group, run.group, halt.group); if (smoke) group.add(smoke.mesh);
      return { group, ground: land.height, update(eye, here, t, gone) { run.update(gone, t); land.update(gone, t, eye); halt.update(gone, t); smoke?.update(gone); }, dispose() { run.dispose(); land.dispose(); halt.dispose(); smoke?.dispose(); } };
    },
  };
}
