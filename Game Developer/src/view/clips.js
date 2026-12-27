// The clips of a model of Virgil, AD's, and which of them plays: one at a time in a layer, each running into the next.
// The hands (src/view/arms.js, src/view/tricks.js) say when; nothing here knows what a clip shows.

import * as THREE from 'three';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Every clip of the file as an action of one mixer. loops(name): does it go round. */
export function makeActs(root, clips, loops) {
  const mixer = new THREE.AnimationMixer(root);
  const acts = {};
  for (const c of clips) {
    const a = mixer.clipAction(c);
    a.clampWhenFinished = true;
    if (!loops(c.name)) a.setLoop(THREE.LoopOnce, 1);
    acts[c.name] = a;
  }
  return { mixer, acts };
}

/**
 * One layer: of its clips one plays, `now`; `back` is how many seconds until the hold is due again (the hands look at
 * it and start the hold themselves); `fresh`: a clip was started this frame, and is shown from where it was started.
 */
export function makeLayer(acts, loops) {
  const L = {
    now: null,
    back: Infinity,
    fresh: false,
    /**
     * Starts a clip. fade: seconds to run in from the clip before (0: at once); speed: 1 is its own; at: where in the
     * clip to start, in its own seconds; rest: how long its last pose is held before the hold comes back; rise: it runs in
     * though no clip of this layer played before it (another layer runs out meanwhile).
     */
    play(name, { fade = 0, speed = 1, at = 0, rest = 0, rise = false } = {}) {
      const a = acts[name];
      if (!a) return;
      const prev = L.now && acts[L.now] !== a ? acts[L.now] : null;
      for (const o of Object.values(acts)) if (o !== a && o !== prev) o.stop();
      a.reset();
      a.setEffectiveTimeScale(speed);
      a.setEffectiveWeight(1);
      a.time = clamp(at, 0, a.getClip().duration);
      a.play();
      if (prev) {
        if (fade > 0) a.crossFadeFrom(prev, fade, false);
        else prev.stop();
      } else if (rise && fade > 0) a.fadeIn(fade);
      L.now = name;
      L.back = loops(name) ? Infinity : (a.getClip().duration - a.time) / speed + rest;
      L.fresh = true;
    },
    /** Another layer takes over: what plays here runs out. */
    out(fade = 0) {
      const a = acts[L.now];
      for (const o of Object.values(acts)) if (o !== a) o.stop();
      if (a) {
        if (fade > 0) a.fadeOut(fade);
        else a.stop();
      }
      L.now = null;
      L.back = Infinity;
    },
    stop() {
      for (const o of Object.values(acts)) o.stop();
      L.now = null;
      L.back = Infinity;
      L.fresh = false;
    },
    /** One frame of the count to the hold. */
    count(dt) {
      if (!L.fresh) L.back -= dt;
    },
  };
  return L;
}

/**
 * A part of a model taken out of it, for the world: every triangle that hangs on the bone `name` or on one under it, as
 * plain meshes with the bone's own place as their origin. except: bones left behind. Asked for before a clip has moved it.
 */
export function takeOut(model, name, except = []) {
  const out = new THREE.Group();
  const top = model.getObjectByName(name);
  if (!top) return null;
  const mine = new Set();
  top.traverse((o) => mine.add(o.name));
  for (const e of except) mine.delete(e);
  const back = new THREE.Matrix4();
  const p = new THREE.Vector3();
  model.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    const { bones, boneInverses } = o.skeleton;
    const at = bones.findIndex((b) => b.name === name);
    if (at < 0) return;
    back.multiplyMatrices(boneInverses[at], o.bindMatrix);
    const g = o.geometry;
    const { skinIndex, skinWeight, position, normal, uv, color } = g.attributes;
    const on = (i) => {
      let best = 0;
      for (let k = 1; k < 4; k++) if (skinWeight.getComponent(i, k) > skinWeight.getComponent(i, best)) best = k;
      return mine.has(bones[skinIndex.getComponent(i, best)]?.name);
    };
    const pos = [];
    const nor = [];
    const uvs = [];
    const col = [];
    const n = g.index ? g.index.count : position.count;
    for (let t = 0; t < n; t += 3) {
      const tri = [0, 1, 2].map((k) => (g.index ? g.index.getX(t + k) : t + k));
      if (!tri.every(on)) continue;
      for (const i of tri) {
        pos.push(...p.fromBufferAttribute(position, i).applyMatrix4(back).toArray());
        if (normal) nor.push(...p.fromBufferAttribute(normal, i).transformDirection(back).toArray());
        if (uv) uvs.push(uv.getX(i), uv.getY(i));
        if (color) for (let c = 0; c < 3; c++) col.push(color.getComponent(i, c));
      }
    }
    if (!pos.length) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    if (normal) geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    if (uv) geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    if (color) geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const m = new THREE.Mesh(geo, o.material);
    m.castShadow = true;
    out.add(m);
  });
  return out.children.length ? out : null;
}
