// What lies about to be picked up, as it is seen: a box of rounds, a bottle of tonic, a canteen, a gun, a key.
// Each turns slowly and bobs a little over a soft glow, so it reads from across a room. Stand-ins made in code.

import * as THREE from 'three';
import { PALETTE } from '../data/skies.js';
import { stepLit } from './batch.js';

const BOX = new THREE.BoxGeometry(1, 1, 1);

/** Never brighter than gold: right beside a lamp the star would burn out to white. */
function capped(material) {
  const steps = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    steps(shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = min(outgoingLight, vec3(1.7, 1.02, 0.2));\n#include <opaque_fragment>');
  };
  material.customProgramCacheKey = () => 'steps-gold';
  return material;
}

export function makeThings(scene, glowTexture) {
  const group = new THREE.Group();
  group.name = 'pickups';
  scene.add(group);
  const lam = (c) => stepLit(new THREE.MeshLambertMaterial({ color: c }));
  const M = {
    cream: lam(PALETTE.cream),
    red: lam(PALETTE.red),
    blue: lam(PALETTE.blue),
    brass: lam('#c49a3c'),
    amber: lam('#8a4f1a'),
    green: lam('#48693f'),
    cork: lam('#b08a5a'),
    cloth: lam(PALETTE.cloth[1]),
    steel: lam('#4a4c54'),
    walnut: lam('#5a341c'),
    iron: lam('#55524c'),
    gold: capped(stepLit(new THREE.MeshLambertMaterial({ color: '#f2b52e', emissive: '#b8730c', flatShading: true }))),
  };
  const box = (parent, material, w, h, d, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(BOX, material);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    m.castShadow = true;
    parent.add(m);
    return m;
  };
  const drum = (parent, material, r0, r1, h, x = 0, y = 0, z = 0, rx = 0) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, 10), material);
    m.position.set(x, y, z);
    m.rotation.x = rx;
    m.castShadow = true;
    parent.add(m);
    return m;
  };
  const rounds = (band) => (g) => {
    box(g, M.cream, 0.18, 0.09, 0.12);
    box(g, band, 0.184, 0.035, 0.124);
    box(g, M.brass, 0.05, 0.012, 0.05, 0, 0.05, 0);
  };
  const key = (metal) => (g) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 12), metal);
    ring.position.set(0, 0.09, 0);
    g.add(ring);
    box(g, metal, 0.018, 0.14, 0.018, 0, -0.02, 0);
    box(g, metal, 0.05, 0.018, 0.018, 0.03, -0.07, 0);
    box(g, metal, 0.035, 0.018, 0.018, 0.022, -0.035, 0);
    g.scale.setScalar(1.5);
  };
  const MAKE = {
    'ammo-revolver': rounds(M.red),
    'ammo-rifle': rounds(M.blue),
    'ammo-shotgun': (g) => {
      box(g, M.red, 0.18, 0.1, 0.12);
      for (const x of [-0.05, 0, 0.05]) drum(g, M.brass, 0.018, 0.018, 0.03, x, 0.06, 0);
    },
    tonic: (g) => {
      drum(g, M.amber, 0.045, 0.045, 0.16);
      drum(g, M.amber, 0.045, 0.018, 0.04, 0, 0.1, 0);
      drum(g, M.amber, 0.018, 0.018, 0.05, 0, 0.14, 0);
      drum(g, M.cork, 0.016, 0.016, 0.025, 0, 0.175, 0);
      box(g, M.cream, 0.065, 0.06, 0.065, 0, -0.01, 0);
    },
    canteen: (g) => {
      drum(g, M.cloth, 0.11, 0.11, 0.06, 0, 0, 0, Math.PI / 2);
      drum(g, M.iron, 0.02, 0.02, 0.05, 0, 0.125, 0);
    },
    'weapon-rifle': (g) => {
      box(g, M.steel, 0.022, 0.022, 0.62, 0, 0.02, -0.25);
      box(g, M.brass, 0.032, 0.055, 0.15, 0, 0.005, 0.1);
      box(g, M.walnut, 0.032, 0.07, 0.3, 0, -0.02, 0.32);
      g.rotation.x = 0.35;
    },
    'weapon-shotgun': (g) => {
      box(g, M.steel, 0.05, 0.024, 0.5, 0, 0.02, -0.2);
      box(g, M.steel, 0.05, 0.055, 0.09, 0, 0.005, 0.08);
      box(g, M.walnut, 0.04, 0.07, 0.3, 0, -0.02, 0.27);
      g.rotation.x = 0.35;
    },
    'ammo-longrifle': (g) => {
      // A few long brass rounds standing in a low box.
      box(g, M.walnut, 0.16, 0.05, 0.1, 0, -0.02, 0);
      for (const x of [-0.05, -0.017, 0.017, 0.05]) drum(g, M.brass, 0.011, 0.011, 0.11, x, 0.05, 0);
    },
    'weapon-sawnoff': (g) => {
      box(g, M.steel, 0.05, 0.024, 0.24, 0, 0.02, -0.1);
      box(g, M.steel, 0.05, 0.055, 0.09, 0, 0.005, 0.06);
      box(g, M.walnut, 0.036, 0.05, 0.11, 0, -0.04, 0.14);
      g.rotation.x = 0.35;
      g.scale.setScalar(1.25);
    },
    'weapon-longrifle': (g) => {
      box(g, M.steel, 0.024, 0.024, 0.8, 0, 0.02, -0.3);
      box(g, M.brass, 0.018, 0.018, 0.7, 0, 0.055, -0.25);
      box(g, M.steel, 0.032, 0.06, 0.11, 0, 0.005, 0.14);
      box(g, M.walnut, 0.034, 0.075, 0.34, 0, -0.02, 0.36);
      g.rotation.x = 0.35;
    },
    knife: (g) => {
      box(g, M.steel, 0.006, 0.04, 0.2, 0, 0, -0.1);
      box(g, M.brass, 0.016, 0.07, 0.014, 0, 0, 0.005);
      box(g, M.walnut, 0.024, 0.032, 0.11, 0, 0, 0.065);
      g.rotation.x = 0.9;
      g.scale.setScalar(1.3);
    },
    // The gold star: five points, thick in the middle, big enough to be seen across a yard. It glows a little of its
    // own, for the cellars and the nights. A stand-in until Virgil, AD's.
    star: (g) => {
      const s = new THREE.Shape();
      for (let i = 0; i < 10; i++) {
        const [a, r] = [(i * Math.PI) / 5, i % 2 ? 0.125 : 0.29];
        s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r);
      }
      const geo = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 1, steps: 1 });
      geo.translate(0, 0, -0.015);
      const m = new THREE.Mesh(geo, M.gold);
      m.castShadow = true;
      g.add(m);
    },
    'key-iron': key(M.iron),
    'key-brass': key(M.brass),
  };
  let items = new Map();

  return {
    reset() {
      for (const it of items.values()) {
        group.remove(it.root);
        it.halo.material.dispose();
        for (const m of it.parts) if (m.geometry !== BOX) m.geometry.dispose(); // or every start leaves its bottles and stars on the card (seen by Virgil, AD)
      }
      items = new Map();
    },
    sync(g, t) {
      for (const k of g.pickups) {
        let it = items.get(k.id);
        if (!it) {
          const root = new THREE.Group();
          const spin = new THREE.Group();
          root.add(spin);
          (MAKE[k.kind] ?? MAKE['ammo-revolver'])(spin);
          const star = k.kind === 'star';
          const important = star || k.kind.startsWith('key') || k.kind.startsWith('weapon') || k.kind === 'knife';
          const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, color: important ? new THREE.Color(1.6, 1.25, 0.5) : new THREE.Color(0.9, 0.8, 0.55), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: star ? 0.26 : important ? 0.55 : 0.3 }));
          halo.scale.setScalar(star ? 1.9 : important ? 0.95 : 0.6);
          root.add(halo);
          const parts = [];
          spin.traverse((m) => m.isMesh && parts.push(m));
          it = { root, spin, halo, parts, shade: true, phase: items.size * 1.3, up: star ? 0.85 : 0.36, seen: star ? 120 : 40 };
          items.set(k.id, it);
          group.add(root);
        }
        it.root.visible = !k.taken;
        if (k.taken) continue;
        // A town of houses has many of them, each of several small parts: far off only its glint is drawn
        // (past 40 m it is a few points on the screen), and only a near one throws a shadow (within 16 m).
        const far = Math.hypot(k.x - g.player.x, k.y - g.player.y, k.z - g.player.z);
        it.spin.visible = far < it.seen;
        const shade = far < 16;
        if (shade !== it.shade) {
          it.shade = shade;
          for (const m of it.parts) m.castShadow = shade;
        }
        it.root.position.set(k.x, k.y + it.up + Math.sin(t * 2 + it.phase) * 0.045, k.z);
        // A star rocks to and fro with its face to the player: turning round, it would be a thin line half the time.
        it.spin.rotation.y = k.kind === 'star' ? Math.atan2(g.player.x - k.x, g.player.z - k.z) + Math.sin(t * 1.6 + it.phase) * 0.8 : t * 1.2 + it.phase;
      }
    },
  };
}
