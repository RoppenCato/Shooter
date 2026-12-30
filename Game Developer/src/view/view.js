// The picture: one renderer that draws a game's state. It reads the state and the events and writes nothing back.
// The light is the level's time of day (Virgil, AD's look file through src/data/skies.js): a sun that casts long
// shadows, a soft fill from the sky that does not reach under roofs, haze over the distance, lamps and fires, and
// a gentle bloom and vignette to finish. The gun is drawn in a second pass over the world.

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { makeSky, sunVector } from './sky.js';
import { makePaint, dabTexture } from './paint.js';
import { buildWorld, groundHeight } from './world.js';
import { makeSkyProbe, setRoofLight, setSunSteps, skyLit, snowOn, stepped } from './batch.js';
import { makeFigures, ready as menReady } from '../../assets/models/outlaws/figures.js';
import { makeViewmodel } from './viewmodel.js';
import { BITES } from './tricks.js';
import { makeFx } from './fx.js';
import { makeFrights } from './frights.js';
import { makePaper } from './paper.js';
import { makeCircus } from '../../assets/models/circus/door.js';
import { tentRing } from '../data/tents.js';
import { PLANS } from '../sim/level.js';
import { makeThings } from './things.js';
import { BIG, makeLoose } from './loose.js';
import { makeKnives } from './knives.js';
import { makeBossView } from './bosses.js';
import { makeRope } from './rope.js';
import { makeIrons } from './irons.js';
import { riding } from '../sim/lifts.js';
import { WEAPONS, scopeIn } from '../data/weapons.js';
import { SKIES, TONE, LOOK_FINISH } from '../data/skies.js';
import { DARK, headshots } from '../data/feel.js';
import { makeThrownPaint } from '../../assets/effects/thrownpaint.js';
import { makeBleed } from './bleed.js';
import { buildWinch } from './winch.js';
import EFFECTS from '../../assets/effects/effects.json';
import paintFile from '../../assets/effects/paint.webp?url';
import { makeHouses, shadowPass } from '../../assets/models/houses/houses.js';
import { drawPiece } from '../../assets/models/houses/furniture.js';
import housePaint from '../../assets/models/houses/surfaces.webp?url';
import houseLight from '../../assets/models/houses/light.bin?url';
import { HOUSES } from '../data/houses.js';
import { CARS } from '../data/cars.js';
import { trainPlans, LOOKS } from '../../assets/models/train/plans.js';
import trainLight from '../../assets/models/train/light.bin?url';
import { makeRide } from '../../assets/models/train/ride.js';
import { GRAND } from '../data/grand.js';
import { mansionPlans, QUEEN_LOOKS } from '../../assets/models/queen/plan4.js';
import { makeQueen, myTree } from '../../assets/models/queen/queen.js';
import queenLight from '../../assets/models/queen/light.bin?url';
import { makeFloodView } from './flood.js';
import { makeLake } from '../../assets/models/lake/door.js';
import { makeAlpine } from '../../assets/models/alpine/alpine.js';
import { makeRanch } from '../../assets/models/ranch/ranch.js';
import { makeWells } from '../../assets/models/wells/wells.js';
import { makeWays } from '../../assets/models/ways/ways.js';
import { makeGulch, gulchCoats } from '../../assets/models/gulch/gulch.js';
import { ranchPlans } from '../../assets/models/ranch/plans.js';
import ranchLight from '../../assets/models/ranch/light.bin?url';
import { HOME } from '../data/home.js';
import { townPlans } from '../../assets/models/town/plans.js';
import townLight from '../../assets/models/town/light.bin?url';
import { TOWN } from '../data/town.js';
import { missionPlans } from '../../assets/models/mission/plans.js';
import missionLight from '../../assets/models/mission/light.bin?url';
import { MISSION } from '../data/mission.js';
import { minePlans } from '../../assets/models/mine/plans.js';
import mineLight from '../../assets/models/mine/light.bin?url';
import { MINE } from '../data/mine.js';
import { AIR } from '../../assets/look/air.js';
import { LAKE } from '../data/lake.js';
import { makeHorses } from '../../assets/models/horses/horses.js';
import horseFile from '../../assets/models/horses/horses.glb?url';
import { makeSigns } from '../../assets/models/signs/signs.js';
import signSheet from '../../assets/models/signs/signs.webp?url';
import SIGNS from '../../assets/models/signs/signs.json';
import SIGN_PLACES from '../../assets/models/signs/places.js';
import { makeLow } from '../../assets/models/low/low.js';
import { makeYard, YARD } from '../../assets/models/yard/yard.js';
import { makeDead } from '../../assets/models/souls/dead.js';
import lowSheet from '../../assets/models/low/low.webp?url';
import LOW from '../../assets/models/low/low.json';
import { LOWWATER } from '../data/lowwater.js';
import { makeLand } from '../../assets/models/land/land.js';
import { makeDress } from '../../assets/models/land/dress.js';
import DRESSING from '../../assets/models/land/dressing.js';
import { installTone } from '../../assets/look/tone.js';
import { installAir, setAir, blowAir, shadeAt } from '../../assets/look/air.js';
import { makeBeams } from '../../assets/look/beams.js';
import { makeFires } from '../../assets/look/fire.js';
import { raycast, rayBox } from '../sim/collide.js';
import { struck, partsOf, madeOf } from './struck.js';

/** How much the picture costs. The numbers are Wade, GD's ("mine") until measured on Robin's weakest computer. */
export const QUALITY = {
  low: { name: 'Low', shadow: 1024, samples: 0, bloom: false, ratio: 1, scatter: 0.5, bushShadows: false, motes: 0, lights: 3, paint: [260, 96], lean: true },
  medium: { name: 'Medium', shadow: 2048, samples: 2, bloom: true, ratio: 1, scatter: 1, bushShadows: false, motes: 250, lights: 4, paint: [420, 160] },
  high: { name: 'High', shadow: 4096, samples: 4, bloom: true, ratio: 1.5, scatter: 1, bushShadows: true, motes: 450, lights: 5, paint: [420, 160] },
};
// lean: the air without the shade of clouds and the light that skims (assets/look/air.js).
// paint: how many pieces of Virgil, AD's thrown paint may be in the air at once, and how many marks of it stay.

/**
 * How big each gun's fire and smoke are, against the six-shooter's (Virgil, AD, 2026-12-24: one barrel of the coach
 * gun 1.5 times it, the sawn-off 1.65, both barrels a third more again). The two rifles' are Wade, GD's.
 */
// The new ones' (2026-12-27) are mine too.
const FIRE = { revolver: 1, rifle: 1.15, longrifle: 1.65, shotgun: 1.5, sawnoff: 1.65, heavy: 1.5, pair: 0.95, derringer: 0.6, harpoon: 1.3 };
const BOTH = 1.33;
/** The same for an outlaw's shot, seen from where the player stands (Virgil, AD). */
const HIS_FIRE = { revolver: 0.85, rifle: 1.1, shotgun: 1.3, sawnoff: 1.3, harpoon: 1.2 };

const RAG_LIGHT = 0.16; // how much of a fire on the floor the burning rag of a bottle of oil is. Virgil, AD's
const at3 = (v) => ({ x: v.x, y: v.y, z: v.z });
const LANTERN_LIGHT = 5.5; // his own lantern, in a level that has one. Mine; Robin's to feel
const SHADOW_REACH = 72; // metres round the player that cast and take the sun's shadows

/**
 * The punch of a shot in the picture (Robin, 2026-12-24: "there should be a light recoil when shooting (more with
 * shotgun) so you feel the shooting. It shouldnt affect aiming too much tho cause gaming should feel smooth").
 * The view jumps up and a little to one side, the picture opens for a blink, and all of it comes back by itself to
 * exactly where he aimed. It is in the picture only: a ball goes where he points, never where the punch has the
 * view, so nothing has to be pulled back down with the mouse. Each gun's `kick` (src/data/weapons.js) says how
 * much: six-shooter 2.2, repeater 3, coach gun 5, both barrels 10. Every number is Wade, GD's ("mine").
 */
const RECOIL = {
  up: 0.0125, // radians a point of kick: the six-shooter 1.6 degrees, the coach gun 3.6
  most: 0.1, // never more than this at once (5.7 degrees: both barrels, or a fanned cylinder)
  side: 0.3, // of the jump up, to the left or the right by luck
  roll: 0.0016, // a tilt, radians a point of kick
  open: 0.4, // degrees the picture opens a point of kick
  back: 9, // how fast it comes back: gone in a quarter of a second
};

const FINISH = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVignette: { value: 0.34 }, uGrain: { value: 0.022 }, uDeep: { value: 0 }, uRich: { value: 1 }, uSun: { value: new THREE.Vector4(0, 0, 0, 1) }, uVeil: { value: new THREE.Color() } },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime, uVignette, uGrain, uDeep, uRich;
    uniform vec4 uSun; // where the sun stands on the picture, how much of it reaches the eye, the picture's shape
    uniform vec3 uVeil;
    varying vec2 vUv;
    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    void main() {
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      // The sun in the eyes: a soft veil round it, laid over the picture as light on a glass.
      if (uSun.z > 0.0) {
        float far = length((vUv - uSun.xy) * vec2(uSun.w, 1.0));
        c = 1.0 - (1.0 - c) * (1.0 - uVeil * uSun.z * (exp(-far * 2.6) * 0.75 + 0.12));
      }
      // The look's own depth and strength of colour: darks a little deeper, lights a little lighter, never clipped.
      c = mix(c, c * c * (3.0 - 2.0 * c), uDeep);
      c = clamp(mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, uRich), 0.0, 1.0);
      vec2 d = vUv - 0.5;
      c *= 1.0 - uVignette * smoothstep(0.1, 0.6, dot(d, d));
      c += (hash(vUv * vec2(1711.0, 963.0) + fract(uTime) * 91.0) - 0.5) * uGrain;
      gl_FragColor = vec4(c, 1.0);
    }
  `,
};

function sstep(a, b, x) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/** What a ball strikes that has no shape of its own to look for: the land, the water, glass, a horse. */
const UNSHAPED = new Set(['ground', 'rock', 'snow', 'water', 'glass', 'horse', 'edge']);

export function createView(canvas, opts = {}) {
  const quality = QUALITY[opts.quality] ?? QUALITY.high;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality.ratio));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // Virgil, AD's last step (assets/look/tone.js): three.js's Neutral tone mapping, with dark colours keeping the
  // colour they had. It changes three.js's shader text, so it is set here, before anything is drawn.
  // It is handed the three things it uses, not the whole of three.js: the whole would add 190 kB to the build.
  installTone({ ShaderChunk: THREE.ShaderChunk, NeutralToneMapping: THREE.NeutralToneMapping, CustomToneMapping: THREE.CustomToneMapping }, renderer, TONE);
  // A lamp's light stops climbing close to the flame, or it burns the stone and the crate beside it white. From a metre out it is as
  // it was (10 in a hundred less there, nothing at two). The gun's own flash and the lantern on his belt (decay under 1.7) keep the
  // old law.   Virgil, AD, 2026-12-29
  const law = '1.0 / max( pow( lightDistance, decayExponent ), 0.01 )', pars = THREE.ShaderChunk.lights_pars_begin;
  if (pars.includes(law)) THREE.ShaderChunk.lights_pars_begin = pars.replace(law, '1.0 / max( sqrt( sqrt( pow( lightDistance, 4.0 * decayExponent ) + ( decayExponent > 1.7 ? 0.5 : 0.0 ) ) ), 0.01 )');
  // Virgil, AD's air (assets/look/air.js): haze that glows towards the sun, mist, the shade of clouds. The same rule.
  installAir({ lean: !!quality.lean });
  // The steps of the light, when the look file carries them (look 2, "the big sky").
  setSunSteps(LOOK_FINISH);
  renderer.info.autoReset = false;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, 16 / 9, 0.08, 2800);
  camera.rotation.order = 'YXZ';
  const sky = makeSky();
  scene.add(sky.mesh);

  const sun = new THREE.DirectionalLight('#ffffff', 1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(quality.shadow, quality.shadow);
  Object.assign(sun.shadow.camera, { left: -SHADOW_REACH, right: SHADOW_REACH, top: SHADOW_REACH, bottom: -SHADOW_REACH, near: 1, far: 460 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.05;
  const hemi = new THREE.HemisphereLight('#ffffff', '#888888', 1);
  scene.add(sun, sun.target, hemi);
  shadowPass(scene, sun, camera); // what is there for its shadow alone, or stands behind a house, is left out of the picture itself
  const lantern = { k: 0, walk: 0 }; // how brightly it burns, and his steps
  let below = 0; // how far under the ground the eye is (0 to 1)
  let aisle = 0; // and whether it is in the cathedral
  const blend = new THREE.Color();
  const pool = Array.from({ length: quality.lights }, () => new THREE.PointLight('#ffb060', 0, 18, 1.8));
  const muzzleLight = new THREE.PointLight('#ffc070', 0, 16, 1.8);
  scene.add(...pool, muzzleLight);

  const paint = makePaint(renderer);
  const glowTex = dabTexture(0);
  // Virgil, AD's outlaws (assets/models/outlaws). They ask what lies under a place, so a hat or a dropped gun
  // lands on the porch, the step or the street: only what never moves counts, and not the walls nobody sees.
  const figures = makeFigures(scene, null, {
    ground: (x, y, z) => {
      // A place that is no number has no ground: the ray would throw on it, and an error here stops the picture.
      if (!Number.isFinite(x + y + z)) return null;
      const h = raycast(level.world, x, y, z, 0, -1, 0, 30, true);
      // Beside a train the land runs past: nothing comes to lie on it.
      if (h && level.train && y - h.t < level.train.floor) return null;
      return h && h.box.mat !== 'edge' ? y - h.t : null;
    },
  });
  // Told when an outlaw ('down'), his hat ('hat') or his gun ('gun') meets the ground at [x, y, z], and at each boot
  // that comes down while he walks or runs ('step', with his speed in metres a second).
  let onLand = null;
  let onHorse = null;
  let onSign = null;
  let onSmall = null;
  let bites = 0; // how often the axe or the spike had bitten in the ice, when last looked
  let small = null;
  // The papercut figures, the tents and the lit screens (src/view/paper.js).
  const card = makePaper();
  const fair = makeCircus({ quality: opts.quality ?? 'high', plans: PLANS, rings: tentRing }); // Virgil, AD's circus: fetched when its level opens
  let paper = null;
  // The Grand Tent (src/view/bigshow.js), fetched when a level with a show opens; it stands on Virgil, AD's circus.
  let grand = null;
  let smallBy = null; // whose ball is flying while the small things are asked: 'shot' the player's, 'outlaw' his
  // Off his feet: the dust as he hits the ground, and behind him while the rope drags him.
  figures.on = (what, at, id, speed) => {
    if (what === 'fell') fx.thump(at[0], at[1], at[2], 0.5);
    else if (what === 'drag') fx.thump(at[0], at[1], at[2], 0.05 * (speed ?? 4));
    else onLand?.(what, at, speed, id);
  };
  let dealt = 1; // the seed the gang was dealt from
  const things = makeThings(scene, glowTex);
  const fx = makeFx(scene, quality);
  const frights = makeFrights(scene);
  const jars = []; // what will strike the ground in a moment: { in: seconds, x, y, z }
  // Virgil, AD's houses with rooms (assets/models/houses).
  // Each light is read when the first plan it is for is built: not in the first load.
  const cars = trainPlans(CARS);
  const mansion = mansionPlans(GRAND);
  const houses = makeHouses({ plans: { ...HOUSES, ...cars, ...mansion, ...ranchPlans(HOME), ...townPlans(TOWN), ...missionPlans(MISSION), ...minePlans(MINE) }, map: housePaint, light: [[Object.keys(HOUSES), houseLight], [Object.keys(cars), trainLight], [Object.keys(mansion), queenLight], [Object.keys(HOME), ranchLight], [Object.keys(TOWN), townLight], [Object.keys(MISSION), missionLight], [Object.keys(MINE), mineLight]], looks: { ...Object.fromEntries(BIG.map((kind) => [kind, { draw: (m) => drawPiece(m, { kind, loose: true }) }])), ...LOOKS, ...QUEEN_LOOKS }, others: () => [world?.group, small?.group, yards?.group, boards?.group, round?.group, path?.group, dead?.group, lowTown?.group], dress: skyLit, anisotropy: 8 });
  // Virgil, AD's land round the Canyon Queen (assets/models/queen).
  const queen = makeQueen({ renderer, skyLit, paint: houses.own, plans: GRAND, sunVector });
  // Virgil, AD's lake (assets/models/lake): fetched when its level opens.
  const lake = makeLake({ skyLit, houses, air: AIR, scene, plans: LAKE });
  // Virgil, AD's mountain in the snow, its pines, the sea of cloud and the far peaks (assets/models/alpine).
  const alpine = makeAlpine({ renderer, skyLit, sunVector, air: AIR, paint: houses.own, plans: PLANS, lean: !!quality.lean });
  // Virgil, AD's board, gate and yard at his ranch (assets/models/ranch).
  const ranch = makeRanch({ skyLit, paint: houses.own, indoors: houses.material, shapes: things.shapes });
  // Virgil, AD's train under way: the wheels, the track, the land that runs past, the smoke (assets/models/train).
  const ride = makeRide({ skyLit, paint: houses.material, plans: CARS, lean: !!quality.lean });
  // Virgil, AD's north gate and the gully behind it (assets/models/wells).
  const wells = makeWells({ skyLit, paint: houses.own });
  // The levers, the longer levels' gates and drifts, and the engine with what it drives (assets/models/ways): by the names of gates and pulls, in any level.
  const ways = makeWays({ paint: houses.own, air: AIR });
  // And what moves by his mine: two gates, the fallen rock, the diggings before it, the sparks on the vein (assets/models/gulch).
  const gulch = makeGulch({ skyLit, paint: houses.own });
  houses.more(gulchCoats({ ...HOUSES, ...ranchPlans(HOME), ...townPlans(TOWN) })); // the diggings' three houses in coats of their own
  let work = []; // the men on the board, in the order of the levels
  let round = null;
  let path = null;
  const low = makeLow({ file: lowSheet, data: LOW, plans: LOWWATER, dress: skyLit }); // the town under the dam: its boards, wallpaper, mud and weed (Virgil, AD)
  let lowTown = null;
  let winch = null; // a crank, its winch, and plates with words (src/view/winch.js)
  const yard = makeYard({ skyLit, paint: houses.own }); // wagons, wells, tents and what else stands about, in every level (Virgil, AD)
  let yards = null;
  const lying = makeDead({ dress: skyLit }); // the skulls, the dead and the coffins (Virgil, AD)
  let dead = null;
  let flood = null; // the dam and its water, in a level that has them (src/view/flood.js)
  let rack = []; // what hangs on the wall in his house
  const loose = makeLoose(scene, houses.furniture);
  loose.on = (what, at, strength) => onSmall?.(what, at, strength);
  // Virgil, AD's horses (assets/models/horses).
  const horses = makeHorses({ file: horseFile });
  // Virgil, AD's plants (assets/models/land), all drawn by code.
  const land = makeLand({ stepped, skyLit });
  // And the town's small things: pots, washing, lanterns, hens.
  const dress = makeDress({ stepped, skyLit });
  // Virgil, AD's painted signs (assets/models/signs).
  const signs = makeSigns({ file: signSheet, data: SIGNS, plans: HOUSES, dress: skyLit });
  fx.setStrike((id, from, to, mat) => {
    if (mat !== 'door') return loose.strike(id, from, to);
    // A door with iron plates on it rings (a ball only meets a shut one, which hangs where its shape has it).
    const hung = [town?.group, path?.group]; // the houses' own, the gates that rise, and the leaves of the other gates
    world?.group.traverse((o) => { if (o.name === `door:${id}`) hung.push(o); });
    const leaf = struck(partsOf(hung), from, to);
    const made = leaf && madeOf(leaf.paint, mat);
    return made ? { ...leaf, made, plain: true } : undefined;
  });
  // A mark on what Virgil, AD draws in place of a box lies on what he drew. Undefined: on the box, as before. Null: the ball went into a gap.
  let beds = { of: null, parts: [] }; // the walls of rock that stand in beds (assets/models/land/walls.js), for this level
  let lime = { of: null, parts: [] }; // the pale sheets and boards the game itself lays over its walls
  // On the hill of the crooked church the rules know earth and iron where he has set trunks and boards: there the paint alone says what a ball meets.
  const stuff = (paint, mat) => {
    if (!paint || !world?.souls || (mat !== 'ground' && mat !== 'iron')) return madeOf(paint, mat);
    const as = madeOf(paint, 'stone') ?? 'stone';
    return as === mat || as === 'adobe' ? undefined : as; // the mounds are earth
  };
  fx.setDrawn((from, to, mat) => {
    // The paper, the panels, the stove and the beds he lays over the rooms of a house (assets/models/alpine/rooms.js).
    // And the boards he hangs before the stone of the crooked church (assets/models/souls/crooked.js).
    world?.souls?.shot(from, to);
    const over = round?.skin ?? world?.souls?.skin;
    const skin = level && over && mat !== 'glass' && mat !== 'horse' ? struck(over, from, to, world?.souls ? world.souls.behind(...to) : 0.12) : null;
    if (skin) return { ...skin, made: stuff(skin.paint, mat) };
    if (level && mat === 'rock') {
      if (beds.of !== world) {
        beds = { of: world, parts: [] };
        world?.group.traverse((o) => { if (o.isMesh && o.name.startsWith('batch:bedrock')) beds.parts.push({ mesh: o }); });
      }
      if (!beds.parts.length) return undefined;
      const stone = struck(beds.parts, from, to, 0.35);
      if (stone) return stone;
      // The upper part of a bluff leans back from the plain wall the rules have (`CROWN` in a level's data): the mark goes on to the stone
      // he sees behind it, and over the edge, where there is only sky, there is none.
      const l = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]) || 1;
      const [ux, uy, uz] = [(to[0] - from[0]) / l, (to[1] - from[1]) / l, (to[2] - from[2]) / l];
      const wall = raycast(level.world, to[0] - ux * 0.05, to[1] - uy * 0.05, to[2] - uz * 0.05, ux, uy, uz, 0.1, true)?.box;
      if (wall?.draw !== false || wall.prop || wall.building) return undefined;
      return struck(beds.parts, from, to, 4) ?? (wall.land ? undefined : null);
    }
    if (!level || UNSHAPED.has(mat)) return undefined;
    const [dx, dy, dz] = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
    const len = Math.hypot(dx, dy, dz) || 1;
    const box = raycast(level.world, from[0], from[1], from[2], dx / len, dy / len, dz / len, len + 0.05, true)?.box;
    if (box && box.draw !== false && mat === 'stone') {
      // Stone the game draws, with a thin sheet of lime or a painted board on it: a ball breaks what it sees. (Wade, GD)
      if (lime.of !== world) {
        lime = { of: world, parts: [] };
        world?.group.traverse((o) => { if (o.isMesh && o.name === 'batch:cream') lime.parts.push({ mesh: o }); });
      }
      const over = struck(lime.parts, from, to, 0.02);
      if (over) return { ...over, made: over.deep > -0.03 ? 'adobe' : 'wood' };
    }
    if (!box || box.draw !== false) return undefined; // the game draws that one, and just as it is
    const met = struck([...(world?.souls?.skin ?? []), ...partsOf([yards?.group, dead?.group, town?.group, lowTown?.group, ...(level.queen ? (round?.group.children ?? []).filter((o) => /^queen:(terrace|round|rooms|court)/.test(o.name)) : [])])], from, to);
    if (met) {
      const made = stuff(met.paint, mat);
      return Math.abs(met.deep) < 0.03 && met.wide && !made ? undefined : { ...met, made }; // flat on its box, and room for the big mark: as before
    }
    const plan = PLANS[level.view.houses?.find((h) => h.id === box.building)?.plan];
    return mat === 'cloth' || YARD.has(box.prop) || (plan?.rough && plan.drawn) ? null : undefined;
  });
  // The crooked fence: a ball goes through it, for the rules let it, and the pale it goes through keeps the hole. Between two pales: nothing. (Wade, GD)
  let pales = { of: null, boxes: [], parts: [] };
  const met = { axis: 0 };
  const throughFence = (from, way, far) => {
    if (!world?.souls?.skin) return;
    if (pales.of !== world) pales = { of: world, boxes: level.world.boxes.filter((b) => b.see && b.mat === 'iron' && !b.building && !b.bars), parts: world.souls.skin.filter((s) => s.mesh.name === 'crooked:fence') };
    for (const b of pales.boxes) {
      const t = rayBox(b, ...from, ...way, far, met);
      if (t < 0 || met.axis < 0) continue;
      const across = Math.abs(way[met.axis]) * 2; // the pales stand in the middle of their box
      const mid = t + (met.axis === 1 ? 0 : (met.axis ? b.z1 - b.z0 : b.x1 - b.x0) / Math.max(0.2, across));
      const at = from.map((v, i) => v + way[i] * mid);
      if (mid < far && struck(pales.parts, from, at, 0.3)) fx.struck({ kind: 'world', mat: 'iron', point: at, normal: way.map((v) => -v) }, way, from);
    }
  };
  const knives = makeKnives(scene, glowTex);
  const bossView = makeBossView(scene, fx, figures, () => vm.stick(), () => muzzleNow(), () => vm.bottle(), () => vm.rocket());
  const rope = makeRope(scene);
  const irons = makeIrons(scene);
  const blastAt = new THREE.Vector3();
  const vm = makeViewmodel();
  // Virgil, AD's beams: the sun coming in through windows and open doors (assets/look/beams.js).
  const beams = makeBeams();
  scene.add(beams.mesh);
  // And his flames, on every fire out of doors (those in the houses are drawn with the hearth).
  const fires = makeFires();
  const oils = makeFires(63, { oil: true }); // lamp oil on the floor: nine of the same flames a fire, in a deeper orange
  scene.add(fires.mesh, oils.mesh);
  const pmrem = new THREE.PMREMGenerator(renderer);

  const size = new THREE.Vector2(2, 2);
  const target = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: quality.samples });
  const composer = new EffectComposer(renderer, target);
  const worldPass = new RenderPass(scene, camera);
  const gunPass = new RenderPass(vm.scene, vm.camera);
  gunPass.clear = false;
  gunPass.clearDepth = true;
  composer.addPass(worldPass);
  composer.addPass(gunPass);
  let bloom = null;
  if (quality.bloom) {
    bloom = new UnrealBloomPass(new THREE.Vector2(2, 2), 0.2, 0.45, 1.25);
    composer.addPass(bloom);
  }
  composer.addPass(new OutputPass());
  const finish = new ShaderPass(FINISH);
  composer.addPass(finish);

  let town = null;
  let veil = null; // what a rock of the level hides, and from where
  let herd = null;
  let boards = null;
  let world = null;
  let level = null;
  let under = false; // the eye is under a lake's surface
  let def = SKIES.golden;
  let probe = null;
  let envTarget = null;
  let lampsOn = [];
  let dark = false;
  let lampAtEye = 0;
  // The eye: what it has got used to (0 a dark room, 1 the open street), and how much of the sun's glare is in it.
  const eye = { used: 1, glare: 0, sunny: 1 };
  const sunDir = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3();
  const upv = new THREE.Vector3();
  const centre = new THREE.Vector3();
  const v = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const basis = new THREE.Matrix4();
  const ORIGIN = new THREE.Vector3();
  const cameraTurn = new THREE.Quaternion();
  const UP = new THREE.Vector3(0, 1, 0);
  // What a hit does to the picture (src/data/feel.js). punch: degrees it is closed in; hold: seconds it stays so
  // before it lets go; back: how fast it lets go; shake: degrees.
  const cam = { run: 0, kick: 0, side: 0, open: 0, roll: 0, dip: 0, death: 0, flash: 9, punch: 0, hold: 0, back: 0.2, shake: 0, rise: 0, feet: null, blast: 0 };
  const jolt = [0, 0, 0];
  const shots = [];
  const falls = []; // the dead men still on their way down: the pool grows when one has come to lie

  // Virgil, AD's thrown paint (assets/effects): the fire, smoke and streak of the player's shot, the paint off a man
  // who is hit, and what of it stays on the ground and the walls. Two draws.
  const paintMap = new THREE.TextureLoader().load(paintFile);
  paintMap.colorSpace = THREE.SRGBColorSpace;
  paintMap.anisotropy = 4;
  const thrown = makeThrownPaint(scene, {
    map: paintMap,
    cells: EFFECTS.sheet,
    dress: skyLit,
    max: quality.paint[0],
    marks: quality.paint[1],
    // Where the paint lands: only on what never moves (the ground, the walls), and not on the walls nobody sees.
    ray: (from, dir, far) => {
      const h = raycast(level.world, from[0], from[1], from[2], dir[0], dir[1], dir[2], far, true);
      if (!h || h.box.mat === 'edge') return null;
      if (level.train && from[1] + dir[1] * h.t < level.train.floor) return null; // the land beside a train keeps no paint
      return { point: [from[0] + dir[0] * h.t, from[1] + dir[1] * h.t, from[2] + dir[2] * h.t], normal: [h.nx, h.ny, h.nz] };
    },
    // How bright a pale thing is at a place, read as it is asked: the day's colour on smoke, less of it out of the
    // sun (0.39 under a roof, 0.7 in open shade).
    light: (x, y, z) => {
      const c = fx.light;
      const shaded = raycast(level.world, x, y, z, sunDir.x, sunDir.y, sunDir.z, 140);
      const k = shaded && shaded.box.mat !== 'edge' ? 0.39 + 0.31 * probe(x, y, z) : 1;
      return [c.r * k, c.g * k, c.b * k];
    },
  });
  // And the blood that goes on out of the wound itself (Robin, 2026-12-30).
  const bleed = makeBleed(thrown, (id) => figures.bones(id), thrown.light, (x, y, z) => thrown.floorAt({ x, y, z }));
  const muzzle = new THREE.Vector3();
  const camRight = new THREE.Vector3();
  const camUp = new THREE.Vector3();
  /** Where the gun's mouth is in the world now, as it is seen on the screen. */
  const muzzleNow = (mouth = null) => {
    vm.muzzleOnScreen(muzzle, mouth);
    v2.set(muzzle.x, muzzle.y, 0.5).unproject(camera).sub(camera.position).normalize();
    return muzzle.copy(camera.position).addScaledVector(v2, 0.8);
  };
  let hfov = opts.fov ?? 95;
  let zoomNow = 1;
  let joint = 0; // seconds the train's wheels, which keep the song's time, are ahead of the game's own clock
  let scale = 1; // the step down a slow computer takes by itself
  // The player's own: how bright, how sharp (0.5 to 1 of the screen's dots), how much the picture shakes.
  const own = { bright: opts.bright ?? 1, sharp: opts.sharp ?? 1, shake: opts.shake ?? 1 };

  function resize() {
    const w = Math.max(2, canvas.clientWidth);
    const h = Math.max(2, canvas.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality.ratio) * scale * own.sharp);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(w, h);
    renderer.getDrawingBufferSize(size);
    camera.aspect = w / h;
    vm.setAspect(w / h);
  }

  function setFov(zoom) {
    // The setting is the width of the view on a 16:9 screen; the height of the view is kept on every other shape.
    const half = Math.atan(Math.tan((hfov * Math.PI) / 360) / (16 / 9));
    camera.fov = (2 * Math.atan(Math.tan(half) * zoom) * 180) / Math.PI + (cam.open - cam.punch + cam.run * 5) * zoom; // a sprint opens the view a little
    camera.updateProjectionMatrix();
    vm.setAspect(camera.aspect, 54 - 12 * (1 - zoom) * 2);
  }

  /** Builds the picture of a level and sets its light. `seed`: which men the gang is (the same seed, the same men). */
  /** The things of the picture that stand wholly behind the rock a level names (`veil`): its houses, their small things, the far fields of plants. */
  function behind(l) {
    const list = [], box = new THREE.Box3(), field = 42; // Virgil, AD's squares of plants (CELL in assets/models/land/land.js)
    const take = (o, z) => z < l.view.veil.behind && list.push(o);
    for (const h of town.group.children) take(h, box.setFromObject(h).max.z);
    for (const o of small.group.children) if (/^dressing:-?\d/.test(o.name)) take(o, box.setFromObject(o).max.z);
    for (const o of world.plants?.group?.children ?? []) { const at = /^plants:far -?\d+\/(-?\d+)$/.exec(o.name); if (at) take(o, field * (Number(at[1]) + 1)); }
    return list;
  }

  function setLevel(next, seed = dealt) {
    dealt = seed;
    if (world) {
      scene.remove(world.group);
      world.dispose();
      if (town) { scene.remove(town.group); town.dispose(); }
      if (round) { scene.remove(round.group); round.dispose(); round = null; }
      if (path) { scene.remove(path.group); path.dispose(); path = null; }
      if (flood) { scene.remove(flood.group); flood.dispose(); flood = null; }
      if (herd) herd.dispose();
      if (boards) boards.dispose();
      if (lowTown) { lowTown.dispose(); lowTown = null; }
      if (winch) { winch.dispose(); winch = null; }
      if (yards) { scene.remove(yards.group); yards.dispose(); yards = null; }
      if (dead) { scene.remove(dead.group); dead.dispose(); dead = null; }
      if (small) { scene.remove(small.group); small.dispose(); } // its own dispose leaves its group in the scene
      if (grand) { scene.remove(grand.group); grand.dispose?.(); grand = null; }
      if (paper) { scene.remove(paper.group); paper.dispose(); paper = null; }
    }
    level = next;
    def = SKIES[level.sky] ?? SKIES.golden;
    if (level.sun) def = { ...def, sun: { ...def.sun, ...level.sun } }; // a level whose sun stands elsewhere in the same sky
    dark = !!def.stars || def.sun.height < 12;
    houses.night(dark);
    sky.set(def);
    sunVector(def.sun.azimuth, def.sun.height, sunDir);
    sun.color.set(def.sun.color);
    sun.intensity = def.sun.power;
    hemi.color.set(def.fill.sky);
    hemi.groundColor.set(def.fill.ground);
    hemi.intensity = def.fill.power;
    setRoofLight(def.fill);
    scene.fog = new THREE.FogExp2(def.haze.color, def.haze.density * (level.haze ?? 1));
    under = false;
    snowOn.value = level.snow ? 1 : 0;
    for (const light of pool) light.color.set(def.lamp ?? (level.snow ? '#ffd690' : '#ffb060')); // a fire on blue snow goes pink: here it is yellower
    renderer.toneMappingExposure = def.exposure * own.bright;
    for (const light of pool) light.decay = 1.8;
    if (level.lantern) pool[pool.length - 1].color.set('#ffbe78');
    below = aisle = 0;
    renderer.shadowMap.autoUpdate = true;
    frights.clear();
    setAir(def, sunDir);
    blowAir(0);
    const f = finish.uniforms;
    f.uDeep.value = def.finish?.deep ?? 0;
    f.uRich.value = def.finish?.rich ?? 1;
    f.uVignette.value = def.finish?.vignette ?? 0.34;
    f.uVeil.value.set(def.air?.veil?.color ?? def.sun.color).multiplyScalar(def.air?.veil?.much ?? 0);
    basis.lookAt(sunDir, ORIGIN, UP);
    right.setFromMatrixColumn(basis, 0);
    upv.setFromMatrixColumn(basis, 1);

    const props = level.view.props; // the trees on the mesa of the Canyon Queen are Virgil, AD's own
    if (level.queen) level.view.props = props.filter((p) => !myTree(p));
    if (level.lake) level.view.props = props.filter((p) => p.kind !== 'tree'); // Virgil, AD's birches, willows and firs stand in their places
    const home = level.goal.type === 'home';
    if (home) level.view.props = props.filter((p) => !ranch.mine(p));
    world = buildWorld(level, paint, quality, dark, signs.has, land, houses.own);
    level.view.props = props;
    scene.add(world.group);
    town = houses.build(level.circus ? { ...level, view: { ...level.view, houses: [] } } : level); // the circus draws its houses itself
    scene.add(town.group);
    if (level.queen) { round = queen.build(level, world.group, def); scene.add(round.group); }
    if (level.snow) { round = alpine.build(level, world.group, def); scene.add(round.group); }
    if (home) { round = ranch.build(level); round.show(work); round.arm(rack); scene.add(round.group); }
    if (level.train) { round = ride.build(level); scene.add(round.group); }
    if (!round) { round = wells.build(level, world.group) ?? gulch.build(level, world.group); if (round) scene.add(round.group); } // nothing where no gate is the north gate, or none of the gulch's
    if (level.lake) {
      // The houses are built once more when their plans are there.
      round = lake.build(level, world, def, () => {
        scene.remove(town.group);
        town.dispose();
        town = houses.build(level);
        scene.add(town.group);
        return town;
      });
      scene.add(round.group);
    }
    probe = makeSkyProbe(level.world);
    flood = level.flood && level.land?.dam ? makeFloodView(level, world, def, probe) : null;
    if (flood) scene.add(flood.group);
    path = ways.build(level, world, { sky: probe, ray: (x, y, z, dx, dy, dz, far) => raycast(level.world, x, y, z, dx, dy, dz, far, true)?.t ?? Infinity });
    scene.add(path.group);
    beams.build(level, {
      sun: sunDir,
      def,
      sky: probe,
      ray: (x, y, z, dx, dy, dz, far) => {
        const h = raycast(level.world, x, y, z, dx, dy, dz, far, true);
        return h && h.box.mat !== 'edge' ? h.t : Infinity;
      },
    });
    eye.used = probe(level.spawn.x, (level.spawn.y ?? 0) + 1.6, level.spawn.z);
    eye.glare = 0;
    herd = horses.build(level, { sky: probe });
    herd.on = (what, at, strength, id) => onHorse?.(what, at, strength, id);
    scene.add(herd.group);
    boards = signs.build(level, { sky: probe, more: SIGN_PLACES[level.id] });
    boards.on = (what, at, strength) => onSign?.(what, at, strength);
    scene.add(boards.group);
    yards = yard.build(level, { sky: probe, dark }); // null where nothing of it stands
    if (yards) scene.add(yards.group);
    dead = lying.build(level, PLANS, { sky: probe }); // null where nobody lies
    if (dead) scene.add(dead.group);
    lowTown = low.build(level, { sky: probe }); // null in every level without its houses
    winch = buildWinch(level, probe);
    if (winch) scene.add(winch.group);
    if (lowTown) {
      lowTown.on = boards.on;
      scene.add(lowTown.group);
    }
    small = dress.build(level, { data: DRESSING[level.id], sky: probe, ground: world.ground, dark });
    small.on = (what, at, strength) => {
      if (what === 'pot' || what === 'pumpkin') fx.thump(at[0], at[1] - 0.1, at[2], 0.35 * strength);
      onSmall?.(what, at, strength, smallBy);
    };
    if (world.plants) world.plants.on = (what, at, strength) => onSmall?.(what, at, strength, smallBy);
    scene.add(small.group);
    const P = level.view.paper;
    if (level.cards?.length || (P && (P.figures.length || P.tents.length || P.screens.length || P.rounds.length))) {
      paper = level.circus ? fair.build(level, world.group) : card.build(level, { probe });
      paper.on = (what, at, strength) => onSmall?.(what, at, strength, smallBy);
      scene.add(paper.group);
      if (level.show && paper.ready) {
        const mine = { group: new THREE.Group(), waiting: true };
        grand = mine;
        const [his, its] = [paper, level];
        Promise.all([import('./bigshow.js'), his.ready]).then(async ([m]) => {
          const show = await m.readShow(opts.quality === 'low');
          if (grand !== mine || !his.real) return;
          Object.assign(mine, m.buildBigShow(its, his.real, { plans: PLANS, low: opts.quality === 'low', show }));
          scene.add(mine.group);
        }).catch((e) => console.error('The Grand Tent could not be drawn:', e)).finally(() => { mine.waiting = false; });
      }
    }
    veil = level.view.veil ? { ...level.view.veil, list: behind(level) } : null;
    lampsOn = world.lamps.filter((l) => l.on);
    lightFires();
    figures.reset(probe, dealt, level.enemies);
    things.reset();
    fx.setLight(def, world.lamps, probe, level.haze ?? 1);
    fx.setTrain(world.train);
    fx.setRock(level.snow ? 'snow' : level.sky);
    fx.setStacks(level.view.stacks);
    thrown.clear();
    bleed.clear();
    thrown.setAir(def.haze.color, def.haze.density * (level.haze ?? 1), probe);
    falls.length = 0;
    loose.set(level, world.mats, probe, fx.light);
    knives.reset();
    vm.setLight(def, sunDir);
    vm.reset();
    shots.length = 0;
    Object.assign(cam, { kick: 0, side: 0, open: 0, roll: 0, dip: 0, death: 0, flash: 9, punch: 0, hold: 0, back: 0.2, shake: 0 });

    // The sky, caught once as the reflection on the gun's metal.
    const envScene = new THREE.Scene();
    scene.remove(sky.mesh);
    envScene.add(sky.mesh);
    const caught = pmrem.fromScene(envScene, 0, 0.1, 100);
    scene.add(sky.mesh);
    vm.setEnvironment(caught.texture);
    if (envTarget) envTarget.dispose();
    envTarget = caught;
    resize();
  }

  function followSun(x, y, z) {
    const texel = (2 * SHADOW_REACH) / quality.shadow;
    v.set(x, y, z);
    const px = Math.round(v.dot(right) / texel) * texel;
    const py = Math.round(v.dot(upv) / texel) * texel;
    const pz = v.dot(sunDir);
    centre.set(0, 0, 0).addScaledVector(right, px).addScaledVector(upv, py).addScaledVector(sunDir, pz);
    sun.target.position.copy(centre);
    sun.position.copy(centre).addScaledVector(sunDir, 210);
    sun.target.updateMatrixWorld();
  }

  /**
   * What the light does to the eye (Virgil, AD). Out of a dark room the street is too bright for a moment, and a room
   * is dark for a moment after the street: `used` follows how much sky is over him a little late, and the difference
   * is the picture's brightness. With the sun in the eyes and nothing before it, a veil of light lies on the picture.
   */
  function light(g, dt, t, sun, open) {
    const E = def.air?.eye ?? {};
    const quick = open > eye.used ? (E.toLight ?? 1.6) : (E.toDark ?? 1.1);
    eye.used += (open - eye.used) * Math.min(1, dt * quick);
    renderer.toneMappingExposure = def.exposure * own.bright * 2 ** Math.max(-0.7, Math.min(0.7, (open - eye.used) * (E.much ?? 0)));
    const land = world.train && g ? -(g.t * world.train.speed) : 0;
    blowAir(t, 0, land);
    eye.sunny = shadeAt(camera.position.x, camera.position.y, camera.position.z);
    v.copy(sunDir).applyQuaternion(cameraTurn.copy(camera.quaternion).invert());
    const ahead = -v.z;
    const want = ahead > 0.05 ? sun * eye.sunny * sstep(0.25, 0.95, ahead) : 0;
    eye.glare += (want - eye.glare) * Math.min(1, dt * 9);
    const half = Math.tan((camera.fov * Math.PI) / 360);
    if (ahead > 0.05) finish.uniforms.uSun.value.set(0.5 + v.x / ahead / half / camera.aspect / 2, 0.5 + v.y / ahead / half / 2, 0, camera.aspect);
    finish.uniforms.uSun.value.z = ahead > 0.05 ? eye.glare : 0;
    fires.update(t);
    beams.update(dt, t, (i) => !!g?.doors[i].open, shadeAt);
  }

  function lightFires() {
    fires.set(world.lamps.filter((l) => l.kind === 'fire' && l.bare && !l.out).map((l) => ({ x: l.x, y: l.y - 0.44, z: l.z })));
  }

  /** Water that has climbed over a lamp or a fire puts it out. */
  function douse(water) {
    let fire = false;
    for (const l of world.lamps) {
      if (l.out || l.y > water + 0.1) continue;
      world.lampOut(l, true);
      fire ||= l.kind === 'fire';
    }
    if (fire) lightFires();
  }

  /** Under the ground the sky's light, the moon, the mist and the blue haze are gone, and the dark closes in sooner (the sky's `under`). */
  function underGround(dt, x, y, z) {
    const U = def.under;
    if (!U) return;
    const want = world.souls.depth(x, y, z);
    below = Math.abs(want - below) > 0.9 && dt > 0.05 ? want : below + (want - below) * Math.min(1, dt * 2.2);
    scene.fog.color.set(def.haze.color).lerp(blend.set(U.haze), below);
    scene.fog.density = def.haze.density + (U.density - def.haze.density) * below;
    aisle += (world.souls.nave(x, y, z) - aisle) * Math.min(1, dt * 1.6);
    hemi.intensity = (def.fill.power + (U.fill - def.fill.power) * below) * (1 + (U.nave - 1) * aisle);
    sun.intensity = def.sun.power * (1 - below);
    renderer.shadowMap.autoUpdate = below < 0.98; // no moon, no shadows of it to draw
    AIR[15] = (def.air?.mist?.thick ?? 0) * (1 - below); // no mist down there, and no glow from the moon in the haze
    AIR[7] = (def.air?.glow?.much ?? 0) * (1 - below);
  }

  // Lamp oil on the floor lights the dark (src/sim/oil.js): each fire is a lamp while it burns, before the others in the row.
  function burning(g, dt, t) {
    const now = g?.fires ?? [];
    if (oils.mesh.count || now.length) {
      // Tall in the middle, low at the edge: the outer ones stand deeper in the floor, and all of them sink as it runs out.
      const cards = [];
      for (const f of now) {
        const up = Math.min(1, f.t * 3.2) * Math.min(1, (f.time - f.t) / 1.5);
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4 + f.x * 5;
          const d = i ? f.r * (0.32 + 0.06 * i) * Math.min(1, 0.4 + f.t * 2.6) : 0;
          cards.push({ x: f.x + Math.cos(a) * d, y: f.y - (i ? 0.28 + 0.055 * i : 0) - (1 - up) * 1.3, z: f.z + Math.sin(a) * d });
        }
      }
      oils.set(cards);
      oils.update(t);
    }
    // A rag that burns, in his hand or in the air, lights what is round it as well, a good deal less (Virgil, AD, 2026-12-28).
    const lit = [...now];
    if (g?.weapons.current === 'oil' && g.weapons.lit > 0.1 && g.player.alive) lit.push({ id: 'rag', rag: true, ...at3(muzzleNow()) });
    for (const o of g?.flying ?? []) if (o.kind === 'oil' && !o.laid) lit.push({ id: `rag ${o.id}`, rag: true, x: o.x, y: o.y + 0.3, z: o.z });
    if (!lit.length && !lampsOn.some((l) => l.oil)) return;
    for (const f of lit) if (!lampsOn.some((l) => l.oil === f.id)) lampsOn.push({ oil: f.id, kind: 'fire', x: f.x, y: f.y + 0.5, z: f.z, at: [f.x, f.y + 0.35, f.z], phase: f.x * 7, k: 0 });
    for (const l of lampsOn) {
      if (!l.oil) continue;
      const f = lit.find((o) => o.id === l.oil);
      if (f?.rag) [l.x, l.y, l.z, l.at] = [f.x, f.y, f.z, [f.x, f.y - 0.35, f.z]];
      l.d = Math.hypot(l.x - camera.position.x, l.y - camera.position.y, l.z - camera.position.z);
      l.k += ((f ? (f.rag ? RAG_LIGHT : Math.min(1, (f.time - f.t) / 1.4)) : 0) - l.k) * Math.min(1, dt * (f ? 12 : 9));
      l.sort = l.d > 34 ? l.d + 1000 : l.d - 30;
    }
    if (dt > 0) lampsOn = lampsOn.filter((l) => !l.oil || l.k > 0.02 || lit.some((o) => o.id === l.oil));
  }

  function lamps(dt, t, g = null) {
    // The few real lights go to the lamps nearest the eye; each fades out before it is dropped, so none pops.
    // A lamp in one of Virgil, AD's houses lights the men and the things only while the eye is in that house, and
    // those of the storey first: his walls carry its light in their paint, and a real light would shine through them.
    const here = town?.here;
    fx.glows(camera.position, here?.house ?? null);
    burning(g, dt, t);
    for (const l of lampsOn) {
      if (l.oil) continue;
      l.d = Math.hypot(l.x - camera.position.x, l.y - camera.position.y, l.z - camera.position.z);
      const on = l.out ? false : world.souls ? world.souls.lit(l) : !l.house || (level?.circus && Math.abs(l.y - camera.position.y) < 9) || (here?.house === l.house && Math.abs(l.y - camera.position.y) < 4.6);
      l.k = l.out ? 0 : (l.k ?? 0) + ((on ? 1 : 0) - (l.k ?? 0)) * Math.min(1, dt * 6);
      l.sort = l.d + (l.k < 0.02 ? 1000 : 0);
    }
    lampsOn.sort((a, b) => a.sort - b.sort);
    // The lantern on his belt takes one of them (F, src/sim/night.js): low at his left side, and it swings as he walks.
    const last = level?.lantern ? pool.length - 1 : pool.length;
    if (last < pool.length) {
      const p = g?.player;
      const lit = p && p.lantern && p.alive ? 1 : 0;
      const gust = p && p.gutter > 0;
      lantern.k += ((gust ? 0 : lit) - lantern.k) * Math.min(1, dt * (gust ? 7 : lit ? 5 : 12));
      lantern.walk += dt * (p?.onGround ? Math.min(7, p.speed) * 1.25 : 0);
      const light = pool[last];
      const swing = Math.sin(lantern.walk) * 0.06 * Math.min(1, (p?.speed ?? 0) / 3);
      light.position.set(-0.34 + swing, -0.5 + Math.abs(swing) * 0.4, -0.3).applyAxisAngle(UP, camera.rotation.y).add(camera.position);
      light.intensity = LANTERN_LIGHT * lantern.k * (0.94 + 0.06 * Math.sin(t * 8.3) * Math.sin(t * 5.1 + 1));
      light.distance = 18;
      light.decay = 1.15; // it lights the room rather than the wall beside him
    }
    for (let i = 0; i < last; i++) {
      const l = lampsOn[i];
      const light = pool[i];
      if (!l) {
        light.intensity = 0;
        continue;
      }
      const fire = l.kind === 'fire';
      const flicker = fire ? 0.8 + 0.2 * Math.sin(t * 11 + l.phase) * Math.sin(t * 7.3 + l.phase * 2) + 0.08 * Math.sin(t * 23) : 0.96 + 0.04 * Math.sin(t * 9 + l.phase);
      light.position.set(l.at[0], l.at[1] + (fire ? 0.45 : -0.05), l.at[2]);
      light.intensity = (fire ? (l.house ? 34 : l.pale ? 14 : 52) : (dark ? 30 : 16) * (l.small ? 0.4 : 1)) * (l.k ?? 1) * flicker * (1 - sstep(26, 40, l.d ?? 0));
      light.distance = fire ? 26 : world.souls && l.small ? 11 : 18; // (a few candles in a crypt light the crypt)
    }
    // How much lamplight reaches the eye, 0 to 1: the strongest of the real lights, never the sum (Virgil, AD,
    // 2026-12-24). The hands and the gun are lit by it at night (viewmodel.js).
    lampAtEye = 0;
    for (const light of pool) {
      if (light.intensity <= 0) continue;
      const k = Math.min(1, light.intensity / 30) * Math.max(0, 1 - light.position.distanceTo(camera.position) / light.distance) ** 2;
      if (k > lampAtEye) lampAtEye = k;
    }
  }

  function draw(dt, t) {
    renderer.info.reset();
    world.update(null, dt, t);
    paper?.update(null, 1, dt, t);
    grand?.update?.(null, 1, dt, t, camera.position);
    town?.update(null, dt, t, camera.position);
    round?.update(camera.position, town?.here, world.time.value, world.train?.gone);
    sky.uniforms.uTime.value = t;
    finish.uniforms.uTime.value = t;
    composer.render(dt);
  }

  return {
    renderer,
    scene,
    camera,
    /** For the tests in the browser pane: the houses. `town.all = true` leaves nothing out behind them (Virgil, AD's switch, to compare). */
    get town() { return town; },
    quality,
    setLevel,
    /** The bills on the board at his ranch: [{ name, worth, place, picture, paid, tall }]. */
    setWork(men) { work = men; round?.show?.(men); },
    /** The wall for his weapons in the house: [{ id, name, have, belt, where }]. */
    setRack(list) { rack = list; round?.arm?.(list); },
    resize,
    get zoom() {
      return zoomNow;
    },
    setFovSetting(deg) {
      hfov = deg;
    },
    /** The finish of the look, as look.json's "finish" has it. For now: the steps of the light. Works while playing. */
    setFinish(finish) {
      setSunSteps(finish);
    },
    /** On a train: how far its wheels are ahead of the game's own clock, in seconds (src/audio/sound.js). */
    setJoint(seconds) {
      joint = seconds;
    },
    /** The player's own settings of the picture, while it runs: `bright`, `sharp`, `shake`. */
    setOwn(key, value) {
      own[key] = value;
      if (key === 'sharp') resize();
      else if (key === 'bright' && def) renderer.toneMappingExposure = def.exposure * value;
    },
    /** Draws fewer dots (0.5 to 1 of the screen's own): the one lever that can be pulled while playing. */
    setScale(k) {
      scale = k;
      resize();
    },
    get scale() {
      return scale;
    },
    /** The same level from the start: the outlaws, the pickups, the smoke and the holes are wiped. A new seed deals new men. */
    restart(seed = dealt) {
      if (!level) return;
      dealt = seed;
      figures.reset(probe, dealt, level.enemies);
      things.reset();
      loose.reset();
      town?.reset();
      for (const l of world.lamps) if (l.out) world.lampOut(l, false);
      if (flood) lightFires();
      paper?.reset();
      knives.reset();
      irons.reset();
      fx.setLight(def, world.lamps);
      frights.clear();
      thrown.clear();
      bleed.clear();
      falls.length = 0;
      vm.reset();
      shots.length = 0;
      Object.assign(cam, { kick: 0, side: 0, open: 0, roll: 0, dip: 0, death: 0, flash: 9, punch: 0, hold: 0, back: 0.2, shake: 0 });
    },
    get level() {
      return level;
    },
    /** A promise: the outlaws' file is read. Until then nobody is drawn, so no level should run. */
    ready: menReady,
    /** True while something of the level is still being fetched (the circus): nobody should be let in yet. */
    get waiting() {
      return !!paper?.waiting || !!grand?.waiting || !!round?.waiting || figures.waiting();
    },
    /**
     * `fn(what, at, speed, id)`: an outlaw ('down'), his hat ('hat') or his gun ('gun') meets the ground at
     * [x, y, z], or a boot of his comes down ('step', with his speed). `id`: which outlaw. For the sound.
     */
    set onLand(fn) {
      onLand = fn;
    },
    /**
     * `fn(what, at, strength, id)`: a horse stamps ('stamp'), sets a hoof down ('step'), snorts ('snort'), pulls
     * on its rope ('pull'), rears ('rear'), starts to chew ('chew') or to drink ('drink') at [x, y, z]; `strength` 0 to 1;
     * `id`: which horse. For the sound.
     */
    set onHorse(fn) {
      onHorse = fn;
    },
    /**
     * The town's small things tell what happens to them: 'pot', 'pumpkin', 'tin', 'jar' (broken), 'flap' (washing), 'hens',
     * 'bush' (a ball or he goes through one), 'mill' (the windmill has turned once, near him),
     * at [x, y, z], how hard, and by whom: 'shot' the player's own ball, 'outlaw' an outlaw's, null (he ran into it,
     * the wind, his coming near).
     */
    set onSmall(fn) {
      onSmall = fn;
    },
    /** A hanging sign: 'creak' (the wind) or 'clang' (a ball), at [x, y, z], how hard. */
    set onSign(fn) {
      onSign = fn;
    },
    /**
     * What happened in the steps since the last frame. Gives back how many seconds the game itself is to hold
     * still for it (a kill, a hit on the head: src/data/feel.js); 0 for none.
     */
    onEvents(events, g) {
      let hold = 0;
      /** What broke of the pictures, lamps and pans in Virgil, AD's rooms: their shards, their pieces, their sound. */
      const burst = (list, way) => {
        for (const b of list ?? []) {
          if (b.mat !== 'cloth') fx.smash(b, null, way);
          loose.smash(b, fx.rnd, way);
          if (/lamp/.test(b.kind ?? '')) lampOut(b);
          if (b.sound) onSmall?.(/lamp/.test(b.kind ?? '') ? 'lamp' : b.sound, [b.x, b.y + b.h / 2, b.z], 1, smallBy);
        }
      };
      /** A lamp was shot: the one that hung there burns no longer, and the walls lose its light (Virgil, AD). */
      const lampOut = (b) => {
        const y = b.y + b.h / 2;
        let best = null;
        let far = 0.9;
        for (const l of world.lamps) {
          const d = Math.hypot(l.x - b.x, l.y - y, l.z - b.z);
          if (l.kind === 'lamp' && !l.out && d < far) {
            far = d;
            best = l;
          }
        }
        if (best) world.lampOut(best, true);
        for (const h of level.view.houses ?? []) if (town.dark(h.id, b.x, y, b.z)) break;
      };
      /** The plain lanterns no house draws, which a ball can put out too: how near it passed, along `way`, `far` metres. */
      const lanterns = (from, way, far) => {
        for (const l of world.lamps) {
          if (!(l.bare || level.circus) || l.out || l.kind !== 'lamp') continue;
          const t = (l.x - from[0]) * way[0] + (l.y - from[1]) * way[1] + (l.z - from[2]) * way[2];
          if (t < 0 || t > far + 0.1) continue;
          if (Math.hypot(from[0] + way[0] * t - l.x, from[1] + way[1] * t - l.y, from[2] + way[2] * t - l.z) < (level.circus ? 0.32 : 0.15)) burst([{ type: 'smash', id: 'bit', kind: 'bit-lamp', mat: 'glass', sound: 'glass', x: l.x, y: l.y - 0.11, z: l.z, w: 0.13, h: 0.22, d: 0.13 }], way);
        }
      };
      /** A ball flew from here to there: what small thing it met on its way. */
      const shotAt = (from, to) => {
        const l = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]) || 1;
        const way = [(to[0] - from[0]) / l, (to[1] - from[1]) / l, (to[2] - from[2]) / l];
        small?.struck(from, way, l);
        paper?.struck(from, way, l);
        burst(town?.struck(from, way, l, smallBy), way);
        lanterns(from, way, l);
        throughFence(from, way, l);
      };
      // What the paint says a hit is to feel like: the picture closes in and shakes, and a man struck on the head
      // stands as one dark shape for a blink (Robin, 2026-12-24: "an extra effect that you can really see and feel
      // the impact"). On the beat the game does not hold, so a man killed so begins his fall that much later.
      const felt = (feel, hits, way) => {
        if (!feel) return;
        for (const [id, m] of feel.men) bleed.open({ id, kind: m.kind, point: m.point, dir: way, hard: 1 + (m.n - 1) * 0.1 , to: m.side });
        hold = Math.max(hold, feel.hold);
        if (feel.punch >= cam.punch) {
          cam.punch = feel.punch;
          cam.back = feel.back;
        }
        cam.hold = Math.max(cam.hold, feel.hold);
        cam.shake = Math.max(cam.shake, feel.shake);
        // The dark man does not move while he is dark, so his fall begins when the hold is over, with the game held
        // or not: nothing more is to be added for the beat (`late` stays off).
        if (feel.dark > 0) for (const id of headshots(hits)) figures.struck(id, feel.dark, DARK, false);
      };
      // The way a ball flew that broke something in this step: its pieces go that way.
      let ball = null;
      let his = null;
      for (const ev of events) {
        if (ev.type === 'shot') ball = ev.dir;
        else if (ev.type === 'enemyShot') {
          const l = Math.hypot(ev.to[0] - ev.from[0], ev.to[1] - ev.from[1], ev.to[2] - ev.from[2]) || 1;
          his = [(ev.to[0] - ev.from[0]) / l, (ev.to[1] - ev.from[1]) / l, (ev.to[2] - ev.from[2]) / l];
        }
      }
      // A horse that is struck starts, and an outlaw's shot frightens those near it (his own the horses hear from g.noise).
      for (const ev of events) {
        if (ev.type === 'enemyShot') herd?.heard(ev.from[0], ev.from[1], ev.from[2]);
        for (const h of ev.hits ?? []) if (h.mat === 'horse' && h.on) herd?.struck(h.on, ball ?? his);
      }
      for (const ev of events) {
        if (ev.type === 'shot') {
          vm.onEvent(ev, g);
          // The punch: up, a little aside, a tilt, and the picture opens. It comes back by itself (render, below).
          // Through a telescope the same angle would throw the picture four times as far: it is that much less.
          const glass = Math.max(0.25, Math.min(1, zoomNow));
          const up = Math.max(0, Math.min(RECOIL.most - cam.kick, ev.kick * RECOIL.up * glass));
          const way = fx.rnd() < 0.5 ? -1 : 1;
          cam.kick += up;
          cam.side += way * up * RECOIL.side * (0.5 + fx.rnd());
          cam.roll += way * ev.kick * RECOIL.roll * glass;
          cam.open = Math.min(4.5, cam.open + ev.kick * RECOIL.open);
          cam.flash = 0;
          shots.push({ ev, mouth: vm.mouth() });
          fx.asks(ev);
          felt(thrown.struck(ev.hits, ev.dir, ev.origin), ev.hits, ev.dir);
          smallBy = 'shot';
          world.plants?.struck(ev.origin, ev.dir, ev.hits[0] ? Math.hypot(ev.hits[0].point[0] - ev.origin[0], ev.hits[0].point[1] - ev.origin[1], ev.hits[0].point[2] - ev.origin[2]) : 200);
          for (const h of ev.hits) shotAt(ev.origin, h.point);
          if (ev.weapon === 'harpoon') {
            const h = ev.hits.at(-1);
            const to = h ? h.point : ev.origin.map((v, i) => v + ev.dir[i] * 90);
            // Out of the barrel, as the picture has it; close before him along his eye, or it would fly askew.
            const far = Math.hypot(...to.map((v, i) => v - ev.origin[i])) > 2.5;
            irons.fly(far ? muzzleNow(vm.mouth()).toArray() : ev.origin, to, !!h && !h.enemy && !['water', 'edge', 'glass'].includes(h.mat));
          }
          if (!ev.hits.length) {
            small?.struck(ev.origin, ev.dir, 200);
            paper?.struck(ev.origin, ev.dir, 200);
            lanterns(ev.origin, ev.dir, 200);
            throughFence(ev.origin, ev.dir, 200);
          }
          smallBy = null;
          for (const b of [boards, lowTown]) b?.struck(ev.origin, ev.dir, ev.hits[0] ? Math.hypot(ev.hits[0].point[0] - ev.origin[0], ev.hits[0].point[1] - ev.origin[1], ev.hits[0].point[2] - ev.origin[2]) : 200);
        } else if (ev.type === 'enemyShot') {
          smallBy = 'outlaw';
          shotAt(ev.from, ev.to);
          smallBy = null;
          fx.enemyShot(ev);
          if (ev.weapon === 'harpoon') irons.fly(ev.from, ev.to, !ev.hit && !!ev.mat && !['water', 'edge', 'glass'].includes(ev.mat));
          // His fire and smoke are thrown paint too, from the end of his barrel as the picture has it.
          const l = Math.hypot(ev.to[0] - ev.from[0], ev.to[1] - ev.from[1], ev.to[2] - ev.from[2]) || 1;
          thrown.shot({ from: figures.muzzle(ev.id) ?? ev.from, dir: [(ev.to[0] - ev.from[0]) / l, (ev.to[1] - ev.from[1]) / l, (ev.to[2] - ev.from[2]) / l], to: ev.to, big: HIS_FIRE[ev.weapon] ?? 0.85 });
        }
        else if (ev.type === 'cardDown') paper?.onEvent(ev, (ev.by === 'outlaw' ? his : ball) ?? undefined);
        else if (ev.type === 'splash') fx.splash(ev);
        else if (ev.type === 'land') {
          vm.onEvent(ev, g);
          cam.dip = Math.min(0.12, ev.speed * 0.011);
          if (ev.speed > 6.5) fx.thump(camera.position.x, camera.position.y - 1.6, camera.position.z, Math.min(1, ev.speed / 14));
        } else if (ev.type === 'reloadStart' || ev.type === 'reloadRound' || ev.type === 'reloadEnd' || ev.type === 'dry' || ev.type === 'weapon') vm.onEvent(ev, g);
        else if (ev.type === 'playerHurt') cam.roll += (ev.angle > 0 ? -1 : 1) * Math.min(0.05, 0.012 + ev.amount * 0.002);
        else if (ev.type === 'smash') {
          const fly = ev.by === 'shot' ? ball : ev.by === 'outlaw' ? his : null;
          fx.smash(ev, loose.tint(ev.id), fly);
          loose.smash(ev, fx.rnd, fly);
          if (ev.kind === 'lamp') lampOut(ev);
          if (ev.house) burst(town?.broke(ev.house, ev.no, ev.by), fly);
        } else if (ev.type === 'worn') {
          loose.worn(ev, fx.rnd, ev.by === 'shot' ? ball : ev.by === 'outlaw' ? his : null);
          if (ev.house) town?.worn(ev.house, ev.no, 1 - ev.left);
        } else if (ev.type === 'crack') fx.crack(ev);
        else if (ev.type === 'thud') fx.thud(ev);
        else if (ev.type === 'door') fx.forget(ev.id);
        else if (ev.type === 'throw') cam.kick -= 0.012;
        else if (ev.type === 'lit') vm.onEvent(ev, g);
        else if (ev.type === 'thrown' || ev.type === 'stickLaid') {
          vm.onEvent(ev, g);
          if (ev.kind === 'stick') cam.kick -= 0.012;
          else if (ev.kind === 'rocket' && ev.type === 'thrown' && !ev.up) cam.kick += 0.02;
        } else if (ev.type === 'rope') {
          // It has hold of something: he feels it in the arm.
          if (ev.what === 'man' || ev.what === 'load' || ev.what === 'thing') cam.kick += 0.018;
          else if (ev.what === 'post') cam.dip = Math.max(cam.dip, 0.03);
          if (ev.what === 'post' || ev.what === 'miss') fx.thump(ev.x, ev.y, ev.z, 0);
        }
        else if (ev.type === 'swing') vm.onEvent(ev, g);
        else if (ev.type === 'slash') {
          vm.onEvent(ev, g);
          fx.blade(ev.hit);
          if (ev.hit.point) shotAt(ev.origin, ev.hit.point);
          if (ev.weapon !== 'broom') felt(thrown.struck([ev.hit], ev.dir, ev.origin), [ev.hit], ev.dir); // (a broom draws no blood)
          // The blade meeting something is felt: a small tilt the way of the cut.
          if (ev.hit.kind !== 'none') cam.roll += (ev.back ? -1 : 1) * 0.014;
        } else if (ev.type === 'knifeThrown') cam.kick -= 0.008;
        else if (ev.type === 'knifeHit') {
          fx.blade(ev);
          felt(thrown.struck([ev], ev.dir, camera.position), [ev], ev.dir);
        } else if (ev.type === 'knifeFell') fx.thump(ev.x, ev.y, ev.z, 0);
        else if (ev.type === 'blast') {
          const near = Math.max(0, 1 - Math.hypot(ev.x - camera.position.x, ev.y - camera.position.y, ev.z - camera.position.z) / (ev.kind === 'dynamite' ? 22 : ev.kind === 'rocket' ? 13 : 7));
          cam.shake = Math.max(cam.shake, near * (ev.kind === 'dynamite' ? 3.2 : ev.kind === 'rocket' ? 1.7 : 1.1));
          if (ev.kind === 'rocket') fx.stars(ev);
          if (ev.kind === 'dynamite') {
            fx.blast(ev);
            blastAt.set(ev.x, ev.y + 0.8, ev.z);
            cam.blast = 0.22;
          }
        } else if (ev.type === 'spill') fx.spill(ev);
        else if (ev.type === 'slam') {
          fx.slam(ev);
          const near = Math.max(0, 1 - Math.hypot(ev.x - camera.position.x, ev.z - camera.position.z) / 10);
          cam.shake = Math.max(cam.shake, near * 1.8);
          cam.dip = Math.max(cam.dip, near * 0.07);
        } else if (ev.type === 'fright') {
          frights.begin(ev, world, camera.position, fx);
          if (ev.what === 'slam' || ev.what === 'lid') jars.push({ in: ev.what === 'slam' ? 0.7 : 0, x: ev.x, y: ev.y, z: ev.z });
        } else if (ev.type === 'rises') fx.thump(ev.x, ev.y, ev.z, 1);
        else if (ev.type === 'lampsOut') {
          // He blows them all out: the lamps, and the rooms their light was painted in.
          for (const l of world.lamps) {
            if (l.kind !== 'lamp' || l.out || Math.hypot(l.x - ev.x, l.z - ev.z) > ev.r || Math.abs(l.y - ev.y) > 3) continue;
            world.lampOut(l, true);
            for (const h of level.view.houses ?? []) if (town.dark(h.id, l.x, l.y, l.z)) break;
          }
        }
        else if (ev.type === 'enemyDied') {
          const e = g.enemies.find((o) => o.id === ev.id);
          if (e) falls.push(e);
        }
      }
      return hold;
    },
    /** One frame of a game: `alpha` is how far between its last two steps, `look` where the player looks now. */
    render(g, alpha, dt, t, look) {
      const p = g.player;
      const ex = p.px + (p.x - p.px) * alpha;
      // A step up or down (a stair, the low steps a slope is made of) lifts the feet at once and the eye a moment
      // after, so stairs and slopes do not judder. Mine.
      const feet = p.py + (p.y - p.py) * alpha;
      const stepped = cam.feet === null ? 0 : feet - cam.feet;
      if (p.onGround && !(g.lifts.length && riding(g)) && Math.abs(stepped) > 0.015 && Math.abs(stepped) < 0.45) cam.rise -= stepped;
      cam.rise = Math.abs(stepped) >= 0.45 ? 0 : Math.max(-0.4, Math.min(0.4, cam.rise)) * Math.exp(-dt * 13);
      cam.feet = feet;
      const ey = p.py + p.peye + (p.y + p.eye - p.py - p.peye) * alpha + cam.rise;
      const ez = p.pz + (p.z - p.pz) * alpha;
      cam.kick *= Math.exp(-dt * RECOIL.back);
      cam.side *= Math.exp(-dt * RECOIL.back);
      cam.open *= Math.exp(-dt * 14);
      cam.run += ((p.alive && p.sprinting && p.speed > 6 ? 1 : 0) - cam.run) * Math.min(1, dt * 7);
      cam.roll *= Math.exp(-dt * 7);
      cam.dip *= Math.exp(-dt * 9);
      if (cam.hold > 0) cam.hold -= dt;
      else cam.punch *= Math.exp((-dt * 3.4) / cam.back);
      cam.shake *= Math.exp(-dt * 16);
      // Iron that strikes, a slab that falls: it is felt in the feet, near it.
      for (let i = jars.length - 1; i >= 0; i--) {
        if ((jars[i].in -= dt) > 0) continue;
        const j = jars.splice(i, 1)[0];
        cam.shake = Math.max(cam.shake, 1.3 * Math.max(0, 1 - Math.hypot(j.x - ex, j.y - p.y, j.z - (p.pz + (p.z - p.pz) * alpha)) / 24));
      }
      if (dt > 0) for (let i = 0; i < 3; i++) jolt[i] = cam.shake > 0.02 ? (fx.rnd() * 2 - 1) * cam.shake * own.shake * (Math.PI / 180) : 0;
      cam.death += ((p.alive ? 0 : 1) - cam.death) * Math.min(1, dt * 3);
      cam.flash += dt;
      // On a train the car sways under him and knocks at each joint of the rail: the picture leans a hair about the
      // line of sight, so the aim stays where it is, and dips a few millimetres. Mine; Robin's to feel.
      const ride = world.train && g && p.alive ? world.train : null;
      const sway = ride ? 0.0035 * Math.sin(g.t * 2.1) + 0.002 * Math.sin(g.t * 5.3 + 1) : 0;
      const every = ride ? ride.rail / ride.speed : 1;
      const knock = ride ? 0.008 * Math.exp(-9 * ((((g.t + joint) % every) + every) % every)) : 0;
      camera.position.set(ex, ey - cam.dip - knock, ez);
      // His eyes under the lake's surface (a jump off a jetty): green murk a few metres deep. Mine.
      const sunk = !!level.water && camera.position.y < (g?.water?.y ?? level.water.y);
      if (sunk !== under || flood) {
        under = sunk;
        scene.fog.color.set(under ? '#1f4a4a' : def.haze.color);
        scene.fog.density = under ? 0.2 : def.haze.density * (level.haze ?? 1);
        if (flood) {
          // The storm that comes with the water: less sun, thicker air.
          const s = flood.storm;
          if (under) scene.fog.color.set('#2c3a30');
          else {
            scene.fog.color.lerp(flood.air.color, s);
            scene.fog.density += (flood.air.density - scene.fog.density) * s;
          }
          sun.intensity = def.sun.power * (1 + (flood.air.sun - 1) * s);
          hemi.intensity = def.fill.power * (1 + (flood.air.fill - 1) * s);
        }
      }
      camera.rotation.set(Math.min(1.55, look.pitch + cam.kick) - cam.death * 0.25 + jolt[0], look.yaw + cam.side + jolt[1], cam.roll + cam.death * 0.6 + jolt[2] + sway);
      zoomNow = vm.zoom(g);
      setFov(zoomNow);
      camera.updateMatrixWorld();

      followSun(ex, ey, ez);
      lamps(dt, t, g);
      world.souls?.update(g, dt, t, camera);
      if (world.souls) underGround(dt, ex, ey, ez);
      frights.update(dt, t, world);
      world.update(g, dt, t, alpha);
      if (veil) {
        const seen = camera.position.z < veil.from || camera.position.y > veil.under;
        if (seen !== veil.seen) { veil.seen = seen; for (const o of veil.list) o.visible = seen; }
      }
      town.update(g, dt, t, camera.position);
      round?.update(camera.position, town?.here, world.time.value, world.train?.gone, g);
      path?.update(camera.position, world.time.value, g);
      herd.update(g, dt, t, camera.position);
      boards.update(dt, t, camera.position);
      winch?.update(g, dt);
      lowTown?.update(g, dt, t, camera.position);
      dead?.update(camera.position);
      paper?.update(g, alpha, dt, t, level.circus ? { camera, renderer, scene, high: renderer.domElement.height, flash: cam.flash < 0.06 ? muzzleLight.position : null, men: (house) => figures.mirrored(g, house, camera, dt), lamps: world.lamps } : undefined);
      grand?.update?.(g, alpha, dt, t, camera.position);
      small.update(dt, t, camera.position, g ? { x: p.px + (p.x - p.px) * alpha, y: p.py + (p.y - p.py) * alpha, z: p.pz + (p.z - p.pz) * alpha } : undefined);
      world.plants?.update(dt, t, camera.position, g ? { x: p.px + (p.x - p.px) * alpha, y: p.py + (p.y - p.py) * alpha, z: p.pz + (p.z - p.pz) * alpha } : undefined);
      const souls = world.souls;
      figures.seen = souls ? (x, y, z, wide) => souls.seen(y) && town.seen(x, y, z, wide) : town.seen; // and nobody through the floor of the hill
      figures.sync(g, alpha, dt, t, camera);
      things.sync(g, t);
      loose.sync(g, alpha, dt, look, ex, p.py + (p.y - p.py) * alpha, ez, p.peye + (p.eye - p.peye) * alpha, fx.forget, town);
      knives.sync(g, alpha, dt, t);
      irons.update(dt);
      bossView.sync(g, alpha, dt, t);

      // Is the player in the sun, and under the sky? The gun in his hands is lit to match.
      const hit = raycast(level.world, ex, ey, ez, sunDir.x, sunDir.y, sunDir.z, 140);
      const lit = hit && hit.box.mat !== 'edge' ? 0 : 1;
      // With the eye at a telescope the picture is the round glass (the HUD lays it over); the gun is not seen.
      gunPass.enabled = !(p.alive && !g.weapons.swap && scopeIn(WEAPONS[g.weapons.current], g.weapons.aim) > 0.3);
      const open = probe(ex, ey, ez);
      light(g, dt, t, lit, open);
      if (flood) {
        flood.update(g, alpha, dt, t, camera, open);
        if (g?.flood?.stage) douse(g.water.y);
        sky.storm(flood.storm);
      }
      world.snow?.update(g, alpha, dt, t, camera, open, fx, renderer.domElement.height);
      vm.update(g, dt, t, camera, lit * eye.sunny, open, lampAtEye);
      if (BITES.n !== bites) {
        bites = BITES.n;
        onSmall?.(BITES.right ? 'iceAxe' : 'iceSpike', camera.position.toArray());
      }
      rope.sync(g, alpha, t, g.rope ? muzzleNow() : null, camera, g.rope?.mode === 'man' ? figures.waist(g.rope.who) : null);

      if (shots.length) {
        // The fire, the smoke and the streak start at the muzzle as it is seen on the screen.
        // Through the glass the muzzle is out in front and under the line of the eye, and the same smoke would
        // fill the whole glass and hide the hit: a wisp at its lower edge, no fire.
        const glass = !gunPass.enabled;
        const low = glass && new THREE.Vector3().copy(camera.position).addScaledVector(v2.set(0, 0, -1).applyQuaternion(camera.quaternion), 2.2).addScaledVector(v2.set(0, -1, 0).applyQuaternion(camera.quaternion), 0.2);
        camRight.setFromMatrixColumn(camera.matrixWorld, 0);
        camUp.setFromMatrixColumn(camera.matrixWorld, 1);
        for (const { ev, mouth } of shots) {
          v.copy(low || muzzleNow(mouth));
          fx.shot(ev);
          // One streak: to where the ball struck; of a scattergun down the middle, as far as its first ball went.
          const first = ev.hits[0]?.point;
          let to = first ?? null;
          if (first && ev.hits.length > 1) {
            const far = Math.hypot(first[0] - ev.origin[0], first[1] - ev.origin[1], first[2] - ev.origin[2]);
            to = [ev.origin[0] + ev.dir[0] * far, ev.origin[1] + ev.dir[1] * far, ev.origin[2] + ev.dir[2] * far];
          }
          thrown.shot({ from: v, dir: ev.dir, to, right: camRight, up: camUp, big: (FIRE[ev.weapon] ?? 1) * (ev.shells === 2 ? BOTH : 1), thin: glass, follow: glass ? null : () => muzzleNow(mouth) });
        }
        shots.length = 0;
        muzzleLight.position.copy(v);
      }
      muzzleLight.intensity = cam.flash < 0.06 ? 70 : 0;
      // A blast lends the same light, for longer.
      cam.blast = Math.max(0, cam.blast - dt);
      if (cam.blast > 0 && muzzleLight.intensity === 0) {
        muzzleLight.position.copy(blastAt);
        muzzleLight.intensity = 900 * (cam.blast / 0.22);
      }
      // The pool under a dead man, when he has come to lie.
      for (let i = falls.length - 1; i >= 0; i--) {
        const at = figures.lies(falls[i]);
        if (!at) continue;
        thrown.fell(at[0], at[1], at[2]);
        falls.splice(i, 1);
      }
      fx.update(dt, t, camera, size.y);
      // The paint flies on in real time, also while the game holds still.
      bleed.update(dt);
      thrown.update(dt, camera);
      sky.uniforms.uTime.value = t;
      finish.uniforms.uTime.value = t;
      renderer.info.reset();
      composer.render(dt);
    },
    /** The picture behind the menu: a slow ride round the level. */
    renderMenu(dt, t) {
      if (!level) return;
      const f = level.front;
      const b = level.bounds;
      const cx = (b[0] + b[2]) / 2;
      const cz = (b[1] + b[3]) / 2 + 6;
      const a = t * 0.035 + 1.9;
      const r = Math.min(b[2] - b[0], b[3] - b[1]) * 0.42;
      if (f) {
        // The level's own place to be looked at from: the eye drifts a little, as a man's does who sits and waits.
        const s = Math.sin(t * 0.09);
        camera.position.set(f.x + Math.cos(f.yaw) * s * f.drift, f.y + Math.sin(t * 0.13) * 0.12, f.z - Math.sin(f.yaw) * s * f.drift);
        // The menu hangs in the left half: he looks so far to the left of the thing that it stands in the right half.
        const beside = Math.atan(0.5 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect);
        camera.rotation.set(f.pitch + Math.sin(t * 0.07) * 0.006, f.yaw + beside + s * 0.03, 0);
      } else {
        camera.position.set(cx + Math.cos(a) * r, 5.2 + Math.sin(t * 0.11) * 1.2, cz + Math.sin(a) * r);
        camera.lookAt(cx, 3.2, cz);
      }
      zoomNow = 1;
      setFov(f ? f.zoom : 0.78);
      camera.updateMatrixWorld();
      followSun(camera.position.x, 0, camera.position.z);
      lamps(dt, t);
      gunPass.enabled = false;
      const seen = raycast(level.world, camera.position.x, camera.position.y, camera.position.z, sunDir.x, sunDir.y, sunDir.z, 140);
      light(null, dt, t, seen && seen.box.mat !== 'edge' ? 0 : 1, probe(camera.position.x, camera.position.y, camera.position.z));
      fx.update(dt, t, camera, size.y);
      draw(dt, t);
    },
    /** For the tests in the browser pane: what the frame cost. */
    stats() {
      return { ...(paper ? { paper: paper.stats() } : {}), ...(grand?.stats ? { grand: grand.stats() } : {}), calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, textures: renderer.info.memory.textures, geometries: renderer.info.memory.geometries };
    },
  };
}
