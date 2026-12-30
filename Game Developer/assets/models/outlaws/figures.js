// The outlaws in the game: the same doors as the game's own figures.js (reset, lies, struck, sync), with the real men
// behind them. It reads the enemies as the rules have them and changes nothing. Made to be laid over that file.
//   ready            a promise: the men's file is read. Until then nobody is drawn.
//   figures.waiting()          the wanted man's own file is not here yet (wanted\<name>.glb)
//   figures.held(id), .tip(id)  what a wanted man has in his hand in his own fight ({ kind, at, q }), and where its fuse burns or its blade ends
//   figures.muzzle(id)         where the end of his barrel is now, [x, y, z], for the fire and the smoke of his shot
//   figures.waist(id)          where a rope goes round him, { at: [x, y, z], q: [x, y, z, w] }, the loop's middle line along its y; null when he is not here
//   A man off his feet (e.down, e.downLen; e.dragV above 0: pulled over by the rope, else a blow) falls, lies and gets up by himself.
//   figures.on = (what, at, id, speed) => {}   his hat, his gun or he himself meets the ground ('hat', 'gun', 'down'),
//                              or a boot of his as he walks or runs ('step'; with speed, metres a second); 'fell': he hits the ground
//                              alive, off his feet; 'drag' (with speed): every half metre the rope drags him
// Virgil, AD, 2026-12-24.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { makeOutlaws, readOutlaws } from './outlaws.js';

const FILE = new URL('./outlaws.glb', import.meta.url).href;
let kit = null;
/** The wanted men come one by one, each in a file of his own, when the level he is in is first drawn. By his id in the level; an id not here: Crane. */
const WANTED = Object.fromEntries(['crane', 'varn', 'hollis', 'rook', 'shrike', 'quill', 'marten'].map((n) => [n, new URL(`./wanted/${n}.glb`, import.meta.url).href])), asked = new Map();
const whoIs = (id) => (WANTED[id] ? id : 'crane');
/** True when he is there (or cannot be had: then one of the gang stands in for him). */
function fetched(who) { let q = asked.get(who); if (!q) { asked.set(who, (q = { done: false })); new GLTFLoader().loadAsync(WANTED[who]).then((g) => { const own = readOutlaws(g); kit.bosses.push(...own.bosses); Object.assign(kit.guns, own.guns); }, (e) => console.warn('outlaws: no ' + who, e)).then(() => { q.done = true; }); } return q.done; }
export const ready = new GLTFLoader().loadAsync(FILE).then((g) => { kit = readOutlaws(g); return kit; });

/** ground(x, y, z): the height of what lies under a place, or null: a hat lands on a porch as well as on the street. */
export function makeFigures(scene, flashTexture = null, { ground = null, seed = 1 } = {}) {
  let due = [], gang = null, probe = null, known = new Map(), deal = seed; const eye = new THREE.Vector3(), out = { on: null };
  const start = () => { gang ??= makeOutlaws(scene, { ...kit, seed: deal, ground }); };
  return Object.assign(out, {
    /** True while the wanted man of this level is still on his way (his file is asked for here): nobody should be let in yet. */
    waiting() { return !!kit && !due.map(fetched).every(Boolean); },
    /** A new level: the old men go, a new gang is dealt. `level`: a name or a number, so a level always has the same men. `enemies`: the level's, so its wanted man can be fetched. */
    reset(newProbe, level = null, enemies = []) { due = enemies.filter((e) => e.type === 'boss').map((e) => whoIs(e.id)); if (gang) { gang.clear(); scene.remove(gang.group); gang = null; } known = new Map(); probe = newProbe; deal = level ?? seed; },
    lies(e) { const m = gang?.men.get(e.id); if (!m || e.alive || !m.down) return null; const p = m.mesh.skeleton.bones[1].getWorldPosition(new THREE.Vector3()); return [p.x, p.y - 0.13, p.z]; }, // on the ground he fell to
    struck(id, hold, colour, late) { const m = gang?.men.get(id), k = known.get(id); if (!m || !k) return; k.head = true; k.late = late ? hold : 0; m.struck({ dir: k.way, head: true, dark: hold, ink: colour }); },
    muzzle(id) { const m = gang?.men.get(id); return m && !m.dead ? m.muzzle().toArray() : null; },
    waist(id) { const m = gang?.men.get(id); if (!m || m.dead) return null; const w = m.waist(); return { at: w.at.toArray(), q: w.q.toArray() }; },
    bones(id) { const m = gang?.men.get(id); return m ? (m.byName ??= Object.fromEntries(m.mesh.skeleton.bones.map((b) => [b.name, b]))) : null; }, // for the blood out of a wound (Wade, GD, 2026-12-30: src/view/bleed.js)
    held(id) { return gang?.men.get(id)?.held() ?? null; },
    tip(id) { return gang?.men.get(id)?.tip() ?? null; },
    /** For a house of mirrors ({ at, from }): himself (from behind his own eyes) and the men near it, as [{ root, x, z, y, yaw }]. */
    mirrored(g, house, camera, dt) {
      if (!gang) return []; const near = (x, z) => { const p = house.from([x, 0, z]); return Math.abs(p[0]) < 11 && Math.abs(p[2]) < 11; }, e = camera.getWorldPosition(new THREE.Vector3()), q = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ'); let you = gang.men.get('you'); if (!you) { you = gang.man('you', 'gunman'); you.on = null; }
      const s = { x: e.x, y: -50, z: e.z, yaw: q.y, pitch: (q.x * 180) / Math.PI, ready: true, aiming: true, shots: g.player.shots ?? 0, alive: true }; you.update(dt, s, null); you.root.visible = true; you.root.updateMatrixWorld(true);
      return [{ root: you.root, x: e.x, y: -50, z: e.z, yaw: q.y }, ...g.enemies.filter((m) => near(m.x, m.z) && gang.men.has(m.id)).map((m) => ({ root: gang.men.get(m.id).root, x: m.x, y: m.y, z: m.z, yaw: m.yaw }))];
    },
    sync(g, alpha, dt, t, camera = null) {
      if (!kit) return; start(); const p = g.player; eye.set(p.x, p.y + (p.eye ?? 1.65), p.z); void camera;
      for (const e of g.enemies) {
        let k = known.get(e.id), m = gang.men.get(e.id); if (!m) { const who = e.type === 'boss' ? whoIs(e.id) : null; if (who && !fetched(who)) continue; m = gang.man(e.id, e.type, who); known.set(e.id, (k = { head: false, late: 0, way: [0, 0, 1], hurt: 0, sky: 0 })); m.on = (what, at, speed) => { if (what === 'down') m.down = true; if (out.on) out.on(what, at, e.id, speed); }; if (probe) { m.shade(probe(e.x, e.y + 1.1, e.z)); m.sky.value = probe(e.x, e.y + 1.1, e.z); } }
        const x = e.px + (e.x - e.px) * alpha, y = e.py + (e.y - e.py) * alpha, z = e.pz + (e.z - e.pz) * alpha, dx = x - eye.x, dz = z - eye.z, far = Math.hypot(dx, dz) || 1;
        k.way = [dx / far, 0, dz / far]; if ((k.sky -= dt) <= 0 && probe) { k.sky = 0.2 + (e.i % 5) * 0.03; m.shade(probe(x, y + 1.1, z)); }
        if (e.hurtT > k.hurt + 1e-6 && e.alive && !k.head) m.struck({ dir: k.way }); k.hurt = Math.max(0, e.hurtT);
        if (!e.alive && !m.dead) m.die({ dir: k.way, head: k.head, late: k.late }); k.head = false;
        const fight = e.state === 'combat';
        m.update(dt, { x, y, z, yaw: e.yaw, ready: fight, act: e.act ?? null, actK: e.actK ?? 0, down: e.alive && e.down > 0 ? e.down : 0, downLen: e.downLen || 2.4, roped: e.dragV > 0, aiming: !e.act && (e.aiming || (fight && e.shotT < 0.3)), pitch: (Math.atan2(eye.y - y - 1.42, far) * 180) / Math.PI, look: e.state === 'alert' ? Math.sin(t * 1.4 + e.i) * 42 : 0, shots: e.shots, alive: true, near: !!e.peaceful && far < 6.5, fear: e.fear > 0 }, eye);
        // behind walls, in a room that is not drawn, he is not drawn either; near a door or a window he is
        const S = out.seen; m.root.visible = !e.hid && (!S || far < 6 || [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]].some(([a, b]) => S(x + a, y + 0.3, z + b, true)));
        const sunny = m.sky.value > 0.3; if (k.sunny !== sunny) { k.sunny = sunny; m.root.traverse((o) => { if (o.isMesh) o.castShadow = sunny; }); } // indoors he throws no shadow of the sun
      }
    },
  });
}
