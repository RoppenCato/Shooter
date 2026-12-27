// The door to Amber Lake: all of it that is in the first load. The water, the far land, the houses on stilts and their light are fetched when the level
// opens; until they stand there `waiting` is true and nobody should be let in.                                       Virgil, AD, 2026-12-27.
//   const lake = makeLake({ skyLit, houses, air: AIR, scene, plans: LAKE });                          once; houses: from makeHouses
//   round = lake.build(level, world, def, again); scene.add(round.group);                            each time a level with `lake: true` is built
//       again(): builds the level's houses once more and gives them back, now that their plans are known
//   round.update(eye, here, t); round.dispose();
import { Group } from 'three';
const LIGHT = new URL('./light.bin', import.meta.url).href;
export function makeLake({ skyLit, houses, air, scene, plans }) {
  let opened = null;
  return {
    build(level, world, def, again) {
      const group = new Group(); let real = null, shut = false; group.name = 'lake';
      opened ??= Promise.all([import('./amber.js'), import('./plans.js')]).then(([a, p]) => { houses.more(p.lakePlans(plans), LIGHT); return a.openLake({ skyLit, paint: houses.own, air, scene }); });
      const q = { group, waiting: true, ready: null, get water() { return real?.water; }, update: (...a) => real?.update(...a), dispose() { shut = true; real?.dispose(); } };
      q.ready = opened.then(async (c) => { if (shut) return; const town = again(); await houses.ready; if (shut) return; real = c.build(level, world, def, town); group.add(real.group); q.real = real; }).catch((e) => { opened = null; console.error('The lake could not be fetched:', e); }).then(() => { q.waiting = false; }); return q;
    },
  };
}
