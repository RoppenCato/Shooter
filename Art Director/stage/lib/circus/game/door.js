// The door to the Paper Circus: all of it that is in the first load. The circus itself (code, pictures, light) is fetched
// when its level opens; until it is there `waiting` is true and nobody should be let in.
//   const fair = makeCircus({ quality, plans, rings });
//   paper = fair.build(level, world.group); scene.add(paper.group);      in place of makePaper().build
//   paper.update(g, alpha, dt, t, { camera, renderer, scene, high, flash, men, lamps })     the rest as the paper's own
// Virgil, AD, 2026-12-27.
import { Group } from 'three';
const FILES = { ink: new URL('./ink.webp', import.meta.url).href, sheet: new URL('./prints.webp', import.meta.url).href, cuts: new URL('./prints.bin', import.meta.url).href, light: new URL('./light.bin', import.meta.url).href };
const HIDE = /^(ground|mesas)$/;
export function makeCircus({ quality = 'high', plans, rings = null }) {
  let opened = null;
  return {
    build(level, world) {
      const group = new Group(); let real = null, shut = false; group.name = 'circus'; world.traverse((o) => { if (HIDE.test(o.name)) o.visible = false; });
      opened ??= import('./circus.js').then((m) => m.openCircus({ files: FILES, quality, plans, rings }));
      const q = { group, on: null, waiting: true, ready: null, stats: () => real?.stats() ?? {}, struck: (...a) => real?.struck(...a), onEvent: (...a) => real?.onEvent(...a), reset: () => real?.reset(), update: (...a) => real?.update(...a), dispose() { shut = true; real?.dispose(); } };
      q.ready = opened.then((c) => { if (shut) return; real = c.build(level); real.on = (...a) => q.on?.(...a); group.add(real.group); q.real = real; q.waiting = false; }).catch((e) => { opened = null; q.waiting = false; console.error('The circus could not be fetched:', e); }); return q;
    },
  };
}
