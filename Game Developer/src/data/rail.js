// A track laid out on the plan: straights and bends one after the other, and how high it runs. Gives the way a cart on
// rails goes (a level's "lifts" with "rail": true, src/sim/lifts.js). Wade, GD, 2026-12-27, for Robin's "cart that goes into
// the mountain".
//
//   parts:   [['on', metres], ['left' | 'right', radius, degrees], ...]
//   heights: [[metres along, height], ...], rounded off where the slope changes

const STEP = 0.5;

export function railWay(at, heading, parts, heights) {
  let [x, z] = at;
  let yaw = (heading * Math.PI) / 180; // 0 north, 90 west, 180 south: as a man looks
  const flat = [[x, z]];
  for (const [what, a, b] of parts) {
    if (what === 'on') {
      const n = Math.max(1, Math.round(a / STEP));
      for (let i = 1; i <= n; i++) flat.push([x - (Math.sin(yaw) * a * i) / n, z - (Math.cos(yaw) * a * i) / n]);
      x -= Math.sin(yaw) * a;
      z -= Math.cos(yaw) * a;
      continue;
    }
    const s = what === 'left' ? 1 : -1;
    const turn = (b * Math.PI) / 180;
    // The bend's middle lies to his left or his right.
    const cx = x - s * a * Math.cos(yaw);
    const cz = z + s * a * Math.sin(yaw);
    const n = Math.max(1, Math.round((a * turn) / STEP));
    for (let i = 1; i <= n; i++) {
      const w = yaw + (s * turn * i) / n;
      flat.push([cx + s * a * Math.cos(w), cz - s * a * Math.sin(w)]);
    }
    yaw += s * turn;
    [x, z] = flat[flat.length - 1];
  }
  const along = [0];
  for (let i = 1; i < flat.length; i++) along.push(along[i - 1] + Math.hypot(flat[i][0] - flat[i - 1][0], flat[i][1] - flat[i - 1][1]));
  const high = (k) => {
    if (k <= heights[0][0]) return heights[0][1];
    for (let i = 1; i < heights.length; i++) {
      const [a, b] = [heights[i - 1], heights[i]];
      if (k <= b[0]) return a[1] + ((b[1] - a[1]) * (k - a[0])) / (b[0] - a[0]);
    }
    return heights[heights.length - 1][1];
  };
  const way = flat.map(([px, pz], i) => {
    let sum = 0;
    for (let j = -4; j <= 4; j++) sum += high(along[i] + j * 0.6);
    return [px, sum / 9, pz];
  });
  return { way, length: along[along.length - 1] };
}
