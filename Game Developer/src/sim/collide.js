// The world as the player and the outlaws feel it: boxes with straight sides, a grid over x and z to find the near
// ones fast, a body that walks, steps up onto low things and falls, and rays for bullets and for "can he see me".
// x is east, y is up, z is south. A body stands on its feet: (x, y, z) is the point between them.

import { cardBetween } from './cards.js';

const E = 1e-4;

/**
 * boxes: [{ x0, y0, z0, x1, y1, z1, mat, ... }]. What opens or moves (the doors, the crates, the carts, the
 * windows' glass) is in world.dyn, each a box of its own with `solid`; one with `see` stops a body and lets a ball
 * and a look through (glass, the bars of a cell), and so does a box of the level itself with `see`.
 * world.ladders: the spaces in which a body is on a ladder (src/sim/player.js).
 * A box with `paper` (canvas, card) stops a body and a look, and a ball goes through it. world.cards: the cards
 * that slide (src/sim/cards.js): they stop a look alone.
 * A box with `tide` [from, to] is there only while world.tide is one of these (src/sim/flood.js); undefined: every box is.
 */
export function makeWorld(boxes, cell = 4) {
  let minX = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxZ = -Infinity;
  for (const b of boxes) {
    if (b.x0 < minX) minX = b.x0;
    if (b.z0 < minZ) minZ = b.z0;
    if (b.x1 > maxX) maxX = b.x1;
    if (b.z1 > maxZ) maxZ = b.z1;
  }
  if (!boxes.length) {
    minX = 0;
    minZ = 0;
    maxX = cell;
    maxZ = cell;
  }
  const cols = Math.max(1, Math.ceil((maxX - minX) / cell));
  const rows = Math.max(1, Math.ceil((maxZ - minZ) / cell));
  const cells = Array.from({ length: cols * rows }, () => []);
  const world = { boxes, dyn: [], ladders: [], cell, minX, minZ, cols, rows, cells, stamp: 0, tide: undefined };
  boxes.forEach((b, i) => {
    b.i = i;
    b.stamp = 0;
    const c0 = col(world, b.x0);
    const c1 = col(world, b.x1 - E);
    const r0 = row(world, b.z0);
    const r1 = row(world, b.z1 - E);
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) cells[r * cols + c].push(b);
  });
  return world;
}

/** Is this box not there now? */
const away = (b, tide) => b.tide !== undefined && tide !== undefined && (tide < b.tide[0] || tide > b.tide[1]);

function col(w, x) {
  const c = Math.floor((x - w.minX) / w.cell);
  return c < 0 ? 0 : c >= w.cols ? w.cols - 1 : c;
}

function row(w, z) {
  const r = Math.floor((z - w.minZ) / w.cell);
  return r < 0 ? 0 : r >= w.rows ? w.rows - 1 : r;
}

/** Every box that might touch the rectangle, each once, into `out`. */
export function gather(world, x0, z0, x1, z1, out) {
  out.length = 0;
  const s = ++world.stamp;
  const c0 = col(world, x0);
  const c1 = col(world, x1);
  const r0 = row(world, z0);
  const r1 = row(world, z1);
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      const list = world.cells[r * world.cols + c];
      for (let k = 0; k < list.length; k++) {
        const b = list[k];
        if (b.stamp !== s) {
          b.stamp = s;
          if (!away(b, world.tide)) out.push(b);
        }
      }
    }
  }
  for (let k = 0; k < world.dyn.length; k++) {
    const d = world.dyn[k];
    if (d.solid && d.x1 > x0 && d.x0 < x1 && d.z1 > z0 && d.z0 < z1) out.push(d);
  }
  return out;
}

export function hits(b, x0, y0, z0, x1, y1, z1) {
  return x0 < b.x1 - E && x1 > b.x0 + E && y0 < b.y1 - E && y1 > b.y0 + E && z0 < b.z1 - E && z1 > b.z0 + E;
}

const S0 = [];
const S1 = [];
const S2 = [];

/** The first box a body of radius r and height h would be inside at (x, y, z), or null. */
export function blockedAt(world, x, y, z, r, h) {
  const near = gather(world, x - r, z - r, x + r, z + r, S0);
  for (let k = 0; k < near.length; k++) if (hits(near[k], x - r, y, z - r, x + r, y + h, z + r)) return near[k];
  return null;
}

/** A body that is inside something is pushed out the short way. Returns true if it had to be moved. */
export function unstick(world, body) {
  let moved = false;
  for (let k = 0; k < 6; k++) {
    const b = blockedAt(world, body.x, body.y, body.z, body.r, body.h);
    if (!b) return moved;
    moved = true;
    const east = b.x1 - (body.x - body.r);
    const west = body.x + body.r - b.x0;
    const south = b.z1 - (body.z - body.r);
    const north = body.z + body.r - b.z0;
    const up = b.y1 - body.y;
    const least = Math.min(east, west, south, north, up <= 0.6 ? up : Infinity);
    if (least === up) body.y = b.y1;
    else if (least === east) body.x += east + E;
    else if (least === west) body.x -= west + E;
    else if (least === south) body.z += south + E;
    else body.z -= north + E;
  }
  return moved;
}

/**
 * Moves a body by (dx, dy, dz), stopping at walls, floors and ceilings, and stepping up onto anything no higher
 * than stepH while it stands on the ground. Sets body.onGround, body.ground (the box under the feet),
 * body.hitWall and body.hitHead. `stick` keeps a walking body on the ground down a step.
 */
export function moveBody(world, body, dx, dy, dz, stepH = 0.4, stick = false) {
  body.hitWall = false;
  body.hitHead = false;
  if (blockedAt(world, body.x, body.y, body.z, body.r, body.h)) unstick(world, body);
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) / 0.12));
  const sx = dx / n;
  const sy = dy / n;
  const sz = dz / n;
  const r = body.r;
  for (let i = 0; i < n; i++) {
    if (sx !== 0) slide(world, body, sx, 0, stepH);
    if (sz !== 0) slide(world, body, 0, sz, stepH);
    if (sy !== 0) {
      const ny = body.y + sy;
      const near = gather(world, body.x - r, body.z - r, body.x + r, body.z + r, S1);
      if (sy < 0) {
        let top = -Infinity;
        for (let k = 0; k < near.length; k++) {
          const b = near[k];
          if (hits(b, body.x - r, ny, body.z - r, body.x + r, ny + body.h, body.z + r) && b.y1 > top) top = b.y1;
        }
        body.y = top > -Infinity ? top : ny;
      } else {
        let bottom = Infinity;
        for (let k = 0; k < near.length; k++) {
          const b = near[k];
          if (hits(b, body.x - r, ny, body.z - r, body.x + r, ny + body.h, body.z + r) && b.y0 < bottom) bottom = b.y0;
        }
        if (bottom < Infinity) {
          body.y = bottom - body.h;
          body.hitHead = true;
        } else body.y = ny;
      }
    }
  }
  // What is under the feet now?
  let ground = groundUnder(world, body, 0.06);
  if (!ground && stick && dy <= 0) {
    ground = groundUnder(world, body, stepH + 0.02);
    if (ground) body.y = ground.y1;
  }
  body.onGround = !!ground;
  body.ground = ground;
  return body;
}

function groundUnder(world, body, reach) {
  const r = body.r;
  const near = gather(world, body.x - r, body.z - r, body.x + r, body.z + r, S1);
  let best = null;
  for (let k = 0; k < near.length; k++) {
    const b = near[k];
    if (hits(b, body.x - r, body.y - reach, body.z - r, body.x + r, body.y + 0.01, body.z + r) && (!best || b.y1 > best.y1)) best = b;
  }
  return best;
}

function slide(world, body, sx, sz, stepH) {
  const r = body.r;
  const nx = body.x + sx;
  const nz = body.z + sz;
  const near = gather(world, Math.min(nx, body.x) - r, Math.min(nz, body.z) - r, Math.max(nx, body.x) + r, Math.max(nz, body.z) + r, S2);
  let top = -Infinity;
  for (let k = 0; k < near.length; k++) {
    const b = near[k];
    if (hits(b, nx - r, body.y, nz - r, nx + r, body.y + body.h, nz + r) && b.y1 > top) top = b.y1;
  }
  if (top === -Infinity) {
    body.x = nx;
    body.z = nz;
    return;
  }
  const rise = top - body.y;
  if (body.onGround && rise > 0 && rise <= stepH + E) {
    let free = true;
    for (let k = 0; k < near.length; k++) {
      if (hits(near[k], nx - r, top, nz - r, nx + r, top + body.h, nz + r)) {
        free = false;
        break;
      }
    }
    if (free) {
      body.x = nx;
      body.z = nz;
      body.y = top;
      return;
    }
  }
  // Stopped: go as far as the nearest face.
  body.hitWall = true;
  if (sx > 0) {
    let face = Infinity;
    for (let k = 0; k < near.length; k++) if (hits(near[k], nx - r, body.y, nz - r, nx + r, body.y + body.h, nz + r) && near[k].x0 < face) face = near[k].x0;
    if (face - r > body.x) body.x = Math.min(nx, face - r);
  } else if (sx < 0) {
    let face = -Infinity;
    for (let k = 0; k < near.length; k++) if (hits(near[k], nx - r, body.y, nz - r, nx + r, body.y + body.h, nz + r) && near[k].x1 > face) face = near[k].x1;
    if (face + r < body.x) body.x = Math.max(nx, face + r);
  }
  if (sz > 0) {
    let face = Infinity;
    for (let k = 0; k < near.length; k++) if (hits(near[k], nx - r, body.y, nz - r, nx + r, body.y + body.h, nz + r) && near[k].z0 < face) face = near[k].z0;
    if (face - r > body.z) body.z = Math.min(nz, face - r);
  } else if (sz < 0) {
    let face = -Infinity;
    for (let k = 0; k < near.length; k++) if (hits(near[k], nx - r, body.y, nz - r, nx + r, body.y + body.h, nz + r) && near[k].z1 > face) face = near[k].z1;
    if (face + r < body.z) body.z = Math.max(nz, face + r);
  }
}

/**
 * Where a ray first meets a box: the distance along it and which side it met (axis 0, 1, 2 for x, y, z), or -1.
 * (dx, dy, dz) need not be a unit; the answer is in units of it.
 */
export function rayBox(b, ox, oy, oz, dx, dy, dz, maxT, out) {
  let t0 = 0;
  let t1 = maxT;
  let axis = -1;
  if (Math.abs(dx) < 1e-9) {
    if (ox < b.x0 || ox > b.x1) return -1;
  } else {
    let ta = (b.x0 - ox) / dx;
    let tb = (b.x1 - ox) / dx;
    if (ta > tb) {
      const s = ta;
      ta = tb;
      tb = s;
    }
    if (ta > t0) {
      t0 = ta;
      axis = 0;
    }
    if (tb < t1) t1 = tb;
    if (t0 > t1) return -1;
  }
  if (Math.abs(dy) < 1e-9) {
    if (oy < b.y0 || oy > b.y1) return -1;
  } else {
    let ta = (b.y0 - oy) / dy;
    let tb = (b.y1 - oy) / dy;
    if (ta > tb) {
      const s = ta;
      ta = tb;
      tb = s;
    }
    if (ta > t0) {
      t0 = ta;
      axis = 1;
    }
    if (tb < t1) t1 = tb;
    if (t0 > t1) return -1;
  }
  if (Math.abs(dz) < 1e-9) {
    if (oz < b.z0 || oz > b.z1) return -1;
  } else {
    let ta = (b.z0 - oz) / dz;
    let tb = (b.z1 - oz) / dz;
    if (ta > tb) {
      const s = ta;
      ta = tb;
      tb = s;
    }
    if (ta > t0) {
      t0 = ta;
      axis = 2;
    }
    if (tb < t1) t1 = tb;
    if (t0 > t1) return -1;
  }
  if (out) out.axis = axis;
  return t0;
}

const HIT = { axis: -1 };

/**
 * The first box a ray meets within maxT, walking the grid cell by cell so a long shot looks at few boxes.
 * Returns { t, box, nx, ny, nz } (the side's normal) or null. The direction should be a unit.
 * `still`: only what never moves (the ground, the walls), not the doors and the things. `look`: it is a look and
 * not a ball, so card and canvas stop it.
 */
export function raycast(world, ox, oy, oz, dx, dy, dz, maxT, still = false, look = false) {
  let best = maxT;
  let bestBox = null;
  let bestAxis = -1;
  for (let k = 0; !still && k < world.dyn.length; k++) {
    const b = world.dyn[k];
    if (!b.solid || b.see) continue;
    const t = rayBox(b, ox, oy, oz, dx, dy, dz, best, HIT);
    if (t >= 0 && t < best) {
      best = t;
      bestBox = b;
      bestAxis = HIT.axis;
    }
  }
  const s = ++world.stamp;
  const cell = world.cell;
  let c = col(world, ox);
  let r = row(world, oz);
  const stepC = dx > 0 ? 1 : -1;
  const stepR = dz > 0 ? 1 : -1;
  const tDeltaC = Math.abs(dx) < 1e-9 ? Infinity : cell / Math.abs(dx);
  const tDeltaR = Math.abs(dz) < 1e-9 ? Infinity : cell / Math.abs(dz);
  const edgeC = world.minX + (c + (dx > 0 ? 1 : 0)) * cell;
  const edgeR = world.minZ + (r + (dz > 0 ? 1 : 0)) * cell;
  let tMaxC = Math.abs(dx) < 1e-9 ? Infinity : Math.max(0, (edgeC - ox) / dx);
  let tMaxR = Math.abs(dz) < 1e-9 ? Infinity : Math.max(0, (edgeR - oz) / dz);
  for (let guard = 0; guard < 4096; guard++) {
    const list = world.cells[r * world.cols + c];
    for (let k = 0; k < list.length; k++) {
      const b = list[k];
      if (b.stamp === s) continue;
      b.stamp = s;
      if (b.see || (b.paper && !look) || away(b, world.tide)) continue;
      const t = rayBox(b, ox, oy, oz, dx, dy, dz, best, HIT);
      if (t >= 0 && t < best) {
        best = t;
        bestBox = b;
        bestAxis = HIT.axis;
      }
    }
    const tExit = Math.min(tMaxC, tMaxR);
    if (best <= tExit || tExit > maxT) break;
    if (tMaxC < tMaxR) {
      c += stepC;
      tMaxC += tDeltaC;
      if (c < 0 || c >= world.cols) break;
    } else {
      r += stepR;
      tMaxR += tDeltaR;
      if (r < 0 || r >= world.rows) break;
    }
  }
  if (!bestBox) return null;
  const d = bestAxis === 0 ? dx : bestAxis === 1 ? dy : dz;
  const n = d > 0 ? -1 : 1;
  return { t: best, box: bestBox, nx: bestAxis === 0 ? n : 0, ny: bestAxis === 1 ? n : 0, nz: bestAxis === 2 ? n : 0 };
}

/** The same question the slow way, looking at every box: the tests hold the fast walk against it. */
export function raycastSlow(world, ox, oy, oz, dx, dy, dz, maxT) {
  let best = maxT;
  let bestBox = null;
  for (const b of world.boxes) {
    if (b.see || b.paper || away(b, world.tide)) continue;
    const t = rayBox(b, ox, oy, oz, dx, dy, dz, best, null);
    if (t >= 0 && t < best) {
      best = t;
      bestBox = b;
    }
  }
  for (const b of world.dyn) {
    if (!b.solid || b.see) continue;
    const t = rayBox(b, ox, oy, oz, dx, dy, dz, best, null);
    if (t >= 0 && t < best) {
      best = t;
      bestBox = b;
    }
  }
  return bestBox ? { t: best, box: bestBox } : null;
}

/** True when one can see from the one point to the other: nothing solid lies between them, no canvas and no card. */
export function clearLine(world, ax, ay, az, bx, by, bz) {
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  const len = Math.hypot(dx, dy, dz);
  if (len < 1e-6) return true;
  return raycast(world, ax, ay, az, dx / len, dy / len, dz / len, len - 0.02, false, true) === null && !cardBetween(world.cards, ax, ay, az, bx, by, bz);
}
