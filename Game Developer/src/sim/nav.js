// How an outlaw finds his way on the ground: the level cut into half-metre squares, each open or shut, and the
// shortest way over the open ones (A*), pulled straight. A slide along walls gets a man stuck in a corner the
// day a place has things in the way, so the outlaws have this from the start.

const SQRT2 = Math.SQRT2;

/**
 * bounds: [x0, z0, x1, z1]. A square is shut when a solid box stands in it between knee and head height,
 * grown by the body's radius. Low things (a porch, a first stair) stay open: they are stepped onto.
 */
export function makeNav(boxes, bounds, cell = 0.5, r = 0.32) {
  const [x0, z0, x1, z1] = bounds;
  const cols = Math.max(1, Math.ceil((x1 - x0) / cell));
  const rows = Math.max(1, Math.ceil((z1 - z0) / cell));
  const blocked = new Uint8Array(cols * rows);
  const nav = { x0, z0, cell, cols, rows, blocked, r, g: new Float32Array(cols * rows), f: new Float32Array(cols * rows), from: new Int32Array(cols * rows), seen: new Uint32Array(cols * rows), done: new Uint32Array(cols * rows), stamp: 0 };
  for (const b of boxes) {
    if (b.y1 <= 0.46 || b.y0 >= 1.7) continue;
    mark(nav, b.x0 - r, b.z0 - r, b.x1 + r, b.z1 + r, 1);
  }
  return nav;
}

/** A copy with its own scratch space, so two games on one level never read each other's searches. */
export function cloneNav(nav) {
  const n = nav.cols * nav.rows;
  return { ...nav, blocked: nav.blocked.slice(), g: new Float32Array(n), f: new Float32Array(n), from: new Int32Array(n), seen: new Uint32Array(n), done: new Uint32Array(n), stamp: 0 };
}

/** Shuts (v = 1) or opens (v = 0) every square whose middle is inside the rectangle. Returns their numbers. */
export function mark(nav, ax, az, bx, bz, v, list) {
  const c0 = Math.max(0, Math.ceil((ax - nav.x0) / nav.cell - 0.5));
  const c1 = Math.min(nav.cols - 1, Math.floor((bx - nav.x0) / nav.cell - 0.5));
  const r0 = Math.max(0, Math.ceil((az - nav.z0) / nav.cell - 0.5));
  const r1 = Math.min(nav.rows - 1, Math.floor((bz - nav.z0) / nav.cell - 0.5));
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      if (list) {
        if (nav.blocked[r * nav.cols + c] !== v) list.push(r * nav.cols + c);
      }
      nav.blocked[r * nav.cols + c] = v;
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

export function cellX(nav, i) {
  return nav.x0 + ((i % nav.cols) + 0.5) * nav.cell;
}

export function cellZ(nav, i) {
  return nav.z0 + (Math.floor(i / nav.cols) + 0.5) * nav.cell;
}

export function isOpen(nav, x, z) {
  const i = cellOf(nav, x, z);
  return i >= 0 && !nav.blocked[i];
}

/** The nearest open square to a point, looking a few squares round it; -1 if there is none. */
export function nearestOpen(nav, x, z, reach = 5) {
  const i = cellOf(nav, x, z);
  if (i >= 0 && !nav.blocked[i]) return i;
  const c = Math.min(nav.cols - 1, Math.max(0, Math.floor((x - nav.x0) / nav.cell)));
  const r = Math.min(nav.rows - 1, Math.max(0, Math.floor((z - nav.z0) / nav.cell)));
  let best = -1;
  let bestD = Infinity;
  for (let dr = -reach; dr <= reach; dr++) {
    for (let dc = -reach; dc <= reach; dc++) {
      const cc = c + dc;
      const rr = r + dr;
      if (cc < 0 || rr < 0 || cc >= nav.cols || rr >= nav.rows) continue;
      const j = rr * nav.cols + cc;
      if (nav.blocked[j]) continue;
      const d = (cellX(nav, j) - x) ** 2 + (cellZ(nav, j) - z) ** 2;
      if (d < bestD) {
        bestD = d;
        best = j;
      }
    }
  }
  return best;
}

/** True when a body can walk the straight line between two points over open squares. */
export function lineOpen(nav, ax, az, bx, bz) {
  const d = Math.hypot(bx - ax, bz - az);
  const n = Math.max(1, Math.ceil(d / (nav.cell * 0.4)));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    if (!isOpen(nav, ax + (bx - ax) * t, az + (bz - az) * t)) return false;
  }
  return true;
}

/**
 * The way from one point to another as a list of [x, z] corners (the start left out, the end included), or
 * null when there is none within `limit` squares looked at.
 */
export function findPath(nav, sx, sz, tx, tz, limit = 20000) {
  const start = nearestOpen(nav, sx, sz);
  const goal = nearestOpen(nav, tx, tz);
  if (start < 0 || goal < 0) return null;
  if (start === goal) return [[tx, tz]];
  const { cols, rows, blocked, g, f, from, seen, done } = nav;
  const stamp = ++nav.stamp;
  const gc = goal % cols;
  const gr = Math.floor(goal / cols);
  const h = (i) => {
    const dc = Math.abs((i % cols) - gc);
    const dr = Math.abs(Math.floor(i / cols) - gr);
    return dc > dr ? dc + (SQRT2 - 1) * dr : dr + (SQRT2 - 1) * dc;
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
    const c = cur % cols;
    const r = (cur - c) / cols;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const cc = c + dc;
        const rr = r + dr;
        if (cc < 0 || rr < 0 || cc >= cols || rr >= rows) continue;
        const j = rr * cols + cc;
        if (blocked[j] || done[j] === stamp) continue;
        // No cutting a corner between two shut squares.
        if (dr && dc && (blocked[r * cols + cc] || blocked[rr * cols + c])) continue;
        const cost = g[cur] + (dr && dc ? SQRT2 : 1);
        if (seen[j] !== stamp || cost < g[j]) {
          seen[j] = stamp;
          g[j] = cost;
          f[j] = cost + h(j);
          from[j] = cur;
          push(heap, f, j);
        }
      }
    }
  }
  if (done[goal] !== stamp) return null;
  const cells = [];
  for (let i = goal; i !== -1; i = from[i]) cells.push(i);
  cells.reverse();
  // Pull it straight: from each corner, go to the farthest later corner that can be walked to directly.
  const pts = cells.map((i) => [cellX(nav, i), cellZ(nav, i)]);
  pts[pts.length - 1] = isOpen(nav, tx, tz) ? [tx, tz] : pts[pts.length - 1];
  const out = [];
  let at = 0;
  while (at < pts.length - 1) {
    let far = at + 1;
    for (let k = Math.min(pts.length - 1, at + 40); k > at + 1; k--) {
      if (lineOpen(nav, pts[at][0], pts[at][1], pts[k][0], pts[k][1])) {
        far = k;
        break;
      }
    }
    out.push(pts[far]);
    at = far;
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
