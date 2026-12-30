// Every weapon against a man who stands still, at five distances: how long until he falls, and how much is left in the gun.
//
//   node tools/guns.mjs            a gunman (60 health)
//   node tools/guns.mjs 85         a man with 85
//
// Seconds from the press to his fall, the middle of 25 tries, the loading counted in; "-" is not within 12 s. For seeing which weapon
// has no place of its own. Wade, GD, 2026-12-28.

import { open } from './load.mjs';

const game = await open();
const { WEAPONS } = await game.load('/src/data/weapons.js');
const { createGame, stepGame } = await game.load('/src/sim/game.js');
const { readLevel } = await game.load('/src/sim/level.js');
const { giveWeapon } = await game.load('/src/sim/weapons.js');

const health = Number(process.argv[2]) || 60;
const FAR = [2, 6, 12, 25, 50];
const TRIES = 25;
const WAYS = [
  ['knife', 'cut'], ['knife', 'alt'], ['axe', 'cut'], ['derringer', 'fire'], ['revolver', 'fire'], ['revolver', 'alt'], ['pair', 'fire'], ['pair', 'both'], ['heavy', 'fire'],
  ['rifle', 'fire'], ['rifle', 'aim'], ['longrifle', 'fire'], ['longrifle', 'aim'], ['shotgun', 'fire'], ['shotgun', 'alt'], ['sawnoff', 'fire'], ['sawnoff', 'alt'], ['harpoon', 'fire'],
  ['quick', 'fire'], ['quick', 'aim'], ['nine', 'fire'], ['nine', 'alt'], ['marshal', 'fire'], ['marshal', 'aim'], ['thirty', 'fire'], ['thirty', 'aim'], ['broom', 'cut'], ['hayfork', 'cut'], ['hook', 'cut'], ['anchor', 'cut'],
];
const data = (far) => ({ id: 'guns', name: 'guns', bounds: [-40, -80, 40, 20], spawn: { at: [0, 0], yaw: 0 }, goal: { type: 'all' }, enemies: [{ id: 'man', type: 'gunman', at: [0, -far], face: 0 }] });
const levels = FAR.map((f) => {
  const r = readLevel(data(f));
  if (!r.level) throw new Error(r.errors.join('; '));
  return r.level;
});

function once(id, way, k, seed) {
  const g = createGame(levels[k], { seed });
  const man = g.enemies[0];
  giveWeapon(g.weapons, id);
  g.weapons.current = id;
  man.health = health;
  const at = { x: man.x, z: man.z };
  const pitch = Math.atan2(1.1 - g.player.eye, FAR[k]);
  const idle = { fwd: 0, strafe: 0, yaw: 0, pitch, jump: false, crouch: false, sprint: false, fire: false, firePressed: false, alt: false, altPressed: false, reload: false, use: false, weapon: null, cycle: 0 };
  const aim = way === 'aim';
  for (let i = 0; i < 70; i++) stepGame(g, { ...idle, alt: aim }); // the gun comes up, and to the eye
  let shots = 0;
  for (let i = 0; i < 720; i++) {
    const fire = way !== 'alt';
    const alt = way === 'alt' || way === 'both' || aim;
    const ev = stepGame(g, { ...idle, fire, firePressed: fire && i % 3 === 0, alt, altPressed: alt && !aim && i % 3 === 0 });
    for (const e of ev) if (e.type === 'shot' || e.type === 'slash' || e.type === 'knifeThrown') shots++;
    if (!man.alive) return { t: (i + 1) / 60, shots };
    Object.assign(man, at, { vx: 0, vz: 0 });
    g.player.health = 100;
    g.player.x = 0;
    g.player.z = 0;
  }
  return null;
}
console.log(`${'seconds to fell a man of ' + health}`.padEnd(34) + FAR.map((f) => `${f} m`.padStart(12)).join(''));
for (const [id, way] of WAYS) {
  const cells = FAR.map((_, k) => {
    const all = [];
    for (let s = 1; s <= TRIES; s++) all.push(once(id, way, k, s));
    const ok = all.filter(Boolean).sort((a, b) => a.t - b.t);
    if (ok.length < TRIES / 2) return '-'.padStart(12);
    const m = all.map((a) => a ?? { t: 99, shots: 99 }).sort((a, b) => a.t - b.t)[Math.floor(TRIES / 2)];
    return `${m.t.toFixed(2)} (${m.shots})`.padStart(12);
  });
  console.log(`${WEAPONS[id].name}, ${way === 'cut' || way === 'fire' ? 'Mouse 1' : way === 'aim' ? 'aimed' : way === 'both' ? 'both' : 'Mouse 2'}`.padEnd(34) + cells.join(''));
}
await game.close();
