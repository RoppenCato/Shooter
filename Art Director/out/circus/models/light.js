// The one light of everything made of paper: the moon, the sky, the haze and the twelve nearest lamps. Every paint of the
// circus holds these same numbers, so a change here changes them all.  Virgil, AD, 2026-12-27.
import * as THREE from 'three';
/** How many lamps light the paper at once. */
export const LAMPS = 12;
export const light = { uMoonDir: { value: new THREE.Vector3(0, 1, 0) }, uMoon: { value: new THREE.Color() }, uSky: { value: new THREE.Color() }, uLow: { value: new THREE.Color() }, uLampAt: { value: Array.from({ length: LAMPS }, () => new THREE.Vector3(0, -99, 0)) }, uLampOf: { value: Array.from({ length: LAMPS }, () => new THREE.Color(0, 0, 0)) }, uReach: { value: 3.2 }, uHaze: { value: new THREE.Color() }, uThick: { value: 0.006 }, uGlowing: { value: 1.25 }, uSteps: { value: 5 }, uCount: { value: LAMPS }, uFlashAt: { value: new THREE.Vector3(0, -99, 0) }, uFlash: { value: new THREE.Color(0, 0, 0) } };
