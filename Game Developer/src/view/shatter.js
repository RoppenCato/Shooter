// How a window breaks (Robin, 2026-12-29: "One shot should make a crack and hole. Second shot should blow it out with
// just some pieces left"). Pure arithmetic, no picture: a sheet of glass `w` by `h` metres is struck at (hx, hy) from its
// lower left corner. Cracks run out from there to the frame and fork on the way, rings run between them, and what lies
// between the lines are the pieces: the same ones that fly at the second ball. All numbers are Wade, GD's (mine).

const TAU = Math.PI * 2;
/** Metres from the hole at which the rings lie. The first is the hole's own rim. */
const RINGS = [0.034, 0.1, 0.23, 0.48, 0.85, 1.4, 2.3, 3.8, 6.2, 10];
/** How often a ring's stretch between two cracks is there. */
const OFTEN = [1, 0.9, 0.7, 0.5, 0.4, 0.35];
/** A crack forks where the way over to the next one is longer than this, by ring. */
const GAP = [9, 0.1, 0.17, 0.26, 0.34, 0.45, 0.6, 0.8, 1, 1];
const NEAR = 0.05; // the hole is never closer to the frame than this
const SNAP = 0.045; // a point this near the frame is on it
const MOST = 40; // cracks

const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
/** Twice the area, by its sign which way round it goes. */
export function area(poly) {
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const [a, b] = [poly[i], poly[(i + 1) % poly.length]];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s / 2;
}
export function middle(poly) {
  let x = 0;
  let y = 0;
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const [a, b] = [poly[i], poly[(i + 1) % poly.length]];
    const k = a[0] * b[1] - b[0] * a[1];
    x += (a[0] + b[0]) * k;
    y += (a[1] + b[1]) * k;
    s += k;
  }
  return Math.abs(s) < 1e-9 ? [...poly[0]] : [x / (3 * s), y / (3 * s)];
}

/** The same piece the other way round, and its edges with it. */
function turned(poly, edges) {
  const n = poly.length;
  return { poly: [...poly].reverse(), edges: poly.map((_, i) => [...edges[(2 * n - 2 - i) % n]].reverse()) };
}

/**
 * The sheet in pieces: { hole: [x, y], rim, cells, left }; `rim`: the hole's own edge, the way round.
 * `cells`: { poly, edges, ring, tone, frame }: its corners the way round, counter-clockwise; `edges[i]` is how wide the
 * crack from corner i to the next is at both ends, [0, 0] where there is none; `ring` 0 is next to the hole; `tone` 0 to 1 is
 * the piece's own luck, the same for two pieces with no crack between them; `frame` true where it stands in the frame.
 * `left`: what stays in the frame at the second ball, as { poly, edges }.
 */
export function shatter(w, h, hx, hy, rnd) {
  const cx = clamp(hx, NEAR, w - NEAR);
  const cy = clamp(hy, NEAR, h - NEAR);
  const reach = (a) => {
    const c = Math.cos(a);
    const s = Math.sin(a);
    return Math.min(c > 1e-9 ? (w - cx) / c : c < -1e-9 ? -cx / c : Infinity, s > 1e-9 ? (h - cy) / s : s < -1e-9 ? -cy / s : Infinity);
  };
  const farthest = Math.max(Math.hypot(cx, cy), Math.hypot(w - cx, cy), Math.hypot(cx, h - cy), Math.hypot(w - cx, h - cy));
  let last = RINGS.findIndex((r) => r > farthest * 0.8);
  if (last < 0) last = RINGS.length;
  last = Math.max(3, last);

  // A crack: its way, the ring it starts at, and where it crosses each ring; past the frame it stays on the frame.
  const crack = (a, from) => {
    const at = [];
    let bent = a;
    let done = null;
    for (let k = from; k <= last; k++) {
      if (done) {
        at[k] = done;
        continue;
      }
      if (k > 0) bent = a + (rnd() - 0.5) * 0.09;
      const far = reach(bent);
      const r = k === last ? Infinity : RINGS[k] * lerp(0.76, 1.26, rnd());
      if (r > far - Math.max(SNAP, far * 0.08)) {
        const p = [clamp(cx + Math.cos(bent) * far, 0, w), clamp(cy + Math.sin(bent) * far, 0, h)];
        done = { p, frame: true };
        at[k] = done;
      } else at[k] = { p: [cx + Math.cos(bent) * r, cy + Math.sin(bent) * r], frame: false };
    }
    return { a, from, at };
  };
  const cracks = [];
  const n = 8 + Math.floor(rnd() * 4);
  const turn = rnd() * TAU;
  for (let i = 0; i < n; i++) cracks.push(crack(turn + ((i + (rnd() - 0.5) * 0.6) / n) * TAU, 0));
  for (let k = 1; k < last; k++) {
    const now = [...cracks].sort((p, q) => p.a - q.a);
    for (let i = 0; i < now.length && cracks.length < MOST; i++) {
      const a = now[i];
      const b = now[(i + 1) % now.length];
      if (a.at[k].frame && b.at[k].frame) continue;
      const wide = (b.a - a.a + TAU) % TAU;
      if (wide * RINGS[k] > GAP[k] * lerp(0.7, 1.3, rnd())) cracks.push(crack(a.a + wide * lerp(0.36, 0.64, rnd()), k));
    }
  }
  cracks.sort((p, q) => p.a - q.a);

  // The corners of the frame that lie between two points on it, the way round.
  const round = 2 * (w + h);
  const along = ([x, y]) => (y <= 1e-6 ? x : x >= w - 1e-6 ? w + y : y >= h - 1e-6 ? w + h + (w - x) : 2 * w + h + (h - y));
  const CORNERS = [[w, [w, 0]], [w + h, [w, h]], [2 * w + h, [0, h]], [round, [0, 0]]];
  const corners = (p, q) => {
    const from = along(p);
    const way = (along(q) - from + round) % round;
    if (way > round / 2) return [];
    return CORNERS.map(([s, c]) => [(s - from + round) % round, c]).filter(([s]) => s > 1e-6 && s < way - 1e-6).sort((a, b) => a[0] - b[0]).map(([, c]) => c);
  };
  // A crack is widest at the hole and a hair at the far end.
  const wide = (p) => lerp(0.0042, 0.0016, clamp(Math.hypot(p[0] - cx, p[1] - cy) / 1.1, 0, 1));
  const line = (p, q) => [wide(p), wide(q)];
  const none = [0, 0];

  const cells = [];
  const left = [];
  const before = new Map(); // by crack: the piece one ring further in, to its left
  for (let k = 0; k < last; k++) {
    const here = cracks.filter((c) => c.from <= k);
    const inner = new Map(before);
    before.clear();
    for (let i = 0; i < here.length; i++) {
      const a = here[i];
      const b = here[(i + 1) % here.length];
      if (a.at[k].frame && b.at[k].frame) continue;
      const poly = [a.at[k].p];
      const edges = [];
      const to = (p, e) => {
        const o = poly[poly.length - 1];
        if (Math.hypot(p[0] - o[0], p[1] - o[1]) < 1e-4) return;
        poly.push(p);
        edges.push(e);
      };
      to(b.at[k].p, k === 0 ? line(a.at[k].p, b.at[k].p) : null); // the ring behind it: filled in below
      const back = edges.length;
      to(b.at[k + 1].p, line(b.at[k].p, b.at[k + 1].p));
      const between = cracks.filter((c) => c.from === k + 1 && (c.a - a.a + TAU) % TAU < ((b.a - a.a + TAU) % TAU || TAU) && c !== a && c !== b).sort((p, q) => ((q.a - a.a + TAU) % TAU) - ((p.a - a.a + TAU) % TAU));
      const outer = [b.at[k + 1], ...between.map((c) => c.at[k + 1]), a.at[k + 1]];
      const base = [];
      const ring = between.length > 0 || rnd() < (OFTEN[k + 1] ?? 0.3);
      for (let j = 1; j < outer.length; j++) {
        const [p, q] = [outer[j - 1], outer[j]];
        if (p.frame && q.frame) {
          const way = [...corners(q.p, p.p)].reverse();
          for (const c of [...way, q.p]) to(c, none);
          base.push([p.p, ...way, q.p]);
        } else to(q.p, ring ? line(p.p, q.p) : none);
      }
      const first = poly[0];
      const o = poly[poly.length - 1];
      const shut = line(o, first);
      if (Math.hypot(o[0] - first[0], o[1] - first[1]) < 1e-4) poly.pop();
      else edges.push(shut);
      if (poly.length < 3 || area(poly) > -6e-5) continue; // (still clockwise here)
      // The ring behind it was drawn, or not, by the piece further in; with no line between them the two are one to the eye.
      const own = inner.get(a) ?? inner.get([...here.slice(0, i)].reverse().find((c) => inner.has(c))) ?? inner.get([...here].reverse().find((c) => inner.has(c)));
      if (k > 0 && back === 1) edges[0] = own?.ring === false ? none : line(poly[0], poly[1]);
      const cell = { ...turned(poly, edges), ring: k, tone: k > 0 && own?.ring === false ? own.tone : rnd(), frame: base.length > 0 };
      cells.push(cell);
      before.set(a, { tone: cell.tone, ring });

      // What stays in the frame: a tooth on each stretch of it, or nothing. More at the foot and in the corners, less close to the ball.
      for (const b0 of base) {
        const p = b0[0];
        const q = b0[b0.length - 1];
        const long = b0.reduce((s, c, j) => (j ? s + Math.hypot(c[0] - b0[j - 1][0], c[1] - b0[j - 1][1]) : 0), 0);
        const far = Math.min(Math.hypot(p[0] - cx, p[1] - cy), Math.hypot(q[0] - cx, q[1] - cy));
        const corner = b0.length > 2;
        const foot = p[1] < 1e-6 && q[1] < 1e-6;
        const stays = (corner ? 0.88 : foot ? 0.68 : 0.46) * clamp((far - 0.08) / 0.25, 0.25, 1);
        if (rnd() > stays || long < 0.02) continue;
        const deep = Math.min(far * 0.55, (0.07 + rnd() ** 1.7 * (foot ? 0.34 : 0.26)) * clamp(long / 0.2 + 0.35, 0.5, 1.25));
        const inn = (c, d) => {
          const l = Math.hypot(cx - c[0], cy - c[1]) || 1;
          return [c[0] + ((cx - c[0]) / l) * d, c[1] + ((cy - c[1]) / l) * d];
        };
        // Its two sides run along the cracks: one tip, or a slanting edge.
        const t = rnd() < 0.5 ? lerp(0, 0.3, rnd()) : lerp(0.7, 1, rnd());
        const [pi, qi] = [inn(p, deep), inn(q, deep)];
        const tips = rnd() < 0.5 ? [[lerp(qi[0], pi[0], t), lerp(qi[1], pi[1], t)]] : t < 0.5 ? [qi, inn(p, deep * lerp(0.15, 0.5, rnd()))] : [inn(q, deep * lerp(0.15, 0.5, rnd())), pi];
        const tooth = [...b0, ...tips];
        if (area(tooth) > -1e-4) continue;
        const edge = [0.0026, 0.0026];
        left.push({ ...turned(tooth, tooth.map((_, j) => (j < b0.length - 1 ? none : edge))), tone: rnd() });
      }
    }
  }
  return { hole: [cx, cy], rim: cracks.filter((c) => c.from === 0).map((c) => c.at[0].p), cells, left };
}
