// A gun as the game will have it: the .glb of out\six-shooter (or the one named), played by three's own mixer. For
// checking that the file moves as the rig does.   stage/gun.html?glb=1&clip=fire, stage/arms.html?gun=rifle&glb=1
// Virgil, AD, 2026-12-22; any gun 2026-12-24.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { stepPaint } from './steppaint.js';

export async function buildGun(o = {}) {
  const file = o.glb ?? new URLSearchParams(location.search).get('file') ?? '/out/six-shooter/six-shooter.glb';
  const gltf = await new GLTFLoader().loadAsync(file), data = await (await fetch(file.replace(/glb$/, 'json'))).json();
  const root = gltf.scene, mixer = new THREE.AnimationMixer(root), actions = {};
  for (const c of gltf.animations) {
    const a = mixer.clipAction(c);
    a.setLoop(c.name.startsWith('idle') ? THREE.LoopRepeat : THREE.LoopOnce, Infinity); a.clampWhenFinished = true;
    actions[c.name] = a;
  }
  // the hand's picture is only in the six-shooter's file (2026-12-24); the other guns borrow it
  let hand = null, bare = null; root.traverse((n) => { if (n.isSkinnedMesh && n.material.name === 'skin' && !n.material.map) { hand = n.material; if (n.geometry.attributes.position.count === 3) bare = n; } }); // bare: from 2026-12-30 the hands' points are only there too
  if (hand) (await new GLTFLoader().loadAsync('/out/six-shooter/six-shooter.glb')).scene.traverse((n) => { if (n.isSkinnedMesh && n.material.name === 'skin') { hand.map = n.material.map; if (bare) bare.geometry = n.geometry; } });
  root.traverse((n) => {
    if (!n.isSkinnedMesh) return;
    n.frustumCulled = false;
    const m = n.material, p = data.paint[m.name]; // the coloured steps and the glint, from the data beside the file
    n.material = stepPaint({ name: m.name, color: m.color, map: m.map, steps: p.steps, shine: p.shine });
  });
  root.userData.rest = data.hold;
  root.userData.glb = { mixer, actions, clips: gltf.animations };
  return root;
}

/** Sets the loaded gun to a clip at a time (seconds), as poseClip does for the rig. */
export function poseGlb(root, name, t) {
  const { mixer, actions } = root.userData.glb, a = actions[name];
  mixer.stopAllAction();
  a.reset(); a.play();
  a.time = name.startsWith('idle') ? t % a.getClip().duration : Math.min(t, a.getClip().duration);
  mixer.update(0);
  root.updateMatrixWorld(true);
}
