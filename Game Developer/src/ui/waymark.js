// The gold mark that shows the way (Robin, 2026-12-28: "It was confusing and hard to know where to go."). It hangs in the picture
// at the farthest point of the walk he can see from here (src/sim/way.js), with the metres left to walk; out of the picture it
// sits at the edge and points. Quiet by design ("mine"): small, half gone while somebody shoots at him or he aims, gone when he is
// there. The settings' "Show the way" shuts it off. In the fight with a wanted man it stands on him once he is out of
// sight, so that he who runs can be followed ("it was kinda hard to track him down").

import { Vector3 } from 'three';
import { makeWay, stepWay } from '../sim/way.js';
import { clearLine } from '../sim/collide.js';
import { riding } from '../sim/lifts.js';

const LOST = 1.1; // seconds a wanted man must be out of sight before the mark shows where he is
const HIDES = 2.2; // seconds nobody knows where he is when he has made himself unseen (the trapper's snow)

export function makeWaymark(root, settings) {
  const el = root.querySelector('#way');
  const far = el.querySelector('span');
  const point = el.querySelector('u');
  const v = new Vector3();
  let way = makeWay();
  let at = null; // where the mark is drawn, on its way to where it belongs
  let alpha = 0;
  let unseen = 0; // seconds the wanted man has been out of sight
  let hidden = 0;
  let wait = 0;
  let last = { text: null, edge: null, foe: null };

  return {
    /** `quiet`: seconds it stays away, while the place's name stands there. */
    start(quiet = 0) {
      wait = quiet;
      way = makeWay();
      at = null;
      alpha = unseen = hidden = 0;
      el.style.opacity = '0';
    },
    onEvents(events) {
      for (const ev of events) if (ev.type === 'boss' && ev.what === 'whirl') hidden = HIDES;
    },
    /** One frame, after the picture is drawn. `real`: seconds, 0 while the game stands. */
    update(g, dt, camera, width, height) {
      if (!settings.way || !g.player.alive || riding(g) || g.player.swing) {
        el.style.opacity = '0';
        alpha = 0;
        return;
      }
      const to = stepWay(g, way, dt);
      if ((wait = Math.max(0, wait - dt)) > 0) return;
      const p = g.player;
      const boss = g.level.goal.enemy ? g.enemies.find((e) => e.id === g.level.goal.enemy) : null;
      const duel = !!boss?.alive && boss.state === 'combat';
      hidden = Math.max(0, hidden - dt);
      let want = to ? 0.95 : 0;
      if (duel) {
        const sees = clearLine(g.world, p.x, p.y + p.eye, p.z, boss.x, boss.y + 1.4, boss.z);
        unseen = sees ? 0 : unseen + dt;
        want = unseen > LOST && hidden <= 0 ? 0.95 : 0;
      } else if (to) {
        if (to.end && Math.hypot(to.x - p.x, to.z - p.z) < 2.2 && Math.abs(to.y - p.y) < 2.6) want = 0;
        else if (g.enemies.some((e) => e.alive && e.state === 'combat' && e.hasLos)) want = 0.35;
        if (g.weapons.aim > 0.4) want = Math.min(want, 0.2);
      }
      alpha += (want - alpha) * Math.min(1, dt * (want > alpha ? 3 : 7));
      if (!to || alpha < 0.02) {
        if (!to) at = null;
        el.style.opacity = '0';
        return;
      }
      // It slides to its new place; far away it is there at once.
      if (!at || Math.hypot(at.x - to.x, at.z - to.z) > 40) at = new Vector3(to.x, to.y, to.z);
      else at.lerp(v.set(to.x, to.y, to.z), Math.min(1, dt * 5));

      v.copy(at).applyMatrix4(camera.matrixWorldInverse);
      const behind = v.z > -0.05;
      v.applyMatrix4(camera.projectionMatrix);
      let [x, y] = [v.x, v.y];
      if (behind) [x, y] = [-x, -Math.abs(y) - 0.4];
      const edge = behind || Math.abs(x) > 0.9 || Math.abs(y) > 0.82;
      let turn = 0;
      if (edge) {
        const [cx, cy] = [x * width, y * height]; // which way, in dots of the screen
        turn = Math.atan2(cx, cy);
        const k = 1 / Math.max(Math.abs(cx) / (0.88 * width), Math.abs(cy) / (0.7 * height), 1e-6);
        [x, y] = [(cx * k) / width, (cy * k) / height];
      }
      el.style.opacity = alpha.toFixed(2);
      el.style.transform = `translate(${(((x + 1) / 2) * width).toFixed(1)}px, ${(((1 - y) / 2) * height).toFixed(1)}px)`;
      if (edge) point.style.transform = `rotate(${turn.toFixed(3)}rad)`;
      if (last.edge !== edge) el.classList.toggle('edge', (last.edge = edge));
      if (last.foe !== duel) el.classList.toggle('foe', (last.foe = duel));
      const m = to.left === null ? null : Math.max(1, Math.round(to.left));
      const text = m === null ? '' : `${m > 30 ? Math.round(m / 5) * 5 : m} m`;
      if (last.text !== text) far.textContent = last.text = text;
    },
  };
}
