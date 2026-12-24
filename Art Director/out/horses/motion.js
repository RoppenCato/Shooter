// How a horse lives while he stands: he breathes, rests a hind leg, swishes, flicks an ear, stamps a fly off, dozes, turns
// his head to whoever comes near; and when a gun goes off he throws the head up, lays the ears back, goes back against
// the rope and has to step to stay under himself. Nothing of it is a clip: every horse is in his own time.
//   const m = makeMotion({ seed, tied });
//   m.step(dt, { yaw, far, calm }) -> a stance for rig.js.   yaw: where you are from his nose (degrees, his left positive), far: metres
//   m.startle(strength 0..1, side)     m.on = (what, strength) => {}: 'stamp', 'step', 'snort', 'pull', for the ear
// Virgil, AD, 2026-12-24.
import { random } from './coat.js';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (x, a = 0, b = 1) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const { sin, cos, PI, exp, abs, sign } = Math;
/** What the head does when nobody comes: neck, nape and head, nose down positive; how the ears lie. */
const EASY = [
  { p: [2, 2, 0], ear: 14, long: [4, 9], w: 4 }, { p: [16, 13, -9], ear: 34, long: [9, 20], w: 4, doze: 1 }, { p: [26, 17, -12], ear: 26, long: [4, 9], w: 1.4, side: 7 },
  { p: [0, 3, 2], ear: 8, long: [2.5, 6], w: 2, side: 17 }, { p: [-5, -2, 3], ear: 0, long: [2, 5], w: 1.2, side: 9 },
];
/** At a trough or at the hay: the head down most of the time, and up again to look about. */
const DOWN = { drink: { p: [38, 30, -32], ear: 20, long: [5, 11], w: 7, down: 1 }, eat: { p: [26, 18, -20], ear: 16, long: [6, 14], w: 7, down: 2 } };
export function makeMotion({ seed = 1, tied = true, does = null } = {}) {
  const R = random('live' + seed), between = (a, b) => a + (b - a) * R(), pick = () => { const list = does ? [DOWN[does], EASY[0], EASY[3]] : EASY; let r = R() * list.reduce((s, e) => s + e.w, 0); for (const e of list) if ((r -= e.w) <= 0) return e; return EASY[0]; };
  let firstDown = false;
  // springs: a value that is drawn to a place, with some of its own weight
  const S = {}; if (does && R() < 0.8) firstDown = true; const to = (n, want, hard, dt, damp = 1) => { const s = (S[n] ??= { x: want, v: 0 }), w = hard; s.v += (w * w * (want - s.x) - 2 * damp * w * s.v) * dt; s.x += s.v * dt; return s.x; };
  // easing: a value that follows and never jumps, at any frame rate
  const E = {}, ease = (n, want, quick, dt) => (E[n] = n in E ? E[n] + (want - E[n]) * (1 - exp(-dt * quick)) : want);
  let t = between(0, 40), pose = firstDown ? DOWN[does] : pick(), poseT = between(0, 6), side = R() < 0.5 ? -1 : 1, rest = R() < 0.7 ? (R() < 0.5 ? -1 : 1) : 0, restT = between(3, 12), swish = -9, swishT = between(1, 5), swishK = 1, fright = 0, shy = 0, away = 0, watched = 0, act = null, actT = between(3, 14), nearT = 0, bored = 0, rear = 9, rearK = 0, scare = 0, scareT = 0, scareP = 0, bout = false, due = null, RL = 0.95, toldStep = -9, toldPull = -9, reared = 0;
  const flick = { L: -9, R: -9 }, feet = Object.fromEntries(['FL', 'FR', 'HL', 'HR'].map((n) => [n, { x: 0, z: 0, up: 0, k: 1, from: [0, 0], to: [0, 0], high: 0 }]));
  const M = { on: null, get fright() { return fright; }, say(w, k = 1) { // in a long fight a frightened horse does not tell every hoof, nor pull at every shot
    if (w === 'step' && k < 1) { if (t - toldStep < (fright > 0.2 ? 0.9 : 0.25)) return; toldStep = t; } if (w === 'pull') { if (t - toldPull < 4) return; toldPull = t; } M.on?.(w, k); } };
  // each horse has his own nerve: how long before he starts, how fast he comes up, and whether he comes up at all
  M.startle = (k = 1, from = 0) => { if (k >= 0.06 && !(due && due.k >= k)) due = { k, from, t: due ? due.t : between(0.02, 0.17) }; };
  const start = ({ k, from }) => { const fresh = k > fright + 0.12; fright = Math.max(fright, clamp(k)); shy = Math.max(shy, 0.4 + 1.6 * k); if (fresh) { away = from ? -sign(from) : R() < 0.5 ? -1 : 1; if (act) act.left ??= 1; if (k > 0.5) { scare = k; scareT = 0; scareP = tied ? k : 0; } swish = t; swishK = 0.6 + k; if (rear > 1.2 && R() < (k - 0.62) * 5) { rear = 0; RL = between(0.84, 1.10); reared = k; rearK = 0.55 + 0.55 * k * between(0.8, 1.1); } } };
  M.step = (dt, { yaw = 0, far = 99 } = {}) => {
    dt = Math.min(dt, 0.05); t += dt; fright *= exp(-dt * (fright > 0.5 ? 0.55 : 0.8)); if (fright < 0.01) fright = 0; shy = Math.max(0, shy - dt * 0.12);
    if (due && (due.t -= dt) <= 0) { start(due); due = null; }
    const calm = fright < 0.12, near = far < 6.5 && abs(yaw) < 140; nearT = near ? nearT + dt : 0; bored = near ? Math.min(1, bored + dt / 7) : Math.max(0, bored - dt / 12); rear += dt;
    if ((poseT -= dt) < 0) { pose = calm && shy > 0.3 ? EASY[4] : pose.down ? EASY[R() < 0.6 ? 0 : 3] : pick(); poseT = between(...pose.long); side = R() < 0.5 ? -1 : 1; }
    // a hind leg at rest, only when all is well
    if ((restT -= dt) < 0) { rest = calm && shy < 0.2 && R() < 0.75 ? (R() < 0.5 ? -1 : 1) : 0; restT = between(9, 26); } if (!calm || act) rest = act?.what === 'shift' ? rest : calm ? rest : 0;
    const rl = to('rl', rest > 0 ? 1 : 0, 3.2, dt), rr = to('rr', rest < 0 ? 1 : 0, 3.2, dt);
    // where the head goes
    const chew = ease('chew', pose.down && watched < 0.3 && calm ? 1 : 0, 7, dt), mouth = chew * (does === 'drink' ? 1.2 * sin(t * 5.2) : 2.6 * sin(t * 7.4) + 1.5 * sin(t * 2.1)), watch = near && !(pose.doze && nearT < 0.7) ? smooth(far, 6.5, 4.8) * (1 - (does ? 0.96 : 0.75) * smooth(bored, 0.55, 0.95)) : 0, w = (watched = watch) * (calm ? 1 : 0.4), turn = clamp(yaw, -62, 62) * w, s = (pose.side ?? 0) * side * (1 - w), f = fright;
    const jolt = f * (1 + 0.12 * sin(t * 21)), hy = to('hy', turn * 0.30 + s * 0.8 - away * 9 * f, f > 0.3 ? 9 : 3.2, dt, 0.8), gy = to('gy', turn * 0.36 + s, f > 0.3 ? 10 : 3.6, dt, 0.8), ey = to('ey', turn * 0.32 + s * 0.6 + away * 7 * f, f > 0.3 ? 11 : 4.2, dt, 0.8);
    const h1 = to('h1', pose.p[0] * (1 - w) * (1 - f) - 5 * w - 27 * jolt, f > 0.3 ? 11 : 2.4, dt, 0.75), h2 = to('h2', pose.p[1] * (1 - w) * (1 - f) - 19 * jolt, f > 0.3 ? 12 : 2.7, dt, 0.75), h3 = to('h3', pose.p[2] * (1 - w) * (1 - f) + 2 * w + 15 * jolt, f > 0.3 ? 13 : 3, dt, 0.75);
    // small things he does
    if ((actT -= dt) < 0 && calm) { const r = R(); act = r < 0.34 ? { what: 'stamp', leg: R() < 0.5 ? 'FL' : 'FR', t: 0, long: 0.62 } : r < 0.52 ? { what: 'paw', leg: R() < 0.5 ? 'FL' : 'FR', t: 0, long: 2.2 } : r < 0.74 ? { what: 'shake', t: 0, long: 1.0 } : { what: 'nod', t: 0, long: 1.1 }; if (near && act.what === 'paw') act = { what: 'nod', t: 0, long: 1.1 }; actT = between(7, 22); }
    let nod = 0, shake = 0; const lift = { FL: [0, 0, 0], FR: [0, 0, 0] };
    if (act) { const a = act; const was = a.t; a.t += dt; const k = a.t / a.long;
      if (a.what === 'shake') shake = sin(a.t * 27) * sin(PI * clamp(k)); if (a.what === 'nod') { nod = sin(a.t * 11.4) * sin(PI * clamp(k)); if (was < 0.3 && a.t >= 0.3) M.say('snort', 0.4); }
      if (a.what === 'stamp') { const u = k < 0.55 ? smooth(k, 0, 0.5) : 1 - smooth(k, 0.62, 0.78); lift[a.leg] = [0.015 * u, 0.155 * u, 22 * u]; if (was / a.long < 0.78 && k >= 0.78) M.say('stamp', 1); }
      if (a.what === 'paw') { const c = (a.t % 1.1) / 1.1, u = c < 0.42 ? smooth(c, 0, 0.42) : 1 - smooth(c, 0.42, 0.95), h = sin(PI * clamp(c / 0.5)); lift[a.leg] = [0.19 * u, 0.13 * h * (c < 0.5 ? 1 : 0), 16 * h * (c < 0.5 ? 1 : 0)]; if ((was % 1.1) / 1.1 < 0.5 && c >= 0.5) M.say('stamp', 0.5); }
      if (a.left !== undefined) { a.left -= dt / 0.18; const g = clamp(a.left); shake *= g; nod *= g; if (a.leg) lift[a.leg] = lift[a.leg].map((v) => v * g); } // a fright ends it, not at once
      if (k >= 1 || a.left <= 0) act = null; }
    // a shot close by: the forehand comes off the ground, the forefeet strike, and he lands
    const rk = rear < RL ? rear / RL : 1, up = rear < RL ? sin(PI * Math.pow(rk, 0.8)) * rearK : 0; if (rear < RL) { for (const [n, d] of [['FL', 0], ['FR', 0.13]]) { const u = smooth(rk, 0.05 + d * 0.5, 0.30 + d) * (1 - smooth(rk, 0.74 + d * 0.7, 0.90 + d * 0.7)) * rearK; lift[n] = [lift[n][0] + 0.06 * u + 0.05 * u * sin(rear * 17 + d * 20), lift[n][1] + 0.30 * u + 0.05 * u * sin(rear * 19 + d * 24), lift[n][2] + 34 * u]; if (rear - dt < (0.88 + d * 0.7) * RL && rear >= (0.88 + d * 0.7) * RL) M.say('step', 1); } }
    // the body: breath, the hip that sinks, and the pull back from a shot
    const breath = sin(t * (1.45 + 1.8 * f)) * (1 + f), bz = to('bz', -0.21 * f, f > 0.3 ? 7 : 1.6, dt, 0.85), bx = to('bx', away * 0.10 * f + 0.022 * (rr - rl), f > 0.3 ? 7 : 2.4, dt, 0.85), by = to('by', -0.035 * f, 8, dt);
    // told when it is seen: the snort as his head comes up, the pull as his weight comes on the rope
    if (scare && (scareT += dt) > 0.16) { M.say('snort', scare); scare = 0; } if (scareP && S.bz.x < -0.11 * scareP) { M.say('pull', scareP); scareP = 0; }
    if (reared && rear > 0.10) { M.say('rear', reared); reared = 0; }
    if (!bout && chew > 0.6) { bout = true; M.say(does === 'drink' ? 'drink' : 'chew', 1); } else if (bout && chew < 0.3) bout = false;
    // the feet follow the body when it has gone too far from over them; two never leave the ground side by side
    const busy = Object.values(feet).filter((o) => o.k < 1).length;
    for (const [n, o] of Object.entries(feet)) {
      const wx = bx * 0.9, wz = bz * 0.95, off = Math.hypot(wx - o.x, wz - o.z);
      if (o.k >= 1 && off > (f > 0.2 ? 0.045 : 0.03) && busy < 2 && feet[{ FL: 'FR', FR: 'FL', HL: 'HR', HR: 'HL' }[n]].k >= 1 && !(act && act.leg === n) && !(rear < RL && n[0] === 'F')) { o.k = 0; o.from = [o.x, o.z]; o.high = 0.05 + 0.09 * f; }
      if (o.k < 1) { const was = o.k; o.k = Math.min(1, o.k + dt / (f > 0.2 ? 0.19 : 0.42)); const e = smooth(o.k); o.x = o.from[0] + (wx - o.from[0]) * e; o.z = o.from[1] + (wz - o.from[1]) * e; o.up = sin(PI * o.k) * o.high; if (was < 1 && o.k >= 1) M.say('step', 0.35 + 0.65 * f); } else o.up = 0;
    }
    // tail and ears
    if ((swishT -= dt) < 0) { swish = t; swishK = between(0.5, 1.25) * (R() < 0.5 ? -1 : 1); swishT = between(1.6, 6.5); } const sw = (d) => { const a = t - swish - d; return a < 0 || a > 2.4 ? 0 : sin(a * 6.4) * exp(-a * 1.7) * swishK; };
    for (const e of ['L', 'R']) if (R() < dt * 0.30) flick[e] = t; const fl = (e) => { const a = t - flick[e]; return a > 0.42 ? 0 : sin((a / 0.42) * PI * 3) * (1 - a / 0.42); };
    const earIn = near && calm, lay = to('lay', f > 0.35 ? 62 * f : earIn ? -8 : pose.ear, 8, dt), out = to('out', f > 0.35 ? 20 : earIn ? -12 : 18 + (pose.doze ? 22 : 0), 6, dt), sweep = shake * 26;
    return {
      at: [bx, by + 0.0035 * breath + 0.045 * up - 0.006 * (rl + rr), bz - 0.05 * up], turn: [0, 1.5 * f - 11 * up, 0], hips: [0, 1.6 * f, 3.4 * (rr - rl)], chest: [0, -0.35 * breath - 1.2 * f, 0],
      neck: [hy, h1 + 0.5 * breath + nod * 5, 0], nape: [gy + shake * 5, h2 + nod * 7, shake * 7], head: [ey + shake * 9, h3 + nod * 9 + mouth, shake * 15],
      earL: [out + 34 * fl('L') + sweep, lay + 10 * fl('L')], earR: [out + 34 * fl('R') - sweep, lay + 10 * fl('R')],
      dock: [ease('d', 9 * sw(0), 15, dt) + 1.4 * sin(t * 0.8), ease('df', 10 * f, 12, dt)], tail: [ease('t', 30 * sw(0.10), 15, dt) + 2.2 * sin(t * 0.8 - 0.7), ease('tf', 5 * f, 12, dt)], tuft: [ease('u', 42 * sw(0.22), 15, dt) + 3 * sin(t * 0.8 - 1.4), 0],
      FL: [feet.FL.x, feet.FL.up + lift.FL[1], feet.FL.z + lift.FL[0], 0, lift.FL[2] + feet.FL.up * 120], FR: [feet.FR.x, feet.FR.up + lift.FR[1], feet.FR.z + lift.FR[0], 0, lift.FR[2] + feet.FR.up * 120],
      HL: [feet.HL.x, feet.HL.up + 0.005 * rl, feet.HL.z + 0.085 * rl, 0, 34 * rl + feet.HL.up * 120], HR: [feet.HR.x, feet.HR.up + 0.005 * rr, feet.HR.z + 0.085 * rr, 0, 34 * rr + feet.HR.up * 120],
    };
  };
  return M;
}
