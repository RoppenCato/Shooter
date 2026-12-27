// The outlaws set into the lake's stills, so one sees how big it is: each held where he is put. For the pictures only.   Virgil, AD, 2026-12-27.
import { ground, PI } from './plan.js';
const H = [60, 1.6, -120];
const PUT = {
  shore: () => [[-57.6, 15.2, null, 0.45], [-50.6, 20.6, 1.62, PI / 2 + PI]],
  quay: () => [[76.6, 11.0, 1.42, 3.6], [63.2, 10.9, 1.42, 2.4]],
  hallharvest: () => [[H[0] + 0.7, H[2] - 1.6, H[1], PI + 0.1], [H[0] - 0.9, H[2] - 9.5, H[1], PI]],
  hallstilts: () => [[H[0] + 2.3, H[2] - 1.4, H[1], PI - 0.2], [H[0] - 0.6, H[2] - 8.3, H[1] + 5.25, PI], [H[0] - 6.7, H[2] - 3.4, H[1] + 2.83, PI - 0.5]],
  hallcliffs: () => [[H[0] - 4.9, H[2] + 2.0, H[1], PI - 0.6], [H[0] + 7.6, H[2] - 6.2, H[1] + 4.6, PI - 0.9]],
};
export function crew(d, kind, place) {
  const q = (PUT[place + kind] ?? PUT[place] ?? (() => []))(), E = d.game().enemies; if (!E.length) return; const S = new Set(['x', 'y', 'z', 'yaw', 'px', 'py', 'pz', 'pyaw']);
  E.forEach((e, i) => { const [x, z, y0, yaw] = q[i] ?? [0, 0, -60, 0], y = y0 ?? Math.max(ground(x, z), 1.3); e.peaceful = true; e.state = 'idle'; const v = { x, y, z, yaw, px: x, py: y, pz: z, pyaw: yaw }; for (const k of S) Object.defineProperty(e, k, { get: () => v[k], set() {}, configurable: true, enumerable: true }); });
}
