// The plans of the houses with rooms (Robin, 2026-12-24: houses of at least three rooms, a hotel four storeys high,
// a jail joined to the sheriff's office, many ways in). The plans are Virgil, AD's: his houses.json, copied whole
// into assets/models/houses/, is read here when it lands. Until then there is none, and a level asks for none.
//
// A plan is in its own metres: x east, y up, z south, its front to +z, the origin in the middle on the ground.
//   size     [wide, high, deep], the whole plan
//   boxes    [[x0, y0, z0, x1, y1, z1, mat, "see"?]]: walls, floors, steps, rails, heavy furniture; "see" stops a
//            body and lets balls and looks through
//   doors    [{ id, x, y, z (the middle of its foot), w, h, along: "x" | "z", kind: "door" | "bars", locked, open }]
//   hatches  [{ id, x, y, z (the middle of its top face), w, d, locked, open }]
//   ladders  [{ id, x, z, y0, y1 (the floor one steps off onto), face: n | s | w | e (the way one looks), w }]
//   panes    [{ x, y, z (the middle of its foot), w, h, along }]
//   lamps    [{ x, y, z, kind: "lamp" | "fire" }]
//   things   [{ kind, x, y, z, rot }], kinds from src/data/things.js
//   posts    [{ name, x, y, z, face }]: good places for a man; a level's outlaw says "post": "<house id>/<name>"
//   rooms    [{ name, rect: [x0, z0, x1, z1], y }]
//   drawn    true when Virgil, AD's houses.js draws the plan; until then the game draws its boxes plain
// The door every level comes through (src/sim/level.js) turns a plan in quarter turns and sets it down.

const drops = import.meta.glob('../../assets/models/houses/houses.json', { eager: true, import: 'default' });

export const HOUSES = Object.fromEntries(Object.entries(Object.values(drops)[0]?.plans ?? {}).map(([id, plan]) => [id, { ...plan, boxes: plan.boxes.filter((b) => !plan.doors?.some((d) => across(b, d))) }]));

/**
 * True for a thin bar that lies across a doorway: the plans give a window with bars its bars as boxes, and the jail's
 * barred door got the same, so one opened it and walked into three bars nobody saw (2026-12-27). A door's bars are
 * the door's own.
 */
function across(b, d) {
  if (b[4] - b[1] > 0.06 || b[1] < d.y + 0.1 || b[4] > d.y + d.h) return false;
  const [a0, a1, c0, c1] = d.along === 'x' ? [b[0], b[3], b[2], b[5]] : [b[2], b[5], b[0], b[3]];
  const [mid, line] = d.along === 'x' ? [d.x, d.z] : [d.z, d.x];
  return a0 >= mid - d.w / 2 - 0.02 && a1 <= mid + d.w / 2 + 0.02 && c0 < line && c1 > line;
}
