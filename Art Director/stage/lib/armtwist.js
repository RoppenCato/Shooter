// Two hands on a round shaft do not stand still on it: as the thing is swung they turn about it, so that no wrist has to
// bend further than it can. Here that turn is found for a whole clip at once: at every sixtieth of a second each turn is
// weighed (how far the wrist bends, how the forearm lies), and the smoothest way through the easy ones is taken. A clip
// begins and ends in the turn of the hold.
//   def.turns = ['R', 'L']      these hands may turn about the line x = 0, y = 0 of the thing
// Virgil, AD, 2026-12-30.
import * as THREE from 'three';
import { bendOf, elbowFor, shoulderOf, frameOf } from './armbend.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), STEP = 10, N = 36, FPS = 60, DEG = Math.PI / 180;
const wrap = (a) => ((a + 540) % 360) - 180;
/** A hand's place turned about the shaft by so many degrees. */
export function turnAbout(rig, a, deg) {
  const m = new THREE.Matrix4().copy(rig.root.matrixWorld).invert().multiply(rig.gun.matrixWorld), o = V().setFromMatrixPosition(m), w = V().setFromMatrixColumn(m, 2).normalize(), q = new THREE.Quaternion().setFromAxisAngle(w, deg * DEG);
  a.p.sub(o).applyQuaternion(q).add(o); a.q.premultiply(q); return a;
}
export function turnAt(rig, side, name, t) { const T = rig.turnsOf?.[name]?.[side]; if (!T) return 0; const x = Math.min(T.length - 1, Math.max(0, t * FPS)), i = Math.min(T.length - 2, Math.floor(x)); return T.length < 2 ? T[0] : T[i] + (T[i + 1] - T[i]) * (x - i); }

/** pose(name, t): poses the rig without any turn. Fills rig.turnsOf[name]. */
export function findTurns(rig, name, pose) {
  const { def, root } = rig, sides = def.turns, clip = def.clips[name]; rig.turnsOf ??= {}; rig.turnsOf[name] = null; // null: no turn while we look
  const up = root.parent; root.parent = null; root.updateWorldMatrix(false, true); const frame = frameOf(def.rest, root);
  const weigh = (side) => { const h = rig.hands[side], p0 = h.position.clone(), q0 = h.quaternion.clone(), S = root.localToWorld(shoulderOf(def.rest, side === 'L' ? def.lead ?? 0.1 : def.leadR ?? 0, side).add(V(...rig.lastS[side === 'L' ? 'elbL' : 'elbR']))), out = [];
    for (let i = 0; i < N; i++) { const deg = wrap(i * STEP), a = turnAbout(rig, { p: p0.clone(), q: q0.clone() }, deg); h.position.copy(a.p); h.quaternion.copy(a.q); h.updateWorldMatrix(true, true); const e = elbowFor(h, S, { frame }), b = bendOf(h, e, e.shoulder), off = Math.max(0, -5 - b.turn, b.turn - 170) / 35; out.push(b.much ** 2 + off ** 2 + (e.swing / 90) ** 2 * 0.3 + (deg / 90) ** 2 * 0.25); }
    h.position.copy(p0); h.quaternion.copy(q0); return out; };
  if (def.holdTurn) rig.holdTurn ??= Object.fromEntries(sides.map((s) => [s, Math.round(def.holdTurn[s] / STEP + N) % N])); // the file says how the hold stands
  if (rig.holdTurn === undefined) { pose('idle', 0); rig.holdTurn = Object.fromEntries(sides.map((s) => { const w = weigh(s); return [s, w.indexOf(Math.min(...w))]; })); }
  const M = clip.loop ? 1 : Math.max(2, Math.round(clip.len * FPS) + 1), rows = Object.fromEntries(sides.map((s) => [s, []]));
  if (M > 1) for (let k = 0; k < M; k++) { pose(name, Math.min(clip.len, k / FPS)); for (const s of sides) rows[s].push(weigh(s)); }
  const T = {};
  for (const s of sides) {
    const home = rig.holdTurn[s]; if (M === 1) { T[s] = [wrap(home * STEP), wrap(home * STEP)]; continue; }
    const free = def.freeStart?.includes(name); let cost = Array.from({ length: N }, (_, i) => (free || i === home ? 0 : 1e9)); const from = [];
    for (let k = 1; k < M; k++) { const next = [], f = []; for (let i = 0; i < N; i++) { let best = 1e18, at = 0; for (let d = -4; d <= 4; d++) { const j = (i + d + N) % N, c = cost[j] + 0.12 * d * d; if (c < best) { best = c; at = d; } } next.push(best + rows[s][k][i]); f.push(at); } cost = next; from.push(f); }
    let i = home; const way = [0]; for (let k = M - 2; k >= 0; k--) { const d = from[k][i]; way.unshift(way[0] + d); i = (i + d + N) % N; } // counted back from the end, so it never jumps a whole turn
    const end = wrap(home * STEP), line = way.map((d) => end + d * STEP), pinned = (k) => (k <= 0 && !free ? line[0] : line[Math.min(M - 1, Math.max(0, k))]);
    let soft = line; for (let n = 0; n < 3; n++) { const was = soft; soft = was.map((v, k) => (k === M - 1 || (k === 0 && !free) ? v : (was[Math.max(0, k - 1)] + 2 * v + was[k + 1]) / 4)); }
    void pinned; T[s] = soft;
  }
  root.parent = up; root.updateWorldMatrix(true, true); rig.turnsOf[name] = T; rig.weighed = { ...rig.weighed, [name]: rows };
}
