// What lies about to be picked up, as it is seen: a box of rounds, a bottle of tonic, a canteen, a gun, a key.
// Each turns slowly and bobs a little over a soft glow, so it reads from across a room. The shapes are Virgil, AD's
// (assets/models/found, 2026-12-27), fetched after the first picture; those made in code here hold their places till then.

import * as THREE from 'three';
import { bottleOfOil } from './standins.js';
import { PALETTE } from '../data/skies.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { stepLit } from './batch.js';
import { FLOAT, makeArsenal } from './arsenal.js';
import FOUND from '../../assets/models/found/found.json';
import foundFile from '../../assets/models/found/found.glb?url';
import { makeStar } from '../../assets/models/star/star.js';
import { makeGlints } from '../../assets/models/ways/glints.js';
import { pullAt } from '../sim/lifts.js';
import { AIR } from '../../assets/look/air.js';

const BOX = new THREE.BoxGeometry(1, 1, 1);

export function makeThings(scene, glowTexture) {
  const group = new THREE.Group();
  group.name = 'pickups';
  scene.add(group);
  const glints = makeGlints(THREE, { map: glowTexture, air: AIR }); // the glow behind each, all in one drawing
  group.add(glints.mesh);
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
  /** A revolver on its side, `k` times its own size so it is seen across a room. */
  const revolver = (g, k) => {
    box(g, M.steel, 0.018, 0.018, 0.19, 0, 0.03, -0.14);
    drum(g, M.steel, 0.022, 0.022, 0.045, 0, 0.022, -0.03, Math.PI / 2);
    box(g, M.steel, 0.02, 0.045, 0.08, 0, 0.018, -0.02);
    box(g, M.walnut, 0.024, 0.09, 0.036, 0, -0.035, 0.035).rotation.x = -0.36;
    g.rotation.x = 0.35;
    g.scale.setScalar(k);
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
    'ammo-dynamite': (g) => {
      for (const [x, z] of [[-0.027, 0.015], [0.027, 0.015], [0, -0.031]]) drum(g, M.red, 0.026, 0.026, 0.24, x, 0, z);
      drum(g, M.cork, 0.064, 0.064, 0.03);
      drum(g, M.cork, 0.006, 0.006, 0.1, 0, 0.17, 0);
      g.rotation.z = 0.35;
    },
    'weapon-dynamite': (g) => {
      box(g, M.walnut, 0.34, 0.16, 0.24, 0, -0.05, 0);
      for (const x of [-0.1, -0.034, 0.034, 0.1]) for (const z of [-0.05, 0.05]) drum(g, M.red, 0.026, 0.026, 0.2, x, 0.06, z);
      box(g, M.cream, 0.345, 0.07, 0.12, 0, -0.05, 0);
    },
    'ammo-oil': (g) => {
      for (const x of [-0.05, 0.05]) {
        const b = bottleOfOil((o) => new THREE.MeshLambertMaterial({ color: o.color }));
        b.position.set(x, 0, x * 0.6);
        b.scale.setScalar(1.5);
        g.add(b);
      }
    },
    'weapon-oil': (g) => {
      box(g, M.walnut, 0.34, 0.1, 0.22, 0, -0.08, 0);
      for (const x of [-0.1, 0, 0.1]) {
        const b = bottleOfOil((o) => new THREE.MeshLambertMaterial({ color: o.color }));
        b.position.set(x, 0.06, 0.03 * Math.sign(x));
        b.scale.setScalar(1.35);
        g.add(b);
      }
    },
    'weapon-lasso': (g) => {
      for (let i = 0; i < 5; i++) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(0.15 + 0.008 * (i % 3), 0.013, 6, 22), M.cork);
        t.position.set(0, 0, -0.024 + i * 0.012);
        t.rotation.z = i;
        t.castShadow = true;
        g.add(t);
      }
      g.rotation.x = 0.5;
    },
    'weapon-heavy': (g) => {
      revolver(g, 1.75);
    },
    'weapon-pair': (g) => {
      const a = new THREE.Group();
      const b = new THREE.Group();
      revolver(a, 1.3);
      revolver(b, 1.3);
      a.position.set(-0.05, 0, 0.02);
      b.position.set(0.05, 0, -0.02);
      b.rotation.set(-0.5, Math.PI, 0);
      a.rotation.x = 0.5;
      g.add(a, b);
    },
    'ammo-harpoon': (g) => {
      for (const [x, z] of [[-0.05, 0], [0, 0.03], [0.05, 0]]) {
        drum(g, M.walnut, 0.013, 0.013, 0.34, x, -0.06, z);
        drum(g, M.steel, 0.008, 0.008, 0.26, x, 0.2, z);
        drum(g, M.steel, 0.002, 0.024, 0.09, x, 0.36, z);
      }
      drum(g, M.cork, 0.085, 0.085, 0.03, 0, -0.02, 0);
      g.rotation.z = 0.4;
    },
    'weapon-harpoon': (g) => {
      drum(g, M.steel, 0.028, 0.028, 0.42, 0, 0.03, -0.24, Math.PI / 2);
      for (const z of [-0.08, -0.42]) drum(g, M.brass, 0.034, 0.034, 0.026, 0, 0.03, z, Math.PI / 2);
      box(g, M.brass, 0.056, 0.08, 0.13, 0, 0.02, 0.04);
      box(g, M.walnut, 0.05, 0.085, 0.3, 0, -0.02, 0.25);
      drum(g, M.steel, 0.01, 0.01, 0.2, 0, 0.03, -0.54, Math.PI / 2);
      drum(g, M.steel, 0.026, 0.002, 0.1, 0, 0.03, -0.69, Math.PI / 2);
      g.rotation.x = 0.35;
    },
    'weapon-axe': (g) => {
      box(g, M.walnut, 0.03, 0.62, 0.04, 0, 0, 0);
      box(g, M.steel, 0.036, 0.06, 0.07, 0, 0.3, 0);
      box(g, M.steel, 0.02, 0.045, 0.16, 0, 0.3, -0.1).rotation.x = -0.15;
      box(g, M.steel, 0.012, 0.024, 0.13, 0, 0.268, -0.225).rotation.x = -0.4;
      box(g, M.steel, 0.08, 0.016, 0.1, 0, 0.3, 0.075).rotation.x = 0.12;
      g.rotation.x = 0.5;
    },
    'weapon-derringer': (g) => {
      box(g, M.steel, 0.02, 0.022, 0.09, 0, 0.03, -0.05);
      box(g, M.steel, 0.02, 0.022, 0.09, 0, 0.006, -0.05);
      box(g, M.brass, 0.024, 0.05, 0.04, 0, 0.014, 0.01);
      box(g, M.cream, 0.024, 0.075, 0.034, 0, -0.03, 0.045).rotation.x = -0.45;
      g.rotation.x = 0.35;
      g.scale.setScalar(1.9);
    },
    'key-iron': key(M.iron),
    'key-brass': key(M.brass),
    'key-gate': key(M.iron),
    'key-silver': key(M.steel),
    'key-gold': key(M.brass),
  };
  // His shapes by the game's own names, each with how it floats (`show`), and their one paint.
  const his = {};
  let told;
  const shapes = new Promise((ok) => { told = ok; }); // for who else shows them: the wall in his house
  let paint = null;
  new GLTFLoader().load(
    foundFile,
    (gltf) => {
      gltf.scene.traverse((o) => {
        if (!o.isMesh) return;
        his[o.userData.name ?? o.name] = o.geometry;
        paint ??= stepLit(new THREE.MeshLambertMaterial({ map: o.material.map, vertexColors: true }));
      });
      told(his);
      clear(false); // what lies there already is made again of them
    },
    undefined,
    (err) => console.warn('What lies about to be found did not load; the stand-ins stay.', err),
  );
  const shapeOf = (kind) => FOUND.same[kind] ?? kind;
  /** The nine of 2026-12-30, until his shapes of them are in (src/view/arsenal.js); a box of rounds before his file is here. */
  let arsenal = null;
  const mine = (kind) => {
    const id = kind === 'ammo-rocket' ? 'rocket' : kind.startsWith('weapon-') ? kind.slice(7) : '';
    if (!FLOAT[id] || !paint) return null;
    arsenal ??= makeArsenal({ mat: (c) => lam(c), his, paint });
    const g = arsenal.lay(id);
    g.rotation.x = FLOAT[id][0];
    g.scale.setScalar(FLOAT[id][1] * (kind === 'ammo-rocket' ? 0.75 : 1));
    return g;
  };
  let items = new Map();
  /** Takes the things away; `all`: the stars too. */
  function clear(all = true) {
    for (const [id, it] of items) {
      if (it.star && !all) continue;
      group.remove(it.root);
      items.delete(id);
      if (it.star) continue;
      if (!it.his) for (const m of it.parts) if (m.geometry !== BOX) m.geometry.dispose(); // or every start leaves its bottles and stars on the card (seen by Virgil, AD)
    }
  }
  const eye = new THREE.Vector3();
  let last = 0;
  // A gold star shut in (Robin, 2026-12-28, stood before the right trunk in the hotel and saw a trunk like any other): a thin
  // line of gold under the lid, a glow over it that breathes, and sparks that rise from it one after another.
  const leaks = new Map();
  const seam = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.5, 0.35), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const gleam = () => new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, color: new THREE.Color(1.8, 1.15, 0.3), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
  function seep(g, k, t) {
    const box = g.things.find((q) => q.star === k.id);
    let l = leaks.get(k.id);
    if (!box?.alive) return void l?.root.removeFromParent();
    if (!l) {
      const root = new THREE.Group();
      const round = box.kind === 'barrel';
      const line = new THREE.Mesh(round ? new THREE.CylinderGeometry(box.w * 0.5, box.w * 0.5, 0.03, 20, 1, true) : new THREE.BoxGeometry(box.w + 0.03, 0.03, box.d + 0.03), seam);
      line.position.y = round ? box.h - 0.05 : box.h * 0.71;
      const halo = gleam();
      halo.position.y = box.h + 0.12;
      const sparks = [0, 1, 2, 3, 4].map(() => gleam());
      root.add(line, halo, ...sparks);
      leaks.set(k.id, (l = { root, halo, sparks, w: box.w, d: box.d, h: box.h }));
    }
    if (!l.root.parent) group.add(l.root);
    l.root.position.set(box.x, box.y, box.z);
    l.halo.scale.setScalar(1.25 + 0.2 * Math.sin(t * 2.3));
    l.halo.material.opacity = 0.55 + 0.25 * Math.sin(t * 2.3);
    l.sparks.forEach((s, i) => {
      const life = t * 0.45 + i * 0.2;
      const f = life % 1;
      const n = Math.floor(life) * 7 + i * 3;
      s.position.set((Math.sin(n * 12.9) * 0.5) * l.w, l.h * 0.7 + f * 0.9, Math.cos(n * 7.3) * 0.5 * l.d);
      s.scale.setScalar(0.1 * Math.sin(f * Math.PI));
    });
  }

  return {
    shapes,
    reset() {
      clear();
      items = new Map();
      for (const l of leaks.values()) {
        l.root.removeFromParent();
        l.root.children[0].geometry.dispose();
        for (const s of [l.halo, ...l.sparks]) s.material.dispose();
      }
      leaks.clear();
    },
    sync(g, t) {
      const dt = Math.min(0.1, Math.max(0, t - last));
      last = t;
      eye.set(g.player.x, g.player.y + (g.player.eye ?? 1.65), g.player.z);
      glints.begin();
      for (const k of g.pickups) {
        let it = items.get(k.id);
        // The gold star is Virgil, AD's: it floats, turns its face, glints, and flies up in sparks when it is found.
        if (k.kind === 'star') {
          if (k.hidden) {
            // In a trunk or a barrel: its light comes out under the lid. In somebody's pocket: nothing to see.
            if (k.how === 'box') seep(g, k, t);
            continue;
          }
          leaks.get(k.id)?.root.removeFromParent();
          if (!it) {
            const star = makeStar();
            items.set(k.id, (it = { root: star.root, star }));
            group.add(star.root);
          }
          if (k.taken) it.star.take();
          if (it.star.gone) continue;
          it.root.position.set(k.x, k.y + 0.85, k.z);
          it.star.update(t, dt, eye);
          continue;
        }
        if (!it) {
          const root = new THREE.Group();
          const spin = new THREE.Group();
          root.add(spin);
          const name = shapeOf(k.kind);
          let real = !!his[name];
          const own = real ? null : mine(k.kind);
          if (own) {
            real = true; // (nothing of it is made anew for the next one: it is not thrown away with it)
            spin.add(own);
          } else if (real) {
            const m = new THREE.Mesh(his[name], paint);
            const show = FOUND.models[name]?.show ?? { tilt: 0, scale: 1 };
            m.rotation.x = show.tilt;
            m.scale.setScalar(show.scale);
            m.castShadow = true;
            spin.add(m);
          } else (MAKE[k.kind] ?? MAKE['ammo-revolver'])(spin);
          const important = k.kind.startsWith('key') || k.kind.startsWith('weapon') || k.kind === 'knife';
          const halo = important ? { size: 0.95, color: [0.88, 0.6875, 0.275] } : { size: 0.6, color: [0.27, 0.24, 0.165] };
          const parts = [];
          spin.traverse((m) => m.isMesh && parts.push(m));
          it = { root, spin, halo, parts, his: real, shade: true, phase: items.size * 1.3, up: 0.36, seen: 40 };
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
        it.spin.rotation.y = t * 1.2 + it.phase;
        glints.add(k.x, it.root.position.y, k.z, it.halo.size, it.halo.color, k.y);
      }
      // What E can be used on, now: the same gold behind it as behind a key, breathing (Robin, 2026-12-30, of a
      // winch: "bad visual cues for it so i couldnt tell if there was something to loot").
      for (const q of g.pulls) {
        if ((q.done && !q.again) || q.fast || (q.needs && !g.pulls.find((o) => o.id === q.needs)?.done)) continue;
        const [x, y, z] = pullAt(g, q);
        const far = Math.hypot(x - g.player.x, y - g.player.y - 1, z - g.player.z);
        if (far > 22) continue;
        const k = (q.look ? 0.8 : 0.5) * (0.72 + 0.28 * Math.sin(t * 3.2)) * Math.min(1, (22 - far) / 6);
        glints.add(x, y, z, q.look ? 1.15 : 0.7, [0.88 * k, 0.6875 * k, 0.275 * k]);
      }
      glints.end();
    },
  };
}
