// The sky: a great dome painted by one small program. A teal sky that pales to the horizon, the sun's glow,
// billowing clouds lit from the sun's side, and at night the stars and the moon. The numbers come from the level's
// time of day (src/data/skies.js), so the Art Director changes a sky without touching this.

import * as THREE from 'three';

const VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = modelViewMatrix * vec4(position, 0.0);
  gl_Position = projectionMatrix * vec4(p.xyz, 1.0);
  gl_Position.z = gl_Position.w; // always behind everything
}
`;

const FRAG = /* glsl */ `
precision highp float;
uniform vec3 uTop, uMid, uLow, uHorizon, uGlow, uGround, uHaze;
uniform vec3 uSunDir, uSunColor, uMoonDir;
uniform vec3 uCloudLit, uCloudShade, uCloudRim;
uniform float uCover, uStars, uMoon, uTime, uSunDisc;
varying vec3 vDir;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; }
  return v;
}

void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  float sd = max(dot(d, uSunDir), 0.0);

  // The sky itself: pale at the horizon, deep overhead.
  // (Virgil, AD's reading: the horizon's colour at the land's edge, low at 9 degrees up, mid at 28, top from 70.)
  vec3 col = mix(uHorizon, uLow, smoothstep(0.0, 0.156, h));
  col = mix(col, uMid, smoothstep(0.156, 0.47, h));
  col = mix(col, uTop, smoothstep(0.47, 0.94, h));
  // The sun's glow, wide and soft, tighter towards the sun.
  float low = 1.0 - smoothstep(0.0, 0.55, h);
  col += uGlow * (pow(sd, 5.0) * 0.28 * low + pow(sd, 40.0) * 0.5);

  // The stars, and the moon.
  if (uStars > 0.0 && h > 0.0) {
    vec2 sp = d.xz / (h + 0.35) * 90.0;
    vec2 cell = floor(sp);
    float star = hash21(cell);
    vec2 off = fract(sp) - 0.5 - (vec2(hash21(cell + 3.1), hash21(cell + 7.7)) - 0.5) * 0.6;
    float tw = 0.75 + 0.25 * sin(uTime * 2.0 + star * 60.0);
    float s = smoothstep(0.09, 0.0, length(off)) * step(0.86, star) * tw;
    col += vec3(0.9, 1.0, 0.98) * s * uStars * (0.5 + star) * smoothstep(0.0, 0.25, h);
  }
  if (uMoon > 0.0) {
    float md = dot(d, uMoonDir);
    float disc = smoothstep(0.99955, 0.99975, md);
    vec2 mp = d.xz * 400.0;
    float mottle = 0.86 + 0.14 * noise(mp);
    col = mix(col, vec3(1.0, 0.98, 0.9) * mottle * 1.6, disc * uMoon);
    col += vec3(0.75, 0.95, 0.92) * pow(max(md, 0.0), 220.0) * 0.5 * uMoon;
  }

  // The clouds: one field of billows, lit from the sun's side, with a bright rim towards the sun.
  if (h > -0.02) {
    float hh = max(h, 0.0);
    vec2 uv = d.xz / (hh + 0.16);
    uv = uv * 0.85 + vec2(uTime * 0.006, uTime * 0.0025);
    float n = fbm(uv);
    float billow = fbm(uv * 2.6 + 4.0);
    n = n * 0.78 + billow * 0.3;
    float edge = 1.02 - uCover * 0.62;
    float dens = smoothstep(edge - 0.18, edge + 0.1, n);
    vec2 toSun = normalize(uSunDir.xz + vec2(0.0001)) * 0.22;
    float n2 = fbm(uv + toSun) * 0.78 + fbm((uv + toSun) * 2.6 + 4.0) * 0.3;
    float lit = clamp((n - n2) * 3.2 + 0.5, 0.0, 1.0);
    lit = mix(lit, 1.0, smoothstep(0.55, 1.0, n) * 0.35);
    vec3 cc = mix(uCloudShade, uCloudLit, lit);
    cc = mix(cc, uCloudRim * 1.25, pow(sd, 3.0) * (1.0 - dens) * 0.9);
    float near = smoothstep(0.0, 0.16, hh);
    col = mix(col, cc, dens * near * 0.96);
  }

  // The sun's disc, over the clouds' thin edges.
  col += uSunColor * smoothstep(0.99925, 0.99965, sd) * 9.0 * uSunDisc;

  // The far land and the haze that sits on it.
  col = mix(col, uHaze, (1.0 - smoothstep(0.0, 0.085, abs(h))) * 0.85);
  if (h < 0.0) col = mix(uHaze, uGround, smoothstep(0.0, -0.3, h));

  gl_FragColor = vec4(col, 1.0);
}
`;

/** Where the light comes from, as a direction pointing from the land towards the sun. */
export function sunVector(azimuth, height, out = new THREE.Vector3()) {
  const a = (azimuth * Math.PI) / 180;
  const e = (height * Math.PI) / 180;
  // Azimuth from north (-z) towards east (+x).
  return out.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)).normalize();
}

export function makeSky() {
  const uniforms = {
    uTop: { value: new THREE.Color() },
    uMid: { value: new THREE.Color() },
    uLow: { value: new THREE.Color() },
    uHorizon: { value: new THREE.Color() },
    uGlow: { value: new THREE.Color() },
    uGround: { value: new THREE.Color() },
    uHaze: { value: new THREE.Color() },
    uSunDir: { value: new THREE.Vector3(0, 1, 0) },
    uSunColor: { value: new THREE.Color() },
    uMoonDir: { value: new THREE.Vector3(0, 1, 0) },
    uCloudLit: { value: new THREE.Color() },
    uCloudShade: { value: new THREE.Color() },
    uCloudRim: { value: new THREE.Color() },
    uCover: { value: 0.5 },
    uStars: { value: 0 },
    uMoon: { value: 0 },
    uSunDisc: { value: 1 },
    uTime: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, side: THREE.BackSide, depthWrite: false, depthTest: true, fog: false });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  mesh.name = 'sky';

  /** Sets the dome to a time of day from src/data/skies.js. */
  function set(def) {
    uniforms.uTop.value.set(def.sky.top);
    uniforms.uMid.value.set(def.sky.mid);
    uniforms.uLow.value.set(def.sky.low ?? def.sky.horizon);
    uniforms.uHorizon.value.set(def.sky.horizon);
    uniforms.uGlow.value.set(def.sky.glow);
    uniforms.uGround.value.set(def.sky.ground);
    uniforms.uHaze.value.set(def.haze.color);
    uniforms.uCloudLit.value.set(def.clouds.lit);
    uniforms.uCloudShade.value.set(def.clouds.shade);
    uniforms.uCloudRim.value.set(def.clouds.rim);
    uniforms.uCover.value = def.clouds.cover;
    uniforms.uStars.value = def.stars ?? 0;
    sunVector(def.sun.azimuth, def.sun.height, uniforms.uSunDir.value);
    uniforms.uSunColor.value.set(def.sun.color);
    // At night the "sun" is the moon: it lights the land, but no sun's disc is drawn.
    uniforms.uSunDisc.value = def.stars ? 0 : 1;
    if (def.moon) {
      sunVector(def.moon.azimuth, def.moon.height, uniforms.uMoonDir.value);
      uniforms.uMoon.value = 1;
    } else uniforms.uMoon.value = 0;
  }

  return { mesh, uniforms, set };
}
