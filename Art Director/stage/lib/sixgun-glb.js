// The six-shooter as the game will have it: the .glb of out\six-shooter, played by three's own mixer. For checking
// that the file moves as the rig of sixgun.js does.   stage/gun.html?glb=1&clip=fire     Virgil, AD, 2026-12-22.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export async function buildGun(o = {}) {
  const gltf = await new GLTFLoader().loadAsync(o.glb ?? '/out/six-shooter/six-shooter.glb');
  const root = gltf.scene, mixer = new THREE.AnimationMixer(root), actions = {};
  for (const c of gltf.animations) {
    const a = mixer.clipAction(c);
    a.setLoop(c.name === 'idle' ? THREE.LoopRepeat : THREE.LoopOnce, Infinity); a.clampWhenFinished = true;
    actions[c.name] = a;
  }
  root.traverse((n) => { if (n.isSkinnedMesh) n.frustumCulled = false; });
  root.userData.glb = { mixer, actions, clips: gltf.animations };
  return root;
}

/** Sets the loaded gun to a clip at a time (seconds), as poseClip does for the rig. */
export function poseGlb(root, name, t) {
  const { mixer, actions } = root.userData.glb, a = actions[name];
  mixer.stopAllAction();
  a.reset(); a.play();
  a.time = name === 'idle' ? t % a.getClip().duration : Math.min(t, a.getClip().duration);
  mixer.update(0);
  root.updateMatrixWorld(true);
}
