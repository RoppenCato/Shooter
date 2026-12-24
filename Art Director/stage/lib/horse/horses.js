// The horses as the game has them: each dealt his coat and his load, standing where the level says, tied by a rope that
// hangs and pulls, alive in his own time, and shy of gunfire. One shape and one paint a horse, all ropes in one draw.
//   const horses = makeHorses({ file })         file: where horses.glb lies;  horses.ready: a promise
//   const herd = horses.build(level, { sky })   level.view.horses: [{ id, x, y, z, deg, tied }];  sky(x, y, z) -> 0..1, how much open sky is over a place
//     herd.group     herd.update(game, dt, t, eye)     herd.dispose()
//     herd.struck(id, dir)       a ball in that horse (he starts; whether he can be hurt is not said here)
//     herd.heard(x, y, z, r)     a shot that game.noise does not tell of (an outlaw's): r, how far it is heard
//     herd.on = (what, at, strength, id) => {}         'stamp', 'step', 'snort', 'pull', 'rear', 'chew', 'drink', for the ear
// Virgil, AD, 2026-12-24.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { makeDeal, dressHorse, horsePaint, setMarks } from './coat.js';
import { makeBones, undo, stand, place, makeStance, carried } from './rig.js';
import { makeMotion } from './motion.js';

/** Where the light shape takes over; past SLOW he is moved every third frame only. */
export const FAR = 28, SLOW = 40;
const ROPE = { seg: 9, thick: 0.011 }, DEG = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** Opens horses.glb into { piece: { near, far } }. */
export function readHorses(gltf) {
  const out = {}; gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((m) => {
    if (!m.isMesh || !m.userData.piece) return; const src = m.geometry, ix = src.index, n = ix.count, g = new THREE.BufferGeometry();
    for (const [name, a] of Object.entries(src.attributes)) { const k = a.itemSize, by = name === 'position' ? m.scale.x : 1, A = name === 'skinIndex' ? new Uint8Array(n * k) : new Float32Array(n * k); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) A[i * k + j] = a.getComponent(ix.getX(i), j) * by; g.setAttribute(name, new THREE.BufferAttribute(A, k)); }
    (out[m.userData.piece] ??= {})[m.userData.which] = g;
  });
  out.tie = gltf.scene.userData.tie ?? gltf.scene.children[0]?.userData.tie ?? [0, 1.39, 1.28]; return out;
}

export function makeHorses({ file, pieces = null } = {}) {
  let kit = pieces; const herds = new Set();
  const open = (more) => new GLTFLoader().loadAsync(file).catch((err) => { if (!more) throw err; return new Promise((ok) => setTimeout(ok, 1500)).then(() => open(more - 1)); }); // twice more, then said
  const ready = kit ? Promise.resolve() : open(2).then((g) => { kit = readHorses(g); for (const h of herds) h.fill(); }, (err) => { console.error('horses: the shapes could not be read, no horse is drawn', err); });
  function build(level, { sky = null, seed = level.id ?? level.name ?? 1 } = {}) {
    const group = new THREE.Group(), list = level.view?.horses ?? [], all = [], deal = makeDeal(seed); group.name = 'horses'; let rope = null, frame = 0, lastNoise = -1, gone = false;
    const wants = list.map((h, i) => deal(h.id ?? 'horse' + i, { saddled: h.saddled ?? !!h.tied }));
    const H = { group, all, on: null };
    H.fill = () => {
      if (gone || all.length || !kit) return;
      list.forEach((at, i) => {
        const w = wants[i], over = { value: sky ? sky(at.x, at.y + 1.8, at.z) : 1 }, paint = setMarks(horsePaint({ sky: over }), w), bones = makeBones(), skeleton = new THREE.Skeleton(bones, undo()), root = new THREE.Group(), body = {};
        for (const which of ['near', 'far']) { const m = new THREE.SkinnedMesh(dressHorse(kit, w, which), paint); m.bind(skeleton, new THREE.Matrix4()); m.boundingSphere = m.geometry.boundingSphere; m.castShadow = m.receiveShadow = true; m.visible = which === 'near'; m.name = 'horse:' + at.id; root.add(m); body[which] = m; }
        root.add(...bones); root.position.set(at.x, at.y, at.z); root.rotation.y = (at.deg + 180) * DEG; root.scale.setScalar(w.build); group.add(root); root.updateMatrixWorld(true);
        const move = makeMotion({ seed: seed + '/' + i, tied: !!at.tied, does: before(at, level.view.props) }), h = { id: at.id, at, w, root, body, bones, move, S: makeStance(), owed: 0, tie: at.tied ? V(...at.tied) : null, long: 0 };
        move.on = (what, k) => H.on?.(what, [at.x, at.y, at.z], k, at.id); place(bones, stand(move.step(0.02), h.S)); if (h.tie) h.long = root.localToWorld(carried(h.S, 'head', kit.tie)).distanceTo(h.tie) * 1.10 + 0.16; all.push(h);
      });
      const tied = all.filter((h) => h.tie); if (tied.length) { rope = makeRopes(tied); group.add(rope.mesh); tied.forEach((h) => rope.lay(h, kit.tie)); rope.sent(); }
    };
    H.update = (game, dt, t, eye) => {
      if (!all.length || dt <= 0) return; frame++; const noise = game?.noise, fresh = noise && noise.step !== lastNoise; if (fresh) { lastNoise = noise.step; if (noise.r > 8) H.heard(noise.x, noise.y ?? 1, noise.z, noise.r); } const who = game?.player ?? eye; let laid = false;
      all.forEach((h, i) => {
        const { at } = h, d = eye ? Math.hypot(eye.x - at.x, eye.z - at.z) : 0; h.body.far.visible = d > FAR; h.body.near.visible = !h.body.far.visible;
        h.owed += dt; if (d > SLOW && (frame + i) % 3) return; const yaw = who ? from(h, who) : 0; place(h.bones, stand(h.move.step(h.owed, { yaw, far: who ? Math.hypot(who.x - at.x, who.z - at.z) : 99 }), h.S)); h.owed = 0; if (h.tie && d < 60) { rope.lay(h, kit.tie); laid = true; }
      });
      if (laid) rope.sent();
    };
    H.heard = (x, y, z, r = 45) => { for (const h of all) { const k = 1 - Math.hypot(x - h.at.x, y - h.at.y, z - h.at.z) / Math.max(1, r); if (k > 0) h.move.startle(Math.min(1, k * 1.25), from(h, { x, z })); } };
    H.struck = (id, dir = null) => { const h = all.find((o) => o.id === id); if (h) h.move.startle(1, dir ? from(h, { x: h.at.x - dir[0], z: h.at.z - dir[2] }) : 0); };
    H.dispose = () => { gone = true; herds.delete(H); group.removeFromParent(); for (const h of all) { h.body.near.geometry.dispose(); h.body.far.geometry.dispose(); h.body.near.material.dispose(); h.bones.length && h.body.near.skeleton.dispose(); } rope?.dispose(); };
    herds.add(H); H.fill(); return H;
  }
  return { ready, build, get pieces() { return kit; } };
}
/** What stands under his nose: he drinks at a trough and eats at the hay. */
function before(at, props = []) { const a = (at.deg + 180) * DEG, x = at.x + Math.sin(a) * 1.5, z = at.z + Math.cos(a) * 1.5; for (const p of props) if ((p.kind === 'trough' || p.kind === 'hay') && Math.hypot(p.x - x, p.z - z) < 0.8) return p.kind === 'trough' ? 'drink' : 'eat'; return null; }
/** Where something is from his nose, in degrees, his left positive. */
function from(h, p) { const a = Math.atan2(p.x - h.at.x, p.z - h.at.z) / DEG - (h.at.deg + 180); return ((a + 540) % 360) - 180; }

/** All the ropes in one shape: from under the chin to the rail, hanging as long as it is, and twice round the rail with an end. */
function makeRopes(tied) {
  const { seg, thick } = ROPE, KNOT = 3 * 6 * 6 + 3 * 6, N = tied.length * (seg * 18 + KNOT), pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), col = new Float32Array(N * 4), g = new THREE.BufferGeometry(), c = new THREE.Color(); let used = 0;
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(col, 4));
  const paint = horsePaint(), mesh = new THREE.Mesh(g, paint), ring = Array.from({ length: seg + 1 }, () => [V(), V(), V()]), RN = Array.from({ length: seg + 1 }, () => [V(), V(), V()]), A = V(), p = V(), q = V(), d = V(), x = V(), y = V(); mesh.name = 'ropes'; mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
  const put = (k, P, M) => { pos[k * 3] = P.x; pos[k * 3 + 1] = P.y; pos[k * 3 + 2] = P.z; nor[k * 3] = M.x; nor[k * 3 + 1] = M.y; nor[k * 3 + 2] = M.z; };
  const tube = (k, line, r) => { for (let i = 0; i < line.length; i++) { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)]; d.copy(b).sub(a).normalize(); x.set(0, 1, 0).cross(d); if (x.lengthSq() < 0.01) x.set(1, 0, 0).cross(d); x.normalize(); y.copy(d).cross(x); for (let j = 0; j < 3; j++) { const t = (j / 3) * Math.PI * 2; RN[i % (seg + 1)][j].copy(x).multiplyScalar(Math.cos(t)).addScaledVector(y, Math.sin(t)); ring[i % (seg + 1)][j].copy(line[i]).addScaledVector(RN[i % (seg + 1)][j], r); }
    if (i) for (let j = 0; j < 3; j++) { const m = (j + 1) % 3, o = (i - 1) % (seg + 1), n = i % (seg + 1); for (const [u, v] of [[o, j], [o, m], [n, m], [o, j], [n, m], [n, j]]) put(k++, ring[u][v], RN[u][v]); } } return k; };
  for (const h of tied) { h.rope = used; used += seg * 18; const T = h.tie, along = V(Math.cos(h.root.rotation.y), 0, -Math.sin(h.root.rotation.y)), out = V(Math.sin(h.root.rotation.y), 0, Math.cos(h.root.rotation.y)), knot = []; for (let i = 0; i <= 12; i++) { const a = (i / 6) * Math.PI * 2; knot.push(T.clone().addScaledVector(out, -Math.cos(a) * 0.062).add(V(0, Math.sin(a) * 0.062, 0)).addScaledVector(along, (i / 12 - 0.5) * 0.05)); }
    let k = used; k = tube(k, knot.slice(0, 7), thick); const hang = [T.clone().addScaledVector(out, -0.062).addScaledVector(along, 0.02), T.clone().addScaledVector(out, -0.075).addScaledVector(along, 0.03).add(V(0, -0.30, 0))]; k = tube(k, hang, thick); used += KNOT; for (let i = k; i < used; i++) put(i, T, y.set(0, 1, 0)); c.set(h.w.colours[h.w.saddled ? 'leather2' : 'rope']); for (let i = h.rope; i < used; i++) col.set([c.r, c.g, c.b, 0], i * 4); }
  const line = Array.from({ length: seg + 1 }, () => V());
  return { mesh, sent() { g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; }, dispose() { g.dispose(); paint.dispose(); },
    lay(h, tie) { h.root.updateMatrixWorld(); h.root.localToWorld(carried(h.S, 'head', tie, A)); const far = A.distanceTo(h.tie), slack = Math.max(0, h.long - far), sag = Math.sqrt(0.375 * Math.max(far, 0.2) * slack) * 0.95; for (let i = 0; i <= seg; i++) { const f = i / seg; p.copy(A).lerp(h.tie, f); p.y = Math.max(h.at.y + 0.03, p.y - 4 * sag * f * (1 - f)); if (i === seg) p.y += 0.05; line[i].copy(p); } tube(h.rope, line, ROPE.thick); } };
}
