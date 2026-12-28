// Where the line in the corner of the screen sends him, and the walk there (Robin, 2026-12-28, of the town in the snow: "It was
// confusing and hard to know where to go."). The form and the numbers are "mine". The screen draws one gold mark from it
// (src/ui/waymark.js); nothing in the game's rules reads it.
//
// The target comes from the part's own "done" (src/sim/parts.js), so a level says nothing twice: the man who carries the key, the
// key where it lies, the door, the rope, the place. A part may say otherwise with "way": a list of ends in the same form,
// taken in their order, the first that is not done yet (first the brake of the cart, then the town). Once the wanted man is
// all that is left he is the target. The gold stars never are: they have their riddles.
//
// The walk is looked up in a table: how far every standing place of the level lies from the target, walked out from there
// a piece at a step so that no frame waits for it. From any place the way on is the neighbour that lies nearer.

import { standAt, nearestOpen } from './nav.js';
import { clearLine } from './collide.js';
import { isDone } from './parts.js';
import { goalDown } from './game.js';
import { pullAt } from './lifts.js';

const PER_STEP = 5000; // standing places walked out from in one step
const AGAIN = 6; // seconds after which the table is made anew: doors open, crates move
const MOVED = 2.5; // metres a man may walk before it is made anew for him
const FAR = 0x7fffffff;
const DC = [-1, 0, 1, -1, 1, -1, 0, 1];
const DR = [-1, -1, -1, 0, 0, 1, 1, 1];

/** Every standing place in a rectangle (and between two heights). */
export function placesIn(nav, [x0, z0, x1, z1, y0 = -Infinity, y1 = Infinity]) {
  const out = [];
  const c0 = Math.max(0, Math.floor((x0 - nav.x0) / nav.cell));
  const c1 = Math.min(nav.cols - 1, Math.floor((x1 - nav.x0) / nav.cell));
  const r0 = Math.max(0, Math.floor((z0 - nav.z0) / nav.cell));
  const r1 = Math.min(nav.rows - 1, Math.floor((z1 - nav.z0) / nav.cell));
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) for (let j = nav.first[r * nav.cols + c]; j < nav.first[r * nav.cols + c + 1]; j++) if (!nav.blocked[j] && nav.y[j] >= y0 && nav.y[j] <= y1) out.push(j);
  return out;
}

const spot = (id, x, y, z, high = 1.2) => ({ id, x, y, z, high });

/** One end of a part as a place in the world, or null: { id, x, y (of the floor), z, high (the mark over the floor) }, or { id, rect }. */
function placeOf(g, d) {
  if (d.key || d.has) {
    const kind = d.key ? `key-${d.key}` : `weapon-${d.has}`;
    const lies = g.pickups.find((p) => p.kind === kind && !p.taken && !p.hidden);
    if (lies) return spot(lies.id, lies.x, lies.y, lies.z, 0.5);
    const man = g.enemies.find((e) => e.alive && e.carries === kind);
    return man ? { ...spot(man.id, man.x, man.y, man.z, 2.1), man } : null;
  }
  if (d.down) {
    const man = g.enemies.find((e) => e.id === d.down && e.alive);
    return man ? { ...spot(man.id, man.x, man.y, man.z, 2.1), man } : null;
  }
  if (d.pull) {
    const q = g.pulls.find((o) => o.id === d.pull && (!o.done || o.again));
    if (!q) return null;
    const [x, y, z] = pullAt(g, q);
    return spot(q.id, x, y - 1.35, z, 1.35);
  }
  if (d.open) {
    const o = g.doors.find((q) => q.id === d.open);
    if (!o?.locked) return null;
    // What opens it comes first: the key he has not got, the lever.
    const rope = g.pulls.find((q) => q.opens?.includes(o.id) && !q.done);
    if (rope) return placeOf(g, { pull: rope.id });
    if (!o.fall && !g.keys[o.locked]) return placeOf(g, { key: o.locked });
    return { ...spot(o.id, o.cx, o.y0, o.cz, 1.3), door: o };
  }
  return d.at ? { id: `at${d.at.join()}`, rect: d.at } : null;
}

const kindOf = (d) => Object.keys(d)[0];

/** Where he is to go now: a list of places, any one of which does, or null. */
export function targets(g) {
  if (g.level.goal.type === 'home' || g.status !== 'playing' || goalDown(g)) return null;
  // Once the wanted man fights him, there is nothing else to look for, whatever the line in the corner still says.
  const chief = g.level.goal.enemy ? g.enemies.find((e) => e.id === g.level.goal.enemy) : null;
  if (chief?.alive && chief.hid && !chief.later) return null; // that he must find out himself
  if (chief?.alive && chief.state === 'combat') return [placeOf(g, { down: chief.id })];
  const part = g.level.parts[g.part];
  let ends;
  if (part?.way) {
    const next = part.way.find((d) => !isDone(g, d));
    ends = next ? [next] : [part.done].flat();
  } else if (part) {
    ends = [part.done].flat();
    ends = ends.filter((d) => kindOf(d) === kindOf(ends[0])); // the others are ways he may find himself
  } else ends = g.level.goal.enemy ? [{ down: g.level.goal.enemy }] : [];
  const out = ends.map((d) => placeOf(g, d)).filter(Boolean);
  return out.length ? out : null;
}

/** The standing places a target is walked to. */
function seeds(nav, t) {
  if (t.rect) return placesIn(nav, t.rect);
  if (t.door) {
    const d = t.door;
    const out = [];
    for (const q of [-1, 1]) for (const far of [0.8, 1.1, 1.4]) {
      const j = standAt(nav, d.cx + (d.alongX ? 0 : q * far), d.y0 + 0.1, d.cz + (d.alongX ? q * far : 0));
      if (j >= 0) {
        out.push(j);
        break;
      }
    }
    return out;
  }
  const j = nearestOpen(nav, t.x, t.y, t.z);
  return j < 0 ? [] : [j];
}

/** The mark's own memory, one for a game. */
export function makeWay() {
  return { id: null, at: null, table: null, work: null, age: 99, spot: null, lookT: 0 };
}

function begin(g, way, list) {
  const nav = g.nav;
  const far = way.spare?.length === nav.n ? way.spare : new Int32Array(nav.n);
  way.spare = null;
  far.fill(FAR);
  // Buckets by distance: a step costs 5, a step across a corner 7.
  const rings = Array.from({ length: 8 }, () => []);
  for (const t of list) for (const j of seeds(nav, t)) {
    far[j] = 0;
    rings[0].push(j);
  }
  // What he can open himself is no wall: a door whose key he has, a drift when he has the axe.
  const shut = nav.blocked.slice();
  for (const d of g.doors) if (d.locked && (g.keys[d.locked] || (d.fall === 'snow' && g.weapons.owned.axe))) for (const c of d.cells) shut[c] = 0;
  way.work = { far, rings, shut, d: 0, idle: 0 };
  way.age = 0;
}

/** Walks the table out by some places. True when it is whole. */
function spread(nav, w, most) {
  const { far, rings, shut } = w;
  let n = 0;
  while (w.idle < 8) {
    const ring = rings[w.d % 8];
    if (!ring.length) {
      w.d += 1;
      w.idle += 1;
      continue;
    }
    w.idle = 0;
    const i = ring.pop();
    if (far[i] !== w.d) continue;
    if (++n > most) {
      ring.push(i);
      return false;
    }
    for (let k = 0; k < 8; k++) {
      const j = nav.link[i * 8 + k];
      if (j < 0 || shut[j]) continue;
      if (DC[k] && DR[k]) {
        const a = nav.link[i * 8 + (DC[k] < 0 ? 3 : 4)];
        const b = nav.link[i * 8 + (DR[k] < 0 ? 1 : 6)];
        if (a < 0 || b < 0 || shut[a] || shut[b]) continue;
      }
      const cost = w.d + (DC[k] && DR[k] ? 7 : 5);
      if (cost < far[j]) {
        far[j] = cost;
        rings[cost % 8].push(j);
      }
    }
  }
  return true;
}

/** The place he stands at, or the nearest that has a way to the target. */
function under(nav, far, p) {
  const own = standAt(nav, p.x, p.y, p.z, 0.6);
  if (own >= 0 && far[own] < FAR) return own;
  let best = -1;
  let bestD = 5;
  const c = Math.floor((p.x - nav.x0) / nav.cell);
  const r = Math.floor((p.z - nav.z0) / nav.cell);
  for (let dr = -4; dr <= 4; dr++) for (let dc = -4; dc <= 4; dc++) {
    if (c + dc < 0 || r + dr < 0 || c + dc >= nav.cols || r + dr >= nav.rows) continue;
    const i = (r + dr) * nav.cols + c + dc;
    for (let j = nav.first[i]; j < nav.first[i + 1]; j++) {
      if (far[j] === FAR) continue;
      const d = Math.hypot(nav.px[j] - p.x, nav.pz[j] - p.z) + Math.abs(nav.y[j] - p.y) * 1.5;
      if (d < bestD) {
        bestD = d;
        best = j;
      }
    }
  }
  return best;
}

/** Could he walk straight at it? Seen past both his shoulders, or he would be sent into the corner of a wall. */
function open(g, x, y, z) {
  const p = g.player;
  const d = Math.hypot(x - p.x, z - p.z) || 1;
  const [sx, sz] = [(-(z - p.z) / d) * 0.42, ((x - p.x) / d) * 0.42];
  return clearLine(g.world, p.x + sx, p.y + p.eye, p.z + sz, x + sx, y, z + sz) && clearLine(g.world, p.x - sx, p.y + p.eye, p.z - sz, x - sx, y, z - sz);
}

/** From his place along the way: the farthest point he can see from here, and how far it still is. */
function ahead(g, far, list) {
  const nav = g.nav;
  const p = g.player;
  let i = under(nav, far, p);
  if (i < 0) return null;
  const left = (far[i] / 5) * nav.cell;
  const way = [i];
  while (far[i] > 0 && way.length < 90) {
    let next = i;
    for (let k = 0; k < 8; k++) {
      const j = nav.link[i * 8 + k];
      if (j >= 0 && far[j] < far[next]) next = j;
    }
    if (next === i) break;
    way.push((i = next));
  }
  const last = way[way.length - 1];
  if (far[last] === 0) {
    // The end of the walk is near: the thing itself, if he sees it.
    let end = null;
    let near = 4;
    for (const t of list) {
      const d = t.rect ? 0 : Math.hypot(t.x - nav.px[last], t.z - nav.pz[last]);
      if (d < near) {
        near = d;
        end = t.rect ? null : t;
      }
    }
    const [x, y, z] = end ? [end.x, end.y + end.high, end.z] : [nav.px[last], nav.y[last] + 1.3, nav.pz[last]];
    if (left < 6 || clearLine(g.world, p.x, p.y + p.eye, p.z, x, y, z)) return { x, y, z, left, end: true };
  }
  let see = 0;
  for (let k = way.length - 1; k > 0; k -= k > 24 ? 4 : 1) {
    const j = way[k];
    if (!open(g, nav.px[j], nav.y[j] + 1.3, nav.pz[j])) continue;
    see = k;
    break;
  }
  const j = way[Math.max(see, Math.min(2, way.length - 1))]; // at a corner, the next step round it
  return { x: nav.px[j], y: nav.y[j] + 1.3, z: nav.pz[j], left, end: false };
}

/**
 * One frame. Returns where the mark stands, { x, y, z, left (metres to walk, null where there is no way on foot), end (it is the
 * thing itself), man }, or null when there is nowhere to send him.
 */
export function stepWay(g, way, dt) {
  const list = targets(g);
  if (!list) {
    way.id = null;
    way.spot = way.table = way.work = null;
    return null;
  }
  const id = list.map((t) => t.id).join('|');
  const t0 = list[0];
  way.age += dt;
  const walked = way.at && t0.man ? Math.hypot(t0.x - way.at[0], t0.z - way.at[2]) + Math.abs(t0.y - way.at[1]) : 0;
  if (way.id !== id) {
    way.id = id;
    way.table = way.spot = null;
    way.work = null;
  }
  if (!way.work && (!way.table || way.age > AGAIN || walked > MOVED)) {
    begin(g, way, list);
    way.at = t0.man ? [t0.x, t0.y, t0.z] : null;
  }
  if (way.work && spread(g.nav, way.work, PER_STEP)) {
    way.spare = way.table;
    way.table = way.work.far;
    way.work = null;
    way.lookT = 0;
  }
  way.lookT -= dt;
  if (way.table && way.lookT <= 0) {
    way.lookT = 0.15;
    const s = ahead(g, way.table, list);
    // No way on foot (a cart to ride, a ladder, a lock in between): the thing itself, straight through all that is between.
    const [x, y, z] = t0.rect ? [(t0.rect[0] + t0.rect[2]) / 2, (t0.rect[4] ?? g.player.y - 1) + 2.3, (t0.rect[1] + t0.rect[3]) / 2] : [t0.x, t0.y + t0.high, t0.z];
    way.spot = s ?? { x, y, z, left: null, end: true };
    way.spot.man = t0.man?.id ?? null;
  }
  return way.spot;
}
