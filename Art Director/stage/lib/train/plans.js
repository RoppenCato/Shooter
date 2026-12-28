// The eleven cars of the Noon Train, as the houses' painter wants them (../houses/houses.js): the game's own plans (src\data\cars.js), and with each its outside
// (always drawn), the room within it, how its doors look and turn, and from how near the room is drawn.                       Virgil, AD, 2026-12-27.
//   makeHouses({ plans: { ...HOUSES, ...trainPlans(CARS) }, light: [houseLight, trainLight], looks: LOOKS, .. })
import { ROOMS, LOOKS } from './rooms.js';
import { FREIGHT, dusk } from './freight.js';
import { Car, blinds, F, H, IN, TOP, PORCH } from './inside.js';
import { outside } from './outside.js';
import { engine, tender, LADY } from './lady.js';
export { LOOKS };
/** near: the room is drawn from this close to its car; through: the same while one of its end doors stands open; over: not from the roofs. */
const SEEN = { near: 5, through: 42, over: 4.75 };
/** The kinds of which two run in the train: the second is another car on the same plan (its paint, its load, what lies about), known by the name the level gives it: box2, coach2 .. */
const SECOND = ['stock', 'box', 'flat', 'coach', 'sleeper'];
const WOOD = { coach: '#a2764a', diner: '#7f9a86', sleeper: '#8a5f3e', saloon: '#7d5236', express: '#76907f', caboose: '#4f6a5a', stock: '#a87f52', box: '#a87f52' }, PLAIN = ['express', 'stock', 'box'];
/** The doors at the ends open outwards, the front one hung on the east and the rear one on the west, so two that face each other never meet. */
function doors(id, plan) {
  const leaf = PLAIN.includes(id) ? 'plank' : 'glazed';
  return plan.doors.map((d) => (d.id === 'front' ? { ...d, leaf, outer: true, tint: WOOD[id], hinge: 1, swing: -1 } : d.id === 'rear' ? { ...d, leaf, outer: true, tint: WOOD[id], hinge: 0, swing: 1 }
    : { ...d, leaf: d.kind === 'bars' ? 'bars' : 'panel', tint: d.kind === 'bars' ? undefined : WOOD[id], hinge: 1, swing: -1, turn: d.id === 'kitchen' ? 1.45 : 1.62 }));
}
/** Everything in the room but its flames and lamps wears the mark 100: houses.js lets the day in stronger there. */
const windows = (m) => { for (let i = 0; i < m.own.length; i++) if (!m.own[i]) m.own[i] = 100; return m; };
/** The boxes within a car: the plan says so, or whatever stands inside its four walls. */
const within = (plan) => plan.inner ?? new Set(plan.boxes.filter((b) => b[0] > -IN - 0.01 && b[3] < IN + 0.01 && b[1] > F - 0.01 && b[4] < TOP + 0.9 && Math.max(Math.abs(b[2]), Math.abs(b[5])) < plan.len / 2 - PORCH - 0.13 && b[1] < TOP - 0.05));
const SOFT = ['bars', 'see', 'rail', 'air', 'hid'];
/** What stops the light out of doors: the plan's boxes; for the engine her round boiler as a few boxes within it. `open`: the light of day (../houses/bake.js). */
function sun(plan) {
  const B = plan.boxes.filter((b) => !SOFT.includes(b[7])).map((b) => b.slice(0, 6)), rooms = [], lamps = [], Y = LADY.y; if (plan.car === 'engine') { B.push([-0.68, Y - 0.68, -5.3, 0.68, Y + 0.68, 3.3], [-0.92, Y - 0.32, -5.3, 0.92, Y + 0.32, 3.3], [-0.32, Y - 0.92, -5.3, 0.32, Y + 0.92, 3.3], [-0.7, 0.6, -5.3, 0.7, 2.2, 3.3], [-0.24, Y + 0.9, -4.7, 0.24, Y + 1.9, -4.2], [-0.6, Y + 2.5, -5.05, 0.6, Y + 2.85, -3.85], [-0.3, Y + 0.9, -2.2, 0.3, Y + 1.55, -1.6], [-0.3, Y + 0.9, 1.1, 0.3, Y + 1.6, 1.7]); rooms.push({ name: 'cab', rect: [-2.2, 3.35, 2.2, 6.5], y: F, h: 3.1, floor: 0, base: 0.1 }); lamps.push(...plan.lamps.map((l) => ({ ...l, z: l.z + 0.1, power: 0.55 }))); }
  return { boxes: B, look: { hard: 0, day: 1.5, base: 0 }, size: [6, 7, plan.len + 5], lamps, things: [], rooms };
}
export function trainPlans(cars) {
  const out = {}, all = { ...ROOMS, ...FREIGHT };
  for (const id of ['caboose', 'stock', 'box', 'flat', 'coach', 'diner', 'sleeper', 'saloon', 'express', 'tender', 'engine']) {
    for (const second of [false, true]) { if (second && !SECOND.includes(id)) continue; const key = `car-${id}${second ? `@${id}2` : ''}`, raw = cars[`car-${id}`] && { ...cars[`car-${id}`], second }; if (!raw) continue; const h = raw.len / 2, make = all[id], plan = { ...raw, inner: within(raw) }; let made = null; const car = () => (made ??= make(plan));
    const cast = raw.boxes.filter((b) => !SOFT.includes(b[7])), more = id === 'engine' ? [[-0.95, 2.1, -5.4, 0.95, 4.0, 3.3], [-0.3, 4, -4.75, 0.3, 5.3, -4.15], [-0.75, 5.35, -5.2, 0.75, 5.75, -3.7], [-0.4, 4, -2.3, 0.4, 4.75, -1.5], [-0.4, 4, 1.0, 0.4, 4.85, 1.8], [-0.39, 4.3, -5.8, 0.39, 5.1, -5.05]] : [];
    out[key] = { ...plan, ...SEEN, look: {}, hatches: [], blind: raw.panes.length && make ? TOP : 0, doors: doors(id, raw), reach: [-H, -h, H, h], cast: [...cast, ...more], rooms: make ? [{ name: id, rect: [-H, -h, H, h], y: F, h: 3.4, floor: 0 }] : sun(raw).rooms, car: make ? car : null, sun: () => sun(raw),
      build: () => ({ ...(make ? { f0: windows(car().m), far0: raw.panes.length ? blinds(raw) : dusk(raw) } : {}), out: id === 'engine' ? engine(raw) : id === 'tender' ? tender(raw) : outside(raw) }) }; }
  }
  return out;
}
