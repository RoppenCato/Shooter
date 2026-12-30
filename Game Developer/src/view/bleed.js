// Blood out of the wound (Robin, 2026-12-30: "The blood should shoot out from the body where it was hit. If it was a headshot it
// should be more like a "fountain shot" from the head"). Virgil, AD's thrown paint (assets/effects/thrownpaint.js) is the moment of
// the hit: its star, its burst, the splash on the wall behind. What is here comes after it, in his same paint: the blood that
// goes on spurting out of the man himself, from the very place the ball went in, in beats, as he staggers and as he falls; and
// out of a head, straight up like a fountain. It hangs on his bones, so it goes where he goes. Drawing only: no rule knows of it.
// How much, how long and how high: mine (Wade, GD).

import * as THREE from 'three';
import { MUCH } from '../../assets/effects/thrownpaint.js';

// The fountain beats as Hank, SD's sound of it does: every 0.35 seconds, each weaker.
/** `time`: seconds it spurts; `beats`: how many times it swells in them; `rate`: strokes a second at its height; `speed`: how hard; `wide`: a stroke's length in metres. */
const SPURT = {
  hit: { time: 0.8, beats: 3, rate: 110, speed: 3.9, spread: 0.075, wide: 0.27, marks: 5 },
  kill: { time: 1.7, beats: 5, rate: 122, speed: 4.6, spread: 0.085, wide: 0.32, marks: 11 },
  headHit: { time: 0.8, beats: 3, rate: 122, speed: 4.8, spread: 0.13, wide: 0.34, marks: 7 },
  head: { time: 1.75, beats: 5, rate: 185, speed: 6.4, spread: 0.09, wide: 0.42, marks: 18 },
};
// The burst at the hit stood in the air beside him; most of the paint now comes out of him instead (mine).
Object.assign(MUCH.hit, { burst: 0.42, strokes: 2, drops: 8, mist: 1 });
Object.assign(MUCH.kill, { burst: 0.66, strokes: 3, drops: 12, mist: 2 });
Object.assign(MUCH.headHit, { burst: 1.3, strokes: 6, drops: 18 });
Object.assign(MUCH.head, { burst: 2.3, strokes: 10, drops: 30, mist: 4 });

/** The parts of a man a ball can go into: from which bone to which, how thick he is there, how far along it goes. */
const PARTS = [
  ['hips', 'chest', 0.15], ['chest', 'head', 0.16], ['thighL', 'shinL', 0.09], ['shinL', 'footL', 0.07], ['thighR', 'shinR', 0.09], ['shinR', 'footR', 0.07],
  ['upperL', 'foreL', 0.06], ['foreL', 'handL', 0.05], ['upperR', 'foreR', 0.06], ['foreR', 'handR', 0.05],
];
const UP = new THREE.Vector3(0, 1, 0);

/** paint: his thrown paint; bones(id): the bones of a man as they are drawn now, by name, or null; floor(x, y, z): the ground under a place, { point, normal } or null. */
export function makeBleed(paint, bones, light, floor) {
  const wounds = [];
  let seed = 7;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const r2 = (a, b) => a + (b - a) * rnd();
  const [A, B, P, D, V, T] = Array.from({ length: 6 }, () => new THREE.Vector3());
  const q = new THREE.Quaternion();
  const at = (bone, out) => (bone.updateWorldMatrix(true, false), out.setFromMatrixPosition(bone.matrixWorld));

  /** The place on him nearest to where the ball went in, as { bone, local, out }: on his skin, not in the air before it. */
  function place(id, point, dir, head) {
    const has = bones(id);
    if (!has) return null;
    P.fromArray(point);
    let best = null;
    if (head) {
      at(has.head, A);
      best = { bone: has.head, on: A.clone().addScaledVector(UP, 0.12), r: 0.1 };
    } else {
      for (const [from, to, r] of PARTS) {
        if (!has[from] || !has[to]) continue;
        at(has[from], A);
        at(has[to], B);
        T.copy(B).sub(A);
        const k = Math.max(0, Math.min(1, V.copy(P).sub(A).dot(T) / Math.max(1e-6, T.lengthSq())));
        const on = A.clone().addScaledVector(T, k);
        const d = on.distanceTo(P) - r;
        if (!best || d < best.d) best = { d, bone: has[from], on, r };
      }
      if (!best) return null;
    }
    // Outward: from the middle of him to where it went in, and that is towards the man who shot.
    const out = P.sub(best.on);
    out.addScaledVector(T.copy(UP), -out.y * 0.6);
    if (out.lengthSq() < 1e-4 || out.lengthSq() > 0.5) out.fromArray(dir).negate();
    out.normalize();
    const skin = best.on.addScaledVector(out, best.r);
    best.bone.updateWorldMatrix(true, false);
    return { bone: best.bone, local: best.bone.worldToLocal(skin.clone()), out: out.clone().applyQuaternion(best.bone.getWorldQuaternion(q).invert()), skin };
  }

  /** A stroke that comes down leaves a splash that reaches the way it flew. */
  const lands = (w) => (c) => {
    if (w.marks <= 0 || rnd() > 0.35) return;
    const f = floor(c.p.x, c.p.y, c.p.z);
    if (!f || Math.abs(f.point.y - c.p.y) > 0.45) return;
    w.marks -= 1;
    const size = r2(0.22, 0.5);
    paint.mark(rnd() < 0.7 ? 'splat' : 'blot', f.point, f.normal, size, size, { along: new THREE.Vector3(c.v.x, 0, c.v.z), grow: (u) => [0.45 + 0.55 * u ** 0.5, 0.6 + 0.4 * u ** 0.5], dur: 0.13 });
  };

  return {
    /** One man struck. kind: 'hit', 'kill', 'headHit' or 'head', as his thrown paint counts them. `hard`: more than 1 for several balls at once. */
    open({ id, kind, point, dir, hard = 1, to = 0 }) {
      const head = kind === 'head' || kind === 'headHit';
      const where = place(id, point, dir, head);
      if (!where) return;
      const S = SPURT[kind];
      // Across the eye of who shot, to the side the wound lies on: a jet straight at him would be seen as a dot.
      const side = new THREE.Vector3(-dir[2], 0, dir[0]).normalize();
      const s = where.skin;
      const w = { ...where, id, kind, S, t: 0, owed: 0, marks: Math.round(S.marks * Math.min(1.6, hard)), lean: to || (rnd() < 0.5 ? -1 : 1), side, floor: floor(s.x, s.y, s.z)?.point.y ?? s.y - 1.2, hard: Math.min(1.5, hard), tint: null };
      const l = Math.max(...light(s.x, s.y, s.z));
      const k = Math.max(0.72, Math.min(1.15, l));
      w.tint = [k, k * 0.98, k * 0.95];
      // One man bleeds from three places at most, and the newest counts.
      const his = wounds.filter((o) => o.id === id);
      if (his.length > 2) wounds.splice(wounds.indexOf(his[0]), 1);
      if (wounds.length > 9) wounds.shift();
      wounds.push(w);
      // The hole itself, wet, for as long as it is looked at.
      if (!head) {
        const size = r2(0.12, 0.17) * w.hard;
        const spot = new THREE.Vector3();
        const turn = r2(0, 6.28);
        paint.card({ cell: 'blot', p: s, follow: () => at(w.bone, spot) && w.bone.localToWorld(spot.copy(w.local)), w: size, h: size, roll: turn, life: 7, grow: (u) => Math.min(1, 0.35 + u * 14), cut: (u) => (u < 0.85 ? 0.5 : 0.5 + (u - 0.85) * 3), tint: w.tint.map((c) => c * 0.86), layer: 5.5 });
      }
    },
    update(dt) {
      for (let i = wounds.length - 1; i >= 0; i--) {
        const w = wounds[i];
        const S = w.S;
        w.t += dt;
        if (w.t >= S.time || !w.bone.parent) {
          wounds.splice(i, 1);
          continue;
        }
        const u = w.t / S.time;
        // It comes in beats, each weaker than the one before.
        const beat = 0.35 + 0.65 * Math.abs(Math.cos(Math.PI * u * S.beats)) ** 1.5;
        const press = (1 - u) ** 0.6 * beat;
        w.owed += dt * S.rate * press * w.hard;
        w.bone.updateWorldMatrix(true, false);
        P.copy(w.local).applyMatrix4(w.bone.matrixWorld);
        w.bone.getWorldQuaternion(q);
        const head = w.kind === 'head' || w.kind === 'headHit';
        if (head) {
          // Up out of the top of his head, along his own neck as he goes over, and never quite down.
          D.set(0, 1, 0).applyQuaternion(q).multiplyScalar(0.55).add(UP).normalize();
          D.addScaledVector(w.side, 0.1 * w.lean).normalize();
          P.addScaledVector(D, 0.05);
        } else D.copy(w.out).applyQuaternion(q).multiplyScalar(0.62).addScaledVector(w.side, 0.6 * w.lean).addScaledVector(UP, 0.42).normalize();
        while (w.owed >= 1) {
          w.owed -= 1;
          const v = new THREE.Vector3(r2(-1, 1), r2(-1, 1), r2(-1, 1)).normalize().multiplyScalar(S.spread * r2(0.3, 1)).add(D).normalize().multiplyScalar(S.speed * (0.45 + 0.55 * press) * r2(0.82, 1.12));
          const thick = rnd();
          const full = thick < 0.17; // one in six is a whole brush of it: they carry the jet, and the thin ones are its edge (Virgil, AD)
          const long = S.wide * r2(0.7, 1.15) * (full ? 2.1 : 1);
          const drop = thick > 0.62;
          // Born somewhere along this frame's bit of its way, so the jet is a string and not a row of beads.
          const p = P.clone().addScaledVector(v, r2(0, dt));
          paint.card(drop
            ? { cell: 'drop', p, v, g: 11, drag: 0.35, fly: true, w: long * 0.32, h: long * 0.12, life: 1.6, cut: () => 0.5, tint: w.tint.map((c) => c * r2(0.86, 1.1)), layer: 7, floor: w.floor, land: lands(w) }
            : { cell: 'stroke', p, v, g: 11, drag: 0.35, fly: true, w: long, h: long * (full ? r2(0.2, 0.27) : r2(0.13, 0.2)), life: 1.5, grow: (k) => Math.min(1.1, 0.4 + k * 9), cut: (k) => (k < 0.4 ? 0.5 : 0.5 + 0.45 * ((k - 0.4) / 0.6) ** 1.25), tint: w.tint.map((c) => c * r2(0.9, 1.1)), layer: 6.5, floor: w.floor, land: lands(w) });
        }
        if (head && rnd() < dt * 7 * press) {
          const m = r2(0.35, 0.6);
          paint.card({ cell: 'mist', p: P.clone().addScaledVector(D, r2(0.1, 0.5)), v: D.clone().multiplyScalar(r2(0.8, 2)), drag: 2.4, g: 0.8, w: m, h: m, roll: r2(0, 6.28), life: r2(0.5, 0.9), grow: (k) => 0.5 + 1.1 * k, alpha: (k) => 0.55 * Math.min(1, k * 10) * (1 - k), tint: w.tint, layer: 3 });
        }
      }
    },
    clear() {
      wounds.length = 0;
    },
    count: () => wounds.length,
  };
}
