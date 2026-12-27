// The tools the papercut figures are drawn with (src/data/paper.js). Every one gives an SVG path in metres, x to the
// right and y UP, the figure's foot at (0, 0). A path is one loop or several: the first is the outline of a piece of
// card, the next ones are holes cut through it. Pure numbers and text: the rules and the picture both read them.

const n3 = (v) => String(Math.round(v * 1000) / 1000);
const pt = (x, y) => `${n3(x)} ${n3(y)}`;

/** Straight lines from corner to corner. */
export const poly = (points) => `M${points.map(([x, y]) => pt(x, y)).join('L')}Z`;

export const rect = (x0, y0, x1, y1) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);

/** A soft line through every point, closed. A point with a third number is a sharp corner. */
export function smooth(points) {
  const n = points.length;
  const at = (i) => points[(i + n) % n];
  let d = `M${pt(points[0][0], points[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [p, a, b, q] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = a[2] ? [a[0] + (b[0] - a[0]) / 3, a[1] + (b[1] - a[1]) / 3] : [a[0] + (b[0] - p[0]) / 6, a[1] + (b[1] - p[1]) / 6];
    const c2 = b[2] ? [b[0] - (b[0] - a[0]) / 3, b[1] - (b[1] - a[1]) / 3] : [b[0] - (q[0] - a[0]) / 6, b[1] - (q[1] - a[1]) / 6];
    d += `C${pt(...c1)} ${pt(...c2)} ${pt(b[0], b[1])}`;
  }
  return `${d}Z`;
}

export function circle(cx, cy, r, ry = r) {
  const k = 0.5523;
  return `M${pt(cx + r, cy)}C${pt(cx + r, cy + ry * k)} ${pt(cx + r * k, cy + ry)} ${pt(cx, cy + ry)}C${pt(cx - r * k, cy + ry)} ${pt(cx - r, cy + ry * k)} ${pt(cx - r, cy)}C${pt(cx - r, cy - ry * k)} ${pt(cx - r * k, cy - ry)} ${pt(cx, cy - ry)}C${pt(cx + r * k, cy - ry)} ${pt(cx + r, cy - ry * k)} ${pt(cx + r, cy)}Z`;
}

/** A star, or a sun: n points at R, the notches between them at r. `turn` in degrees. */
export function star(cx, cy, n, R, r, turn = 90) {
  const out = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (turn * Math.PI) / 180 + (i * Math.PI) / n;
    const q = i % 2 ? r : R;
    out.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
  }
  return poly(out);
}

/** A flower's edge: n soft petals. */
export function petals(cx, cy, n, R, r, turn = 90) {
  const out = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (turn * Math.PI) / 180 + (i * Math.PI) / n;
    const q = i % 2 ? r : R;
    out.push(i % 2 ? [cx + Math.cos(a) * q, cy + Math.sin(a) * q, 1] : [cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
  }
  return smooth(out);
}

/** A cog wheel. */
export function gear(cx, cy, R, n, deep = R * 0.16) {
  const out = [];
  for (let i = 0; i < n; i++) {
    for (const [f, q] of [[-0.3, R - deep], [-0.2, R], [0.2, R], [0.3, R - deep]]) {
      const a = ((i + f) / n) * Math.PI * 2;
      out.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
  }
  return poly(out);
}

/** Holes in a ring: n round ones of radius r at R from the middle. */
export const holes = (cx, cy, n, R, r, turn = 0) => Array.from({ length: n }, (_, i) => circle(cx + Math.cos(((i + turn) / n) * Math.PI * 2) * R, cy + Math.sin(((i + turn) / n) * Math.PI * 2) * R, r)).join('');

/** Holes like the slits between a wheel's spokes. */
export function slits(cx, cy, n, r0, r1, fill = 0.7) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const h = (Math.PI / n) * fill;
    const at = (q, b) => [cx + Math.cos(b) * q, cy + Math.sin(b) * q];
    d += poly([at(r0, a - h * 0.8), at((r0 + r1) / 2, a - h), at(r1, a - h), at(r1, a), at(r1, a + h), at((r0 + r1) / 2, a + h), at(r0, a + h * 0.8)]);
  }
  return d;
}

/** A leaf-shaped hole or leaf: from (x, y) `long` metres in the direction `deg`. */
export function leaf(x, y, long, wide, deg) {
  const a = (deg * Math.PI) / 180;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const at = (u, v, k) => [x + u * c - v * s, y + u * s + v * c, ...(k ? [1] : [])];
  return smooth([at(0, 0, 1), at(long * 0.45, wide / 2), at(long, 0, 1), at(long * 0.45, -wide / 2)]);
}

/** A row of n points along the lower edge of a band: a curtain's hem, an awning, teeth. `soft`: round, not sharp. */
export function hem(x0, x1, top, low, n, deep, soft = true) {
  const w = (x1 - x0) / n;
  let d = `M${pt(x0, top)}L${pt(x1, top)}L${pt(x1, low)}`;
  for (let i = n; i > 0; i--) {
    const [b, a] = [x0 + i * w, x0 + (i - 1) * w];
    d += soft ? `C${pt(b, low - deep * 1.3)} ${pt(a, low - deep * 1.3)} ${pt(a, low)}` : `L${pt((a + b) / 2, low - deep)}L${pt(a, low)}`;
  }
  return `${d}Z`;
}

/** Waves along the upper edge of a band, each leaning over: a paper theatre's sea. */
export function sea(x0, x1, low, top, n, high) {
  const w = (x1 - x0) / n;
  let d = `M${pt(x0, low)}L${pt(x1, low)}L${pt(x1, top)}`;
  for (let i = n; i > 0; i--) {
    const a = x0 + (i - 1) * w;
    d += `C${pt(a + w * 0.75, top)} ${pt(a + w * 0.5, top + high * 0.35)} ${pt(a + w * 0.42, top + high)}C${pt(a + w * 0.3, top + high * 0.5)} ${pt(a + w * 0.2, top)} ${pt(a, top)}`;
  }
  return `${d}Z`;
}

/** An arm, a leg, a neck, a tail: a band along a line of points, `wide` metres across at each of them, its ends round. */
export function limb(points, wide) {
  const n = points.length;
  const w = Array.isArray(wide) ? wide : points.map(() => wide);
  const dir = points.map((_, i) => {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(n - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  });
  const side = (i, s) => [points[i][0] - dir[i][1] * (w[i] / 2) * s, points[i][1] + dir[i][0] * (w[i] / 2) * s];
  const out = [];
  out.push([points[0][0] - dir[0][0] * w[0] * 0.42, points[0][1] - dir[0][1] * w[0] * 0.42]);
  for (let i = 0; i < n; i++) out.push(side(i, 1));
  out.push([points[n - 1][0] + dir[n - 1][0] * w[n - 1] * 0.42, points[n - 1][1] + dir[n - 1][1] * w[n - 1] * 0.42]);
  for (let i = n - 1; i >= 0; i--) out.push(side(i, -1));
  return smooth(out);
}

/** The right half of a shape, from its top to its foot, and its mirror image: the whole. */
export const both = (half) => smooth([...half, ...[...half].reverse().filter(([x]) => Math.abs(x) > 1e-6).map(([x, y, k]) => (k ? [-x, y, k] : [-x, y]))]);

/** The loops of a path as lists of points, its curves cut into pieces about `unit` metres long (no more than `most`). */
export function loops(d, unit = 0.05, most = 7) {
  const words = d.match(/[MLHVCQZ]|-?\d*\.?\d+(?:e-?\d+)?/gi) ?? [];
  const out = [];
  let now = null;
  let [x, y, i, cmd] = [0, 0, 0, 'M'];
  const num = () => Number(words[i++]);
  while (i < words.length) {
    if (/[a-z]/i.test(words[i])) cmd = words[i++];
    const up = cmd.toUpperCase();
    const rel = cmd !== up;
    const [bx, by] = rel ? [x, y] : [0, 0];
    if (up === 'Z') {
      now = null;
      continue;
    }
    if (up === 'M') {
      [x, y] = [bx + num(), by + num()];
      now = [[x, y]];
      out.push(now);
      cmd = rel ? 'l' : 'L';
      continue;
    }
    if (!now) out.push((now = [[x, y]]));
    if (up === 'L') [x, y] = [bx + num(), by + num()];
    else if (up === 'H') x = bx + num();
    else if (up === 'V') y = by + num();
    else {
      const c = up === 'C' ? [num(), num(), num(), num(), num(), num()] : [num(), num(), num(), num()];
      for (let k = 0; k < c.length; k += 2) {
        c[k] += bx;
        c[k + 1] += by;
      }
      const p0 = [x, y];
      const p = up === 'C' ? c : [p0[0] + ((c[0] - p0[0]) * 2) / 3, p0[1] + ((c[1] - p0[1]) * 2) / 3, c[2] + ((c[0] - c[2]) * 2) / 3, c[3] + ((c[1] - c[3]) * 2) / 3, c[2], c[3]];
      const far = Math.hypot(p[0] - p0[0], p[1] - p0[1]) + Math.hypot(p[2] - p[0], p[3] - p[1]) + Math.hypot(p[4] - p[2], p[5] - p[3]);
      const fine = Math.min(most, Math.max(3, Math.ceil(far / unit)));
      for (let k = 1; k < fine; k++) {
        const t = k / fine;
        const u = 1 - t;
        now.push([u * u * u * p0[0] + 3 * u * u * t * p[0] + 3 * u * t * t * p[2] + t * t * t * p[4], u * u * u * p0[1] + 3 * u * u * t * p[1] + 3 * u * t * t * p[3] + t * t * t * p[5]]);
      }
      [x, y] = [p[4], p[5]];
    }
    now.push([x, y]);
  }
  // A loop that ends where it began says that point once.
  for (const l of out) {
    const [a, b] = [l[0], l[l.length - 1]];
    if (l.length > 1 && Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-4) l.pop();
  }
  return out.filter((l) => l.length > 2);
}

/** Is the point on the card: inside the outline and in none of its holes? */
export function onCard(list, x, y) {
  let inside = false;
  for (const l of list) {
    for (let i = 0, j = l.length - 1; i < l.length; j = i++) {
      const [ax, ay] = l[i];
      const [bx, by] = l[j];
      if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
    }
  }
  return inside;
}
