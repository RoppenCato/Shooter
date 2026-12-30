// The page's half of tools/cards.mjs: draws every weapon from the side on clear ground, with a dark line round it, and sends it off.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import foundFile from '../assets/models/found/found.glb?url';
import { makeArsenal } from '../src/view/arsenal.js';
import { WEAPON_ORDER } from '../src/data/weapons.js';

const [W, H] = [320, 120];
/** The weapons drawn from the full model in the hand, its hands left out; the rest from the shape that lies in the world. */
const HELD = import.meta.glob('../assets/models/{six-shooter,quick,marshal,nine,heavy,derringer,rifle,thirty,longrifle,shotgun,sawnoff,harpoon,knife,axe,broom,hayfork,hook,anchor,rocket}/*.glb', { query: '?url', import: 'default', eager: true });
const SAME = { revolver: 'six-shooter' };
const HIDDEN = /^(case|round|shell|burning|spark|flash|smoke|loose)/;

/** The weapon alone out of its file, in the gun's own space: what hangs on the node `gun`, as it is held. */
async function held(id) {
  const name = SAME[id] ?? id;
  const url = HELD[`../assets/models/${name}/${name}.glb`];
  if (!url) return null;
  const { scene } = await new GLTFLoader().loadAsync(url);
  scene.updateMatrixWorld(true);
  const gun = scene.getObjectByName('gun');
  const home = gun.matrixWorld.clone().invert();
  const mine = (b) => {
    for (let o = b; o; o = o.parent) {
      if (HIDDEN.test(o.name)) return false;
      if (o === gun) return true;
    }
    return false;
  };
  const group = new THREE.Group();
  scene.traverse((o) => {
    if (!o.isSkinnedMesh || /skin-(skin|cuff|sleeve)/.test(o.name)) return;
    const g = o.geometry;
    const P = g.attributes.position;
    const to = o.skeleton.bones.map((b, i) => (mine(b) ? home.clone().multiply(b.matrixWorld).multiply(o.skeleton.boneInverses[i]) : null));
    const v = new THREE.Vector3();
    const [pos, nor, uv, col] = [[], [], [], []];
    const at = (i) => g.attributes.skinIndex.getX(i);
    for (let t = 0; t < g.index.count; t += 3) {
      if (!to[at(g.index.getX(t))]) continue;
      for (let k = 0; k < 3; k++) {
        const i = g.index.getX(t + k);
        const m = to[at(i)] ?? to[at(g.index.getX(t))];
        pos.push(...v.fromBufferAttribute(P, i).applyMatrix4(o.bindMatrix).applyMatrix4(m).toArray());
        nor.push(...v.fromBufferAttribute(g.attributes.normal, i).transformDirection(m).toArray());
        uv.push(g.attributes.uv.getX(i), g.attributes.uv.getY(i));
        if (g.attributes.color) col.push(g.attributes.color.getX(i), g.attributes.color.getY(i), g.attributes.color.getZ(i));
      }
    }
    if (!pos.length) return;
    const n = new THREE.BufferGeometry();
    n.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    n.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    n.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    if (col.length) n.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    group.add(new THREE.Mesh(n, new THREE.MeshLambertMaterial({ map: o.material.map, color: o.material.color, vertexColors: col.length > 0 })));
  });
  return group;
}
/** How each is turned before it is looked at from the side (x, y, z), when it does not lie as a gun does. */
const POSE = { axe: [0, 0, 3.14], broom: [0, 0, 0.5], hayfork: [0, 0, 1.0], hook: [0, 0, 1.3], anchor: [0, 0, 1.15], rocket: [0, 1.57, 0, 1.5], lasso: [0, 0.9, 0], dynamite: [0, 0.7, 0], oil: [0, 0.6, 0], pair: [0, 0, 0] };
const TILT = { knife: -0.12, hook: 0, broom: -0.08, hayfork: -0.08, axe: -0.08, anchor: 0, rocket: -0.1 };

export async function draw() {
  const gltf = await new GLTFLoader().loadAsync(foundFile);
  const his = {};
  let paint = null;
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    his[o.userData.name ?? o.name] = o.geometry;
    paint ??= new THREE.MeshLambertMaterial({ map: o.material.map, vertexColors: true });
  });
  const arsenal = makeArsenal({ mat: (c) => new THREE.MeshLambertMaterial({ color: c }), his, paint });
  const canvas = document.createElement('canvas');
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  r.setSize(W * 4, H * 4, false);
  r.setClearColor(0, 0);
  const pictures = {};
  for (const id of WEAPON_ORDER) {
    const scene = new THREE.Scene();
    const sun = new THREE.DirectionalLight('#fff2dc', 3.2);
    sun.position.set(-2.5, 3, -0.6);
    scene.add(sun, new THREE.HemisphereLight('#fff6e6', '#a98a68', 2.1));
    const geometry = his[`weapon-${id}`] ?? his[id];
    const full = await held(id);
    const shape = full ? full : geometry ? new THREE.Mesh(geometry, paint) : arsenal.has(id) ? arsenal.lay(id) : new THREE.Mesh(his['weapon-heavy'], paint);
    const [px, py, pz, lie = 0] = POSE[id] ?? [0, 0, 0];
    shape.rotation.set(px, py, pz);
    const down = new THREE.Group(); // what stands is laid down
    down.rotation.x = lie;
    down.add(shape);
    const turn = new THREE.Group();
    turn.add(down);
    turn.rotation.set(TILT[id] ?? -0.06, 0, 0);
    scene.add(turn);
    // Looked at from its right side, a little from above and before: the muzzle to the left as most hold a card's picture.
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 20);
    cam.position.set(-4, 0.9, 0.55);
    cam.lookAt(0, 0, 0);
    cam.updateMatrixWorld();
    scene.updateMatrixWorld(true);
    // As large as the card allows, by its real points.
    const b = new THREE.Box2();
    const v = new THREE.Vector3();
    scene.traverse((o) => {
      if (!o.isMesh) return;
      const p = o.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).applyMatrix4(cam.matrixWorldInverse);
        b.expandByPoint(new THREE.Vector2(v.x, v.y));
      }
    });
    const c = b.getCenter(new THREE.Vector2());
    const s = b.getSize(new THREE.Vector2());
    const half = Math.max(s.x / W, s.y / H) * 0.54;
    Object.assign(cam, { left: c.x - half * W, right: c.x + half * W, top: c.y + half * H, bottom: c.y - half * H });
    cam.updateProjectionMatrix();
    r.render(scene, cam);
    // A dark line round it, as on a painted sign, and down to its size.
    const big = Object.assign(document.createElement('canvas'), { width: W * 2, height: H * 2 });
    const x = big.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.drawImage(canvas, 0, 0, W * 2, H * 2);
    const ink = Object.assign(document.createElement('canvas'), { width: W * 2, height: H * 2 });
    const y = ink.getContext('2d');
    y.drawImage(big, 0, 0);
    y.globalCompositeOperation = 'source-in';
    y.fillStyle = '#1b0f09';
    y.fillRect(0, 0, W * 2, H * 2);
    const out = Object.assign(document.createElement('canvas'), { width: W, height: H });
    const z = out.getContext('2d');
    z.imageSmoothingQuality = 'high';
    for (let k = 0; k < 12; k++) z.drawImage(ink, 1.5 * Math.cos((k * Math.PI) / 6), 1.5 * Math.sin((k * Math.PI) / 6), W, H);
    z.drawImage(big, 0, 0, W, H);
    pictures[id] = out;
  }
  r.dispose();
  return pictures;
}

/** All of them on one sheet over the page, to be looked at. */
export function sheet(pictures, cols = 5) {
  document.querySelector('#sheetc')?.remove();
  const c = Object.assign(document.createElement('canvas'), { id: 'sheetc', width: 1920, height: 1080 });
  c.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:99999';
  const x = c.getContext('2d');
  x.fillStyle = '#e6d3a4';
  x.fillRect(0, 0, 1920, 1080);
  x.fillStyle = '#2b1a11';
  x.font = '22px serif';
  Object.entries(pictures).forEach(([id, p], i) => {
    const [px, py] = [(i % cols) * 380 + 20, Math.floor(i / cols) * 205 + 20];
    x.drawImage(p, px, py);
    x.fillText(id, px, py + 150);
  });
  document.body.append(c);
}

export async function all() {
  const p = await draw();
  sheet(p);
  let n = 0;
  for (const [id, c] of Object.entries(p)) n += (await fetch(`http://localhost:5199/${id}`, { method: 'POST', body: c.toDataURL('image/webp', 0.9) })).ok ? 1 : 0;
  return n;
}
