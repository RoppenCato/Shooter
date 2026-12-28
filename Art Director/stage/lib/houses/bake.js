// The still light of a house, worked out once for every corner of its picture: how much of the sky and the street it sees (through
// the windows, under a porch), how much lamplight reaches it (walls stop it), and how deep it sits in a corner.
// Rays against the plan's own boxes, through a grid. Run from tools\houses-light.mjs, never in the game.  Virgil, AD, 2026-12-24.
const G = 1.0;
export function makeRays(plan) {
  const B = plan.boxes.concat(plan.things.flatMap((t) => t.boxes ?? [])), hard = plan.look.hard ?? B.length, soft = plan.look.soft ?? 0, [w, h, d] = plan.size, x0 = -w / 2 - 1, y0 = -0.5, z0 = -d / 2 - 1, nx = Math.ceil((w + 2) / G), ny = Math.ceil((h + 2) / G), nz = Math.ceil((d + 2) / G), cells = Array.from({ length: nx * ny * nz }, () => []);
  B.forEach((b, i) => { for (let y = Math.max(0, Math.floor((b[1] - y0) / G)); y <= Math.min(ny - 1, Math.floor((b[4] - y0) / G)); y++) for (let z = Math.max(0, Math.floor((b[2] - z0) / G)); z <= Math.min(nz - 1, Math.floor((b[5] - z0) / G)); z++) for (let x = Math.max(0, Math.floor((b[0] - x0) / G)); x <= Math.min(nx - 1, Math.floor((b[3] - x0) / G)); x++) cells[(y * nz + z) * nx + x].push(i); });
  const F = new Float32Array(B.length * 6); B.forEach((b, i) => { for (let k = 0; k < 6; k++) F[i * 6 + k] = b[k]; });
  const stamp = new Int32Array(B.length); let run = 0;
  /** How far a ray gets, up to `far`: Infinity when nothing stands in its way. Furniture the ray starts in is passed over. */
  const hit = (ox, oy, oz, dx, dy, dz, far) => {
    run += 1; let ix = Math.floor((ox - x0) / G), iy = Math.floor((oy - y0) / G), iz = Math.floor((oz - z0) / G), best = far, got = false; const ux = dx || 1e-9, uy = dy || 1e-9, uz = dz || 1e-9, sx = ux > 0 ? 1 : -1, sy = uy > 0 ? 1 : -1, sz = uz > 0 ? 1 : -1;
    let tx = (x0 + (ix + (sx > 0)) * G - ox) / ux, ty = (y0 + (iy + (sy > 0)) * G - oy) / uy, tz = (z0 + (iz + (sz > 0)) * G - oz) / uz; const ax = Math.abs(G / ux), ay = Math.abs(G / uy), az = Math.abs(G / uz); let t = 0;
    while (t <= best) {
      if (ix >= 0 && iy >= 0 && iz >= 0 && ix < nx && iy < ny && iz < nz) { const c = cells[(iy * nz + iz) * nx + ix]; for (let q = 0; q < c.length; q++) { const i = c[q]; if (stamp[i] === run) continue; stamp[i] = run; const k = i * 6;
        let a = (F[k] - ox) / ux, b = (F[k + 3] - ox) / ux; if (a > b) { const e = a; a = b; b = e; } let lo = a, hi = b; a = (F[k + 1] - oy) / uy; b = (F[k + 4] - oy) / uy; if (a > b) { const e = a; a = b; b = e; } if (a > lo) lo = a; if (b < hi) hi = b; a = (F[k + 2] - oz) / uz; b = (F[k + 5] - oz) / uz; if (a > b) { const e = a; a = b; b = e; } if (a > lo) lo = a; if (b < hi) hi = b;
        if (hi < lo || hi < 1e-4) continue; if (lo < 0) { if (i >= hard || hi < soft) continue; lo = 0; } if (lo < best) { best = lo; got = true; } } }
      else if ((sx > 0 ? ix >= nx : ix < 0) || (sy > 0 ? iy >= ny : iy < 0) || (sz > 0 ? iz >= nz : iz < 0)) break;
      if (tx < ty && tx < tz) { t = tx; tx += ax; ix += sx; } else if (ty < tz) { t = ty; ty += ay; iy += sy; } else { t = tz; tz += az; iz += sz; }
    }
    return got ? best : Infinity;
  };
  return hit;
}
const N = 40, FAN = Array.from({ length: N }, (_, i) => { const u = (i + 0.5) / N, r = Math.sqrt(u), a = i * 2.399963; return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - u)]; });

/** Three bytes for every corner of a mesh: open, lamp, corner shade. */
export function bakeMesh(m, plan, hit) {
  const n = m.verts, out = new Uint8Array(n * 3), memo = new Map(), lamps = plan.lamps.concat(plan.things.filter((t) => t.kind === 'lamp').map((t) => ({ x: t.x, y: t.y + 0.27, z: t.z, kind: 'table', power: t.power ?? 0.3 }))), rooms = plan.rooms, roomAt = (x, y, z) => { let best = null; for (const r of rooms) if (x > r.rect[0] && x < r.rect[2] && z > r.rect[1] && z < r.rect[3] && y >= r.y - 0.1 && y < r.y + r.h + 0.3 && (!best || r.y > best.y)) best = r; return best; }, homes = lamps.map((l) => roomAt(l.x, l.y, l.z));
  for (let i = 0; i < n; i++) {
    const nx = m.nor[i * 3], ny = m.nor[i * 3 + 1], nz = m.nor[i * 3 + 2], px = m.pos[i * 3], py = m.pos[i * 3 + 1], pz = m.pos[i * 3 + 2], key = `${Math.round(px * 25)},${Math.round(py * 25)},${Math.round(pz * 25)},${Math.round(nx * 3)},${Math.round(ny * 3)},${Math.round(nz * 3)}`; let v = memo.get(key);
    if (!v) {
      const x = px + nx * 0.03, y = Math.max(0.01, py + ny * 0.03), z = pz + nz * 0.03, up = Math.abs(ny) > 0.9 ? [1, 0, 0] : [0, 1, 0]; let t = [up[1] * nz - up[2] * ny, up[2] * nx - up[0] * nz, up[0] * ny - up[1] * nx]; const l = Math.hypot(...t) || 1; t = t.map((q) => q / l); const b = [ny * t[2] - nz * t[1], nz * t[0] - nx * t[2], nx * t[1] - ny * t[0]];
      let open = 0, all = 0, near = 0;
      for (const [a, c, e] of FAN) { const dx = t[0] * a + b[0] * c + nx * e, dy = t[1] * a + b[1] * c + ny * e, dz = t[2] * a + b[2] * c + nz * e, d = hit(x, y, z, dx, dy, dz, 40), w = dy > 0.02 ? 1 : 0.5; all += w; if (d === Infinity) open += w; const g = dy < -0.02 ? y / -dy : Infinity, q = Math.min(d, g); if (q < 0.75) near += 1 - q / 0.75; }
      open /= all; const here = roomAt(x, y, z); let lit = 0;
      lamps.forEach((L, k) => { const fire = L.kind === 'fire', dx = L.x - x, dy = L.y - (fire ? -0.25 : 0.08) - y, dz = L.z - z, d = Math.hypot(dx, dy, dz); if (d > 11) return; const f = (L.power ?? 1) * (fire ? 1.5 : 1.35) / (1 + (d / 2.1) ** 2) * (1 - (d / 11) ** 2), face = (dx * nx + dy * ny + dz * nz) / d, sees = hit(x, y, z, dx / d, dy / d, dz / d, d - (fire ? 0.5 : 0.17)) === Infinity, mine = homes[k] && here === homes[k]; if (sees) lit += f * (0.22 + 0.78 * Math.max(0, face)); if (mine && L.kind !== 'table') lit += f * 0.16 + 0.05; });
      const day = here ? Math.min(1, open * (plan.look.day ?? 2.6) + (here.base ?? plan.look.base ?? 0)) : Math.min(1, open * 1.05);
      memo.set(key, v = [Math.round(day * 31) * 8.2, Math.round(Math.min(1, lit / 2) * 63) * 4.04, Math.round((1 - Math.min(1, (near / N) * 1.5)) * 31) * 8.2]);
    }
    out.set(v, i * 3);
  }
  return out;
}
