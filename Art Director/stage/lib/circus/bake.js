// The circus' still light, worked out before: which lamps reach which corner, how much sky it sees, how deep in a corner it lies.
// For the studio only; the game reads the answer (light.bin).  Virgil, AD, 2026-12-27.
import * as THREE from 'three';
// ---- the still light: rays against the triangles themselves, so a crooked wall throws a crooked shade
function rays(meshes) {
  const T = []; for (const m of meshes) for (let i = 0; i < m.idx.length; i += 3) { const [a, b, c] = [m.idx[i], m.idx[i + 1], m.idx[i + 2]]; if (m.own[a] > 5) continue; const q = (k) => [m.pos[k * 3], m.pos[k * 3 + 1], m.pos[k * 3 + 2]]; T.push([q(a), q(b), q(c)]); }
  const n = T.length, V = new Float32Array(n * 9), mid = new Float32Array(n * 3), lo = new Float32Array(n * 3), hi = new Float32Array(n * 3), order = Uint32Array.from({ length: n }, (_, i) => i); T.forEach((t, i) => { for (let k = 0; k < 3; k++) { V[i * 9 + k] = t[0][k]; V[i * 9 + 3 + k] = t[1][k] - t[0][k]; V[i * 9 + 6 + k] = t[2][k] - t[0][k]; lo[i * 3 + k] = Math.min(t[0][k], t[1][k], t[2][k]); hi[i * 3 + k] = Math.max(t[0][k], t[1][k], t[2][k]); mid[i * 3 + k] = (lo[i * 3 + k] + hi[i * 3 + k]) / 2; } });
  const box = [], kid = []; // box: 6 numbers; kid: [left, right] or [-1 - from, to]
  const build = (a, b) => { const me = kid.length; kid.push(null); const B = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], M = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = a; i < b; i++) for (let k = 0; k < 3; k++) { const q = order[i] * 3 + k; B[k] = Math.min(B[k], lo[q]); B[k + 3] = Math.max(B[k + 3], hi[q]); M[k] = Math.min(M[k], mid[q]); M[k + 3] = Math.max(M[k + 3], mid[q]); } box[me] = B; if (b - a <= 4) { kid[me] = [-1 - a, b]; return me; }
    const w = [M[3] - M[0], M[4] - M[1], M[5] - M[2]], ax = w.indexOf(Math.max(...w)), cut = (M[ax] + M[ax + 3]) / 2; let i = a, j = b - 1; while (i <= j) { if (mid[order[i] * 3 + ax] < cut) i++; else { const t = order[i]; order[i] = order[j]; order[j] = t; j--; } } if (i === a || i === b) { const s = Array.from(order.subarray(a, b)).sort((p, q) => mid[p * 3 + ax] - mid[q * 3 + ax]); order.set(s, a); i = (a + b) >> 1; } const l = build(a, i), r = build(i, b); kid[me] = [l, r]; return me; };
  if (n) build(0, n); const BX = new Float32Array(box.flat()), KD = new Int32Array(kid.flat()), stack = new Int32Array(64);
  /** How far a ray gets, up to far; any: the first thing met will do. */
  return (ox, oy, oz, dx, dy, dz, far, any = false) => {
    if (!n) return Infinity; const ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9); let best = far, got = false, top = 0; stack[top++] = 0;
    while (top) { const q = stack[--top], k = q * 6; let a = (BX[k] - ox) * ix, b = (BX[k + 3] - ox) * ix, l = Math.min(a, b), h = Math.max(a, b); a = (BX[k + 1] - oy) * iy; b = (BX[k + 4] - oy) * iy; l = Math.max(l, Math.min(a, b)); h = Math.min(h, Math.max(a, b)); a = (BX[k + 2] - oz) * iz; b = (BX[k + 5] - oz) * iz; l = Math.max(l, Math.min(a, b)); h = Math.min(h, Math.max(a, b)); if (h < Math.max(l, 0) || l > best) continue;
      const p = KD[q * 2], r = KD[q * 2 + 1]; if (p >= 0) { stack[top++] = p; stack[top++] = r; continue; }
      for (let i = -1 - p; i < r; i++) { const v = order[i] * 9, e1x = V[v + 3], e1y = V[v + 4], e1z = V[v + 5], e2x = V[v + 6], e2y = V[v + 7], e2z = V[v + 8], px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-10) continue; const inv = 1 / det, tx = ox - V[v], ty = oy - V[v + 1], tz = oz - V[v + 2], u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) continue; const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, w = (dx * qx + dy * qy + dz * qz) * inv; if (w < 0 || u + w > 1) continue; const t = (e2x * qx + e2y * qy + e2z * qz) * inv; if (t > 1e-3 && t < best) { best = t; got = true; if (any) return t; } }
    } return got ? best : Infinity;
  };
}
const N = 28, FAN = Array.from({ length: N }, (_, i) => { const u = (i + 0.5) / N, r = Math.sqrt(u), a = i * 2.399963; return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - u)]; });
/** The light of a place for each of its meshes. lamps: [{ x, y, z, c, power, reach }]; block: other meshes that only stand in the way; room: how much of a lamp's light comes back off the walls. */
export function bake(meshes, lamps, { block = [], quick = false, room = 0.13, sky = true } = {}) {
  const hit = rays([...meshes, ...block]), P = lamps.map((l) => { const c = new THREE.Color(l.c ?? '#ffc98c'); return { ...l, rgb: [c.r, c.g, c.b], p: l.power ?? 1, R: l.reach ?? 2.3 }; });
  return meshes.map((m) => { const n = m.verts, lamp = new Uint8Array(n * 3), air = new Uint8Array(n * 2), memo = new Map();
    for (let i = 0; i < n; i++) {
      let nx = m.nor[i * 3], ny = m.nor[i * 3 + 1], nz = m.nor[i * 3 + 2]; const px = m.pos[i * 3], py = m.pos[i * 3 + 1], pz = m.pos[i * 3 + 2], key = `${Math.round(px * 25)},${Math.round(py * 25)},${Math.round(pz * 25)},${Math.round(nx * 3)},${Math.round(ny * 3)},${Math.round(nz * 3)}`; let v = memo.get(key);
      if (!v) {
        const x = px + nx * 0.035, y = py + ny * 0.035, z = pz + nz * 0.035, up = Math.abs(ny) > 0.9 ? [1, 0, 0] : [0, 1, 0]; let t = [up[1] * nz - up[2] * ny, up[2] * nx - up[0] * nz, up[0] * ny - up[1] * nx]; const l = Math.hypot(...t) || 1; t = t.map((q) => q / l); const b = [ny * t[2] - nz * t[1], nz * t[0] - nx * t[2], nx * t[1] - ny * t[0]];
        let open = 0, near = 0; if (!quick) for (const [a, c, e] of FAN) { const dx = t[0] * a + b[0] * c + nx * e, dy = t[1] * a + b[1] * c + ny * e, dz = t[2] * a + b[2] * c + nz * e, d = hit(x, y, z, dx, dy, dz, sky ? 30 : 0.9); if (d === Infinity) open++; const g = dy < -0.02 && y > 0 ? y / -dy : Infinity, q = Math.min(d, g); if (q < 0.8) near += 1 - q / 0.8; } else open = N;
        const s = [0, 0, 0]; for (const L of P) { const dx = L.x - x, dy = L.y - y, dz = L.z - z, d = Math.hypot(dx, dy, dz) || 1e-3, far = L.R * 5.2; if (d > far) continue; const f = (L.p * 1.35) / (1 + (d / L.R) ** 2) * (1 - (d / far) ** 2), face = (dx * nx + dy * ny + dz * nz) / d, sees = quick || hit(x, y, z, dx / d, dy / d, dz / d, d - 0.14, true) === Infinity, q = sees ? f * (0.24 + 0.76 * Math.max(0, face)) : f * room; for (let k = 0; k < 3; k++) s[k] += L.rgb[k] * q; }
        v = [...s.map((q) => Math.round(255 * Math.min(1, Math.sqrt(q / 4)))), Math.round((255 * open) / N), Math.round(255 * (1 - Math.min(1, (near / N) * 1.6)))]; memo.set(key, v);
      }
      lamp.set(v.slice(0, 3), i * 3); air.set(v.slice(3), i * 2);
    } return { lamp, air }; });
}
