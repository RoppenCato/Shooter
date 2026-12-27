// The outlaws as the game has them: each man dressed from the wardrobe, moved by gang-motion.js, his hat and his gun free
// to leave him. One set of bones and one paint for all; two draws a man (himself, his gun), one more shape for far off.
//
//   const gang = makeOutlaws(scene, { pieces, guns, bosses, seed, ground, skyLight })
//     pieces, guns, bosses   from readOutlaws(gltf) (outlaws.glb)        ground(x, y, z)   the height under a place, or null
//   const m = gang.man(id, kind, who)       made when first asked for; kind: gunman, rifleman, shotgunner, boss, prisoner; who: which wanted man
//   m.update(dt, s, eye)                    each frame. s: { x, y, z, yaw (the game's: 0 looks along -z), ready, aiming, pitch, look,
//                                           shots (a count: one more is a shot), alive, act, actK (gang-acts.js),
//                                           down, downLen (off his feet, not dead: seconds he still lies, and in all), roped (pulled over by a rope; else a blow) }; eye: where the camera is
//   m.struck({ dir, head, dark })           a ball in him: which way it flew [x, y, z]; dark: seconds he stands as one dark shape
//   m.die({ dir, head, late })              he goes down, where there is room to lie, or over a high edge; late: seconds he stands
//                                           first, the dark ones counted in.  m.muzzle(): the end of his barrel, in the world;
//                                           m.tip(): the fuse of the stick or the point of the sabre in his hand, or null
//   m.on = (what, at) => {}                 'hat' and 'gun' touch the ground, 'down': his body does. at: [x, y, z]
//                                           'fell': he hits the ground alive, off his feet; 'drag', with a speed: every half metre he is dragged
//                                           (what, at, speed) 'step': a boot comes down while he walks or runs; speed: metres a second
//   gang.remove(id)  gang.clear()
// Virgil, AD, 2026-12-24.
import * as THREE from 'three';
import { V, DEG, TAU, smooth, clamp } from './gang-frame.js';
import { makeBones, standing, place, turned, BONE } from './gang-rig.js';
import { makeMotion, FALLS } from './gang-motion.js';
import { makeBag, dress, outlawPaint, random } from './gang-dress.js';
import { wayDown, follow, lieOf } from './gang-lie.js';
import { thing, held, HOME, TIP } from './gang-things.js';

/** Opens outlaws.glb (as three.js's GLTFLoader gives it) into what makeOutlaws wants: { pieces, guns, bosses }. */
export function readOutlaws(gltf) {
  const out = { pieces: {}, guns: {}, bosses: [] }, byName = {};
  const open = (m) => { // the file keeps its numbers small; here they become plain ones again
    const src = m.geometry.index ? m.geometry : m.geometry, g = new THREE.BufferGeometry(), k = m.scale.x;
    for (const [name, a] of Object.entries(src.attributes)) { const n = a.itemSize, whole = name === 'skinIndex', A = whole ? new Uint8Array(a.count * n) : name === 'position' || name === 'normal' || name === 'uv' ? new Float32Array(a.count * n) : name === 'color' ? new Uint16Array(a.count * n) : new Uint8Array(a.count * n), f = name === 'color' ? 65535 : name === 'skinWeight' ? 255 : name === 'position' ? k : 1; for (let i = 0; i < a.count; i++) for (let j = 0; j < n; j++) { const v = a.getComponent(i, j) * f; A[i * n + j] = A instanceof Float32Array ? v : Math.round(v); } g.setAttribute(name, new THREE.BufferAttribute(A, n, name === 'color' || name === 'skinWeight')); }
    if (src.index) g.setIndex(src.index); return g;
  };
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((m) => {
    if (!m.isMesh) return; const u = m.userData, flat = () => { const g = open(m); return g.index ? g.toNonIndexed() : g; };
    if (u.piece) (out.pieces[u.piece] ??= {})[u.which] = flat();
    else if (u.gun) { const g = flat(); g.computeVertexNormals(); out.guns[u.gun] = { g, muzzle: u.muzzle }; }
    else if (u.wanted) { const b = (byName[u.wanted] ??= { name: u.wanted, order: u.order, tall: u.tall, girth: u.girth, gun: u.carries ?? 'six-shooter' }); if (u.which === 'near') { b.near = open(m); b.map = m.material.map; b.map.colorSpace = THREE.SRGBColorSpace; b.map.anisotropy = 4; } else { b.far = flat(); b.far.computeVertexNormals(); } (b[u.which] ?? b.near).boundingSphere = new THREE.Sphere(V(0, 0.95, 0), 1.7); }
  });
  out.bosses = Object.values(byName).sort((a, b) => a.order - b.order); return out;
}

/** Where the light shape takes over, and where he is only moved every second frame. */
export const FAR = 24, SLOW = 45;
const G = 9.8, UP = V(0, 1, 0), BOX = new THREE.Sphere(V(0, 0.9, 0), 1.5), WIDE = new THREE.Sphere(V(0, 0.9, 0), 6);

/** A hat or a gun let go: it flies, turns over, meets the ground, hops once and lies flat. Places in the man's own space. */
function loose(frame, v, spin, flat, ground, low) {
  const o = { f: { o: frame.o.clone(), q: frame.q.clone() }, v, w: spin, down: false, hops: 0, still: 0, t: 0 }, q = new THREE.Quaternion(), ax = V();
  o.step = (dt) => {
    if (o.still > 0.4) return null; o.t += dt; let said = null;
    if (!o.down) {
      o.v.y -= G * dt; o.f.o.addScaledVector(o.v, dt); const r = o.w.length(); if (r > 0.01) o.f.q.premultiply(q.setFromAxisAngle(ax.copy(o.w).divideScalar(r), r * dt));
      const g = ground(o.f.o); if (g === null) { o.f.o.addScaledVector(o.v, -1.5 * dt); o.v.x *= -0.3; o.v.z *= -0.3; return null; } // a wall: it drops down along it
      const y = g + low; if (o.f.o.y < y && o.v.y < 0) { o.f.o.y = y; if (!o.hops) said = o.f.o.clone(); o.hops++; if (o.hops > 1 || o.v.y > -1.5) o.down = true; else { o.v.y *= -0.24; o.v.x *= 0.45; o.v.z *= 0.45; o.w.multiplyScalar(0.35); } }
    } else { // it settles on the side it is nearest to
      o.still += dt; const to = flat(o.f.q); o.f.q.slerp(to, 1 - Math.exp(-14 * dt)); o.v.multiplyScalar(Math.exp(-9 * dt)); o.f.o.x += o.v.x * dt; o.f.o.z += o.v.z * dt;
    }
    return said;
  };
  return o;
}
const align = (q, axis) => { const now = axis.clone().applyQuaternion(q), to = V(0, now.y < 0 ? -1 : 1, 0); return new THREE.Quaternion().setFromUnitVectors(now, to).multiply(q); };
const X = V(1, 0, 0), hatFlat = (q) => { const a = align(q, UP); return a; }, gunFlat = (q) => align(q, X);

export function makeOutlaws(scene, { pieces, guns, bosses = [], seed = 1, ground = null } = {}) {
  const group = new THREE.Group(); group.name = 'outlaws'; scene.add(group);
  const bag = makeBag(seed), men = new Map(); let count = 0;

  function make(id, kind, who = null) {
    const boss = kind === 'boss' && bosses.length ? bosses.find((b) => b.name === who) ?? bosses[Math.floor(random('boss' + seed + id)() * bosses.length)] : null, w = boss ? { kind, gun: guns[boss.gun] ? boss.gun : 'six-shooter', tall: boss.tall ?? 1.015, girth: boss.girth ?? 1.05, name: boss.name } : bag.wear(kind), n = count++, R = random('man' + seed + id);
    const sky = { value: 1 }, paint = outlawPaint({ sky, map: boss?.map ?? null }), metal = boss ? outlawPaint({ sky }) : paint, bones = makeBones(), skeleton = new THREE.Skeleton(bones), root = new THREE.Group(), near = new THREE.SkinnedMesh(boss ? boss.near : dress(pieces, w, 'near'), paint), far = new THREE.SkinnedMesh(boss ? boss.far : dress(pieces, w, 'far'), paint), gun = w.gun ? new THREE.Mesh(guns[w.gun].g, metal) : new THREE.Object3D(); // a prisoner has none
    root.name = 'outlaw ' + id; root.scale.setScalar(w.tall); root.add(bones[0]); for (const m of [near, far]) { root.add(m); m.bind(skeleton, new THREE.Matrix4()); m.bindMode = 'attached'; m.boundingSphere = BOX; } bones[BONE.gun].add(gun); gun.frustumCulled = false; for (const m of [near, far, gun]) { m.castShadow = true; m.receiveShadow = true; } far.visible = false; group.add(root);
    const mats = metal === paint ? [paint] : [paint, metal], uDark = (v, ink) => mats.forEach((m) => { m.userData.dark.value = v; if (ink) m.userData.ink.value.set(ink); }), floor = (v) => mats.forEach((m) => { m.userData.floor.value = v; });
    const mv = makeMotion({ gun: w.gun, seed: seed + '/' + id, girth: w.girth, boss: !!boss });
    let last = null, lag = 0, shots = null, dark = 0, dead = false, wait = 0, plan = null, from = null, face = 0, hat = null, arm = null, fall = null, own = [], lastDir = [0, 0, 1], owed = 0, told = false, skyTo = 1, J = null, off = null;
    // what he takes in his hands in his own fight, and what hangs at his hip till then
    const hangs = boss ? HOME[boss.name] : null, things = new Map(), show = (kind, f) => { let m = things.get(kind); if (!m) { m = new THREE.Mesh(thing(kind), metal); m.castShadow = gun.castShadow; m.receiveShadow = true; m.frustumCulled = false; root.add(m); things.set(kind, m); } m.visible = true; m.position.copy(f.o); m.quaternion.copy(f.q); return m; };
    const carries = () => { for (const m of things.values()) m.visible = false; const h = dead ? [] : mv.acts.hold; for (const { kind, by } of h) show(kind, held(J.F, by)); for (const o of own) show(o.kind, o.f); if (hangs && ![...h, ...own].some((o) => o.kind === hangs.takes)) show(hangs.kind, { o: J.F.hips.at(...hangs.at.o.toArray()), q: J.F.hips.q.clone().multiply(hangs.at.q) }); };
    const home = new THREE.Object3D(); home.scale.setScalar(w.tall); // where he stood when he was struck: his hat and his gun fly from there, whatever becomes of him
    const inv = new THREE.Quaternion(), under = (p) => { if (!ground) return 0; const v = home.localToWorld(p.clone()), y = ground(v.x, v.y + 0.3, v.z); return y === null || y === undefined || y > v.y + 0.295 ? null : (y - home.position.y) / w.tall; };
    const swap = (f, a, b) => ({ o: b.worldToLocal(a.localToWorld(f.o.clone())), q: b.quaternion.clone().invert().multiply(a.quaternion).multiply(f.q) }); // the same place, seen from another
    const local = (d) => V(...d).applyQuaternion(inv.copy(root.quaternion).invert()), world = (v) => root.localToWorld(v.clone()).toArray();
    const tq = new THREE.Quaternion(), flat = new THREE.Quaternion();
    /** A man off his feet: he turns where there is room to lie, and lies as the ground does; as he gets up it all goes back. */
    function lay(dt, s) {
      const o = mv.off; if (!o) { off = null; return; } const f = root.rotation.y, at = [root.position.x, s.y, root.position.z];
      if (!off) { off = { turn: 0, push: [0, 0], tilt: new THREE.Quaternion(), rise: 0, to: null, wait: 0, gone: 0, last: at }; if (o.how === 'blow') { const w = wayDown({ how: 'blow', side: o.side, at, yaw: f, tall: w0.tall, ground, R, mayGo: false }); off.turn = w.turn; off.push = w.push; } }
      if ((off.wait -= dt) <= 0) { off.wait = 0.12; off.to = lieOf({ how: o.how, side: o.side, at: [at[0] + off.push[0], at[1], at[2] + off.push[1]], yaw: f + off.turn * DEG, tall: w0.tall, ground }); }
      const e = 1 - Math.exp(-12 * dt), k = smooth(o.t, 0.04, FALLS[o.how].down) * o.keep; off.tilt.slerp(off.to?.tilt ?? flat, e); off.rise += ((off.to?.rise ?? 0) - off.rise) * e;
      root.quaternion.setFromAxisAngle(UP, f + off.turn * DEG * k).premultiply(tq.identity().slerp(off.tilt, k)); root.position.x += off.push[0] * k; root.position.z += off.push[1] * k; root.position.y += off.rise * k;
      const step = Math.hypot(at[0] - off.last[0], at[2] - off.last[2]); off.last = at; if (M.on && o.t > 0.3 && step < 1 && (off.gone += step) > 0.5) { off.gone = 0; root.updateMatrixWorld(); M.on('drag', world(J.F.chest.o), step / Math.max(dt, 1e-3)); }
      if (o.landed && M.on) { root.updateMatrixWorld(); M.on('fell', world(J.F.chest.o)); }
    }
    const w0 = w;
    const M = {
      id, kind, root, wears: w, motion: mv, sky, paint, on: null,
      get mesh() { return near; }, get dead() { return dead; }, get stance() { return J; }, get plan() { return plan; },
      /** How much open sky is over him, 0 to 1; it follows softly. */
      shade(v) { skyTo = v; },
      update(dt, s, eye = null) {
        sky.value += (skyTo - sky.value) * Math.min(1, dt * 6);
        if (dead && mv.dead > 4) { if (eye) { far.visible = Math.hypot(eye.x - s.x, eye.z - s.z) > FAR; near.visible = !far.visible; } return; } // he lies still
        if (dark > 0) { dark -= dt; if (wait > 0) wait -= dt; if (dark > 0) return; uDark(0); }
        const d = eye ? Math.hypot(eye.x - s.x, eye.z - s.z) : 0; far.visible = d > FAR; near.visible = !far.visible;
        if (!dead) { root.rotation.set(0, s.yaw !== undefined ? s.yaw + Math.PI : face, 0); face = root.rotation.y; const f = root.rotation.y; root.position.set(s.x - Math.sin(f) * lag, s.y, s.z - Math.cos(f) * lag); } // running he leans ahead; the man stands back by it, so his head is where the game has it
        owed += dt; if (d > SLOW && n % 2 === Math.floor(performance.now() / 16) % 2 && owed < 0.05) return; dt = Math.min(0.1, owed); owed = 0; if (dt <= 0 && J) return;
        const v = last && dt > 0 ? local([(s.x - last[0]) / dt, 0, (s.z - last[1]) / dt]) : V(); if (v.length() > 9) v.set(0, 0, 0); last = [s.x, s.z]; if (!dead) lag += (clamp(v.z * w.tall, -4, 4) * 0.036 - lag) * Math.min(1, dt * 7);
        if (shots !== null && (s.shots ?? 0) > shots && !dead) mv.fire(); shots = s.shots ?? 0;
        if (s.alive === false && !dead) M.die({});
        if (wait > 0) { wait -= dt; if (wait > 0) return; }
        if (s.down > 0 && !dead && (!mv.off || s.down > mv.off.left + 0.5 && s.roped !== mv.off.roped)) { mv.trip({ how: s.roped ? 'rope' : 'blow', side: R() < 0.5 ? 1 : -1 }); mv.off.roped = s.roped; off = null; } if (mv.off) mv.off.left = s.down ?? 0;
        const p = mv.step(dt, { fwd: v.z / w.tall, side: v.x / w.tall, ready: s.ready, aiming: s.aiming, pitch: s.pitch, look: s.look, down: s.down, downLen: s.downLen, near: s.near, fear: s.fear, act: s.act, actK: s.actK }); J = turned(standing(p), p.spin ?? 0);
        if (M.on) for (const f of mv.trod) M.on('step', world(J.F[f].o), Math.hypot(v.x, v.z));
        if (!dead) lay(dt, s); else {
          const t = mv.dead, F = FALLS[fall.how]; if (!plan.stays) follow(plan, t, from, face, root); root.updateMatrixWorld();
          if (!hat && w.hat !== false && t >= (fall.head ? 0 : plan.over ? F.air + 0.12 : F.down - 0.06)) { const a = R() * TAU, k = fall.head; hat = loose(swap(J.F.hat, root, home), k ? local(lastDir).setY(0).multiplyScalar(1.7).add(V(Math.sin(a) * 1.1, 5.4 + R() * 0.8, Math.cos(a) * 0.5)) : V(Math.sin(a) * 0.9, 1.5, -0.8 * Math.sign(J.F.head.o.z ? -J.F.head.o.z : 1)), V(-7 - R() * 6, 3 * (R() - 0.5), 5 * (R() - 0.5)).multiplyScalar(k ? 1 : 0.5), hatFlat, under, 0.012); }
          if (own.length && !own[0].o && t >= F.drop) for (const o of own) o.o = loose(swap(o.f, root, home), V(0.5 * R(), 1.2 + R(), 0.9).add(plan.over ? local(plan.over.way).multiplyScalar(2) : V()), V(3 + 3 * R(), 2 * (R() - 0.5), 4 * (R() - 0.5)), o.kind === 'cask' ? (q) => align(q, X) : (q) => align(q, X), under, o.kind === 'cask' ? 0.27 : 0.02);
          for (const o of own) { if (o.o) { o.o.step(dt); o.f = swap(o.o.f, home, root); } else o.f = held(J.F, o.by); }
          if (!arm && w.gun && !(J.p.away?.[0] > 0.5) && t >= F.drop) { const b = R() < 0.5 ? -1 : 1; arm = loose(swap(J.F.gun, root, home), V(-0.7 * R() - 0.3, 1.4 + R(), 0.5 * b).add(plan.over ? local(plan.over.way).multiplyScalar(2) : V()), V(4 * b, 5 * (R() - 0.5), 6 * (R() - 0.5)), gunFlat, under, 0.02); }
          for (const [o, what] of [[hat, 'hat'], [arm, 'gun']]) if (o) { const at = o.step(dt); if (at && M.on) M.on(what, home.localToWorld(at).toArray()); }
          for (const [o, f] of [[hat, J.F.hat], [arm, J.F.gun]]) if (o) { const n = swap(o.f, home, root); f.o.copy(n.o); f.q.copy(n.q); }
          if (!told && t >= plan.down) { told = true; if (M.on) M.on('down', world(J.F.chest.o), plan.over ? 0.9 + 9.8 * plan.over.t : undefined); }
        }
        place(bones, J); if (boss) carries();
      },
      struck({ dir = null, head = false, dark: sec = 0, ink = null } = {}) { if (dir) lastDir = dir; const l = local(lastDir); mv.hurt({ side: Math.abs(l.x) > 0.25 ? Math.sign(l.x) : R() < 0.5 ? 1 : -1, head }); if (sec > 0) { uDark(1, ink); dark = sec; } },
      /** Which way he goes down is read from the shot: a ball from behind throws him on his face, one from the side turns him. */
      die({ dir = null, head = false, late = 0, how: asked = null } = {}) {
        if (dead) return null; dead = true; if (dir) lastDir = dir; wait = late; const l = local(lastDir).setY(0).normalize(), r = R();
        const as = mv.off?.low < 0.6 && mv.off.t > 0.3 ? mv.off : null, soft = as ? 0.12 + 0.4 * Math.max(0, as.low - 0.13) : undefined, how = as ? as.how + 'Stay' : asked ? asked : head ? (l.z > 0.3 ? 'strings' : r < 0.62 ? 'post' : 'strings') : l.z > 0.35 ? 'front' : Math.abs(l.x) > 0.75 ? 'spin' : r < 0.46 ? 'back' : r < 0.74 ? 'spin' : 'front', side = as ? as.side : Math.abs(l.x) > 0.3 ? Math.sign(l.x) : R() < 0.5 ? 1 : -1;
        root.updateMatrixWorld(); if (boss && J) own = mv.acts.hold.map(({ kind, by }) => ({ kind, by, f: held(J.F, by), o: null })); from = root.position.clone(); face = root.rotation.y; home.position.copy(from); home.quaternion.copy(root.quaternion); home.updateMatrixWorld();
        plan = as ? { how, side, down: soft, stays: true } : wayDown({ how, side, at: from.toArray(), yaw: face, tall: w.tall, drift: mv.carried, others: asked ? [] : head ? ['post', 'strings'].filter((x) => x !== how) : ['back', 'front', 'spin'].filter((x) => x !== how), ground, R, mayGo: !asked });
        fall = { how: plan.how, head }; mv.die({ how: plan.how, side: plan.side, until: plan.over ? plan.down : 0, soft }); floor(0); for (const m of [near, far]) m.boundingSphere = WIDE; return plan.how;
      },
      /** Where the rope goes round him: { at, q } in the world; its axis is y. */
      waist() { root.updateMatrixWorld(true); const b = bones[BONE.chest], o = b.localToWorld(V(0, -0.02, 0)); return { at: o, q: b.getWorldQuaternion(new THREE.Quaternion()) }; },
      muzzle() { if (!w.gun) return root.localToWorld(V(0, 1.2, 0.3)); return bones[BONE.gun].localToWorld(V(0, 0, guns[w.gun].muzzle)); },
      /** What he has in his hand now: { kind, at, q } in the world, or null. */
      held() { const h = dead ? null : mv.acts?.hold[0], o = h && things.get(h.kind); return o ? { kind: h.kind, at: o.getWorldPosition(V()), q: o.getWorldQuaternion(new THREE.Quaternion()) } : null; },
      tip() { const h = dead ? null : mv.acts?.hold.find((o) => TIP[o.kind]); return h && things.get(h.kind) ? things.get(h.kind).localToWorld(TIP[h.kind].clone()) : null; },
      dispose() { group.remove(root); if (!boss) { near.geometry.dispose(); far.geometry.dispose(); } for (const m of mats) m.dispose(); skeleton.dispose(); },
    };
    return M;
  }
  return {
    group, men,
    man(id, kind, who) { let m = men.get(id); if (!m) men.set(id, (m = make(id, kind, who))); return m; },
    remove(id) { men.get(id)?.dispose(); men.delete(id); },
    clear() { for (const m of men.values()) m.dispose(); men.clear(); },
  };
}
export { smooth, clamp, DEG };
