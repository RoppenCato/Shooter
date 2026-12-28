// Striped tents: an oval of canvas on poles. The picture draws the oval (src/view/paper.js); the rules feel it as a
// row of small boxes along it (src/sim/level.js). Canvas stops a body and hides a man; a ball goes through it.
//
// A tent: { id, at: [x, z], y, r: [east-west, north-south] (half its size), square (2 an oval, 4 nearly a rectangle),
//   eave (how high its wall is), peak (how high its poles are), peaks: [[x, z], …] (one pole or two), bands (how many
//   stripes), colors: [a, b], trim, open: [[x, z, half its width], …] (where one walks in), tiers: [[how far in, how
//   high], …] (its roof as the rules feel it, where men stand high up under it) }.

/** The way to the right of one who looks at a thing that faces `deg` (0 north, 90 west, 180 south, 270 east). */
export function sideOf(deg) {
  const a = (deg * Math.PI) / 180;
  return [Math.round(-Math.cos(a) * 1e6) / 1e6, Math.round(Math.sin(a) * 1e6) / 1e6];
}

/** The tent's edge, stripe by stripe: [x, z, is there a way in here]. */
export function tentRing(t) {
  const n = t.bands ?? 36;
  const pow = 2 / (t.square ?? 2.6);
  const at = (i) => {
    const a = ((i + 0.5) / n) * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    return [t.at[0] + Math.sign(c) * Math.abs(c) ** pow * t.r[0], t.at[1] + Math.sign(s) * Math.abs(s) ** pow * t.r[1]];
  };
  return Array.from({ length: n }, (_, i) => {
    const [a, b] = [at(i), at((i + 1) % n)];
    const [mx, mz] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    return [a[0], a[1], (t.open ?? []).some(([x, z, w]) => Math.hypot(mx - x, mz - z) < w)];
  });
}

/**
 * The tent as the rules feel it: its wall as boxes [x0, y0, z0, x1, y1, z1], and its roof as a few flat ones, so that
 * it is dark in there and rain or a ball from the sky would stop.
 */
export function tentBoxes(t) {
  const ring = tentRing(t);
  const n = ring.length;
  const half = 0.09;
  const walls = [];
  for (let i = 0; i < n; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % n]];
    if (a[2]) continue;
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
    const straight = Math.min(Math.abs(dx), Math.abs(dz)) < 0.12;
    const cuts = straight ? 1 : Math.max(1, Math.ceil(Math.min(Math.abs(dx), Math.abs(dz)) / 0.3));
    for (let k = 0; k < cuts; k++) {
      const [x0, z0] = [a[0] + (dx * k) / cuts, a[1] + (dz * k) / cuts];
      const [x1, z1] = [a[0] + (dx * (k + 1)) / cuts, a[1] + (dz * (k + 1)) / cuts];
      walls.push([Math.min(x0, x1) - half, t.y, Math.min(z0, z1) - half, Math.max(x0, x1) + half, t.y + t.eave, Math.max(z0, z1) + half]);
    }
  }
  const roof = [];
  const [cx, cz] = t.at;
  let was = 1.0;
  for (const [k, lift] of t.tiers ?? [[0.62, 0.0], [0.3, 0.3], [0, 0.62]]) {
    const y = t.y + t.eave + 0.1 + (t.peak - t.eave) * lift;
    const [ox, oz, ix, iz] = [t.r[0] * was * 0.97, t.r[1] * was * 0.97, t.r[0] * k, t.r[1] * k];
    if (k === 0) roof.push([cx - ox, y, cz - oz, cx + ox, y + 0.1, cz + oz]);
    else {
      roof.push([cx - ox, y, cz - oz, cx + ox, y + 0.1, cz - iz], [cx - ox, y, cz + iz, cx + ox, y + 0.1, cz + oz]);
      roof.push([cx - ox, y, cz - iz, cx - ix, y + 0.1, cz + iz], [cx + ix, y, cz - iz, cx + ox, y + 0.1, cz + iz]);
    }
    was = k + 0.04;
  }
  return { walls, roof };
}
