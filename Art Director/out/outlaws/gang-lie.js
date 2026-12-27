// Where a dead man comes to lie. Before he falls, he looks: does the fall he would take end on even ground, clear of walls?
// If not, he turns or staggers a little so that it does, or lies along the slope of a stair. And a man struck near a high
// edge, a roof's or a balcony's, goes over it and down to the street.
// All it asks of the game is ground(x, y, z): the height of what lies under a place, or null. Inside a wall that gives the
// place itself, and so the walls are found too.
// Virgil, AD, 2026-12-24.
import * as THREE from 'three';
import { V, DEG, TAU, clamp, smooth } from './gang-frame.js';
import { standing, turned } from './gang-rig.js';
import { makeMotion, FALLS } from './gang-motion.js';

const SEE = 0.9, HIGH = 1.2; // how high over his feet he looks down from; from this drop on he goes over
const rests = {};
/** The places of a man who has come to lie: head, chest, hips, knees, feet, as [x, z] from where he stood, facing +z. */
function rest(how, side) {
  const key = how + side; if (rests[key]) return rests[key];
  const mv = makeMotion({ seed: 'rest' }); mv.step(1 / 60, {}); mv.die({ how, side }); let p = null; for (let i = 0; i < 90; i++) p = mv.step(1 / 60, {});
  const F = turned(standing(p), p.spin ?? 0).F, at = (f) => [f.o.x, f.o.z], mid = (a, b, w) => [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w], hips = at(F.hips), chest = at(F.chest), head = at(F.head);
  return (rests[key] = [mid(chest, head, 1.35), chest, hips, mid(hips, at(F.footL), 0.5), mid(hips, at(F.footR), 0.5), at(F.footL), at(F.footR)]);
}
const place = ([x, z], yaw, k) => { const s = Math.sin(yaw), c = Math.cos(yaw); return [(x * c + z * s) * k, (z * c - x * s) * k]; };

/** The even or sloping floor that fits these points best: { a, b, c } for height = a + b x + c z, and how badly it fits. */
function floorOf(pts) {
  const n = pts.length; let sx = 0, sz = 0, sh = 0; for (const p of pts) { sx += p[0]; sz += p[1]; sh += p[2]; } sx /= n; sz /= n; sh /= n;
  let xx = 0, zz = 0, xz = 0, xh = 0, zh = 0; for (const [x, z, h] of pts) { const u = x - sx, w = z - sz, d = h - sh; xx += u * u; zz += w * w; xz += u * w; xh += u * d; zh += w * d; }
  const e = 0.02 * (xx + zz), det = (xx + e) * (zz + e) - xz * xz, b = (xh * (zz + e) - zh * xz) / det, c = (zh * (xx + e) - xh * xz) / det, a = sh - b * sx - c * sz; let up = 0, off = 0;
  for (const [x, z, h] of pts) { const d = h - (a + b * x + c * z); up = Math.max(up, d); off = Math.max(off, Math.abs(d)); }
  return { a: a + up * 0.6, b, c, off, tilt: Math.atan(Math.hypot(b, c)) / DEG };
}

/**
 * how, side: the fall he would take; at: where he stands [x, y, z]; yaw: which way he faces (0: +z); tall: his scale;
 * drift: how far his own speed carries him [x, z], his own way round; others: the falls he may take instead; R: his luck.
 * Gives { how, side, turn (degrees), push [x, z], tilt (or null), rise, over (or null), down }.
 */
export function wayDown({ how, side, at, yaw, tall, drift = [0, 0], others = [], ground, R = Math.random, mayGo = true }) {
  const plain = { how, side, turn: 0, push: [0, 0], tilt: null, rise: 0, over: null, down: FALLS[how].down }; if (!ground) return plain;
  const [px, py, pz] = at, WALL = 99, seen = new Map();
  const g = (x, z) => { const k = Math.round(x * 12) + ',' + Math.round(z * 12); let h = seen.get(k); if (h === undefined) { const y = ground(px + x, py + SEE, pz + z); h = y === null || y === undefined || y > py + SEE - 0.02 ? WALL : y - py; seen.set(k, h); } return h; };
  const open = (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.14); for (let i = 1; i <= n; i++) if (g(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n) === WALL) return false; return true; };
  const feet = g(0, 0) === WALL ? 0 : g(0, 0);
  function judge(h, sd, turn, push) {
    const f = yaw + turn * DEG, d = place(drift, yaw, tall), ox = push[0] + d[0], oz = push[1] + d[1], body = rest(h, sd).map((p) => { const [x, z] = place(p, f, tall); return [x + ox, z + oz]; });
    let cost = 0.007 * Math.abs(turn) + 0.4 * Math.hypot(...push) + (h === how ? 0 : 0.25); if (push[0] || push[1]) if (!open(0, 0, push[0], push[1])) cost += 3;
    const pts = []; for (const i of [0, 5, 6]) if (!open(push[0], push[1], body[i][0], body[i][1])) cost += 2.5;
    for (const [x, z] of body) { const y = g(x, z); if (y === WALL) cost += 1; else pts.push([x - ox, z - oz, y]); }
    if (pts.length < 3) return { cost: cost + 9, how: h, side: sd, turn, push }; const fl = floorOf(pts); cost += 7 * Math.max(0, fl.off - 0.05) + 0.014 * Math.max(0, fl.tilt - 2) + (fl.tilt > 40 ? 5 : 0) + 0.8 * Math.max(0, Math.abs(fl.a - feet) - 0.12);
    return { cost, how: h, side: sd, turn, push, fl };
  }
  let best = judge(how, side, 0, [0, 0]); const fine = best.cost < 0.2;
  if (mayGo) { const o = edge(fine); if (o) return o; }
  if (!fine) {
    const all = [best]; for (const h of [how, ...others]) for (const turn of [0, 30, -30, 60, -60, 90, -90, 130, -130, 180]) if (h !== how || turn) all.push(judge(h, side, turn, [0, 0]));
    all.sort((a, b) => a.cost - b.cost); best = all[0];
    if (best.cost > 0.45) for (const c of all.slice(0, 6)) for (const r of [0.35, 0.7]) for (let i = 0; i < 8; i++) { const w = (i * TAU) / 8, n = judge(c.how, c.side, c.turn, [Math.sin(w) * r, Math.cos(w) * r]); if (n.cost < best.cost) best = n; }
  }
  if (!best.fl) return plain; const { a, b, c, off, tilt } = best.fl, even = tilt < 1.2 && off < 0.03;
  return { how: best.how, side: best.side, turn: best.turn, push: best.push, tilt: even ? null : new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(-b, 1, -c).normalize()), rise: Math.abs(a) < 0.015 ? 0 : a, over: null, down: FALLS[best.how].down, cost: best.cost };

  /** Is there a high edge by him, with an even place to land under it? */
  function edge(fine) {
    let pick = null;
    for (let i = 0; i < 16; i++) {
      const w = yaw + (i * TAU) / 16, sx = Math.sin(w), sz = Math.cos(w); let d = 0, found = 0; while (d < 1.05) { d += 0.1; const h = g(sx * d, sz * d); if (h === WALL) break; if (h < feet - HIGH) { found = d; break; } } if (!found) continue;
      const off = Math.atan2(Math.sin(w - yaw), Math.cos(w - yaw)) / DEG, back = Math.abs(off) > 112, kind = back ? 'back' : 'over', turn = back ? off - Math.sign(off) * 180 : off, near = found - 0.05;
      const worth = near + Math.abs(turn) / 130 + (back ? 0.35 : 0); if (pick && worth >= pick.worth) continue;
      for (const more of back ? [0.55, 0.9, 1.3, 1.8] : [0.5, 0.85, 1.25, 1.7]) { // how far out he lands
        const out = near + more, f = yaw + turn * DEG, hs = rest(kind, side).map((p) => { const [x, z] = place(p, f, tall), y = ground(px + sx * out + x, py - 0.15, pz + sz * out + z); return y === null || y === undefined ? 99 : y - py; }), lo = Math.min(...hs), hi = Math.max(...hs);
        if (hi - lo > 0.16 || hi > feet - HIGH) continue;
        const air = FALLS[kind].air, drop = -hi, t = (-0.9 + Math.sqrt(0.81 + 19.6 * drop)) / 9.8; pick = { worth, how: kind, side, turn, push: [0, 0], tilt: null, rise: 0, down: air + t, over: { way: [sx, sz], stagger: Math.max(-0.12, near - (back ? 0.15 : 0.3)), out, drop, air, t } }; break;
      }
    }
    return pick && (!fine || (pick.over.stagger < 0.5 && R() < 0.85)) ? pick : null;
  }
}

/** How the ground lies under a man who is down but not dead: { tilt, rise } or null. What is far under him or over him does not count. */
export function lieOf({ how, side, at, yaw, tall, ground }) {
  if (!ground) return null; const [px, py, pz] = at, pts = []; for (const p of rest(how, side)) { const [x, z] = place(p, yaw, tall), y = ground(px + x, py + SEE, pz + z); if (y !== null && y !== undefined && Math.abs(y - py) < 0.6) pts.push([x, z, y - py]); }
  if (pts.length < 4) return null; const { a, b, c, tilt } = floorOf(pts); return tilt > 38 ? null : { tilt: new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(-b, 1, -c).normalize()), rise: clamp(a, -0.3, 0.3) };
}

/** Where the man's own place is at a moment of his fall: root's position and turn, from where he stood. */
export function follow(plan, t, from, yaw, root, q = new THREE.Quaternion()) {
  const w = smooth(t, 0.06, Math.min(plan.down, plan.over ? plan.over.air : 9) * 0.95), o = plan.over; let x = plan.push[0] * w, y = 0, z = plan.push[1] * w; root.quaternion.setFromAxisAngle(V(0, 1, 0), yaw + plan.turn * DEG * w);
  if (o) { const u = clamp(t - o.air, 0, o.t), s = o.stagger * smooth(t, 0.08, o.air) + ((o.out - o.stagger) * u) / o.t; x += o.way[0] * s; z += o.way[1] * s; y = -(u >= o.t ? o.drop : Math.min(o.drop, 0.9 * u + 4.9 * u * u)); }
  else { const s = smooth(t, plan.down * 0.35, plan.down); y = plan.rise * s; if (plan.tilt) root.quaternion.premultiply(q.identity().slerp(plan.tilt, s)); }
  root.position.set(from.x + x, from.y + y, from.z + z);
}
