// The one door every level comes through. A level file says what stands where in plain words (buildings, things,
// outlaws, pickups); this turns it into the boxes the body and the bullet feel, checks it, fills in what was left
// out, and says in plain words what is wrong. Nothing else in the game reads a level file, and nothing in the
// game's code knows a level by name.

import { tidePlaces } from './flood.js';
import { makeWorld, blockedAt, gather, raycast } from './collide.js';
import { makeNav, cellOf, cloneNav, findPath, mark, standAt, nodeX, nodeZ } from './nav.js';
import { PROPS } from '../data/props.js';
import { ENEMIES, ENEMY_BODY } from '../data/enemies.js';
import { FIGHTS } from '../data/bosses.js';
import { PICKUPS } from '../data/pickups.js';
import { SKIES } from '../data/skies.js';
import { PLAYER } from '../data/player.js';
import { THINGS, PICKUP_REACH } from '../data/things.js';
import { HOUSES } from '../data/houses.js';
import { CARS } from '../data/cars.js';
import { GRAND } from '../data/grand.js';
import { LAKE } from '../data/lake.js';
import { HORSE } from '../data/horses.js';
import { SOLID, SOLID_MAT } from '../data/dressing.js';
import { landBoxes, landFaults, landFloor } from '../data/land.js';
import { PAPER } from '../data/paper.js';
import { sideOf, tentBoxes } from '../data/tents.js';
import { CIRCUS } from '../data/circus.js';
import { CLIFF } from '../data/cliff.js';
import { HOME } from '../data/home.js';
import { TOWN } from '../data/town.js';
import { MISSION } from '../data/mission.js';
import { MINE } from '../data/mine.js';
import { BIGSHOW } from '../data/bigshow.js';
import { SOULS } from '../data/souls.js';
import { LOWWATER } from '../data/lowwater.js';
import { CAMPS } from '../data/camps.js';
import { wayOf, placeOn } from './lifts.js';
import { FRIGHTS } from '../data/night.js';
import { HIGH } from './stars.js';
import { makeRng, next, range, hash } from './rand.js';

const WALL = 0.22;
const DOOR_H = 2.15;
const SIDES = ['n', 's', 'w', 'e'];
const YAW = { n: 0, w: 90, s: 180, e: 270 }; // the way a side looks, in degrees: 0 north, 90 west
/** Every plan a level may build to: Virgil, AD's houses, the cars of a train (src/data/cars.js), the hotel in the mountains and its small houses (src/data/grand.js). */
export const PLANS = { ...HOUSES, ...CARS, ...GRAND, ...LAKE, ...CIRCUS, ...CLIFF, ...HOME, ...TOWN, ...MISSION, ...BIGSHOW, ...MINE, ...SOULS, ...LOWWATER, ...CAMPS };

/**
 * How a house's own metres lie in the level: its plan has the front to the south; `front` turns it in quarter
 * turns. pt: a point; rect: a rectangle; alongX: does a wall that runs "along" x or z in the plan run along x in
 * the level; deg: what is added to an angle (0 north, 90 west).
 */
function frame(front, ax, az) {
  const k = front === 'e' ? 1 : front === 'n' ? 2 : front === 'w' ? 3 : 0;
  const pt = (x, z) => (k === 0 ? [ax + x, az + z] : k === 1 ? [ax + z, az - x] : k === 2 ? [ax - x, az - z] : [ax - z, az + x]);
  const rect = (x0, z0, x1, z1) => {
    const a = pt(x0, z0);
    const b = pt(x1, z1);
    return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
  };
  return { deg: k * 90, pt, rect, alongX: (along) => (along === 'x') === (k % 2 === 0) };
}

/** How deep a man may climb over a rail: a fall that hurts nobody much ("mine"; src/data/player.js, `fallHurtSpeed`). */
const LOW = 4.3;

/**
 * The air over a rail (`how: 'air'`) keeps a man from jumping off a high place by mistake. Where there is ground to land on a
 * floor lower, all along the rail, it is taken away, so that what looks alike is alike (Robin, 2026-12-28: "a bit buggy with
 * where i could jump or not ... i couldnt jump fences to reach lower areas"). Over a chasm, over water and on a train it stays.
 */
function openRails(boxes, nav) {
  const lands = (x, z, foot) => {
    const i = cellOf(nav, x, z);
    if (i < 0) return false;
    let top = -Infinity; // what he would land on: the highest standing place that is not over the rail's foot
    for (let j = nav.first[i]; j < nav.first[i + 1]; j++) if (nav.y[j] <= foot + 0.6) top = Math.max(top, nav.y[j]);
    return top >= foot - LOW;
  };
  for (const b of boxes) {
    if (!b.air || b.y1 - b.y0 > 0.9 || Math.min(b.x1 - b.x0, b.z1 - b.z0) > 0.4) continue;
    const rail = boxes.find((q) => !q.air && Math.abs(q.y1 - b.y0) < 0.12 && q.x0 < b.x1 && q.x1 > b.x0 && q.z0 < b.z1 && q.z1 > b.z0);
    if (!rail) continue;
    const foot = rail.y0;
    const ax = b.x1 - b.x0 > b.z1 - b.z0;
    const long = ax ? b.x1 - b.x0 : b.z1 - b.z0;
    const n = Math.max(1, Math.round(long / 0.5));
    let safe = true;
    for (let k = 0; k <= n && safe; k++) {
      const a = 0.15 + ((long - 0.3) * k) / n;
      for (const side of [-1, 1]) safe &&= [0.45, 0.7, 1, 1.3].some((far) => lands(ax ? b.x0 + a : (b.x0 + b.x1) / 2 + side * far, ax ? (b.z0 + b.z1) / 2 + side * far : b.z0 + a, foot));
    }
    if (safe) b.y0 = b.y1 = -999; // out of everybody's way
  }
}

/**
 * Returns { ok, errors, level }. `level` is null when the file cannot be played. `plans`: the plans its houses
 * and cars are built to (src/data/houses.js, src/data/cars.js).
 */
export function readLevel(data, plans = PLANS) {
  const errors = [];
  const say = (m) => errors.push(m);
  if (!data || typeof data !== 'object') return { ok: false, errors: ['The level is not a list of things: it is empty or of the wrong kind.'], level: null };
  const id = typeof data.id === 'string' && data.id ? data.id : null;
  if (!id) say('The level has no "id" (a short name without spaces).');
  const bounds = fourNumbers(data.bounds);
  if (!bounds || bounds[0] >= bounds[2] || bounds[1] >= bounds[3]) {
    say('The level needs "bounds": [west, north, east, south] in metres, west less than east and north less than south.');
    return { ok: false, errors, level: null };
  }
  const [bx0, bz0, bx1, bz1] = bounds;
  const sky = SKIES[data.sky] ? data.sky : 'golden';
  if (data.sky && !SKIES[data.sky]) say(`The sky "${data.sky}" does not exist; the kinds are ${Object.keys(SKIES).join(', ')}.`);

  const boxes = [];
  const add = (x0, y0, z0, x1, y1, z1, mat, extra) => {
    if (![x0, y0, z0, x1, y1, z1].every(Number.isFinite)) return say(`A box of "${mat}" has a size or a place that is not a number.`);
    boxes.push({ x0: Math.min(x0, x1), y0: Math.min(y0, y1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), y1: Math.max(y0, y1), z1: Math.max(z0, z1), mat, draw: true, ...extra });
  };
  // The ground under everything, and walls nobody sees round the edge, so nobody leaves the level.
  // Where the land climbs (src/data/land.js) those walls stand higher than any roof up there.
  const edge = data.land ? 140 : 40;
  add(bx0 - 300, -3, bz0 - 300, bx1 + 300, 0, bz1 + 300, 'ground', { draw: false });
  add(bx0 - 2, 0, bz0 - 2, bx0, edge, bz1 + 2, 'edge', { draw: false });
  add(bx1, 0, bz0 - 2, bx1 + 2, edge, bz1 + 2, 'edge', { draw: false });
  add(bx0 - 2, 0, bz0 - 2, bx1 + 2, edge, bz0, 'edge', { draw: false });
  add(bx0 - 2, 0, bz1, bx1 + 2, edge, bz1 + 2, 'edge', { draw: false });
  // Land that is not flat: a path that climbs, a mesa, rock (src/data/land.js). The picture draws it its own way.
  let land = null;
  if (data.land !== undefined) {
    const faults = landFaults(data.land);
    for (const f of faults) say(f);
    if (!faults.length) {
      land = data.land;
      for (const b of landBoxes(land)) add(b.x0, b.y0, b.z0, b.x1, b.y1, b.z1, b.mat, b.noStand ? { draw: false, land: true, noStand: true } : { draw: false, land: true });
    }
  }

  // The ground's own height at a place: 0 on flat land, the path's or the mesa's where the land climbs.
  const base = (x, z) => (land ? landFloor(land, x, z) ?? 0 : 0);

  const doors = [];
  const lights = [];
  const buildings = [];
  const props = [];
  const loose = []; // what can be handled: crates, barrels, bottles, the windows' glass, the carts
  const panes = [];
  const inside = (x, z) => x > bx0 && x < bx1 && z > bz0 && z < bz1;

  for (const [n, b] of (data.boxes ?? []).entries()) {
    const at = twoNumbers(b.at);
    const size = threeNumbers(b.size);
    if (!at || !size) {
      say(`Box number ${n + 1} needs "at": [x, z] and "size": [wide, high, deep].`);
      continue;
    }
    const y = num(b.y, 0);
    // "see": it stops a body and lets a ball and a look through; "hid": it is felt and nobody draws it.
    add(at[0] - size[0] / 2, y, at[1] - size[2] / 2, at[0] + size[0] / 2, y + size[1], at[1] + size[2] / 2, b.mat ?? 'planks', { ...(b.how === 'see' || b.how === 'rail' || b.how === 'air' ? { see: true } : {}), ...(b.how === 'rail' ? { rail: true, draw: false } : {}), ...(b.how === 'air' ? { air: true, draw: false } : {}), ...(b.how === 'hid' ? { draw: false } : {}), ...(b.how === 'paper' || b.how === 'veil' ? { paper: true, draw: b.how === 'paper' } : {}), ...(threeNumbers(b.tint) ? { tint: b.tint } : {}), ...(twoNumbers(b.tide) ? { tide: b.tide } : {}) });
  }

  for (const [n, s] of (data.stairs ?? []).entries()) {
    const at = twoNumbers(s.at);
    if (!at || !SIDES.includes(s.dir) || !(s.rise > 0) || !(s.run > 0)) {
      say(`Stair number ${n + 1} needs "at": [x, z] (its foot), "dir" (n, s, w or e: the way it climbs), "rise" and "run" in metres.`);
      continue;
    }
    const width = num(s.width, 1.2);
    const count = Math.max(1, Math.ceil(s.rise / 0.26));
    const tread = s.run / count;
    const y = num(s.y, 0);
    for (let i = 0; i < count; i++) {
      const a = i * tread;
      const b = (i + 1) * tread;
      const top = y + ((i + 1) * s.rise) / count;
      if (s.dir === 'n') add(at[0] - width / 2, y, at[1] - b, at[0] + width / 2, top, at[1] - a, s.mat ?? 'floor');
      else if (s.dir === 's') add(at[0] - width / 2, y, at[1] + a, at[0] + width / 2, top, at[1] + b, s.mat ?? 'floor');
      else if (s.dir === 'w') add(at[0] - b, y, at[1] - width / 2, at[0] - a, top, at[1] + width / 2, s.mat ?? 'floor');
      else add(at[0] + a, y, at[1] - width / 2, at[0] + b, top, at[1] + width / 2, s.mat ?? 'floor');
    }
  }

  const ids = new Set();
  for (const [n, raw] of (data.buildings ?? []).entries()) {
    const at = twoNumbers(raw.at);
    const size = twoNumbers(raw.size);
    const bid = raw.id ?? `building${n + 1}`;
    if (!at || !size || size[0] < 2 || size[1] < 2) {
      say(`The building "${bid}" needs "at": [x, z] (its middle) and "size": [wide, deep], each at least 2 metres.`);
      continue;
    }
    if (ids.has(bid)) say(`Two buildings are called "${bid}".`);
    ids.add(bid);
    const b = {
      id: bid,
      kind: raw.kind ?? 'wood',
      at,
      size,
      height: num(raw.height, 3.2),
      floor: num(raw.floor, raw.kind === 'adobe' || raw.kind === 'stone' ? 0 : 0.3),
      front: SIDES.includes(raw.front) ? raw.front : 's',
      falseFront: num(raw.falseFront, 0),
      porch: raw.porch ? { side: SIDES.includes(raw.porch.side) ? raw.porch.side : raw.front ?? 's', depth: num(raw.porch.depth, 2.2), roof: raw.porch.roof !== false } : null,
      doors: (raw.doors ?? []).map((d) => ({ side: d.side, offset: num(d.offset, 0), width: num(d.width, 1.2), locked: d.locked ?? null, open: !!d.open })),
      windows: (raw.windows ?? []).map((w) => ({ side: w.side, offset: num(w.offset, 0), width: num(w.width, 1.1), sill: num(w.sill, 0.95), top: num(w.top, 2.05) })),
      roof: raw.roof ?? 'flat',
      sign: raw.sign ?? null,
      lamp: raw.lamp !== false,
      wall: raw.kind === 'adobe' ? 'adobe' : raw.kind === 'stone' ? 'stone' : 'planks',
    };
    for (const o of [...b.doors, ...b.windows]) if (!SIDES.includes(o.side)) say(`A door or window of "${bid}" needs "side": n, s, w or e.`);
    expandBuilding(b, add, doors, lights, panes);
    buildings.push(b);
  }
  // The houses with rooms, each built to a plan and set down turned. Their boxes are the plan's own; the picture of
  // them is the plan's too once it is "drawn", and the game's plain boxes until then.
  const paper = { figures: [...(data.paper?.figures ?? [])], cards: [...(data.paper?.cards ?? [])], screens: [...(data.paper?.screens ?? [])], rounds: [...(data.paper?.rounds ?? [])] };
  const houses = [];
  const ladders = [];
  const frames = new Map();
  const posts = new Map();
  for (const [n, raw] of (data.houses ?? []).entries()) {
    const hid = raw.id ?? `house${n + 1}`;
    const plan = plans?.[raw.plan];
    const at = twoNumbers(raw.at);
    if (!plan) {
      say(`The house "${hid}" is built to the plan "${raw.plan}", which the game does not have; the plans are: ${Object.keys(plans ?? {}).join(', ') || 'none yet'}.`);
      continue;
    }
    if (!at) {
      say(`The house "${hid}" needs "at": [x, z] (its middle).`);
      continue;
    }
    if (ids.has(hid)) say(`Two buildings are called "${hid}".`);
    ids.add(hid);
    const front = SIDES.includes(raw.front) ? raw.front : 's';
    const f = frame(front, at[0], at[1]);
    // A house on high ground says how high its own ground lies: "y". Everything of its plan is lifted by it.
    const up = num(raw.y, 0);
    f.up = up;
    frames.set(hid, f);
    const drawn = !!plan.drawn;
    const whole = plan.drawn !== 'inside'; // 'inside': he draws the rooms of a car (plan.inner), the game the rest of it
    const mine = { building: hid, draw: !drawn, ...(plan.even ? { even: true } : {}) };
    const outer = { building: hid, draw: true, ...(plan.even ? { even: true } : {}) };
    const bad = (what, k, needs) => say(`${what} number ${k + 1} of the plan "${raw.plan}" needs ${needs}.`);
    for (const [k, b] of (plan.boxes ?? []).entries()) {
      if (!Array.isArray(b) || !b.slice(0, 6).every(Number.isFinite) || b.length < 6) {
        bad('Box', k, '[x0, y0, z0, x1, y1, z1, "mat"]');
        continue;
      }
      const r = f.rect(b[0], b[2], b[3], b[5]);
      const his = drawn && (whole || plan.inner.has(b));
      const tag = whole || his ? mine : outer;
      // "see" stops a body and lets a ball and a look through; "rail" is that, drawn as a hand rail by the picture,
      // and "bars" is that, drawn as iron bars; "hid" is felt and not drawn (the picture has a shape of its own
      // there). A ninth place is the box's colour: a tint over its material, for the picture.
      const how = b[7] === 'see' ? { ...tag, see: true } : b[7] === 'rail' ? { ...tag, see: true, rail: true, draw: false } : b[7] === 'bars' ? { ...tag, see: true, bars: true, his, draw: false } : b[7] === 'air' ? { ...tag, see: true, air: true, draw: false } : b[7] === 'hid' ? { ...tag, hid: true, draw: false } : b[7] === 'paper' ? { ...tag, paper: true } : b[7] === 'veil' ? { ...tag, paper: true, draw: false } : tag;
      add(r[0], b[1] + up, r[1], r[2], b[4] + up, r[3], typeof b[6] === 'string' ? b[6] : 'planks', threeNumbers(b[8]) ? { ...how, tint: b[8] } : how);
    }
    for (const [k, d] of (plan.doors ?? []).entries()) {
      if (![d.x, d.y, d.z].every(Number.isFinite) || (d.along !== 'x' && d.along !== 'z')) {
        bad('Door', k, '"x", "y", "z" (the middle of its foot) and "along": "x" or "z" (the way its wall runs)');
        continue;
      }
      const w = num(d.w, 1.2);
      const h = num(d.h, DOOR_H);
      const [cx, cz] = f.pt(d.x, d.z);
      const alongX = f.alongX(d.along);
      const bars = d.kind === 'bars';
      // A hidden door (kind "secret") looks like what it is in ("look": a wine rack, a bookcase, a wall of stone):
      // nobody but the player opens it, and the outlaws know no way through it until he has.
      const secret = d.kind === 'secret';
      // A door the plan leaves standing open is shut where a level locks it (it stood open and locked at once, and the key shut it).
      const locked = raw.locks?.[d.id ?? `door${k + 1}`] ?? d.locked ?? null;
      const open = !!d.open && !locked;
      const door = { id: `${hid}-${d.id ?? `door${k + 1}`}`, building: hid, kind: bars ? 'bars' : secret ? 'secret' : 'door', side: alongX ? 's' : 'e', alongX, locked, open, width: w, height: h, y0: d.y + up, y1: d.y + up + h, solid: !open, see: bars, mat: bars ? 'iron' : 'door', drawn, cx, cz };
      if (d.stays) door.stays = true; // once open it is never shut again
      if (typeof d.hint === 'string') door.hint = d.hint; // what the screen says of its lock
      if (d.beam) door.beam = d.beam; // how thick the sunbeam through it is, 1 if not said
      if (d.high) door.high = true; // the door of a hay loft: it opens on the air, and nobody walks through it
      if (secret) Object.assign(door, { secret: true, found: !!d.open, look: typeof d.look === 'string' ? d.look : 'panel', name: typeof d.name === 'string' ? d.name : 'panel' });
      if (alongX) Object.assign(door, { x0: cx - w / 2, x1: cx + w / 2, z0: cz - 0.04, z1: cz + 0.04 });
      else Object.assign(door, { x0: cx - 0.04, x1: cx + 0.04, z0: cz - w / 2, z1: cz + w / 2 });
      doors.push(door);
    }
    // A hatch is a door that lies flat in a floor or a roof.
    for (const [k, d] of (plan.hatches ?? []).entries()) {
      if (![d.x, d.y, d.z, d.w, d.d].every(Number.isFinite)) {
        bad('Hatch', k, '"x", "y", "z" (the middle of its top face), "w" and "d"');
        continue;
      }
      const r = f.rect(d.x - d.w / 2, d.z - d.d / 2, d.x + d.w / 2, d.z + d.d / 2);
      doors.push({ id: `${hid}-${d.id ?? `hatch${k + 1}`}`, building: hid, kind: 'hatch', flat: true, side: 's', alongX: true, locked: d.locked ?? null, open: !!d.open, width: r[2] - r[0], height: r[3] - r[1], y0: d.y + up - 0.07, y1: d.y + up, solid: !d.open, mat: 'door', drawn, x0: r[0], x1: r[2], z0: r[1], z1: r[3], cx: (r[0] + r[2]) / 2, cz: (r[1] + r[3]) / 2 });
    }
    for (const [k, l] of (plan.ladders ?? []).entries()) {
      if (![l.x, l.z, l.y0, l.y1].every(Number.isFinite) || !SIDES.includes(l.face) || !(l.y1 > l.y0)) {
        bad('Ladder', k, '"x", "z", "y0", "y1" (the floor one steps off onto, above y0) and "face": n, s, w or e (the way one looks when climbing)');
        continue;
      }
      const [x, z] = f.pt(l.x, l.z);
      const yaw = ((YAW[l.face] + f.deg) * Math.PI) / 180;
      const nx = Math.round(-Math.sin(yaw));
      const nz = Math.round(-Math.cos(yaw));
      const half = num(l.w, 0.6) / 2;
      // The space in which a body is on it: as wide as the ladder, a little way out towards the climber.
      const lad = { id: `${hid}-${l.id ?? `ladder${k + 1}`}`, building: hid, x, z, y0: l.y0 + up, y1: l.y1 + up, nx, nz, w: half * 2, drawn: drawn && whole };
      if (nx) Object.assign(lad, { x0: Math.min(x - nx * 0.3, x + nx * 0.12), x1: Math.max(x - nx * 0.3, x + nx * 0.12), z0: z - half, z1: z + half });
      else Object.assign(lad, { x0: x - half, x1: x + half, z0: Math.min(z - nz * 0.3, z + nz * 0.12), z1: Math.max(z - nz * 0.3, z + nz * 0.12) });
      ladders.push(lad);
    }
    for (const [k, q] of (plan.panes ?? []).entries()) {
      if (![q.x, q.y, q.z, q.w, q.h].every(Number.isFinite) || (q.along !== 'x' && q.along !== 'z')) {
        bad('Window', k, '"x", "y", "z" (the middle of its foot), "w", "h" and "along": "x" or "z"');
        continue;
      }
      const [px, pz] = f.pt(q.x, q.z);
      const alongX = f.alongX(q.along);
      panes.push({ alongX, c: alongX ? px : pz, m: alongX ? pz : px, w: q.w, y0: q.y + up, y1: q.y + up + q.h, ...(q.mirror ? { mirror: q.mirror, clear: !!q.clear } : {}) });
    }
    for (const q of plan.lamps ?? []) {
      if (![q.x, q.y, q.z].every(Number.isFinite)) continue;
      const [px, pz] = f.pt(q.x, q.z);
      lights.push({ x: px, y: q.y + up, z: pz, kind: q.kind === 'fire' ? 'fire' : 'lamp', inside: hid, drawn: drawn && !plan.rough, ...(q.own ? { own: true } : {}) });
    }
    for (const [k, t] of (plan.things ?? []).entries()) {
      const T = THINGS[t.kind];
      if (!T || t.kind === 'pane' || ![t.x, t.z].every(Number.isFinite)) {
        say(`Thing number ${k + 1} of the plan "${raw.plan}" is a "${t.kind}" at (${t.x}, ${t.z}): the game does not know the kind (they are in src/data/things.js) or the place is no number.`);
        continue;
      }
      // Furniture that stands for good: one thing for each of its boxes, all under one number.
      if (Array.isArray(t.boxes)) {
        for (const b of t.boxes) {
          const r = f.rect(b[0], b[2], b[3], b[5]);
          loose.push({ kind: t.kind, x: (r[0] + r[2]) / 2, y: b[1], z: (r[1] + r[3]) / 2, w: r[2] - r[0], h: b[4] - b[1], d: r[3] - r[1], holds: null, axis: null, rot: 0, look: null, seed: n * 1000 + k, fixed: true, house: hid, no: k });
        }
        continue;
      }
      const [px, pz] = f.pt(t.x, t.z);
      const rot = (((num(t.rot, 0) + f.deg) % 360) + 360) % 360;
      const turned = rot === 90 || rot === 270;
      loose.push({ kind: t.kind, x: px, y: Number.isFinite(t.y) ? t.y + up : null, z: pz, w: turned ? T.d : T.w, h: T.h, d: turned ? T.w : T.d, holds: PICKUPS[t.holds] ? t.holds : null, axis: T.push ? (turned ? 'z' : 'x') : null, rot, look: typeof t.look === 'string' ? t.look : null, shelved: t.shelved === true, seed: n * 1000 + k });
    }
    for (const q of plan.posts ?? []) {
      if (typeof q.name !== 'string' || ![q.x, q.y, q.z].every(Number.isFinite)) continue;
      const [px, pz] = f.pt(q.x, q.z);
      posts.set(`${hid}/${q.name}`, { x: px, y: q.y + up, z: pz, face: (num(q.face, 180) + f.deg) % 360 });
    }
      // The papercut figures and the moving cards of a plan are placed with those of the level, below.
    for (const what of ['figures', 'cards', 'screens', 'rounds']) for (const o of plan.paper?.[what] ?? []) paper[what].push({ ...o, in: hid });
    const size = threeNumbers(plan.size) ?? [10, 4, 10];
    houses.push({
      id: hid,
      plan: raw.plan,
      at,
      y: up,
      front,
      deg: f.deg,
      drawn,
      height: size[1],
      rect: plan.rect ? f.rect(...plan.rect) : f.rect(-size[0] / 2, -size[2] / 2, size[0] / 2, size[2] / 2), // a plan that is not laid out round its middle says where it lies
      rooms: (plan.rooms ?? []).filter((q) => fourNumbers(q.rect)).map((q) => ({ name: q.name ?? 'room', rect: f.rect(q.rect[0], q.rect[1], q.rect[2], q.rect[3]), y: num(q.y, 0) + up })),
    });
  }
  // A gate across a way, on its own: { id, at: [x, z], width, height, along: "x" | "z" (the way it runs), locked, y, hint }.
  // `fall: true`: it is no gate but rock that has come down, a metre thick, and only a blast near it opens the way
  // (`fall: 'snow'`: a drift, which a slide takes along too);
  // `deep`: how thick it is; `look`: a picture of its own (`lid`: the stone over a tomb; `iron`: a gate of iron bars);
  // `after`: seconds from the lever (or bolt) that opens it until it moves; `sound`: a sound of its own for opening;
  // `bolt`: the side (n, s, e, w) from which it opens with no key: whoever has come in by another way is not shut in there.
  // `charge`: a box of dynamite is laid against it, that many metres before its middle (south or east of it).
  for (const [n, raw] of (data.gates ?? []).entries()) {
    const at = twoNumbers(raw.at);
    const gid = raw.id ?? `gate${n + 1}`;
    if (!at || !(raw.width > 0.8) || (raw.along !== 'x' && raw.along !== 'z')) {
      say(`The gate "${gid}" needs "at": [x, z], "width" in metres and "along": "x" or "z".`);
      continue;
    }
    const w = raw.width / 2;
    const h = num(raw.height, 3);
    const y = num(raw.y, base(at[0], at[1]));
    const alongX = raw.along === 'x';
    const thick = raw.fall ? 0.6 : raw.deep > 0 ? raw.deep / 2 : 0.06;
    doors.push({ id: gid, building: null, kind: 'gate', ...(raw.stays ? { stays: true } : {}), ...(raw.deep > 0 ? { deep: raw.deep } : {}), ...(raw.high ? { high: true } : {}), ...(raw.after > 0 ? { after: raw.after } : {}), ...(typeof raw.sound === 'string' ? { sound: raw.sound } : {}), ...(raw.fall ? { fall: raw.fall, stays: true, charge: num(raw.charge, 0) } : {}), ...(typeof raw.hint === 'string' ? { hint: raw.hint } : {}), ...(typeof raw.look === 'string' ? { look: raw.look } : {}), ...(SIDES.includes(raw.bolt) ? { bolt: raw.bolt } : {}), side: alongX ? 's' : 'e', alongX, locked: raw.fall ? 'blast' : raw.locked ?? null, open: !!raw.open, width: raw.width, height: h, y0: y, y1: y + h, solid: !raw.open, mat: raw.fall ? (raw.fall === 'snow' ? 'snow' : 'rock') : 'door', cx: at[0], cz: at[1], x0: at[0] - (alongX ? w : thick), x1: at[0] + (alongX ? w : thick), z0: at[1] - (alongX ? thick : w), z1: at[1] + (alongX ? thick : w) });
  }
  // An outlaw may stand at a house's post ("post": "<house id>/<post name>"); an outlaw, a thing or a pickup may
  // give its place in a house's own metres ("in": the house's id).
  const local = (o, what) => {
    if (typeof o.post === 'string') {
      const q = posts.get(o.post);
      if (!q) {
        say(`${what} stands at the post "${o.post}", which no house of the level has; a post is "<house id>/<post name>".`);
        return o;
      }
      return { ...o, at: [q.x, q.z], y: o.y ?? q.y, face: o.face ?? q.face };
    }
    if (o.in === undefined) return o;
    const f = frames.get(o.in);
    const at = twoNumbers(o.at);
    if (!f) {
      say(`${what} is "in" the house "${o.in}", which the level does not have.`);
      return o;
    }
    if (!at) return o;
    const turn = (v) => (Number.isFinite(v) ? (v + f.deg) % 360 : v);
    return { ...o, at: f.pt(at[0], at[1]), y: Number.isFinite(o.y) ? o.y + f.up : o.y, rot: turn(o.rot), face: turn(o.face), patrol: o.patrol?.map((q) => (Array.isArray(q) && q.length >= 2 ? [...f.pt(q[0], q[1]), ...q.slice(2)] : q)) };
  };

  // The papercut figures (src/data/paper.js), the cards that move by the rules (src/sim/cards.js), the lit screens
  // and the striped tents (src/data/tents.js). What of them stands in a man's way is card or canvas: it hides him,
  // and a ball goes through it.
  const placeCard = (raw, what, n) => {
    const o = local(raw, `The ${what} number ${n + 1}`);
    const at = twoNumbers(o.at);
    if (!at) {
      say(`The ${what} number ${n + 1} needs "at": [x, z].`);
      return null;
    }
    return { ...o, x: at[0], y: num(o.y, base(at[0], at[1])), z: at[1], face: ((num(o.face, 180) % 360) + 360) % 360, size: num(o.size, 1) };
  };
  const veil = (o, rects, front) => {
    // The box is as deep as the figure's layers, and lies along x or along z: a figure that stands askew hides nobody.
    if (o.face % 90) return;
    const [ux, uz] = sideOf(o.face);
    const [nx, nz] = [-uz, ux];
    for (const [u0, v0, u1, v1] of rects) {
      const [a, b] = o.flip ? [-u1 * o.size, -u0 * o.size] : [u0 * o.size, u1 * o.size];
      const [d0, d1] = [-0.06, Math.max(0.12, front * o.size)];
      add(o.x + ux * a + nx * d0, o.y + v0 * o.size, o.z + uz * a + nz * d0, o.x + ux * b + nx * d1, o.y + v1 * o.size, o.z + uz * b + nz * d1, 'cloth', { paper: true, draw: false });
    }
  };
  const figures = [];
  paper.figures.forEach((raw, n) => {
    if (!PAPER[raw.kind]) return say(`The figure number ${n + 1} is a "${raw.kind}", which the game does not know; the kinds are in src/data/paper.js.`);
    const o = placeCard(raw, `figure "${raw.kind}"`, n);
    if (!o) return;
    const f = PAPER[raw.kind];
    if (f.hide && o.solid !== false) veil(o, f.hide, Math.max(...f.parts.map((p) => p.z)));
    figures.push({ kind: raw.kind, x: o.x, y: o.y, z: o.z, face: o.face, size: o.size, flip: !!o.flip, ...(Number.isFinite(o.phase) ? { phase: o.phase } : {}) });
  });
  const cards = [];
  paper.cards.forEach((raw, n) => {
    if (!PAPER[raw.kind]) return say(`The card number ${n + 1} is a "${raw.kind}", which the game does not know; the kinds are in src/data/paper.js.`);
    const o = placeCard(raw, `card "${raw.kind}"`, n);
    if (!o) return;
    let run = null;
    if (raw.run) {
      const f = raw.in !== undefined ? frames.get(raw.in) : null;
      const [rx, rz] = [num(raw.run.x, 0), num(raw.run.z, 0)];
      const [a, b] = f ? [f.pt(rx, rz), f.pt(0, 0)] : [[rx, rz], [0, 0]];
      run = { x: a[0] - b[0], z: a[1] - b[1], every: Math.max(0.5, num(raw.run.every, 6)), phase: num(raw.run.phase, 0), round: !!raw.run.round };
    }
    cards.push({ id: raw.id ?? `card${n + 1}`, kind: raw.kind, x: o.x, y: o.y, z: o.z, face: o.face, size: o.size, run, pop: raw.pop ? { near: num(raw.pop.near, 9), wait: num(raw.pop.wait, 0) } : null, set: typeof raw.set === 'string' ? raw.set : null });
  });
  const screens = [];
  paper.screens.forEach((raw, n) => {
    const o = placeCard(raw, 'screen', n);
    if (!o || !(o.w > 0) || !(o.h > 0) || o.face % 90) return say(`The lit screen number ${n + 1} needs "at", "w" and "h" in metres, and a "face" of 0, 90, 180 or 270.`);
    veil(o, [[-o.w / 2, 0, o.w / 2, o.h]], 0.06);
    screens.push({ x: o.x, y: o.y, z: o.z, face: o.face, w: o.w, h: o.h, deep: num(o.deep, 3) });
  });
  const rounds = paper.rounds.map((raw, n) => placeCard(raw, 'ring', n)).filter(Boolean).map((o) => ({ x: o.x, y: o.y, z: o.z, r: num(o.r, 4), n: num(o.n, 8), every: num(o.every, 20), bob: num(o.bob, 0.2), size: o.size, kinds: (o.kinds ?? []).filter((k) => PAPER[k]) }));
  const tents = (data.paper?.tents ?? []).map((t) => ({ y: 0, ...t }));
  for (const t of tents) {
    const { walls, roof } = tentBoxes(t);
    for (const b of walls) add(...b, 'cloth', { paper: true, draw: false });
    for (const b of roof) add(...b, 'cloth', { hid: true, draw: false });
  }
  const sets = (Array.isArray(data.sets) ? data.sets : []).filter((s) => typeof s?.id === 'string');
  for (const s of sets) {
    if (!cards.some((c) => c.set === s.id)) say(`The row "${s.id}" has no targets.`);
    if (s.opens && !doors.some((d) => d.id === s.opens)) say(`The row "${s.id}" opens the door "${s.opens}", which the level does not have.`);
  }

  // Every window has its glass.
  for (const o of panes) loose.push({ kind: 'pane', x: o.alongX ? o.c : o.m, y: o.y0, z: o.alongX ? o.m : o.c, w: o.alongX ? o.w : 0.04, h: o.y1 - o.y0, d: o.alongX ? 0.04 : o.w, alongX: o.alongX, seed: loose.length, ...(o.mirror ? { mirror: o.mirror, clear: o.clear } : {}) });

  // A thing with no height of its own stands on the floor under it: a house's raised floor, its porch, the ground.
  const floorUnder = (x, z) => {
    for (const b of buildings) {
      if (!(b.floor > 0)) continue;
      if (Math.abs(x - b.at[0]) < b.size[0] / 2 && Math.abs(z - b.at[1]) < b.size[1] / 2) return b.floor;
      const r = b.porch?.rect;
      if (r && x > r[0] && x < r[2] && z > r[1] && z < r[3]) return b.floor;
    }
    return base(x, z);
  };
  for (const [n, rawProp] of (data.props ?? []).entries()) {
    const p = local(rawProp, `The ${rawProp.kind} number ${n + 1}`);
    const def = PROPS[p.kind];
    const at = twoNumbers(p.at);
    if (!def) {
      say(`Thing number ${n + 1} is a "${p.kind}", which the game does not know; the kinds are in src/data/props.js.`);
      continue;
    }
    if (!at) {
      say(`The ${p.kind} number ${n + 1} needs "at": [x, z].`);
      continue;
    }
    const y = num(p.y, floorUnder(at[0], at[1]));
    const turned = p.rot === 90 || p.rot === 270;
    if (def.thing) {
      const T = THINGS[def.thing];
      if (p.holds && !PICKUPS[p.holds]) say(`The ${p.kind} at (${at[0]}, ${at[1]}) holds "${p.holds}", which the game does not know.`);
      loose.push({ kind: def.thing, x: at[0], y: Number.isFinite(p.y) ? p.y : null, z: at[1], w: turned ? T.d : T.w, h: T.h, d: turned ? T.w : T.d, holds: PICKUPS[p.holds] ? p.holds : null, axis: T.push ? (turned ? 'z' : 'x') : null, rot: num(p.rot, 0), seed: n });
      continue;
    }
    const own = def.size ? threeNumbers(p.size) : null;
    if (def.size && p.size && !own) say(`The ${p.kind} at (${at[0]}, ${at[1]}) has a "size" that is not [wide, high, deep].`);
    const shape = [];
    // The bottles and glasses on a table, along a bar and in a shelf: each one a thing of its own.
    const rng = makeRng(hash(`dress:${p.kind}:${n}`));
    const stand = (kind, lx, ly, lz, extra) => {
      const T = THINGS[kind];
      loose.push({ kind, x: at[0] + lx, y: y + ly, z: at[1] + lz, w: T.w, h: T.h, d: T.d, seed: loose.length, ...extra });
    };
    // A shelf's back is to the south or the east unless the level says "back": "n" or "w".
    const flip = p.kind === 'shelf' && (p.back === 'n' || p.back === 'w');
    if (p.kind === 'shelf' && own) {
      // A shelf is its back, its ends and its boards, so a ball goes between the boards to the bottles.
      const [w, h, d] = own;
      const alongX = w > d;
      const len = alongX ? w : d;
      const deep = alongX ? d : w;
      const s = flip ? -1 : 1;
      // Which way the shelf is open, for the picture: a bottle's label shows that way (0 south, 90 east, 180 north, 270 west).
      const open = alongX ? (flip ? 0 : 180) : flip ? 90 : 270;
      const slab = (u0, u1, v0, v1, y0, y1) => {
        const a = Math.min(v0 * s, v1 * s);
        const b = Math.max(v0 * s, v1 * s);
        if (alongX) add(at[0] + u0, y + y0, at[1] + a, at[0] + u1, y + y1, at[1] + b, def.mat, { draw: false, prop: p.kind });
        else add(at[0] + a, y + y0, at[1] + u0, at[0] + b, y + y1, at[1] + u1, def.mat, { draw: false, prop: p.kind });
      };
      slab(-len / 2, len / 2, deep / 2 - 0.055, deep / 2, 0, h);
      slab(-len / 2, -len / 2 + 0.06, -deep / 2, deep / 2, 0, h);
      slab(len / 2 - 0.06, len / 2, -deep / 2, deep / 2, 0, h);
      const boards = [];
      for (let by = 0.08; by < h; by += 0.48) {
        slab(-len / 2, len / 2, -deep / 2, deep / 2, by, by + 0.04);
        if (by + 0.36 <= h) boards.push(by);
      }
      // Bottles from the top board down (the low boards are behind the counter), 40 to a shelf at most.
      let count = 0;
      for (const by of boards.reverse()) {
        for (let u = -len / 2 + 0.22; u < len / 2 - 0.18 && count < 40; u += range(rng, 0.2, 0.42)) {
          if (next(rng) < 0.3) continue;
          count += 1;
          if (alongX) stand('bottle', u, by + 0.04, -0.05 * s, { shelved: true, rot: open });
          else stand('bottle', -0.05 * s, by + 0.04, u, { shelved: true, rot: open });
        }
      }
      shape.push({ w, h, d, ox: 0, oz: 0, y: 0 });
    } else if (def.solid !== false) {
      for (const box of def.boxes) {
        let w = own ? own[0] : box.w;
        const h = own ? own[1] : box.h;
        let d = own ? own[2] : box.d;
        let ox = box.ox ?? 0;
        let oz = box.oz ?? 0;
        if (turned && !own) {
          [w, d] = [d, w];
          [ox, oz] = [-oz, ox];
        }
        const by = y + (box.y ?? 0);
        add(at[0] + ox - w / 2, by, at[1] + oz - d / 2, at[0] + ox + w / 2, by + h, at[1] + oz + d / 2, def.mat ?? 'wood', { draw: false, prop: p.kind });
        shape.push({ w, h, d, ox, oz, y: box.y ?? 0 });
      }
    }
    if (p.kind === 'table') {
      const a = (num(p.rot, 0) * Math.PI) / 180;
      const on = (kind, lx, lz) => stand(kind, lx * Math.cos(a) + lz * Math.sin(a), 0.78, -lx * Math.sin(a) + lz * Math.cos(a));
      on('bottle', 0.2, 0.1);
      on('glass', -0.3, -0.15);
      on('glass', 0.38, -0.2);
    } else if (p.kind === 'bar' && own) {
      const alongX = own[0] > own[2];
      const len = alongX ? own[0] : own[2];
      const deep = alongX ? own[2] : own[0];
      for (let u = -len / 2 + 0.4; u < len / 2 - 0.3; u += range(rng, 0.45, 0.85)) {
        const kind = next(rng) < 0.4 ? 'bottle' : 'glass';
        const v = range(rng, -0.5, 0.5) * Math.max(0, deep - 0.4);
        if (alongX) stand(kind, u, own[1], v);
        else stand(kind, v, own[1], u);
      }
    }
    if (def.light) lights.push({ x: at[0], y: y + def.light.y, z: at[1], kind: def.light.kind });
    props.push({ kind: p.kind, x: at[0], y, z: at[1], rot: num(p.rot, 0), size: own, shape, seed: n, flip });
  }

  // The town's small things that stop a man and a ball (src/data/dressing.js has the form).
  const dressing = [];
  (Array.isArray(data.dressing) ? data.dressing : []).forEach((raw, n) => {
    const at = twoNumbers(raw?.at);
    const shape = SOLID[raw?.kind];
    if (!at || !shape) return say(`The dressing number ${n + 1} ("${raw?.kind}") needs a kind from src/data/dressing.js and "at": [x, z].`);
    const deg = num(raw.deg, 0);
    const y = num(raw.y, base(at[0], at[1]));
    const c = Math.cos((deg * Math.PI) / 180);
    const s = Math.sin((deg * Math.PI) / 180);
    for (const [w, h, d, ox, oz] of shape) {
      const [hw, hd] = Math.abs(s) > 0.7 ? [d / 2, w / 2] : [w / 2, d / 2];
      const x = at[0] + ox * c + oz * s;
      const z = at[1] - ox * s + oz * c;
      add(x - hw, y, z - hd, x + hw, y + h, z + hd, SOLID_MAT[raw.kind] ?? 'wood', { draw: false, prop: raw.kind });
    }
    dressing.push({ kind: raw.kind, x: at[0], y, z: at[1], deg, seed: num(raw.seed, 1) });
  });

  // The horses (src/data/horses.js has the form): each a body of three boxes along its spine.
  const horses = [];
  const rawHorses = Array.isArray(data.horses) ? data.horses : [];
  if (rawHorses.length) {
    const before = rawHorses.some((h) => !Number.isFinite(h?.y)) ? makeWorld(boxes, 4) : null;
    rawHorses.forEach((raw, n) => {
      const hid = typeof raw?.id === 'string' && raw.id ? raw.id : `horse${n + 1}`;
      const at = twoNumbers(raw?.at);
      if (!at) return say(`The horse "${hid}" needs "at": [x, z].`);
      if (ids.has(hid)) say(`A horse and something else are both called "${hid}".`);
      ids.add(hid);
      const deg = num(raw.deg, 0);
      const y = Number.isFinite(raw.y) ? raw.y : floorAt(before, at[0], at[1], 0.3, base(at[0], at[1]));
      const fx = -Math.sin((deg * Math.PI) / 180);
      const fz = -Math.cos((deg * Math.PI) / 180);
      const half = HORSE.box / 2;
      for (const k of [-HORSE.step, 0, HORSE.step]) add(at[0] + fx * k - half, y, at[1] + fz * k - half, at[0] + fx * k + half, y + HORSE.high, at[1] + fz * k + half, 'horse', { id: hid, horse: hid, draw: false });
      horses.push({ id: hid, x: at[0], y, z: at[1], deg, tied: threeNumbers(raw.tied) ?? null });
    });
  }

  // Ice he can climb with the ice axe: a ladder for that hand alone. { at: [x, z], y0, y1, face (the way he looks), wide }. And a ladder
  // of the level's own that no house's plan has (`ladders`), in the same form.
  for (const [k, q] of [...(data.ice ?? []), ...(data.ladders ?? [])].entries()) {
    const ice = k < (data.ice ?? []).length;
    const n = ice ? k : k - (data.ice ?? []).length;
    const at = twoNumbers(q.at);
    if (!at || !SIDES.includes(q.face) || !(q.y1 > q.y0)) {
      say(`${ice ? 'Ice' : 'Ladder'} number ${n + 1} needs "at": [x, z], "y0", "y1" (the floor one steps off onto) and "face": n, s, w or e.`);
      continue;
    }
    const yaw = (YAW[q.face] * Math.PI) / 180;
    const nx = Math.round(-Math.sin(yaw));
    const nz = Math.round(-Math.cos(yaw));
    const half = num(q.wide, ice ? 2 : 0.6) / 2;
    const lad = { id: `${ice ? 'ice' : 'ladder'}${n + 1}`, ice, x: at[0], z: at[1], y0: q.y0, y1: q.y1, nx, nz, w: half * 2, drawn: ice };
    if (nx) Object.assign(lad, { x0: Math.min(at[0] - nx * 0.4, at[0] + nx * 0.12), x1: Math.max(at[0] - nx * 0.4, at[0] + nx * 0.12), z0: at[1] - half, z1: at[1] + half });
    else Object.assign(lad, { x0: at[0] - half, x1: at[0] + half, z0: Math.min(at[1] - nz * 0.4, at[1] + nz * 0.12), z1: Math.max(at[1] - nz * 0.4, at[1] + nz * 0.12) });
    ladders.push(lad);
  }

  const world = makeWorld(boxes, 4);
  world.ladders = ladders;
  // Water: "water": { "y": the height of its surface }. Whatever lies lower is under it (src/sim/player.js).
  let water = null;
  if (data.water !== undefined) {
    if (!Number.isFinite(data.water?.y)) say('Water needs "water": { "y": the height of its surface }.');
    else water = { y: data.water.y };
  }
  world.water = water;
  // Water that rises when he has done something, and how high (src/sim/flood.js has the form).
  let flood = null;
  if (data.flood !== undefined) {
    const F = data.flood;
    const good = water && typeof F?.pull === 'string' && [F.after, F.lag, F.time, F.rise].every((v) => v > 0) && Array.isArray(F.y) && F.y.length && F.y.every((v, i) => (F.then && i === 1 ? v === F.y[0] : v > (i ? F.y[i - 1] : water.y))) && Array.isArray(F.ashore) && F.ashore.length && F.ashore.every(threeNumbers);
    if (!good) say('The flood needs "water", "pull", "after", "lag", "time" and "rise" (seconds), "y": heights that climb, and "ashore": places [x, z, height] he sets foot on after it.');
    else flood = { pull: F.pull, then: F.then ?? null, after: F.after, lag: F.lag, time: F.time, rise: F.rise, y: F.y, ashore: F.ashore, places: [] };
  }
  world.soft = !!data.snow; // a fall into snow hurts less (src/sim/player.js)
  // A ladder must let a man off at its top: floor ahead of it (the way he looks) or to a side.
  for (const l of ladders) {
    const stand = (x, z) => !blockedAt(world, x, l.y1 + 0.02, z, PLAYER.radius, PLAYER.standHeight) && !!blockedAt(world, x, l.y1 - 0.25, z, PLAYER.radius, 0.25);
    const bx = l.x - l.nx * 0.35;
    const bz = l.z - l.nz * 0.35;
    if (!stand(l.x + l.nx * 0.6, l.z + l.nz * 0.6) && !stand(bx - l.nz * 0.9, bz + l.nx * 0.9) && !stand(bx + l.nz * 0.9, bz - l.nx * 0.9)) {
      say(`The ladder "${l.id}" ends where nobody can step off it: at its top (height ${l.y1}) there is no free floor ahead of it or beside it.`);
    }
  }
  // A trunk or a barrel with a gold star in it (src/sim/stars.js).
  for (const [n, raw] of (data.stars ?? []).entries()) {
    if (raw.box === undefined) continue;
    const T = THINGS[raw.box];
    const s = local(raw, `Gold star number ${n + 1}`);
    const at = twoNumbers(s.at);
    if (!T?.solid || !T.health || T.see) say(`Gold star number ${n + 1} is in a "${raw.box}": that is no thing it can be in, like a "trunk", a "crate" or a "barrel".`);
    else if (at) {
      const turned = s.rot === 90 || s.rot === 270;
      loose.push({ kind: raw.box, x: at[0], y: Number.isFinite(s.y) ? s.y : null, z: at[1], w: turned ? T.d : T.w, h: T.h, d: turned ? T.w : T.d, holds: null, star: `star${n + 1}`, axis: null, rot: num(s.rot, 0), seed: n });
    }
  }
  // A thing with no height of its own stands on the floor under it.
  for (const t of loose) if (t.y === null) t.y = floorAt(world, t.x, t.z, Math.min(t.w, t.d) / 2, base(t.x, t.z));
  // A chair or a stool drawn in under a table (a plan sets them so, a hand's width) stands free in the rules, or
  // it would jump back the first time something touched it: it is slid straight out until it touches nothing.
  // One with no room behind it (a wall) is left out, and the level says how many in `tucked`.
  const tucked = { slid: 0, out: [] };
  const meets = (t, o) => o !== t && THINGS[o.kind].solid && !THINGS[o.kind].see && Math.abs(t.x - o.x) < (t.w + o.w) / 2 - 0.001 && Math.abs(t.z - o.z) < (t.d + o.d) / 2 - 0.001 && t.y < o.y + o.h - 0.001 && t.y + t.h > o.y + 0.001;
  for (let i = loose.length - 1; i >= 0; i--) {
    const t = loose[i];
    if (t.kind !== 'chair' && t.kind !== 'stool') continue;
    const o = loose.find((q) => meets(t, q));
    if (!o) continue;
    const px = (t.w + o.w) / 2 - Math.abs(t.x - o.x);
    const pz = (t.d + o.d) / 2 - Math.abs(t.z - o.z);
    const was = [t.x, t.z];
    if (px < pz) t.x += (t.x < o.x ? -1 : 1) * (px + 0.01);
    else t.z += (t.z < o.z ? -1 : 1) * (pz + 0.01);
    const free = Math.min(px, pz) < 0.3 && !loose.some((q) => meets(t, q)) && !blockedAt(world, t.x, t.y + 0.06, t.z, Math.min(t.w, t.d) / 2 - 0.01, t.h - 0.12);
    if (free) tucked.slid += 1;
    else {
      tucked.out.push(`${t.kind} at (${was[0].toFixed(2)}, ${t.y.toFixed(2)}, ${was[1].toFixed(2)})`);
      loose.splice(i, 1);
    }
  }
  const inThing = (x, y, z, r, h) => loose.some((t) => THINGS[t.kind].solid && !THINGS[t.kind].see && x + r > t.x - t.w / 2 && x - r < t.x + t.w / 2 && z + r > t.z - t.d / 2 && z - r < t.z + t.d / 2 && y < t.y + t.h && y + h > t.y);
  const nav = makeNav(world, bounds, 0.5, ENEMY_BODY.r + 0.02, ENEMY_BODY.h);
  if (!data.train) openRails(boxes, nav);
  if (flood) {
    // The way-finding knows the places of both times; which of them are there now is the game's (src/sim/flood.js).
    flood.places = tidePlaces(nav, boxes);
    world.tide = 0;
  }
  // A locked door is shut to the outlaws' way-finding until it is unlocked (the game opens its places then).
  for (const d of doors) {
    d.cells = [];
    const falls = (data.frights ?? []).some((f) => f?.shuts === d.id); // it stands open and will fall shut (src/sim/night.js)
    if ((d.locked || falls || (d.secret && !d.found)) && !d.flat) mark(nav, d.x0 - 0.35, d.z0 - 0.35, d.x1 + 0.35, d.z1 + 0.35, 1, d.cells, d.y0 - 0.5, d.y0 + 1);
    if (falls && !d.locked) for (const c of d.cells) nav.blocked[c] = 0;
  }

  // What hangs on a cable and carries men, and the things one pulls (src/sim/lifts.js has the form of both).
  const lifts = [];
  for (const [n, raw] of (data.lifts ?? []).entries()) {
    const lid = raw.id ?? `lift${n + 1}`;
    const good = Array.isArray(raw.way) && raw.way.length >= 2 && raw.way.every(threeNumbers) && Array.isArray(raw.boxes) && raw.boxes.every((b) => Array.isArray(b) && b.length >= 7 && b.slice(0, 6).every(Number.isFinite));
    if (!good || (!raw.twin && !(raw.speed > 0))) {
      say(`The lift "${lid}" needs "way": two places or more [x, y, z], "speed" and "boxes".`);
      continue;
    }
    const made = raw.boxes.map(([x0, y0, z0, x1, y1, z1, mat, how]) => ({ x0, y0, z0, x1, y1, z1, mat, see: how === 'see' || how === 'air' || how === 'gate', gate: how === 'gate', how: how ?? null }));
    const flat = made.filter((b) => b.y1 <= 0.01);
    if (!flat.length) say(`The lift "${lid}" has no floor (a box with its top at 0).`);
    const floor = [Math.min(...flat.map((b) => b.x0)), Math.min(...flat.map((b) => b.z0)), Math.max(...flat.map((b) => b.x1)), Math.max(...flat.map((b) => b.z1))];
    lifts.push({ id: lid, look: raw.look ?? 'cart', way: raw.way, wayOf: wayOf(raw.way, num(raw.sag, 0), !!raw.rail), speed: num(raw.speed, 1), fast: num(raw.fast, num(raw.speed, 1)), wait: num(raw.wait, 1.5), back: !!raw.back, rail: !!raw.rail, moored: !!raw.moored, twin: raw.twin ?? null, boxes: made, floor });
  }
  for (const l of lifts) if (l.twin && !lifts.some((o) => o.id === l.twin && !o.twin)) say(`The lift "${l.id}" hangs with "${l.twin}", which the level does not have.`);
  /** Where a lift's floor is as the level begins. */
  const liftAt = (lid) => {
    const l = lifts.find((o) => o.id === lid);
    return l ? placeOn(l.wayOf, l.twin ? l.wayOf.length : 0) : null;
  };
  const pulls = [];
  for (const [n, q] of (data.pulls ?? []).entries()) {
    const o = local(q, `The pull number ${n + 1}`);
    const at = twoNumbers(o.at);
    if (!at || typeof q.text !== 'string' || (q.on && !liftAt(q.on)) || (q.fast && !liftAt(q.fast)) || (q.seat && !lifts.some((l) => l.id === q.seat && l.rail)) || (q.slide && !(data.slides ?? []).some((s) => s.id === q.slide))) say(`The pull number ${n + 1} needs "at", "text", and a "fast", an "on" or a "slide" the level has.`);
    else pulls.push({ id: q.id ?? `pull${n + 1}`, on: q.on ?? null, x: at[0], y: num(o.y, 1.2), z: at[1], text: q.text, fast: q.fast ?? null, seat: q.seat ?? null, go: q.go ?? null, slide: q.slide ?? null, opens: q.opens ?? [], stick: q.stick ?? null, needs: q.needs ?? null, without: q.without ?? 'Something is missing', again: !!q.again, sound: q.sound ?? null, look: q.look ?? null, face: num(q.face, 0), drum: q.drum ?? null, rope: q.rope ?? null, wall: q.wall ?? null, lines: q.lines ?? null, stand: fourNumbers(q.stand) });
    for (const id of q.opens ?? []) if (!doors.some((d) => d.id === id)) say(`The pull "${q.id}" opens the door "${id}", which the level does not have.`);
    if (q.go && !lifts.some((l) => l.id === q.go && l.moored)) say(`The pull "${q.id}" casts off "${q.go}", which is no lift that is "moored".`);
    if (q.needs && !(data.pulls ?? []).some((o) => o.id === q.needs)) say(`The pull "${q.id}" needs the pull "${q.needs}" first, which the level does not have.`);
    if (q.stick && !threeNumbers(q.stick)) say(`The pull "${q.id}" needs "stick": [x, height, z], where the dynamite lies that it lights.`);
  }
  // The show in the great tent: the rope that starts it, the doors that open with it, and the swings and burning rings the
  // plans of its houses have (src/sim/show.js has the form).
  let show = null;
  if (data.show) {
    show = { pull: data.show.pull ?? null, opens: data.show.opens ?? [], signs: data.show.signs ?? [], behind: Array.isArray(data.show.behind) && data.show.behind.length === 5 && data.show.behind.every(Number.isFinite) ? data.show.behind : null, swings: [], fires: [] };
    if (!pulls.some((q) => q.id === show.pull)) say(`The show is begun by the rope "${show.pull}", which the level does not have.`);
    for (const id of show.opens) if (!doors.some((d) => d.id === id)) say(`The show opens the door "${id}", which the level does not have.`);
    for (const [n, raw] of (data.houses ?? []).entries()) {
      const hid = raw.id ?? `house${n + 1}`;
      const f = frames.get(hid);
      const its = plans?.[raw.plan]?.show;
      if (!f || !its) continue;
      const set = (q) => {
        const [x, z] = f.pt(q.x, q.z);
        return { ...q, id: `${hid}/${q.id}`, x, z, along: f.alongX(q.along) ? 'x' : 'z' };
      };
      for (const q of its.swings ?? []) show.swings.push({ ...set(q), top: q.top + num(raw.y, 0), wide: (q.wide * Math.PI) / 180 });
      for (const q of its.fires ?? []) show.fires.push({ ...set(q), y: q.y + num(raw.y, 0) });
    }
  }
  // The snow that can come down, and the traps that lie in it (src/sim/snow.js).
  const slides = [];
  for (const [n, s] of (data.slides ?? []).entries()) {
    if (!twoNumbers(s.x) || !Array.isArray(s.way) || !s.way.length || !s.way.every(threeNumbers)) say(`Slide number ${n + 1} needs "x": [west, east] and "way": the ledges it comes over, [[north, south, height], ...].`);
    else slides.push({ id: s.id ?? `slide${n + 1}`, x: s.x, way: s.way, text: s.text ?? null });
  }
  const traps = [];
  for (const [n, t] of (data.traps ?? []).entries()) {
    const at = twoNumbers(t.at);
    if (!at || !inside(at[0], at[1])) say(`Trap number ${n + 1} needs "at": [x, z] inside the level.`);
    else traps.push({ x: at[0], y: num(t.y, base(at[0], at[1])), z: at[1] });
  }

  // The start. `then`: [x, z, y], where he sets foot when he comes in some other way than on foot (a cart on a cable):
  // from there everything must be walked to.
  const sp = data.spawn ?? {};
  const spawnAt = twoNumbers(sp.at);
  const spawn = { x: spawnAt ? spawnAt[0] : (bx0 + bx1) / 2, y: 0, z: spawnAt ? spawnAt[1] : (bz0 + bz1) / 2, yaw: (num(sp.yaw, 0) * Math.PI) / 180 };
  spawn.y = num(sp.y, floorAt(world, spawn.x, spawn.z, PLAYER.radius, base(spawn.x, spawn.z)));
  if (!spawnAt) say('The level needs "spawn": { "at": [x, z] }: where the player starts.');
  else if (!inside(spawn.x, spawn.z)) say(`The start (${spawn.x}, ${spawn.z}) is outside the level's bounds.`);
  else if (blockedAt(world, spawn.x, spawn.y, spawn.z, PLAYER.radius, PLAYER.standHeight) || inThing(spawn.x, spawn.y, spawn.z, PLAYER.radius, PLAYER.standHeight)) say(`The start (${spawn.x}, ${spawn.z}) is inside something solid.`);

  const foot = threeNumbers(sp.then) ? { x: sp.then[0], z: sp.then[1], y: sp.then[2] } : spawn;

  // The outlaws
  const enemies = [];
  const enemyIds = new Set();
  for (const [n, rawEnemy] of (data.enemies ?? []).entries()) {
    const eid = rawEnemy.id ?? `outlaw${n + 1}`;
    let e = local(rawEnemy, `The outlaw "${eid}"`);
    // A man in a cart on a cable: his place is round its middle, and he stays in it.
    const car = rawEnemy.on ? liftAt(rawEnemy.on) : null;
    if (rawEnemy.on && !car) say(`The outlaw "${eid}" is on the lift "${rawEnemy.on}", which the level does not have.`);
    if (car && twoNumbers(e.at)) e = { ...e, at: [car.x + e.at[0], car.z + e.at[1]], y: car.y, hold: true };
    const at = twoNumbers(e.at);
    if (!ENEMIES[e.type]) {
      say(`The outlaw "${eid}" is a "${e.type}", which the game does not know; the kinds are ${Object.keys(ENEMIES).join(', ')}.`);
      continue;
    }
    if (!at) {
      say(`The outlaw "${eid}" needs "at": [x, z].`);
      continue;
    }
    if (enemyIds.has(eid)) say(`Two outlaws are called "${eid}".`);
    enemyIds.add(eid);
    if (e.comes && !(flood && (e.comes === 'flood' || (e.comes === 'then' && flood.then)))) say(`The outlaw "${eid}" comes with "${e.comes}", which this level does not have.`);
    if (flood) world.tide = e.comes ? 1 : 0;
    const y = num(e.y, floorAt(world, at[0], at[1], ENEMY_BODY.r, base(at[0], at[1])));
    if (!inside(at[0], at[1])) say(`The outlaw "${eid}" at (${at[0]}, ${at[1]}) is outside the level's bounds.`);
    else if (blockedAt(world, at[0], y, at[1], ENEMY_BODY.r, ENEMY_BODY.h) || inThing(at[0], y, at[1], ENEMY_BODY.r, ENEMY_BODY.h)) say(`The outlaw "${eid}" at (${at[0]}, ${at[1]}) stands inside something solid.`);
    else if (!car && !blockedAt(world, at[0], y - 0.3, at[1], ENEMY_BODY.r, 0.25)) say(`The outlaw "${eid}" at (${at[0]}, ${at[1]}) has nothing under his feet at height ${y}.`);
    // His round: [x, z], or [x, z, y] for a stop on another floor.
    const patrol = (e.patrol ?? []).filter((q) => Array.isArray(q) && q.length >= 2 && q.every(Number.isFinite)).map((q) => [q[0], q[1], num(q[2], y)]);
    if (e.carries && !PICKUPS[e.carries]) say(`The outlaw "${eid}" carries "${e.carries}", which the game does not know.`);
    // A wanted man's own fight (src/data/bosses.js) and the places it uses: posts, or { at: [x, z], y, face }.
    let fight = null;
    if (e.fight) {
      const kind = typeof e.fight === 'string' ? e.fight : e.fight.kind;
      if (!FIGHTS[kind]) say(`The outlaw "${eid}" has the fight "${kind}", which the game does not know; they are ${Object.keys(FIGHTS).join(', ')}.`);
      else {
        fight = { kind, posts: [], to: e.fight.to ?? null, via: null, opens: e.fight.opens ?? [] };
        for (const id of fight.opens) if (!doors.some((d) => d.id === id)) say(`The outlaw "${eid}" opens the door "${id}", which the level does not have.`);
        const via = twoNumbers(e.fight.via);
        if (via) fight.via = { x: via[0], y: floorAt(world, via[0], via[1], ENEMY_BODY.r, base(via[0], via[1])), z: via[1] };
        for (const raw of e.fight.posts ?? []) {
          const q = local(typeof raw === 'string' ? { post: raw } : raw, `The fight of "${eid}"`);
          const to = twoNumbers(q.at);
          if (to) fight.posts.push({ x: to[0], y: num(q.y, floorAt(world, to[0], to[1], ENEMY_BODY.r, base(to[0], to[1]))), z: to[1], yaw: (num(q.face, 180) * Math.PI) / 180, ...(twoNumbers(q.edge) ? { edge: q.edge } : {}) });
        }
        if (FIGHTS[kind].swims && (!flood || !fight.posts.every((q) => q.edge) || fight.posts.filter((q) => q.y > flood.y[flood.y.length - 1] + 0.15).length < 3)) say(`The outlaw "${eid}" dives: he needs a level with a "flood", an "edge": [x, z] for each place of his fight, and three places that stay over the water.`);
      }
    }
    enemies.push({ fight, id: eid, type: e.type, x: at[0], y, z: at[1], yaw: (num(e.face, 180) * Math.PI) / 180, patrol, hold: !!e.hold, perch: y > 0.6 && e.hold !== false, leash: Number.isFinite(e.leash) ? e.leash : null, keeps: !!e.keeps, carries: e.carries ?? null, name: e.name ?? null, bounty: Number.isFinite(e.bounty) ? e.bounty : null, lies: Number.isFinite(e.lies) ? e.lies : null, wakes: e.wakes ?? null, ...(e.comes ? { comes: e.comes } : {}) });
  }
  if (flood) {
    world.tide = 0;
    for (const id of [flood.pull, flood.then]) if (id && !pulls.some((q) => q.id === id)) say(`The flood waits for the pull "${id}", which the level does not have.`);
  }

  // The pickups
  const pickups = [];
  for (const [n, rawPickup] of (data.pickups ?? []).entries()) {
    const p = local(rawPickup, `The ${rawPickup.kind} number ${n + 1}`);
    const at = twoNumbers(p.at);
    if (!PICKUPS[p.kind]) {
      say(`Pickup number ${n + 1} is a "${p.kind}", which the game does not know; the kinds are in src/data/pickups.js.`);
      continue;
    }
    if (!at) {
      say(`The ${p.kind} number ${n + 1} needs "at": [x, z].`);
      continue;
    }
    if (!inside(at[0], at[1])) say(`The ${p.kind} at (${at[0]}, ${at[1]}) is outside the level's bounds.`);
    pickups.push({ id: `p${n + 1}`, kind: p.kind, x: at[0], y: num(p.y, floorAt(world, at[0], at[1], 0.15, base(at[0], at[1]))), z: at[1], ...(p.comes ? { hidden: true, comes: true } : {}) });
  }

  // The gold stars (Robin, 2026-12-27: "add three golden stars to be found on each level"): things to pick up like
  // the rest, but the level is not finished without them. The ways one can be hidden are in src/sim/stars.js; `hint` is
  // what the screen says of it once the wanted man is down (Robin, 2026-12-28).
  let stars = 0;
  for (const [n, raw] of (data.stars ?? []).entries()) {
    const what = `Gold star number ${n + 1}`;
    const his = raw.with === undefined ? null : enemies.find((e) => e.id === raw.with);
    if (raw.with !== undefined && !his) say(`${what} is with "${raw.with}", but no outlaw has that id.`);
    const s = his ? { ...raw, at: [his.x, his.z], y: his.y } : local(raw, what);
    const at = twoNumbers(s.at);
    if (typeof s.hint !== 'string') say(`${what} needs a "hint": a line that helps him find it, like "Where the bell hangs."`);
    if (!at) {
      if (raw.with === undefined) say(`${what} needs "at": [x, z], a "post", or "with": an outlaw's id.`);
      continue;
    }
    const y = num(s.y, floorAt(world, at[0], at[1], 0.15, base(at[0], at[1])));
    const more = { hint: String(s.hint ?? ''), how: his ? 'with' : raw.box ? 'box' : raw.hangs ? 'hangs' : 'lies', hidden: !!(his || raw.box), with: his?.id ?? null, hangs: !!raw.hangs, fall: null, to: null };
    if (raw.hangs) {
      const floor = raycast(world, at[0], y + 0.3, at[1], 0, -1, 0, 60);
      more.to = floor ? y + 0.3 - floor.t : base(at[0], at[1]);
      if (y - more.to < HIGH) say(`${what} hangs at (${at[0]}, ${at[1]}), ${(y - more.to).toFixed(1)} m over the floor: one that hangs must be ${HIGH} m up at the least.`);
    }
    if (!inside(at[0], at[1])) say(`${what} at (${at[0]}, ${at[1]}) is outside the level's bounds.`);
    else if (!more.hidden && (blockedAt(world, at[0], y + 0.15, at[1], 0.2, 0.5) || inThing(at[0], y + 0.15, at[1], 0.2, 0.5))) say(`${what} at (${at[0]}, ${at[1]}) is inside something solid.`);
    // The trunk or the barrel it is in must have room to stand.
    const box = raw.box ? loose.find((t) => t.star === `star${n + 1}`) : null;
    const other = box && loose.find((t) => meets(box, t));
    if (box && (other || blockedAt(world, box.x, box.y + 0.06, box.z, Math.min(box.w, box.d) / 2 - 0.02, box.h - 0.12))) say(`${what} at (${at[0]}, ${at[1]}) is in a ${raw.box} that stands in ${other ? `a ${other.kind} at (${other.x}, ${other.z})` : 'something solid'}.`);
    pickups.push({ id: `star${n + 1}`, kind: 'star', x: at[0], y, z: at[1], ...more });
    stars += 1;
  }

  // The hidden places
  const secrets = [];
  for (const [n, s] of (data.secrets ?? []).entries()) {
    const at = twoNumbers(s.at);
    const size = twoNumbers(s.size);
    if (!at || !size) {
      say(`Hidden place number ${n + 1} needs "at": [x, z] and "size": [wide, deep].`);
      continue;
    }
    secrets.push({ id: s.id ?? `secret${n + 1}`, x0: at[0] - size[0] / 2, z0: at[1] - size[1] / 2, x1: at[0] + size[0] / 2, z1: at[1] + size[1] / 2, y0: num(s.y, 0) - 0.2, y1: num(s.y, 0) + 2.5, name: s.name ?? 'A hidden place' });
  }

  // The goal
  const goal = data.goal?.type === 'boss' ? { type: 'boss', enemy: data.goal.enemy, said: data.goal.said ?? null } : { type: data.goal?.type === 'home' ? 'home' : 'all' };
  if (data.goal && !['boss', 'all', 'home'].includes(data.goal.type)) say(`The goal "${data.goal.type}" does not exist; it is "boss" (bring down one named outlaw), "all" or "home" (nobody to fight, and it never ends).`);
  if (goal.type === 'home') goal.said = data.goal.said ?? null;
  if (goal.type === 'boss' && !enemyIds.has(goal.enemy)) say(`The goal is to bring down "${goal.enemy}", but no outlaw has that id.`);
  goal.stars = stars;
  if (goal.type !== 'home' && !enemies.some((e) => !ENEMIES[e.type].peaceful)) say('The level has no outlaws.');

  // The parts of a long level (src/sim/parts.js has the form).
  const isEnd = (d) => (d.flood && flood) || (d.key && PICKUPS[`key-${d.key}`]) || (d.has && pickups.some((p) => p.kind === `weapon-${d.has}`)) || (d.down && enemyIds.has(d.down)) || (d.open && doors.some((o) => o.id === d.open && o.locked)) || (d.pull && pulls.some((o) => o.id === d.pull)) || fourNumbers(d.at) || (Array.isArray(d.at) && d.at.length === 6 && d.at.every(Number.isFinite));
  const parts = [];
  for (const [n, q] of (data.parts ?? []).entries()) {
    const ends = Array.isArray(q?.done) ? q.done : [q?.done ?? {}];
    const ends2 = [...ends, ...(Array.isArray(q?.way) ? q.way : [])];
    const good = typeof q?.said === 'string' && ends.length && ends2.every(isEnd);
    if (!good) say(`Part number ${n + 1} needs "said" (what he is to do) and "done": a "key", a weapon he "has", an outlaw who is "down", a locked door that is "open", a rope one has to "pull", or a place "at": [west, north, east, south].`);
    else parts.push({ said: q.said, ...(Array.isArray(q.way) ? { way: q.way.map((d) => ({ ...d })) } : {}), done: Array.isArray(q.done) ? ends.map((d) => ({ ...d })) : { ...ends[0] } });
  }

  // What happens once, in the dark (src/sim/night.js has the form), and the men whom one of them wakes.
  const frights = [];
  for (const [n, f] of (data.frights ?? []).entries()) {
    const what = `The fright number ${n + 1}`;
    if (!(f.what in FRIGHTS)) say(`${what} is a "${f.what}", which the game does not know; they are ${Object.keys(FRIGHTS).join(', ')}.`);
    else if (!f.when || !(isEnd(f.when) || (data.frights ?? []).some((o) => o.id && o.id === f.when.fright))) say(`${what} needs "when": an end as a part has it, or { "fright": another's id }.`);
    else if (f.what === 'ghost' && !(threeNumbers(f.from) && threeNumbers(f.to))) say(`${what} needs "from" and "to": [x, height, z].`);
    else if (f.what === 'candles' && !fourNumbers(f.rect)) say(`${what} needs "rect": the place whose lights go out.`);
    else if (f.shuts && !doors.some((d) => d.id === f.shuts)) say(`${what} shuts "${f.shuts}", which the level does not have.`);
    else frights.push({ ...f, id: f.id ?? `fright${n + 1}` });
  }
  for (const e of enemies) if (e.wakes && !frights.some((f) => f.id === e.wakes) && !pulls.some((q) => q.id === e.wakes)) say(`The outlaw "${e.id}" wakes with "${e.wakes}", which is no fright and no pull.`);

  // Places where E opens a page of the menu: the board and the rack at home. { id, at, y, text, opens }.
  const places = [];
  for (const [n, raw] of (data.places ?? []).entries()) {
    const s = local(raw, `Place number ${n + 1}`);
    const at = twoNumbers(s.at);
    if (!at || !s.text || !s.opens) say(`Place number ${n + 1} needs "at": [x, z], "text" and "opens".`);
    else places.push({ id: s.id ?? `place${n + 1}`, x: at[0], y: num(s.y, floorAt(world, at[0], at[1], 0.15, base(at[0], at[1]))) + 1.4, z: at[1], text: s.text, opens: s.opens });
  }

  // Every lock has a key somewhere.
  for (const d of doors) {
    // A row of targets opens this one, or the show, or the wanted man on his way.
    if (!d.locked || d.fall || pulls.some((q) => q.opens.includes(d.id)) || sets.some((s) => s.opens === d.id) || show?.opens.includes(d.id) || enemies.some((e) => e.fight?.opens.includes(d.id))) continue;
    const kind = `key-${d.locked}`;
    if (!PICKUPS[kind]) say(`The door "${d.id}" is locked with the "${d.locked}" key, which the game does not know.`);
    else if (!pickups.some((p) => p.kind === kind) && !enemies.some((e) => e.carries === kind)) say(`The door "${d.id}" is locked with the ${d.locked} key, but nobody carries one and none lies about.`);
  }

  // Everything on the ground can be walked to from the start (locked doors counted as open).
  if (spawnAt && !errors.length) {
    const open = cloneNav(nav);
    for (const d of doors) if (!d.secret) for (const c of d.cells) open.blocked[c] = 0;
    for (const e of enemies) {
      if (e.hold || ENEMIES[e.type].peaceful) continue;
      const way = findPath(open, foot.x, foot.y, foot.z, e.x, e.y, e.z, 400000);
      const there = way && Math.abs(way[way.length - 1][2] - e.y) < 0.6;
      // A man above the ground with no stair to him holds his post (a roof, a balcony reached by a ladder); a
      // man on the ground must be reachable.
      for (const q of FIGHTS[e.fight?.kind]?.swims ? [] : [...(e.fight?.posts ?? []), ...(e.fight?.via ? [e.fight.via] : [])]) {
        const on = findPath(open, e.x, e.y, e.z, q.x, q.y, q.z, 400000);
        const end = on?.[on.length - 1];
        if (!end || Math.hypot(end[0] - q.x, end[1] - q.z) > 0.6 || Math.abs(end[2] - q.y) > 0.6) say(`The outlaw "${e.id}" cannot get to (${q.x.toFixed(1)}, ${q.z.toFixed(1)}), a place of his fight.`);
      }
      if (!there && e.carries) say(`The outlaw "${e.id}" has something one needs, and at (${e.x}, ${e.z}), height ${e.y}, nobody can walk to him.`);
      else if (!there && e.y > 0.6) e.hold = true;
      else if (!there) say(`The outlaw "${e.id}" at (${e.x}, ${e.z}) cannot be walked to from the start.`);
    }
    // Every door leads somewhere: a man walks from the one side of it to the other in a few steps (locked and hidden
    // ones counted as open). A bar left in the opening, a heap behind the door or a doorway too narrow is found here.
    const through = cloneNav(nav);
    for (const d of doors) for (const c of d.cells) through.blocked[c] = 0;
    for (const d of doors) {
      if (d.kind === 'hatch' || d.flat || d.high) continue;
      const side = (q) => {
        for (const far of [0.7, 0.9, 1.1, 1.4]) for (const off of [0, 0.25, -0.25]) {
          const i = standAt(through, d.cx + (d.alongX ? off : q * far), d.y0 + 0.1, d.cz + (d.alongX ? q * far : off));
          if (i >= 0 && !through.blocked[i]) return i;
        }
        return -1;
      };
      const [a, b] = [side(-1), side(1)];
      let long = Infinity;
      if (a >= 0 && b >= 0 && nav.piece[a] === nav.piece[b]) {
        long = 0;
        let from = [nodeX(nav, a), nodeZ(nav, a)];
        for (const to of findPath(through, from[0], nav.y[a], from[1], nodeX(nav, b), nav.y[b], nodeZ(nav, b), 400000) ?? [[Infinity, 0]]) {
          long += Math.hypot(to[0] - from[0], to[1] - from[1]);
          from = to;
        }
      }
      if (long > 5) say(`The door "${d.id}" at (${d.cx.toFixed(1)}, ${d.cz.toFixed(1)}), height ${d.y0.toFixed(1)}, cannot be walked through.`);
    }
    // A star must be walked to on any floor, by a man on foot: not up a crate, not through a hidden door, and not
    // behind a door that only a row of targets opens (no man should have to be a good shot to finish a level).
    const plain = cloneNav(nav);
    for (const d of doors) if (!d.secret && !sets.some((s) => s.opens === d.id)) for (const c of d.cells) plain.blocked[c] = 0;
    for (const p of pickups) {
      if (p.kind !== 'star' || flood) continue; // (where water rises it is what stands over it that counts: below)
      const y = p.hangs ? p.to : p.y; // one that hangs comes down to the floor under it
      const way = findPath(plain, foot.x, foot.y, foot.z, p.x, y, p.z, 400000);
      const end = way?.[way.length - 1];
      if (!end || Math.hypot(end[0] - p.x, end[1] - p.z) > PICKUP_REACH - (p.how === 'box' ? 0 : 0.4) || Math.abs(end[2] - y) > 0.8) say(`The gold star "${p.id}" at (${p.x}, ${p.z}), height ${y}, cannot be walked to from the start.`);
    }
    for (const p of pickups) {
      if (p.y > 0.6 || p.kind === 'star') continue;
      if (!findPath(open, foot.x, foot.y, foot.z, p.x, p.y, p.z, 400000)) say(`The ${p.kind} at (${p.x}, ${p.z}) cannot be walked to from the start.`);
    }
  }
  // And after the flood: from where he comes ashore every man who is not at his post, and every star.
  if (flood && !errors.length) {
    const after = cloneNav(nav);
    const top = flood.y[0] - 0.3;
    for (const d of doors) if (!d.secret) for (const c of d.cells) after.blocked[c] = 0;
    for (const s of flood.places) if (s.from > 1 || s.to < 1) for (const j of s.nodes) after.blocked[j] = 1;
    for (let j = 0; j < after.n; j++) if (after.y[j] < top) after.blocked[j] = 1;
    const there = (x, y, z, near) => flood.ashore.some((q) => {
      const way = findPath(after, q[0], q[2], q[1], x, y, z, 400000);
      const end = way?.[way.length - 1];
      return !!end && Math.hypot(end[0] - x, end[1] - z) < near && Math.abs(end[2] - y) < 0.8;
    });
    for (const e of enemies) {
      if (e.comes && !e.hold && !FIGHTS[e.fight?.kind]?.swims && !there(e.x, e.y, e.z, 0.7)) say(`The outlaw "${e.id}" comes with the flood, and at (${e.x}, ${e.z}) nobody can walk to him from where he comes ashore.`);
      if (!e.comes && pickups.some((p) => p.with === e.id)) say(`The gold star with "${e.id}" could be lost in the flood: he must be one who "comes" with it.`);
    }
    // The second time, when a bridge has come down: from what brings it there is a way to each who comes with it.
    if (flood.then) {
      for (const s of flood.places) if (s.from <= 2 && s.to >= 2) for (const j of s.nodes) after.blocked[j] = after.y[j] < top ? 1 : 0;
      const q = pulls.find((o) => o.id === flood.then);
      for (const e of enemies) if (e.comes === 'then') {
        const end = findPath(after, q.x, q.y - 1.2, q.z, e.x, e.y, e.z, 400000)?.at(-1);
        if (!end || Math.hypot(end[0] - e.x, end[1] - e.z) > 0.7 || Math.abs(end[2] - e.y) > 0.8) say(`The outlaw "${e.id}" waits behind the pull "${q.id}", and from there nobody can walk to him.`);
      }
      for (const s of flood.places) if (s.from > 1 || s.to < 1) for (const j of s.nodes) after.blocked[j] = 1;
    }
    for (const p of pickups) if (p.kind === 'star' && p.how !== 'with' && !there(p.x, p.hangs ? p.to : p.y, p.z, PICKUP_REACH)) say(`The gold star "${p.id}" at (${p.x}, ${p.z}) cannot be walked to after the flood from where he comes ashore.`);
  }
  for (const e of enemies) delete e.perch;

  // A train: the level is the train itself, standing still, and the land runs past it to the south at `speed`
  // metres a second. Who comes down on the land, under `floor`, is left behind. `hear`: how well the outlaws
  // hear in this place, against a quiet street (a train is loud).
  let train = null;
  if (data.train !== undefined) {
    if (!(data.train?.speed > 0)) say('A train needs "train": { "speed": metres a second }.');
    else train = { speed: data.train.speed, floor: num(data.train.floor, 0.6), rail: num(data.train.rail, 11.9) };
  }

  const level = {
    id,
    name: data.name ?? id,
    trial: !!data.trial,
    brief: data.brief ?? (goal.type === 'boss' ? 'Bring down the wanted man.' : 'Clear out the outlaws.'),
    sky,
    seed: num(data.seed, 1),
    par: num(data.par, 300),
    bounds,
    spawn,
    world,
    nav,
    ladders,
    doors,
    things: loose,
    tucked,
    enemies,
    pickups,
    secrets,
    places,
    lifts,
    pulls,
    show,
    frights,
    lantern: data.lantern === true, // he has a lantern on his belt here (F)
    slides,
    traps,
    foot,
    goal,
    parts,
    // Where the title's picture is taken from: [x, z], the eye's height, which way (degrees), how near.
    front: data.front ? { x: data.front.at[0], z: data.front.at[1], y: data.front.y ?? 1.7, yaw: ((data.front.yaw ?? 0) * Math.PI) / 180, pitch: ((data.front.pitch ?? 0) * Math.PI) / 180, zoom: data.front.zoom ?? 0.8, drift: data.front.drift ?? 0.6 } : null,
    train,
    land,
    water,
    flood,
    // Under this height everything is gone: beside a train the land takes it, in the mountains the canyon does.
    gone: train ? train.floor : land && Number.isFinite(land.low) ? land.low : null,
    hear: Math.max(0, num(data.hear, 1)),
    muffle: Math.max(0, num(data.muffle, 0)), // a metre of height between them counts as this many for the ear: where floors lie under floors, in rock
    // For the picture only. `haze`: how thick this place's haze is against its sky's own (a canyon is seen far across).
    haze: Math.max(0.05, num(data.haze, 1)),
    // And `sun`: { azimuth, height } where it stands over this place, if not where its sky has it (degrees).
    sun: data.sun && Number.isFinite(data.sun.azimuth) && Number.isFinite(data.sun.height) ? { azimuth: data.sun.azimuth, height: data.sun.height } : null,
    air: data.air ?? null, // for the ear alone: where the place's air changes (the rules read none of it)
    ear: data.ear ?? null, // for the ear alone: where the works of a place are heard from
    yard: data.yard ?? null, // for the ear alone: his ranch, and where the hens are heard
    song: typeof data.song === 'string' ? data.song : null, // its own song, by its name in Hank, SD's list
    songs: data.songs ?? null, // or one for each of its places, by the names the ear has for them (src/audio/sound.js, `ward`)
    sounds: Array.isArray(data.sounds) ? data.sounds : null, // the sets of sound this level alone needs, fetched when it starts
    circus: data.circus === true, // Virgil, AD draws all of it (assets/models/circus/circus.js)
    queen: data.queen === true, // Virgil, AD draws the land, the bridge and the hotel (assets/models/queen/queen.js)
    lake: data.lake === true, // and here the water, the far land and the houses (assets/models/lake/amber.js)
    rails: data.rails ?? null, // the picture of a track (src/view/rails.js)
    snow: data.snow === true ? {} : data.snow ?? null, // the picture: snow on all that lies open, snow in the air (src/view/snow.js)
    horses,
    cards,
    plates: data.plates ?? [], // painted plates with words on them (src/view/winch.js has the form)
    sets,
    view: { paper: { figures, screens, rounds, tents }, buildings, houses, horses, dressing, props, lights, roads: (data.roads ?? []).map((r) => ({ from: twoNumbers(r.from), to: twoNumbers(r.to), width: num(r.width, 8) })).filter((r) => r.from && r.to), scatter: data.scatter ?? {}, wheels: moving(data.wheels), stacks: moving(data.stacks), veil: data.veil ?? null },
  };
  return { ok: errors.length === 0, errors, level: errors.length === 0 ? level : null };
}

/** For the picture alone: a wheel that turns, a stack that smokes. Each has "at": [x, y, z]; the rules read none of it. */
function moving(list) {
  return (Array.isArray(list) ? list : []).filter((q) => threeNumbers(q?.at)).map((q) => ({ ...q, at: [...q.at] }));
}

function expandBuilding(b, add, doors, lights, panes) {
  const [cx, cz] = b.at;
  const [w, d] = b.size;
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  const z0 = cz - d / 2;
  const z1 = cz + d / 2;
  const top = b.floor + b.height;
  const tag = { building: b.id };
  if (b.floor > 0) add(x0, 0, z0, x1, b.floor, z1, 'floor', tag);
  for (const side of SIDES) {
    const alongX = side === 'n' || side === 's';
    const a0 = alongX ? x0 : z0;
    const a1 = alongX ? x1 : z1;
    const mid = alongX ? cx : cz;
    const f0 = side === 'n' ? z0 : side === 's' ? z1 - WALL : side === 'w' ? x0 : x1 - WALL;
    const f1 = f0 + WALL;
    const put = (u0, u1, v0, v1, mat = b.wall) => {
      if (u1 - u0 < 0.02 || v1 - v0 < 0.02) return;
      if (alongX) add(u0, v0, f0, u1, v1, f1, mat, tag);
      else add(f0, v0, u0, f1, v1, u1, mat, tag);
    };
    const holes = [];
    b.doors.forEach((o, k) => {
      if (o.side !== side) return;
      const c = mid + o.offset;
      holes.push({ c, half: o.width / 2, bottom: b.floor, top: b.floor + DOOR_H });
      const m = (f0 + f1) / 2;
      const door = { id: `${b.id}-door${k + 1}`, building: b.id, kind: 'door', side, alongX, locked: o.locked, open: o.open, width: o.width, height: DOOR_H, y0: b.floor, y1: b.floor + DOOR_H, solid: !o.open, mat: 'door' };
      if (alongX) Object.assign(door, { x0: c - o.width / 2, x1: c + o.width / 2, z0: m - 0.04, z1: m + 0.04, cx: c, cz: m });
      else Object.assign(door, { x0: m - 0.04, x1: m + 0.04, z0: c - o.width / 2, z1: c + o.width / 2, cx: m, cz: c });
      doors.push(door);
    });
    for (const o of b.windows) {
      if (o.side !== side) continue;
      holes.push({ c: mid + o.offset, half: o.width / 2, bottom: b.floor + o.sill, top: b.floor + o.top });
      panes.push({ alongX, c: mid + o.offset, m: (f0 + f1) / 2, w: o.width, y0: b.floor + o.sill, y1: b.floor + o.top });
    }
    holes.sort((p, q) => p.c - q.c);
    let u = a0;
    for (const o of holes) {
      put(u, o.c - o.half, 0, top);
      put(o.c - o.half, o.c + o.half, 0, o.bottom);
      put(o.c - o.half, o.c + o.half, o.top, top);
      u = o.c + o.half;
    }
    put(u, a1, 0, top);
    if (b.falseFront > 0 && side === b.front) put(a0, a1, top, top + b.falseFront);
  }
  add(x0 - 0.25, top, z0 - 0.25, x1 + 0.25, top + 0.2, z1 + 0.25, 'roof', tag);
  if (b.porch) {
    const p = b.porch;
    const dep = p.depth;
    const r =
      p.side === 'n' ? [x0, z0 - dep, x1, z0] : p.side === 's' ? [x0, z1, x1, z1 + dep] : p.side === 'w' ? [x0 - dep, z0, x0, z1] : [x1, z0, x1 + dep, z1];
    if (b.floor > 0) add(r[0], 0, r[1], r[2], b.floor, r[3], 'floor', tag);
    b.porch.rect = r;
    if (p.roof) {
      const py = b.floor + 2.6;
      add(r[0] - 0.15, py, r[1] - 0.15, r[2] + 0.15, py + 0.12, r[3] + 0.15, 'roof', tag);
      b.porch.roofTop = py + 0.12;
      // Posts along the outer edge
      const alongX = p.side === 'n' || p.side === 's';
      const len = alongX ? w : d;
      const count = Math.max(2, Math.round(len / 3.2) + 1);
      for (let k = 0; k < count; k++) {
        const t = count === 1 ? 0.5 : k / (count - 1);
        const u = (alongX ? x0 : z0) + 0.12 + t * (len - 0.24);
        const px = alongX ? u : p.side === 'w' ? r[0] + 0.1 : r[2] - 0.1;
        const pz = alongX ? (p.side === 'n' ? r[1] + 0.1 : r[3] - 0.1) : u;
        add(px - 0.07, b.floor, pz - 0.07, px + 0.07, py, pz + 0.07, 'post', tag);
      }
    }
  }
  if (b.lamp) lights.push({ x: cx, y: top - 0.6, z: cz, kind: 'lamp', inside: b.id });
}

/** The floor a thing stands on when the level gives it no height: the ground, a raised floor, a porch, a crate. */
function floorAt(world, x, z, r, base = 0) {
  let top = base;
  for (const b of gather(world, x - r, z - r, x + r, z + r, [])) {
    if (b.y1 <= base + 1.0 && b.y1 > top && x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1) top = b.y1;
  }
  return top;
}

function num(v, fallback) {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
}

function twoNumbers(v) {
  return Array.isArray(v) && v.length === 2 && v.every(Number.isFinite) ? v : null;
}

function threeNumbers(v) {
  return Array.isArray(v) && v.length === 3 && v.every(Number.isFinite) ? v : null;
}

function fourNumbers(v) {
  return Array.isArray(v) && v.length === 4 && v.every(Number.isFinite) ? v : null;
}
