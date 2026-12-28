// What hangs on a cable and carries men: the cart up to a town on a cliff (Robin, 2026-12-27: "Would be cool if you
// enter by going in on a cable cart up the mountain"), the ore bucket over a gorge. And the things one pulls: a brake,
// a bell's rope. Pure, as the rest of the rules; the numbers are Wade, GD's ("mine").
//
// A level says "lifts": [{
//   id, look: 'cart' | 'bucket' (the picture),
//   way: [[x, y, z], ...]   where the middle of its floor goes, from the end it starts at; between two towers the cable
//                           hangs through, `sag` metres where they stand 40 m apart
//   speed, fast             metres a second, and with the brake let off
//   wait                    seconds before it goes (and, with `back`, at each end)
//   back: true              it goes to and fro for ever; without it, it goes once
//   rail: true              a cart on rails (Robin, 2026-12-27: "Would be cool with a cart that goes into the mountain
//                           also"): it waits for its rider, who gets in with E and sits, looks and shoots; it runs by the
//                           slope, up to `fast`, and turns with the track. Its boxes are those of a cart that faces north
//   moored: true            it lies still until somebody casts it off (a pull's `go`), and only one who stands in it can
//   twin: <id>              it hangs on the same rope as another: when that goes up this comes down
//   boxes: [[x0, y0, z0, x1, y1, z1, mat, how]]   what it is made of, round the middle of its floor. how: 'see', 'air'
//                           (nobody climbs over it), 'gate' (open where it stops), 'hid' (felt, drawn another way)
// }]
// "pulls": [{ id, at: [x, z], y, on?: <lift> (at is then round the lift's middle), text, fast?: <lift>, slide?: <id>, seat?: <rail cart>, go?: <moored one>,
//          opens?: [door ids that spring open], stick?: [x, y, z] (a charge there whose fuse it lights), sound?, again?,
//          needs?: <another pull that comes first>, without?: what it says until then,
//          stand?: [w, n, e, s] (a bolt: he has it only from there), look?: 'lever', face? }]
//
// Who stands on it goes with it: the player and the outlaws. Events pushed: ride { id, what: 'in' | 'go' | 'stop' | 'tower' | 'fast',
// x, y, z }, pulled { id, x, y, z }.

import { raycast } from './collide.js';

const E = 1e-6;

/** The way as short straight pieces, with how far along each begins: [{ x, y, z, k }], and where its towers are (a track has none). */
export function wayOf(points, sag = 0, rail = false) {
  const out = [{ x: points[0][0], y: points[0][1], z: points[0][2], k: 0 }];
  const towers = [];
  for (let i = 1; i < points.length; i++) {
    const [ax, ay, az] = points[i - 1];
    const [bx, by, bz] = points[i];
    const n = sag > 0 ? 12 : 1;
    const deep = sag * (Math.hypot(bx - ax, bz - az) / 40) ** 2;
    for (let j = 1; j <= n; j++) {
      const t = j / n;
      const p = { x: ax + (bx - ax) * t, y: ay + (by - ay) * t - deep * 4 * t * (1 - t), z: az + (bz - az) * t };
      const q = out[out.length - 1];
      out.push({ ...p, k: q.k + Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) });
    }
    if (i < points.length - 1 && !rail) towers.push(out[out.length - 1].k);
  }
  return { points: out, length: out[out.length - 1].k, towers };
}

/** Where the floor's middle is, `k` metres along. */
export function placeOn(way, k, out = {}) {
  const list = way.points;
  const c = Math.max(0, Math.min(way.length, k));
  let i = 1;
  while (i < list.length - 1 && list[i].k < c) i += 1;
  const a = list[i - 1];
  const b = list[i];
  const t = (c - a.k) / Math.max(E, b.k - a.k);
  out.x = a.x + (b.x - a.x) * t;
  out.y = a.y + (b.y - a.y) * t;
  out.z = a.z + (b.z - a.z) * t;
  return out;
}

/** Which way a cart on rails faces, `k` metres along (as a man looks), and how much it falls there (metres a metre). */
export function facing(way, k) {
  const a = placeOn(way, Math.max(0, Math.min(way.length - 0.8, k - 0.4)), {});
  const b = placeOn(way, Math.max(0.8, Math.min(way.length, k + 0.4)), {});
  return { yaw: Math.atan2(a.x - b.x, a.z - b.z), fall: (a.y - b.y) / Math.max(E, Math.hypot(b.x - a.x, b.z - a.z)) };
}
/** The short way round from one heading to another. */
const turned = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

export function makeLifts(level) {
  const lifts = level.lifts.map((L) => {
    const at = placeOn(L.wayOf, L.twin ? L.wayOf.length : 0);
    const l = { id: L.id, def: L, k: 0, v: 0, dir: 1, wait: L.rail || L.moored ? Infinity : L.wait, yaw: L.rail ? facing(L.wayOf, 0).yaw : 0, fall: 0, pyaw: 0, pfall: 0, moving: false, over: false, quick: false, x: at.x, y: at.y, z: at.z, px: at.x, py: at.y, pz: at.z, boxes: [] };
    l.boxes = L.boxes.map((b, i) => ({ id: `${L.id}-${i}`, lift: L.id, mat: b.mat, see: b.see, gate: b.gate, solid: !b.gate || shut(l), rel: b, x0: 0, y0: 0, z0: 0, x1: 0, y1: 0, z1: 0 }));
    l.pyaw = l.yaw;
    set(l);
    return l;
  });
  return lifts;
}

/** Its gate: shut while it moves, and before a cart that goes only once has gone. */
const shut = (l) => l.moving || (!l.def.back && !l.over && !l.def.moored);

function set(l) {
  // On rails: the boxes stand by the nearest quarter of a turn.
  const q = l.def.rail ? ((Math.round(l.yaw / (Math.PI / 2)) % 4) + 4) % 4 : 0;
  for (const b of l.boxes) {
    const s = b.rel;
    const r = q === 0 ? s : q === 1 ? { ...s, x0: s.z0, x1: s.z1, z0: -s.x1, z1: -s.x0 } : q === 2 ? { ...s, x0: -s.x1, x1: -s.x0, z0: -s.z1, z1: -s.z0 } : { ...s, x0: -s.z1, x1: -s.z0, z0: s.x0, z1: s.x1 };
    b.x0 = l.x + r.x0;
    b.x1 = l.x + r.x1;
    b.y0 = l.y + r.y0;
    b.y1 = l.y + r.y1;
    b.z0 = l.z + r.z0;
    b.z1 = l.z + r.z1;
  }
}

/** Does this body stand in it? */
export function rides(l, b) {
  const [x0, z0, x1, z1] = l.def.floor;
  return b.x > l.x + x0 - 0.05 && b.x < l.x + x1 + 0.05 && b.z > l.z + z0 - 0.05 && b.z < l.z + z1 + 0.05 && b.y > l.y - 0.35 && b.y < l.y + 2.4;
}

/** The lift the player stands in while it is under way, or null. */
export const riding = (g) => g.lifts.find((l) => l.def.rail ? g.player.seat === l.id : (l.moving || (l.wait > 0 && !l.over && l.k < 1)) && rides(l, g.player)) ?? null;

/** After every body has taken its own step: the lifts move on, and who stands in one is carried. */
export function stepLifts(g, dt, events) {
  for (const l of g.lifts) {
    if (l.def.twin) continue;
    const D = l.def;
    const before = l.k;
    if (!l.over && !l.moving) {
      l.wait -= dt;
      if (l.wait <= 0) {
        l.moving = true;
        events.push({ type: 'ride', id: l.id, what: 'go', x: l.x, y: l.y, z: l.z });
      }
    }
    if (l.moving) {
      const left = l.dir > 0 ? D.wayOf.length - l.k : l.k;
      if (D.rail) {
        // The slope draws it, the rails hold it back, and before the end the brake bites.
        l.v += (9 * l.fall - 0.03 * l.v * l.v) * dt;
        l.v = Math.min(Math.max(l.v, Math.min(D.speed, l.v + 1.6 * dt)), D.fast, Math.sqrt(2 * 2.6 * left) + 0.15);
      } else {
        const top = l.quick ? D.fast : D.speed;
        // It gathers way, and runs in slowly at its end.
        const want = Math.min(top, Math.sqrt(2 * 1.1 * left) + 0.12);
        l.v += Math.max(-4 * dt, Math.min(1.4 * dt, want - l.v));
      }
      l.k += l.dir * Math.min(left, l.v * dt);
      for (const t of D.wayOf.towers) if ((before - t) * (l.k - t) < 0) events.push({ type: 'ride', id: l.id, what: 'tower', x: l.x, y: l.y, z: l.z });
      if (left - l.v * dt <= 0.002) {
        l.k = l.dir > 0 ? D.wayOf.length : 0;
        l.v = 0;
        l.moving = false;
        if (D.back) {
          l.dir = -l.dir;
          l.wait = D.wait;
        } else l.over = true;
        events.push({ type: 'ride', id: l.id, what: 'stop', x: l.x, y: l.y, z: l.z });
      }
    }
    carry(g, l, l.k, dt, events);
    for (const o of g.lifts) {
      if (o.def.twin !== l.id) continue;
      o.moving = l.moving;
      o.over = l.over;
      carry(g, o, o.def.wayOf.length * (1 - l.k / D.wayOf.length));
    }
  }
}

const AT = { x: 0, y: 0, z: 0 };

/** He gets in: from now on he sits in it, and in a moment it goes. */
export function sit(g, id, events) {
  const l = g.lifts.find((o) => o.id === id);
  const p = g.player;
  p.seat = id;
  p.seatOff = [p.x - l.x, p.y - l.y, p.z - l.z];
  p.seatTurn = turned(p.yaw, l.yaw); // and turns to the front
  p.vx = p.vy = p.vz = 0;
  l.wait = 0.9;
  events.push({ type: 'ride', id, what: 'in', x: l.x, y: l.y, z: l.z });
}

/** The rope is off: in a moment it goes. */
export function castOff(g, id) {
  const l = g.lifts.find((o) => o.id === id);
  if (l.wait === Infinity) l.wait = 0.8;
}

/** Keeps the rider in his seat, his look turning with the track; at the end he stands up. */
function hold(g, l, by, dt, events) {
  const p = g.player;
  if (p.seat !== l.id) return;
  const o = p.seatOff;
  const k = Math.exp(-dt * 8);
  for (let i = 0; i < 3; i++) o[i] *= k;
  p.x = l.x + o[0];
  p.y = l.y + o[1];
  p.z = l.z + o[2];
  const front = p.seatTurn * (1 - k);
  p.seatTurn -= front;
  if (p.alive && Math.abs(by + front) > 1e-5) {
    p.yaw += by + front;
    events.push({ type: 'turned', by: by + front });
  }
  if (!l.over) return;
  p.seat = null;
  p.y = l.y + 0.002;
}

function carry(g, l, k, dt = 0, events = null) {
  placeOn(l.def.wayOf, k, AT);
  const [dx, dy, dz] = [AT.x - l.x, AT.y - l.y, AT.z - l.z];
  l.px = l.x;
  l.py = l.y;
  l.pz = l.z;
  for (const b of l.boxes) if (b.gate) b.solid = shut(l);
  if (l.def.rail) {
    const f = facing(l.def.wayOf, k);
    const by = turned(l.yaw, f.yaw);
    l.pyaw = l.yaw;
    l.pfall = l.fall;
    l.yaw += by;
    l.fall = f.fall;
    l.x = AT.x;
    l.y = AT.y;
    l.z = AT.z;
    set(l);
    hold(g, l, by, dt, events);
    return;
  }
  if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) < 1e-9) return;
  const go = (b) => {
    b.x += dx;
    b.y += dy;
    b.z += dz;
  };
  if (rides(l, g.player)) go(g.player);
  for (const e of g.enemies) {
    if (!rides(l, e)) continue;
    go(e);
    e.homeX += dx;
    e.homeY += dy;
    e.homeZ += dz;
  }
  for (const p of g.pickups) if (!p.taken && rides(l, p)) go(p);
  l.x = AT.x;
  l.y = AT.y;
  l.z = AT.z;
  set(l);
}

/** Where a thing to pull is now. */
export function pullAt(g, q) {
  const l = q.on ? g.lifts.find((o) => o.id === q.on) : null;
  return l ? [l.x + q.x, l.y + q.y, l.z + q.z] : [q.x, q.y, q.z];
}

/** The thing to pull that he stands at and looks at, or null. `dir`: the way he looks. */
export function pullSeen(g, dir) {
  const p = g.player;
  for (const q of g.pulls) {
    if ((q.done && !q.again) || (q.seat && p.seat)) continue;
    if (q.stand && !(p.x > q.stand[0] && p.x < q.stand[2] && p.z > q.stand[1] && p.z < q.stand[3])) continue; // a bolt, from its own side
    if (q.go && !rides(g.lifts.find((o) => o.id === q.go), p)) continue; // from within it
    if (q.fast) {
      const l = g.lifts.find((o) => o.id === q.fast);
      if (!l || !l.moving || l.quick) continue;
    }
    const [x, y, z] = pullAt(g, q);
    const [dx, dy, dz] = [x - p.x, y - p.y - p.eye, z - p.z];
    const d = Math.hypot(dx, dy, dz);
    if (d >= 2.5 || (dx * dir[0] + dy * dir[1] + dz * dir[2]) / (d || 1) <= 0.72) continue;
    // Not through a wall or a shut door (the church's bell was rung from the street, 2026-12-28). What hangs on a cart is had over its side.
    const hit = q.on || d < 0.5 ? null : raycast(g.world, p.x, p.y + p.eye, p.z, dx / d, dy / d, dz / d, d);
    if (!hit || hit.t > d - 0.45) return q;
  }
  return null;
}
