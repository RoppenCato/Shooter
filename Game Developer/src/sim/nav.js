// How an outlaw finds his way: the level cut into half-metre squares, and in each square every height a man can
// stand at (the ground, a porch, a stair's step, a floor upstairs). Two standing places side by side are joined
// when one is a step from the other, so a stair joins the floors with no word said about it. The shortest way over
// the open places (A*), pulled straight. A slide along walls gets a man stuck in a corner the day a place has
// things in the way, so the outlaws have this from the start.

import { gather, hits } from './collide.js';

const SQRT2 = Math.SQRT2;
const STEP = 0.4; // a body steps up this much (src/data/player.js, stepHeight)
const REACH = 1.2; // two places side by side are never joined across more height than this
const WADE = 0.3; // an outlaw goes no deeper into water than this
const TOO_HIGH = 130; // nobody stands on the walls round the level (40 m high, 140 where the land climbs)
// The eight squares round one, in the order the links are kept.
const DC = [-1, 0, 1, -1, 1, -1, 0, 1];
const DR = [-1, -1, -1, 0, 0, 1, 1, 1];
const NEAR = [];

// Where in a square a man is tried: its middle first, then 24 places round it. A way a metre wide (a stair between
// its rails, the gap between a bed and a wall) may have no square's middle in it; one of these it has.
const SHIFTS = [];
for (const dz of [0, -0.24, 0.24, -0.48, 0.48]) for (const dx of [0, -0.24, 0.24, -0.48, 0.48]) if (dx || dz) SHIFTS.push([dx, dz]);
SHIFTS.sort((p, q) => Math.hypot(p[0], p[1]) - Math.hypot(q[0], q[1]));
const WIDE = [];

/**
 * world: the level's boxes (src/sim/collide.js). bounds: [x0, z0, x1, z1]. A man of radius r and height h can
 * stand in a square at the top of any box under his feet where nothing is in his body. Low things (a porch, a
 * first stair) are standing places of their own, a step up from the ground. Where he cannot stand in the middle
 * of a square he may stand a little to its side.
 */
export function makeNav(world, bounds, cell = 0.5, r = 0.32, h = 1.8) {
  const [x0, z0, x1, z1] = bounds;
  const cols = Math.max(1, Math.ceil((x1 - x0) / cell));
  const rows = Math.max(1, Math.ceil((z1 - z0) / cell));
  const first = new Int32Array(cols * rows + 1);
  const ys = [];
  const cells = [];
  const xs = [];
  const zs = [];
  const moved = [];
  const tops = [];
  const reach = r + cell * 0.5;
  const wet = world.water ? world.water.y - WADE : null;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const i = row * cols + col;
      const base = ys.length;
      first[i] = base;
      const cx = x0 + (col + 0.5) * cell;
      const cz = z0 + (row + 0.5) * cell;
      const wide = gather(world, cx - reach, cz - reach, cx + reach, cz + reach, WIDE);
      const stand = (x, z, off) => {
        tops.length = 0;
        for (let k = 0; k < wide.length; k++) {
          const b = wide[k];
          if (b.see || b.noStand || b.mat === 'edge' || b.y1 > TOO_HIGH || !(x + r > b.x0 + 1e-4 && x - r < b.x1 - 1e-4 && z + r > b.z0 + 1e-4 && z - r < b.z1 - 1e-4)) continue;
          if (!tops.includes(b.y1)) tops.push(b.y1);
        }
        tops.sort((p, q) => p - q);
        for (const y of tops) {
          // Nobody but the player goes into the water: no standing place deeper than a boot (world.water).
          if (wet !== null && y < wet) continue;
          // And by the water a man stands with his middle over the ground, not with his rim on a bank's or a
          // jetty's edge: a way along such places dropped the walker into the lake (2026-12-27).
          if (wet !== null) {
            let held = false;
            for (let k = 0; k < wide.length && !held; k++) {
              const b = wide[k];
              if (!b.see && b.y1 <= y + 1e-4 && b.y1 > y - STEP - 0.05 && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) held = true;
            }
            if (!held) continue;
          }
          // To the side of the middle only a height the square does not have yet.
          let have = false;
          for (let j = base; off && j < ys.length; j++) if (Math.abs(ys[j] - y) < 0.45) have = true;
          if (have) continue;
          let free = true;
          for (let k = 0; k < wide.length && free; k++) if (hits(wide[k], x - r, y, z - r, x + r, y + h, z + r)) free = false;
          if (!free) continue;
          ys.push(y);
          cells.push(i);
          xs.push(x);
          zs.push(z);
          moved.push(off ? 1 : 0);
        }
      };
      stand(cx, cz, false);
      // A square with nothing in or near it but the floors he stands on needs no second look.
      let plain = true;
      for (let k = 0; k < wide.length && plain; k++) {
        let stoodOn = false;
        for (let j = base; j < ys.length; j++) if (ys[j] === wide[k].y1) stoodOn = true;
        if (!stoodOn) plain = false;
      }
      if (!plain) for (const s of SHIFTS) stand(cx + s[0] * cell, cz + s[1] * cell, true);
    }
  }
  first[cols * rows] = ys.length;
  const n = ys.length;
  const y = Float32Array.from(ys);
  const at = Int32Array.from(cells);
  const px = Float32Array.from(xs);
  const pz = Float32Array.from(zs);
  const off = Uint8Array.from(moved);
  // Who is joined to whom: for each standing place, the one in each of the eight squares round it, or -1. Two
  // places side by side are joined when a body can walk from one to the other: on the flat always, and up or down
  // when its feet find a step at every tenth of a metre on the way (a stair, a porch's edge).
  const link = new Int32Array(n * 8).fill(-1);
  const bend = new Map(); // a link that is not a straight walk but goes round a corner: the corner, by link
  const join = (i, k, back, c, row) => {
    if (c >= cols || row >= rows) return;
    const j0 = first[row * cols + c];
    const j1 = first[row * cols + c + 1];
    let best = -1;
    let bestD = Infinity;
    let corner = null;
    for (let j = j0; j < j1; j++) {
      let via = null;
      const d = Math.abs(y[j] - y[i]);
      if (d >= bestD || d > REACH || link[j * 8 + back] >= 0) continue;
      const lo = y[i] <= y[j] ? i : j;
      const hi = lo === i ? j : i;
      if ((d > 1e-4 || off[i] || off[j]) && !walks(world, r, h, px[lo], pz[lo], y[lo], px[hi], pz[hi], y[hi])) {
        // Out of a narrow doorway straight ahead first, then to the side: the slanting line between the two
        // places can catch the post by a centimetre, where a body slides past it (the hotel's bedrooms, 2026-12-27).
        if (!(off[i] || off[j])) continue;
        const round = (x, z) => {
          const mid = climb(world, r, h, px[lo], pz[lo], y[lo], x, z);
          return mid !== null && walks(world, r, h, x, z, mid, px[hi], pz[hi], y[hi]);
        };
        via = round(px[lo], pz[hi]) ? [px[lo], pz[hi]] : round(px[hi], pz[lo]) ? [px[hi], pz[lo]] : null;
        if (!via) continue;
      }
      best = j;
      bestD = d;
      corner = via;
    }
    if (best >= 0) {
      link[i * 8 + k] = best;
      link[best * 8 + back] = i;
      if (corner) {
        bend.set(i * 8 + k, corner);
        bend.set(best * 8 + back, corner);
      }
    }
  };
  for (let i = 0; i < n; i++) {
    const c = at[i] % cols;
    const row = (at[i] - c) / cols;
    join(i, 4, 3, c + 1, row); // east, and back west
    join(i, 6, 1, c, row + 1); // south, and back north
  }
  // Across a corner only when the four places round it are all joined to each other, straight: no cutting a corner.
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 8; k++) {
      if (!DC[k] || !DR[k]) continue;
      const [side, ahead] = [DC[k] < 0 ? 3 : 4, DR[k] < 0 ? 1 : 6];
      const a = link[i * 8 + side];
      const b = link[i * 8 + ahead];
      if (a < 0 || b < 0 || bend.has(i * 8 + side) || bend.has(i * 8 + ahead) || bend.has(a * 8 + ahead) || bend.has(b * 8 + side)) continue;
      const j = link[a * 8 + (DR[k] < 0 ? 1 : 6)];
      if (j >= 0 && j === link[b * 8 + (DC[k] < 0 ? 3 : 4)]) link[i * 8 + k] = j;
    }
  }
  // Which places hang together: the ground with its porches and every floor a stair leads to are one piece; a roof
  // with no stair, the top of a wagon or of a trough are pieces of their own.
  const piece = new Int32Array(n).fill(-1);
  const todo = [];
  let pieces = 0;
  for (let s = 0; s < n; s++) {
    if (piece[s] >= 0) continue;
    piece[s] = pieces;
    todo.push(s);
    while (todo.length) {
      const i = todo.pop();
      for (let k = 0; k < 8; k++) {
        const j = link[i * 8 + k];
        if (j >= 0 && piece[j] < 0) {
          piece[j] = pieces;
          todo.push(j);
        }
      }
    }
    pieces += 1;
  }
  return { x0, z0, cell, cols, rows, r, h, n, first, y, at, px, pz, off, link, bend, piece, blocked: new Uint8Array(n), ...scratch(n) };
}

function scratch(n) {
  return { g: new Float32Array(n), f: new Float32Array(n), from: new Int32Array(n), seen: new Uint32Array(n), done: new Uint32Array(n), stamp: 0 };
}

/** True when a body walks from one place up to the next and ends at that height. */
function walks(world, r, h, xa, za, ya, xb, zb, yb) {
  const y = climb(world, r, h, xa, za, ya, xb, zb);
  return y !== null && Math.abs(y - yb) < 1e-3;
}

/**
 * Walks a body along a line: at every tenth of a metre its feet find a top no more than a step higher, and
 * nothing is in its body there. The height it ends at, or null when it cannot.
 */
function climb(world, r, h, xa, za, ya, xb, zb) {
  let y = ya;
  const n = Math.max(1, Math.ceil(Math.hypot(xb - xa, zb - za) / 0.1 - 1e-6));
  for (let s = 1; s <= n; s++) {
    const x = xa + ((xb - xa) * s) / n;
    const z = za + ((zb - za) * s) / n;
    const near = gather(world, x - r, z - r, x + r, z + r, NEAR);
    let top = -Infinity;
    for (let k = 0; k < near.length; k++) {
      const b = near[k];
      if (b.y1 > top && b.y1 <= y + STEP + 1e-4 && b.y1 > y - STEP - 0.05 && x + r > b.x0 + 1e-4 && x - r < b.x1 - 1e-4 && z + r > b.z0 + 1e-4 && z - r < b.z1 - 1e-4) top = b.y1;
    }
    if (top === -Infinity) return null;
    for (let k = 0; k < near.length; k++) if (hits(near[k], x - r, top, z - r, x + r, top + h, z + r)) return null;
    y = top;
  }
  return y;
}

/** A copy with its own scratch space, so two games on one level never read each other's searches. */
export function cloneNav(nav) {
  return { ...nav, blocked: nav.blocked.slice(), ...scratch(nav.n) };
}

/**
 * Shuts (v = 1) or opens (v = 0) every standing place whose middle is inside the rectangle and whose height is
 * between y0 and y1. Returns the numbers of those it changed.
 */
export function mark(nav, ax, az, bx, bz, v, list, y0 = -Infinity, y1 = Infinity) {
  const c0 = Math.max(0, Math.ceil((ax - nav.x0) / nav.cell - 0.5));
  const c1 = Math.min(nav.cols - 1, Math.floor((bx - nav.x0) / nav.cell - 0.5));
  const r0 = Math.max(0, Math.ceil((az - nav.z0) / nav.cell - 0.5));
  const r1 = Math.min(nav.rows - 1, Math.floor((bz - nav.z0) / nav.cell - 0.5));
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      for (let j = nav.first[r * nav.cols + c]; j < nav.first[r * nav.cols + c + 1]; j++) {
        if (nav.y[j] < y0 || nav.y[j] > y1) continue;
        if (list && nav.blocked[j] !== v) list.push(j);
        nav.blocked[j] = v;
      }
    }
  }
  return list;
}

export function cellOf(nav, x, z) {
  const c = Math.floor((x - nav.x0) / nav.cell);
  const r = Math.floor((z - nav.z0) / nav.cell);
  if (c < 0 || r < 0 || c >= nav.cols || r >= nav.rows) return -1;
  return r * nav.cols + c;
}

export function nodeX(nav, i) {
  return nav.px[i];
}

export function nodeZ(nav, i) {
  return nav.pz[i];
}

/** The open standing place in the square at (x, z) nearest the height y and within `reach` of it, or -1. */
export function standAt(nav, x, y, z, reach = 0.6) {
  const i = cellOf(nav, x, z);
  if (i < 0) return -1;
  let best = -1;
  let bestD = reach;
  for (let j = nav.first[i]; j < nav.first[i + 1]; j++) {
    const d = Math.abs(nav.y[j] - y);
    if (!nav.blocked[j] && d <= bestD) {
      bestD = d;
      best = j;
    }
  }
  return best;
}

/**
 * The nearest open standing place to a point: the one under it if there is one at its height, else looking a few
 * squares round it, where another height counts as far and another floor as very far. `piece`: only places that
 * hang together with this one (nav.piece). -1 if there is none.
 */
export function nearestOpen(nav, x, y, z, reach = 5, piece = -1) {
  const own = standAt(nav, x, y, z, 0.45);
  if (own >= 0 && (piece < 0 || nav.piece[own] === piece)) return own;
  const c = Math.min(nav.cols - 1, Math.max(0, Math.floor((x - nav.x0) / nav.cell)));
  const r = Math.min(nav.rows - 1, Math.max(0, Math.floor((z - nav.z0) / nav.cell)));
  let best = -1;
  let bestD = Infinity;
  for (let dr = -reach; dr <= reach; dr++) {
    for (let dc = -reach; dc <= reach; dc++) {
      const cc = c + dc;
      const rr = r + dr;
      if (cc < 0 || rr < 0 || cc >= nav.cols || rr >= nav.rows) continue;
      for (let j = nav.first[rr * nav.cols + cc]; j < nav.first[rr * nav.cols + cc + 1]; j++) {
        if (nav.blocked[j] || (piece >= 0 && nav.piece[j] !== piece)) continue;
        const up = Math.abs(nav.y[j] - y);
        // A man upstairs is not "near" the room under him, and one beside a trough does not stand on it.
        const d = (nodeX(nav, j) - x) ** 2 + (nodeZ(nav, j) - z) ** 2 + (up > 1 ? 400 + up * up : 9 * up * up);
        if (d < bestD) {
          bestD = d;
          best = j;
        }
      }
    }
  }
  return best;
}

/** From standing place `a`, the walk in a straight line to the point (bx, bz): the place it ends at, or -1. */
function walkLine(nav, a, ax, az, bx, bz) {
  const d = Math.hypot(bx - ax, bz - az);
  const n = Math.max(1, Math.ceil(d / (nav.cell * 0.4)));
  let cur = a;
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    const i = cellOf(nav, ax + (bx - ax) * t, az + (bz - az) * t);
    if (i < 0) return -1;
    if (i === nav.at[cur]) continue;
    let to = -1;
    for (let q = 0; q < 8; q++) {
      const j = nav.link[cur * 8 + q];
      if (j >= 0 && nav.at[j] === i && !nav.blocked[j] && !nav.bend.has(cur * 8 + q)) to = j;
    }
    if (to < 0) return -1;
    cur = to;
  }
  return cur;
}

/** True when a body can walk the straight line from one standing place to another. */
export function lineOpen(nav, a, b) {
  return walkLine(nav, a, nodeX(nav, a), nodeZ(nav, a), nodeX(nav, b), nodeZ(nav, b)) === b;
}

/**
 * The way from one point to another as a list of [x, z, y] corners (the start left out, the end included), or
 * null when there is none within `limit` standing places looked at. The heights say which floor is meant.
 */
export function findPath(nav, sx, sy, sz, tx, ty, tz, limit = 20000) {
  const start = nearestOpen(nav, sx, sy, sz);
  if (start < 0) return null;
  // The end: the nearest place that can be walked to at all. A man on a wagon or on a roof with no stair is
  // walked up to, not given up on.
  const goal = nearestOpen(nav, tx, ty, tz, 5, nav.piece[start]);
  if (goal < 0) return null;
  const exact = nav.at[goal] === cellOf(nav, tx, tz) ? [tx, tz, nav.y[goal]] : [nodeX(nav, goal), nodeZ(nav, goal), nav.y[goal]];
  if (start === goal) return [exact];
  const { cols, blocked, g, f, from, seen, done, link, at } = nav;
  const stamp = ++nav.stamp;
  const gc = at[goal] % cols;
  const gr = Math.floor(at[goal] / cols);
  // How far it is at the least: over the ground, or by the stairs it takes to get that much higher (a stair
  // is no steeper than 35 degrees: 1.4 m along for each metre up).
  const gy = nav.y[goal];
  const up = 1.4 / nav.cell;
  const h = (i) => {
    const dc = Math.abs((at[i] % cols) - gc);
    const dr = Math.abs(Math.floor(at[i] / cols) - gr);
    return Math.max(dc > dr ? dc + (SQRT2 - 1) * dr : dr + (SQRT2 - 1) * dc, Math.abs(nav.y[i] - gy) * up);
  };
  const heap = [start];
  g[start] = 0;
  f[start] = h(start);
  from[start] = -1;
  seen[start] = stamp;
  let looked = 0;
  while (heap.length) {
    const cur = pop(heap, f);
    if (done[cur] === stamp) continue;
    done[cur] = stamp;
    if (cur === goal) break;
    if (++looked > limit) return null;
    for (let k = 0; k < 8; k++) {
      const j = link[cur * 8 + k];
      if (j < 0 || blocked[j] || done[j] === stamp) continue;
      // No cutting a corner past a place that is shut.
      if (DC[k] && DR[k]) {
        const a = link[cur * 8 + (DC[k] < 0 ? 3 : 4)];
        const b = link[cur * 8 + (DR[k] < 0 ? 1 : 6)];
        if (a < 0 || b < 0 || blocked[a] || blocked[b]) continue;
      }
      const cost = g[cur] + (DC[k] && DR[k] ? SQRT2 : 1);
      if (seen[j] !== stamp || cost < g[j]) {
        seen[j] = stamp;
        g[j] = cost;
        f[j] = cost + h(j);
        from[j] = cur;
        push(heap, f, j);
      }
    }
  }
  if (done[goal] !== stamp) return null;
  const way = [];
  for (let i = goal; i !== -1; i = from[i]) way.push(i);
  way.reverse();
  // Pull it straight: from each corner, go to the farthest later corner that can be walked to directly.
  const out = [];
  let k = 0;
  while (k < way.length - 1) {
    let far = k + 1;
    // A place to the side of its square's middle is in a narrow way: he goes through it, never past it.
    let last = Math.min(way.length - 1, k + 40);
    for (let q = k + 1; q < last; q++) if (nav.off[way[q]]) last = q;
    for (let q = last; q > k + 1; q--) {
      if (lineOpen(nav, way[k], way[q])) {
        far = q;
        break;
      }
    }
    // Round a corner: through the corner itself.
    if (far === k + 1 && nav.bend.size) for (let q = 0; q < 8; q++) if (link[way[k] * 8 + q] === way[far] && nav.bend.has(way[k] * 8 + q)) out.push([...nav.bend.get(way[k] * 8 + q), nav.y[way[k]]]);
    out.push(far === way.length - 1 ? exact : [nodeX(nav, way[far]), nodeZ(nav, way[far]), nav.y[way[far]]]);
    k = far;
  }
  return out;
}

function push(heap, f, i) {
  heap.push(i);
  let k = heap.length - 1;
  while (k > 0) {
    const p = (k - 1) >> 1;
    if (f[heap[p]] <= f[heap[k]]) break;
    const s = heap[p];
    heap[p] = heap[k];
    heap[k] = s;
    k = p;
  }
}

function pop(heap, f) {
  const top = heap[0];
  const last = heap.pop();
  if (heap.length) {
    heap[0] = last;
    let k = 0;
    for (;;) {
      const a = 2 * k + 1;
      const b = a + 1;
      let m = k;
      if (a < heap.length && f[heap[a]] < f[heap[m]]) m = a;
      if (b < heap.length && f[heap[b]] < f[heap[m]]) m = b;
      if (m === k) break;
      const s = heap[m];
      heap[m] = heap[k];
      heap[k] = s;
      k = m;
    }
  }
  return top;
}
