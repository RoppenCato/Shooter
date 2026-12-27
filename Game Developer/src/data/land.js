// Land that is not flat: a path that climbs, a mesa with a house's cellar under it, rock nobody climbs, and a
// canyon to fall into. Robin, 2026-12-26: "Now i want you to make a level, which is a massive hotel in the
// mountains. You should start on a path leading up to the hotel." The form and every number are Wade, GD's
// ("mine").
//
// A level says "land": {
//   low     who and what comes lower than this has fallen into the canyon and is gone
//   flats   [{ rect: [west, north, east, south], y, under?, mat? }]: level ground at height y. `under`: how far down
//           it is solid (left out: all the way); a mesa with tunnels under it is a slab.
//   ramps   [{ rect, dir: n | s | w | e (the way it climbs), y0, y1, mat? }]: ground that climbs from y0 to y1
//   rock    [{ rect, top }]: rock that stands up to `top`, wherever no flat and no ramp lies in it
//   caves   [{ rect, y, top }]: a room or a run cut into the rock, from its floor to its roof. Where two touch, a man
//           walks from one into the other; where one reaches the side of a ledge it is open there (say so for the picture
//           with a "mouth")
//   holes   [rect]: where a flat is left open, because a house with its own floor and cellar stands there
// }
// and what else it carries (`deep`, `rims`, ...) is for the picture alone (src/view/mountain.js).
//
// The world of the rules is boxes with level tops (src/sim/collide.js), so a ramp is a flight of very low steps:
// 5 cm each, which a body walks up without knowing (it steps up 40 cm). The picture draws it smooth.

/** How high one step of a ramp is. */
export const RISE = 0.05;

const inRect = (r, x, z) => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3];

/** `rect` with every rectangle of `holes` cut out of it: a list of rectangles that do not overlap. */
export function cut(rect, holes) {
  let left = [rect];
  for (const h of holes) {
    const next = [];
    for (const r of left) {
      if (h[0] >= r[2] || h[2] <= r[0] || h[1] >= r[3] || h[3] <= r[1]) {
        next.push(r);
        continue;
      }
      if (h[1] > r[1]) next.push([r[0], r[1], r[2], h[1]]);
      if (h[3] < r[3]) next.push([r[0], h[3], r[2], r[3]]);
      const z0 = Math.max(r[1], h[1]);
      const z1 = Math.min(r[3], h[3]);
      if (h[0] > r[0]) next.push([r[0], z0, h[0], z1]);
      if (h[2] < r[2]) next.push([h[2], z0, r[2], z1]);
    }
    left = next;
  }
  return left.filter((r) => r[2] - r[0] > 1e-6 && r[3] - r[1] > 1e-6);
}

/** The steps of a ramp: [{ rect, top }], from its foot to its head. */
function steps(ramp) {
  const [x0, z0, x1, z1] = ramp.rect;
  const n = Math.max(1, Math.ceil((ramp.y1 - ramp.y0) / RISE - 1e-9));
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = i / n;
    const b = (i + 1) / n;
    const top = ramp.y0 + ((i + 1) * (ramp.y1 - ramp.y0)) / n;
    if (ramp.dir === 'n') out.push({ rect: [x0, z1 - (z1 - z0) * b, x1, z1 - (z1 - z0) * a], top });
    else if (ramp.dir === 's') out.push({ rect: [x0, z0 + (z1 - z0) * a, x1, z0 + (z1 - z0) * b], top });
    else if (ramp.dir === 'w') out.push({ rect: [x1 - (x1 - x0) * b, z0, x1 - (x1 - x0) * a, z1], top });
    else out.push({ rect: [x0 + (x1 - x0) * a, z0, x0 + (x1 - x0) * b, z1], top });
  }
  return out;
}

/** What is wrong with a level's land, in plain words: a list, empty when it can be built. */
export function landFaults(land) {
  const out = [];
  const four = (r) => Array.isArray(r) && r.length === 4 && r.every(Number.isFinite) && r[0] < r[2] && r[1] < r[3];
  if (!land || typeof land !== 'object') return ['The land is not a list of things.'];
  // The ground every level stands on lies at 0, unseen: who falls must be gone before he lands on it. (The town on the cliff had
  // -8 here: he lay at the foot of the cliff with 7 health and no way up, found by the wanderer, 2026-12-28.)
  if (land.low !== undefined && !(land.low > 0)) out.push('The land\'s "low" (who comes lower has fallen) must be over 0, where the unseen ground lies.');
  (land.flats ?? []).forEach((f, n) => {
    if (!four(f?.rect) || !Number.isFinite(f.y)) out.push(`Flat number ${n + 1} of the land needs "rect": [west, north, east, south] and "y".`);
  });
  (land.ramps ?? []).forEach((r, n) => {
    if (!four(r?.rect) || !Number.isFinite(r.y0) || !Number.isFinite(r.y1) || !(r.y1 > r.y0) || !['n', 's', 'w', 'e'].includes(r.dir)) out.push(`Ramp number ${n + 1} of the land needs "rect", "dir" (n, s, w or e: the way it climbs), and "y0" under "y1".`);
  });
  (land.rock ?? []).forEach((r, n) => {
    if (!four(r?.rect) || !Number.isFinite(r.top)) out.push(`Rock number ${n + 1} of the land needs "rect" and "top".`);
  });
  (land.caves ?? []).forEach((c, n) => {
    if (!four(c?.rect) || !Number.isFinite(c.y) || !(c.top > c.y + 1.8)) out.push(`Cave number ${n + 1} of the land needs "rect", "y" (its floor) and "top" (its roof), high enough for a man.`);
  });
  (land.holes ?? []).forEach((r, n) => {
    if (!four(r)) out.push(`Hole number ${n + 1} of the land needs [west, north, east, south].`);
  });
  return out;
}

/**
 * The land as the body and the ball feel it: [{ x0, y0, z0, x1, y1, z1, mat, noStand? }]. A flat and each step of
 * a ramp is a block down to `under` (or to the bottom); rock stands wherever nothing is walked.
 */
export function landBoxes(land) {
  const out = [];
  const holes = land.holes ?? [];
  const walked = [];
  for (const f of land.flats ?? []) {
    walked.push(f.rect);
    for (const r of cut(f.rect, holes)) out.push({ x0: r[0], y0: f.under ?? 0, z0: r[1], x1: r[2], y1: f.y, z1: r[3], mat: f.mat ?? 'ground' });
  }
  for (const ramp of land.ramps ?? []) {
    walked.push(ramp.rect);
    for (const s of steps(ramp)) out.push({ x0: s.rect[0], y0: 0, z0: s.rect[1], x1: s.rect[2], y1: s.top, z1: s.rect[3], mat: ramp.mat ?? 'ground' });
  }
  for (const k of land.rock ?? []) {
    for (const r of cut(k.rect, walked)) out.push({ x0: r[0], y0: 0, z0: r[1], x1: r[2], y1: k.top, z1: r[3], mat: 'rock', noStand: true });
  }
  return (land.caves ?? []).reduce((list, c) => list.flatMap((b) => carve(b, c)), out);
}

/** What is left of a block when a cave is cut through it. */
function carve(b, c) {
  const [x0, z0, x1, z1] = c.rect;
  if (x0 >= b.x1 || x1 <= b.x0 || z0 >= b.z1 || z1 <= b.z0 || c.y >= b.y1 || c.top <= b.y0) return [b];
  const out = cut([b.x0, b.z0, b.x1, b.z1], [c.rect]).map((r) => ({ ...b, x0: r[0], z0: r[1], x1: r[2], z1: r[3] }));
  const inside = { ...b, x0: Math.max(b.x0, x0), z0: Math.max(b.z0, z0), x1: Math.min(b.x1, x1), z1: Math.min(b.z1, z1) };
  if (c.y > b.y0) out.push({ ...inside, y1: c.y, mat: 'rock', noStand: false });
  if (c.top < b.y1) out.push({ ...inside, y0: c.top });
  return out;
}

/** The height a man stands at on the land at (x, z): the top of the flat or the step there, or null off it. */
export function landFloor(land, x, z) {
  let best = null;
  for (const f of land.flats ?? []) if (inRect(f.rect, x, z) && !(land.holes ?? []).some((h) => x > h[0] && x < h[2] && z > h[1] && z < h[3]) && (best === null || f.y > best)) best = f.y;
  for (const ramp of land.ramps ?? []) {
    if (!inRect(ramp.rect, x, z)) continue;
    for (const s of steps(ramp)) if (inRect(s.rect, x, z) && (best === null || s.top > best)) best = s.top;
  }
  return best;
}

/** How far along a ramp a point is, 0 at its foot and 1 at its head. */
function along(ramp, x, z) {
  const [x0, z0, x1, z1] = ramp.rect;
  const t = ramp.dir === 'n' ? (z1 - z) / (z1 - z0) : ramp.dir === 's' ? (z - z0) / (z1 - z0) : ramp.dir === 'w' ? (x1 - x) / (x1 - x0) : (x - x0) / (x1 - x0);
  return Math.min(1, Math.max(0, t));
}

/**
 * The walked ground nearest to (x, z), smooth, for the picture: { d (how far off, 0 on it), y (its height there, a
 * ramp as a straight slope through the middle of its steps), flat (true on a flat) }. Null when there is none.
 */
export function landNear(land, x, z) {
  let best = null;
  const look = (rect, y, flat) => {
    const d = Math.hypot(Math.max(rect[0] - x, 0, x - rect[2]), Math.max(rect[1] - z, 0, z - rect[3]));
    if (!best || d < best.d - 1e-9 || (Math.abs(d - best.d) <= 1e-9 && y > best.y)) best = { d, y, flat };
  };
  for (const f of land.flats ?? []) look(f.rect, f.y, true);
  for (const ramp of land.ramps ?? []) {
    const cx = Math.min(ramp.rect[2], Math.max(ramp.rect[0], x));
    const cz = Math.min(ramp.rect[3], Math.max(ramp.rect[1], z));
    look(ramp.rect, ramp.y0 + (ramp.y1 - ramp.y0) * along(ramp, cx, cz) + RISE / 2, false);
  }
  return best;
}

/** The rock that stands at (x, z): its top, or null where there is none. */
export function rockAt(land, x, z) {
  let top = null;
  for (const k of land.rock ?? []) if (inRect(k.rect, x, z) && (top === null || k.top > top)) top = k.top;
  return top;
}
