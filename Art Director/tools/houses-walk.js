await window.houses.ready; const d = window.dev, G = d.game(), p = G.player; d.god = true; d.view.resize(); d.paused = true;
for (const e of G.enemies) if (!e.peaceful) { e.x = e.px = 50; e.z = e.pz = -58; }
for (const q of G.doors) if (/^hotel-door(4|7)$/.test(q.id)) { q.open = true; q.solid = false; }
const W = [[3.4, 6], [2.6, 0], [0.4, -5], [0, -10], [0, -14], [-1.2, -18], [-1.23, -20], [-1.23, -22.7], [1.23, -23.0], [1.23, -20], [1.1, -18.1], [-2.5, -18], [-5.6, -17.9], [-7.4, -15.2], [-8.4, -12.2], [-8.4, -8.9], [-5.4, -8.7]];
d.place(3.2, 15, 0, 3); d.paused = false; d.frames(20); let yaw = 0, pitch = 3, i = 0, n = 0, end = 0; const t0 = performance.now();
const norm = (a) => ((a + 540) % 360) - 180;
while (n < 760 && performance.now() - t0 < 88000) {
  let t = W[Math.min(i, W.length - 1)], dx = t[0] - p.x, dz = t[1] - p.z, far = Math.hypot(dx, dz); if (far < 0.45 && i < W.length) { i++; continue; }
  const done = i >= W.length, a = W[Math.min(i + 1, W.length - 1)], k = Math.max(0, 1 - far / 2.2) * 0.6; let want = done ? 180 : Math.atan2(-(dx * (1 - k) + (a[0] - p.x) * k), -(dz * (1 - k) + (a[1] - p.z) * k)) * 57.2958, up = done ? -7 : [6, 7, 5, 3, 6, 8, 6, 4, 8, 6, 2, 0, -1, -2, -3, -4, -4][i] ?? 0;
  yaw += norm(want - yaw) * 0.075; pitch += (up - pitch) * 0.05; const go = Math.atan2(-dx, -dz), rel = go - yaw / 57.2958; d.yaw = yaw / 57.2958; d.pitch = pitch / 57.2958; d.held.fwd = done ? 0 : Math.cos(rel) * 0.62; d.held.strafe = done ? 0 : -Math.sin(rel) * 0.62;
  if (done && ++end > 75) break; await g.snap('walk/f' + String(n++).padStart(4, '0'), 2, 'jpg');
}
return JSON.stringify({ n, i, at: [p.x, p.y, p.z].map((v) => +v.toFixed(1)), ms: Math.round(performance.now() - t0) });
