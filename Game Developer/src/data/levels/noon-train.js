// Level 3: a train held by a gang, under way across the plain at noon. Robin, 2026-12-26: "Build a train level.
// A moving train that you are on. You need to progress all the way ti the front to take down the leader of the
// train." The level is the train itself, standing still in its own metres; the land runs past it (the picture),
// and who comes down on the land is left behind (the rules). From the caboose forward: through the cars, or up a
// ladder and over the roofs. The way a level is written is at the top of bitter-wells.js; the cars are plans in
// src/data/cars.js. The cars, the outlaws and every number are Wade, GD's ("mine"); the names are stand-ins.

import { coupled } from '../cars.js';

export default {
  id: 'noon-train',
  name: 'The Noon Train',
  brief: 'Slim Hollis and his gang have taken the noon train. Work your way forward from the caboose, through the cars or over their roofs, and bring him down at the engine. Fall off and the train goes on without you.',
  sky: 'noon',
  seed: 1883,
  par: 240,
  bounds: [-12.25, -52, 12.25, 52],
  spawn: { at: [0, 38.4], y: 1.2, yaw: 0 }, // in the caboose, looking up the train
  goal: { type: 'boss', enemy: 'hollis' },
  loadout: ['rifle', 'shotgun', 'sawnoff', 'longrifle'], // what he found before comes along
  // Metres a second (about 47 km an hour), and the length of a rail: a joint knocks under the wheels every 0.6 s,
  // which is one beat of the level's music at 100 beats a minute (Hank, SD's number: his wheels keep that time).
  train: { speed: 13, rail: 7.8 },
  hear: 0.6, // over the wheels and the wind the outlaws hear less far than in a street
  houses: coupled(['car-engine', 'car-tender', 'car-express', 'car-coach', 'car-flat', 'car-box', 'car-caboose'], ['engine', 'tender', 'express', 'coach', 'flat', 'box', 'caboose']),

  enemies: [
    // The box car: one looks out of the open door at the land, one keeps the far end.
    { id: 'door', type: 'gunman', post: 'box/door' },
    { id: 'crates', type: 'gunman', post: 'box/back' },
    // The flat car, and the man on the passenger car's roof who looks down on it and along the roofs.
    { id: 'timber', type: 'shotgunner', post: 'flat/timber' },
    { id: 'lookout', type: 'rifleman', post: 'coach/roof' },
    { id: 'aisle', type: 'gunman', post: 'coach/aisle' },
    { id: 'seats', type: 'gunman', post: 'coach/front' },
    // The express car, where the money is.
    { id: 'counter', type: 'shotgunner', post: 'express/counter' },
    { id: 'safe', type: 'gunman', post: 'express/safe', face: 90 },
    // On the firewood, looking back over the roofs; and the leader in the cab.
    { id: 'woodpile', type: 'rifleman', post: 'tender/top' },
    { id: 'hollis', type: 'boss', post: 'engine/cab', name: 'Slim Hollis', bounty: 500 },
  ],

  pickups: [
    { kind: 'ammo-revolver', in: 'caboose', at: [0.9, -1.5], y: 1.2 },
    { kind: 'tonic', in: 'box', at: [-1.1, 4.2], y: 2.0 }, // on the hay
    { kind: 'ammo-longrifle', in: 'box', at: [0, 2.5], y: 3.7 }, // on the roof, for those who go over the top
    { kind: 'ammo-rifle', in: 'flat', at: [-1.2, 3.3], y: 1.75 }, // on the low stack of timber
    { kind: 'canteen', in: 'coach', at: [1.1, -2.5], y: 1.65 }, // on a seat
    { kind: 'ammo-revolver', in: 'coach', at: [-1.1, 2.9], y: 1.65 },
    { kind: 'knife', in: 'coach', at: [0, -1.0], y: 3.65 }, // on the roof
    { kind: 'tonic', in: 'express', at: [1.0, -0.75], y: 2.2 }, // on the counter
    { kind: 'ammo-shotgun', in: 'express', at: [0.3, 4.2], y: 1.2 },
    { kind: 'ammo-longrifle', in: 'express', at: [1.2, -4.25], y: 2.7 }, // on the safe
    { kind: 'ammo-rifle', in: 'tender', at: [1.1, -0.9], y: 2.5 },
    { kind: 'tonic', in: 'tender', at: [-1.2, 2.4], y: 2.5 },
  ],

  secrets: [],
};
