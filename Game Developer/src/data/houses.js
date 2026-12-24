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

export const HOUSES = Object.values(drops)[0]?.plans ?? {};
