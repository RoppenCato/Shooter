// The outlaws as they are seen: a man put together from boxes in code, who walks, raises his gun to aim (the
// player's warning), kicks back when he fires, flinches when hit and falls when he is done. Wade, GD's stand-ins
// until Virgil, AD delivers real figures; the kinds differ in coat, hat, build and gun so they can be told apart
// across a street.

import * as THREE from 'three';
import { skyLit } from './batch.js';
import { hash } from '../sim/rand.js';
import { PALETTE } from '../data/skies.js';

const LOOKS = {
  gunman: { coat: '#6e4c30', trousers: '#3d3530', hat: '#3a2a1e', scarf: PALETTE.red, wide: 1, tall: 1, tails: 0.22, gun: 'revolver' },
  rifleman: { coat: '#5a6b74', trousers: '#7b6341', hat: '#6a665c', scarf: PALETTE.cream, wide: 0.94, tall: 1.03, tails: 0, gun: 'rifle' },
  shotgunner: { coat: '#5e3024', trousers: '#2e2a28', hat: '#1d1410', scarf: PALETTE.blue, wide: 1.2, tall: 1, tails: 0, gun: 'shotgun' },
  boss: { coat: '#1f1c1e', trousers: '#191718', hat: '#141112', scarf: '#7a1f1a', wide: 1.08, tall: 1.07, tails: 0.55, gun: 'revolver' },
};
const SKIN = ['#c08a66', '#a8744f', '#d2a07c', '#8f5f40'];

const BOX = new THREE.BoxGeometry(1, 1, 1);
const DARK = new THREE.Color();
const BRIM = new THREE.CylinderGeometry(0.25, 0.25, 0.025, 10);
const CROWN = new THREE.CylinderGeometry(0.105, 0.125, 0.14, 8);

function makeFigure(e, flashTexture) {
  const L = LOOKS[e.type] ?? LOOKS.gunman;
  const sky = { value: 1 };
  const mat = (c) => skyLit(new THREE.MeshLambertMaterial({ color: c }), sky);
  const m = { coat: mat(L.coat), trousers: mat(L.trousers), hat: mat(L.hat), scarf: mat(L.scarf), skin: mat(SKIN[hash(e.id) % SKIN.length]), leather: mat('#3a2a1e'), metal: mat('#26262a'), wood: mat('#5a3a22') };
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  root.scale.setScalar(L.tall);
  const part = (parent, material, w, h, d, x, y, z, geometry = BOX) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const W = L.wide;

  // He faces -z. Legs hang from the hips, arms from the shoulders.
  const leg = (side) => {
    const g = new THREE.Group();
    g.position.set(side * 0.105 * W, 0.84, 0);
    body.add(g);
    part(g, m.trousers, 0.17 * W, 0.74, 0.2, 0, -0.37, 0);
    part(g, m.leather, 0.18 * W, 0.13, 0.3, 0, -0.775, -0.04);
    return g;
  };
  const legL = leg(-1);
  const legR = leg(1);
  part(body, m.coat, 0.46 * W, 0.6, 0.27, 0, 1.14, 0);
  part(body, m.leather, 0.47 * W, 0.07, 0.28, 0, 0.86, 0);
  if (L.tails) part(body, m.coat, 0.48 * W, L.tails, 0.29, 0, 0.84 - L.tails / 2, 0.012);
  part(body, m.scarf, 0.3, 0.09, 0.27, 0, 1.455, 0);
  const head = new THREE.Group();
  head.position.set(0, 1.5, 0);
  body.add(head);
  part(head, m.skin, 0.2, 0.22, 0.21, 0, 0.11, 0);
  part(head, m.hat, 1, 1, 1, 0, 0.225, 0, BRIM);
  part(head, m.hat, 1, 1, 1, 0, 0.3, 0, CROWN);
  const arm = (side) => {
    const g = new THREE.Group();
    g.position.set(side * 0.29 * W, 1.38, 0);
    body.add(g);
    part(g, m.coat, 0.12, 0.56, 0.13, 0, -0.28, 0);
    part(g, m.skin, 0.09, 0.1, 0.1, 0, -0.6, 0);
    return g;
  };
  const armL = arm(-1);
  const armR = arm(1);
  // The gun lies along the arm, so a raised arm points it at the player.
  let muzzle = -0.95;
  if (L.gun === 'revolver') {
    part(armR, m.wood, 0.045, 0.06, 0.12, 0, -0.63, 0.03);
    part(armR, m.metal, 0.04, 0.28, 0.05, 0, -0.78, -0.03);
    muzzle = -0.94;
  } else if (L.gun === 'rifle') {
    part(armR, m.wood, 0.05, 0.42, 0.07, 0, -0.42, 0.02);
    part(armR, m.metal, 0.035, 0.78, 0.04, 0, -0.98, -0.01);
    muzzle = -1.38;
  } else {
    part(armR, m.wood, 0.05, 0.4, 0.08, 0, -0.44, 0.02);
    part(armR, m.metal, 0.075, 0.56, 0.04, 0, -0.9, -0.01);
    muzzle = -1.2;
  }
  const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: flashTexture, color: new THREE.Color(4, 3, 1.6), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  flash.position.set(0, muzzle, -0.03);
  flash.scale.setScalar(0.7);
  flash.visible = false;
  armR.add(flash);

  return { root, body, head, legL, legR, armL, armR, flash, sky, skyT: 0, long: L.gun !== 'revolver', fallsBack: hash(`fall:${e.id}`) % 3 !== 0, aR: 0, aL: 0, mats: Object.values(m) };
}

/** The outlaws of one game, kept in step with it. */
export function makeFigures(scene, flashTexture) {
  const group = new THREE.Group();
  group.name = 'outlaws';
  scene.add(group);
  let figs = new Map();
  let probe = null;

  return {
    /** A new level: the old figures go. */
    reset(newProbe) {
      for (const f of figs.values()) {
        group.remove(f.root);
        for (const m of f.mats) m.dispose();
        f.flash.material.dispose();
      }
      figs = new Map();
      probe = newProbe;
    },
    /**
     * Where a dead man has come to lie (the middle of him, on the ground he stood on), once his fall is over;
     * nothing until then.
     */
    lies(e) {
      const f = figs.get(e.id);
      if (!f || e.alive || e.deadT - (f.late ?? 0) < 0.45) return null;
      const way = f.fallsBack ? 0.9 : -0.9;
      return [e.x + Math.sin(e.yaw) * way, e.y, e.z + Math.cos(e.yaw) * way];
    },
    /**
     * A hit on the head: he stands as one dark shape for `hold` seconds, as he was. `late`: the game itself
     * does not hold (the guns are on the beat), so his fall begins that much later in the picture.
     */
    struck(id, hold, colour, late) {
      const f = figs.get(id);
      if (!f) return;
      f.own ??= f.mats.map((m) => m.color.clone());
      DARK.set(colour);
      for (const m of f.mats) m.color.copy(DARK);
      f.dark = hold;
      f.late = late ? hold : 0;
    },
    /** Draws every outlaw between his last two steps. */
    sync(g, alpha, dt, t) {
      for (const e of g.enemies) {
        let f = figs.get(e.id);
        if (!f) {
          f = makeFigure(e, flashTexture);
          figs.set(e.id, f);
          group.add(f.root);
        }
        if (f.dark > 0) {
          // Struck on the head: one dark shape, held as he was.
          f.dark -= dt;
          if (f.dark > 0) continue;
          f.mats.forEach((m, i) => m.color.copy(f.own[i]));
        }
        const x = e.px + (e.x - e.px) * alpha;
        const y = e.py + (e.y - e.py) * alpha;
        const z = e.pz + (e.z - e.pz) * alpha;
        f.root.position.set(x, y, z);
        f.root.rotation.y = e.yaw;
        f.skyT -= dt;
        if (f.skyT <= 0 && probe) {
          f.skyT = 0.2 + (e.i % 5) * 0.03;
          f.skyGoal = probe(x, y + 1.1, z);
        }
        f.sky.value += ((f.skyGoal ?? 1) - f.sky.value) * Math.min(1, dt * 6);

        if (!e.alive) {
          const k = Math.min(1, Math.max(0, e.deadT - (f.late ?? 0)) / 0.45);
          const fall = k * k;
          f.body.rotation.x = (f.fallsBack ? 1 : -1) * (Math.PI / 2) * fall;
          f.body.position.y = 0.13 * fall;
          f.legL.rotation.x += (0.12 - f.legL.rotation.x) * Math.min(1, dt * 8);
          f.legR.rotation.x += (-0.2 - f.legR.rotation.x) * Math.min(1, dt * 8);
          f.armL.rotation.set(-0.3, 0, -1.0 * fall);
          f.armR.rotation.set(0.4, 0, 1.1 * fall);
          f.head.rotation.y = 0.5 * fall;
          f.flash.visible = false;
          continue;
        }
        const go = Math.min(1, e.moving / 2);
        const swing = Math.sin(e.walk * 4.2) * 0.75 * go;
        f.legL.rotation.x = swing;
        f.legR.rotation.x = -swing;
        f.body.position.y = Math.abs(Math.cos(e.walk * 4.2)) * 0.025 * go;
        const fighting = e.state === 'combat';
        const wantR = e.aiming ? Math.PI / 2 : fighting ? (f.long ? 1.15 : 0.75) : -swing * 0.6;
        const wantL = f.long && (e.aiming || fighting) ? (e.aiming ? 1.35 : 1.0) : swing * 0.6;
        f.aR += (wantR - f.aR) * Math.min(1, dt * 12);
        f.aL += (wantL - f.aL) * Math.min(1, dt * 12);
        const kick = e.shotT < 0.22 ? (1 - e.shotT / 0.22) * 0.5 : 0;
        f.armR.rotation.set(f.aR + kick, 0, 0);
        f.armL.rotation.set(f.aL + kick * 0.6, 0, f.long && (e.aiming || fighting) ? -0.55 : 0);
        f.body.rotation.x = e.hurtT > 0 ? (e.hurtT / 0.25) * 0.22 : 0;
        f.head.rotation.y = e.state === 'alert' ? Math.sin(t * 1.4 + e.i) * 0.6 : 0;
        f.flash.visible = e.shotT < 0.05;
        if (f.flash.visible) f.flash.material.rotation = (e.shots * 1.7) % 6.28;
      }
    },
  };
}
