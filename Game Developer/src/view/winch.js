// A crank that is carried from one place to another and the winch it belongs to, and small painted plates with words on them.
// Robin, 2026-12-30, of the winch at the end of a level: "It worked but there was bad visual cues for it so i couldnt tell if there
// was something to loot, i just looted it". There was nothing: a bare wall and a plain box. Now the crank hangs on a painted board, its
// place painted behind it, with a red grip; the winch has a drum with its rope, a toothed wheel and an empty square axle; and with the crank
// on it, it turns. Wade, GD; a stand-in until Virgil, AD draws his own.
//
//   a pull with `look: 'crank'`   it hangs on a board on the wall at the pull's place, `face`: which way it looks (0 south, 90 east)
//   a pull with `look: 'winch'`   the drum lies along x at `drum` [x, y, z, half its length]; `needs`: the crank that goes on it; `rope`: where its rope goes
//   level.plates                  [{ at: [x, z], y, face, lines: ['BIG', 'small', ...], size: [w, h], tone: 'cream' | 'green' }]

import * as THREE from 'three';
import { skyLit } from './batch.js';

const TONES = { cream: ['#e9d6a6', '#7d2a1b', '#2c1c12'], green: ['#2f4a3c', '#f0dfae', '#e2c178'] };
const ROUND = 5.2; // radians a second he winds it
const TURNS = 5;

/** A painted board: the first line big, the others small under it. `mark`: a crank painted on it, for one that hangs there. */
function board(lines, [w, h], tone, mark) {
  const [ground, big, small] = TONES[tone] ?? TONES.cream;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = Math.round((512 * h) / w);
  const x = c.getContext('2d');
  x.fillStyle = ground;
  x.fillRect(0, 0, c.width, c.height);
  // Three planks, worn at the edges.
  x.globalAlpha = 0.2;
  x.fillStyle = '#120a06';
  for (const k of [1, 2]) x.fillRect(0, (c.height * k) / 3 - 2, c.width, 4);
  for (let i = 0; i < 90; i++) x.fillRect((i * 173) % c.width, (i * 97) % c.height, 14 + ((i * 31) % 60), 1.5);
  x.globalAlpha = 1;
  x.strokeStyle = big;
  x.lineWidth = 8;
  x.strokeRect(14, 14, c.width - 28, c.height - 28);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  const fit = (text, font, size, most) => {
    let s = size;
    do x.font = `${s}px ${font}`;
    while (x.measureText(text).width > most && (s -= 2) > 12);
  };
  if (mark) {
    x.strokeStyle = small;
    x.lineCap = 'round';
    x.globalAlpha = 0.85;
    const [mx, my, k] = [c.width / 2, c.height * mark.at, c.width / w];
    x.lineWidth = 0.075 * k;
    x.beginPath();
    x.moveTo(mx, my);
    x.lineTo(mx, my + mark.long * k);
    x.stroke();
    x.beginPath();
    x.arc(mx, my, 0.07 * k, 0, 6.3);
    x.stroke();
    x.globalAlpha = 1;
  }
  const [head, ...rest] = lines;
  x.fillStyle = big;
  const top = mark ? 0.13 : rest.length > 1 ? 0.28 : rest.length ? 0.36 : 0.52;
  fit(head, "'Shooter Slab', Rockwell, serif", mark ? 96 : c.height * (rest.length > 1 ? 0.38 : 0.46), c.width - 70);
  x.fillText(head, c.width / 2, c.height * top);
  x.fillStyle = small;
  rest.forEach((l, i) => {
    fit(l, "'Shooter Slab Thin', 'Rockwell Condensed', serif", mark ? 58 : c.height * (rest.length > 1 ? 0.24 : 0.3), c.width - 60);
    x.fillText(l, c.width / 2, c.height * (mark ? 0.91 : rest.length > 1 ? 0.57 + i * 0.22 : 0.72));
  });
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

/** Null in a level that has none of them. */
export function buildWinch(level, probe = () => 0.5) {
  const cranks = level.pulls.filter((q) => q.look === 'crank');
  const winches = level.pulls.filter((q) => q.look === 'winch');
  const plates = level.plates ?? [];
  if (!cranks.length && !winches.length && !plates.length) return null;
  const group = new THREE.Group();
  group.name = 'winch';
  const maps = [];
  const kit = (x, y, z) => {
    const sky = { value: Math.max(0.3, probe(x, y, z)) };
    const m = (color, more = {}) => skyLit(new THREE.MeshLambertMaterial({ color, ...more }), sky);
    return { iron: m('#4d5257'), steel: m('#a9b0b0'), brass: m('#c9973f'), red: m('#c23a20', { emissive: '#3a0c04' }), wood: m('#8a5a30'), rope: m('#c2a26a'), side: m('#4a2f1c'), m };
  };
  const put = (to, geometry, mat, x, y, z, turn = null) => {
    const o = new THREE.Mesh(geometry, mat);
    o.position.set(x, y, z);
    if (turn) o.rotation.set(...turn);
    o.castShadow = true;
    to.add(o);
    return o;
  };
  /** The crank: its square hub at the origin, its arm along -y, its grip along +z. */
  const crank = (K, long) => {
    const g = new THREE.Group();
    put(g, new THREE.CylinderGeometry(0.07, 0.07, 0.09, 12), K.iron, 0, 0, 0.02, [Math.PI / 2, 0, 0]);
    put(g, new THREE.BoxGeometry(0.05, 0.05, 0.1), K.steel, 0, 0, 0.022, [0, 0, Math.PI / 4]);
    put(g, new THREE.BoxGeometry(0.062, long, 0.034), K.steel, 0, -long / 2, 0.03);
    put(g, new THREE.CylinderGeometry(0.045, 0.045, 0.05, 10), K.iron, 0, -long, 0.035, [Math.PI / 2, 0, 0]);
    put(g, new THREE.CylinderGeometry(0.03, 0.037, 0.21, 12), K.red, 0, -long, 0.17, [Math.PI / 2, 0, 0]);
    for (const z of [0.066, 0.275]) put(g, new THREE.CylinderGeometry(0.04, 0.04, 0.018, 12), K.brass, 0, -long, z, [Math.PI / 2, 0, 0]);
    return g;
  };
  const plate = (K, lines, size, tone, mark = null) => {
    const map = board(lines, size, tone, mark);
    maps.push(map);
    const g = new THREE.Group();
    put(g, new THREE.BoxGeometry(size[0], size[1], 0.035), K.side, 0, 0, 0.018);
    const face = put(g, new THREE.PlaneGeometry(...size), K.m('#ffffff', { map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.1 }), 0, 0, 0.037);
    face.castShadow = false;
    for (const s of [-1, 1]) put(g, new THREE.SphereGeometry(0.014, 6, 5), K.brass, s * (size[0] / 2 - 0.045), size[1] / 2 - 0.045, 0.04);
    return g;
  };
  const LONG = 0.4;

  for (const p of plates) {
    const o = plate(kit(p.at[0], p.y, p.at[1]), p.lines, p.size ?? [0.6, 0.3], p.tone ?? 'cream');
    o.position.set(p.at[0], p.y, p.at[1]);
    o.rotation.y = ((p.face ?? 0) * Math.PI) / 180;
    group.add(o);
  }
  const hung = cranks.map((q) => {
    const K = kit(q.x, q.y, q.z);
    const all = plate(K, q.lines ?? ['WINCH'], [0.72, 0.98], 'green', { at: 0.3, long: LONG });
    all.position.set(q.wall?.[0] ?? q.x, q.y + 0.04, q.wall?.[1] ?? q.z);
    all.rotation.y = (q.face * Math.PI) / 180;
    put(all, new THREE.CylinderGeometry(0.02, 0.02, 0.12, 8), K.iron, 0, 0.196, 0.09, [Math.PI / 2, 0, 0]);
    const one = crank(K, LONG);
    one.position.set(0, 0.196, 0.075);
    all.add(one);
    group.add(all);
    return { id: q.id, one };
  });
  const drums = winches.map((q) => {
    const [x, y, z, half] = q.drum;
    const K = kit(x, y + 0.5, z);
    const turn = new THREE.Group(); // what turns: along x
    turn.position.set(x, y, z);
    const along = [0, 0, Math.PI / 2];
    put(turn, new THREE.CylinderGeometry(0.05, 0.05, half * 2 + 0.9, 10), K.steel, 0, 0, 0, along);
    // The rope on it, coil by coil.
    const n = Math.floor((half * 2 - 0.3) / 0.075);
    const coil = new THREE.InstancedMesh(new THREE.TorusGeometry(0.315, 0.04, 6, 20), K.rope, n);
    const m = new THREE.Matrix4().makeRotationY(Math.PI / 2);
    for (let i = 0; i < n; i++) coil.setMatrixAt(i, m.setPosition(-half + 0.19 + i * 0.075, 0, 0));
    coil.castShadow = true;
    turn.add(coil);
    // The toothed wheel at one end, painted red on its spokes.
    const end = half + 0.36;
    put(turn, new THREE.TorusGeometry(0.36, 0.045, 8, 28), K.iron, end, 0, 0, [0, Math.PI / 2, 0]);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      put(turn, new THREE.BoxGeometry(0.075, 0.07, 0.055), K.iron, end, Math.cos(a) * 0.42, Math.sin(a) * 0.42, [a, 0, 0]);
    }
    for (let i = 0; i < 3; i++) put(turn, new THREE.BoxGeometry(0.035, 0.7, 0.06), K.red, end, 0, 0, [(i * Math.PI) / 3, 0, 0]);
    // The other end is square, and bare till the crank is on it: a ring of red says that something goes there.
    put(turn, new THREE.BoxGeometry(0.2, 0.075, 0.075), K.steel, -half - 0.5, 0, 0);
    put(turn, new THREE.TorusGeometry(0.085, 0.02, 8, 18), K.red, -half - 0.36, 0, 0, [0, Math.PI / 2, 0]);
    const on = crank(K, LONG);
    on.rotation.y = -Math.PI / 2;
    on.position.set(-half - 0.53, 0, 0);
    turn.add(on);
    group.add(turn);
    if (q.rope) {
      // From the drum up over the gate's post and down to the gate.
      let from = new THREE.Vector3(x + half * 0.6, y + 0.3, z);
      for (const p of q.rope) {
        const to = new THREE.Vector3(...p);
        const d = to.clone().sub(from);
        const o = put(group, new THREE.CylinderGeometry(0.028, 0.028, d.length(), 6), K.rope, ...from.clone().add(to).multiplyScalar(0.5).toArray());
        o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
        put(group, new THREE.CylinderGeometry(0.09, 0.09, 0.05, 12), K.iron, ...p, [Math.PI / 2, 0, 0]);
        from = to;
      }
    }
    return { id: q.id, needs: q.needs, turn, on, a: null };
  });
  group.traverse((o) => {
    o.updateMatrix();
  });

  return {
    group,
    /** The crank is on the wall, in his pocket or on the winch; the winch is wound once when it is used. */
    update(g, dt) {
      const done = (id) => !!g.pulls.find((q) => q.id === id)?.done;
      for (const h of hung) h.one.visible = !done(h.id);
      for (const d of drums) {
        const used = done(d.id);
        d.on.visible = used;
        if (!used) d.a = 0;
        else if (d.a === null) d.a = TURNS * Math.PI * 2; // (a place that was kept: it has been wound before)
        else d.a = Math.min(TURNS * Math.PI * 2, d.a + dt * ROUND);
        d.turn.rotation.x = -d.a - 0.5;
      }
    },
    dispose() {
      group.traverse((o) => {
        if (!o.isMesh) return;
        o.geometry.dispose();
        o.material.dispose();
      });
      for (const m of maps) m.dispose();
      group.removeFromParent();
    },
  };
}
