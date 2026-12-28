// Level 3: a train held by a gang, under way across the plain at noon. Robin, 2026-12-26: "Build a train level.
// A moving train that you are on. You need to progress all the way ti the front to take down the leader of the
// train." And of its first build, the same day: "The train looks too small and needs a lot more details. It should
// also have different kinds of carts. Some with seats and rooms. Now it looks too thin and empty." So it is
// eleven cars and 163 m, each car 5 m wide. The level is the train itself, standing still in its own metres; the
// land runs past it (the picture), and who comes down on the land is left behind (the rules). From the caboose
// forward: through the cars, or up a ladder and over the roofs. The way a level is written is at the top of
// bitter-wells.js; the cars are plans in src/data/cars.js. The cars, the outlaws and every number are Wade, GD's
// ("mine"); the names are stand-ins.

import { coupled } from '../cars.js';

const CARS = ['engine', 'tender', 'express', 'saloon', 'sleeper', 'diner', 'coach', 'flat', 'box', 'stock', 'caboose'];
const houses = coupled(CARS.map((c) => `car-${c}`), CARS);
const at = (car) => houses.find((h) => h.id === car).at;
const stock = at('stock');

export default {
  id: 'noon-train',
  name: 'The Noon Train',
  brief: "Hollis got on the noon train and never bought a ticket. Work your way from the caboose to the engine, through the cars or over the roofs. Fall off, and the train goes on without you.",
  sky: 'noon',
  sun: { azimuth: 246, height: 41 }, // lower than the noon sky's own: a lit side and a shadow side on the cars (Virgil, AD)
  seed: 1883,
  par: 420,
  bounds: [-12.25, -94, 12.25, 94],
  spawn: { at: [0, at('caboose')[1] + 2.6], y: 1.2, yaw: 0 }, // in the caboose, looking up the train
  front: { at: [-7, -92.5], y: 2.0, yaw: 209, pitch: 5 }, // on the sunny side of the engine, the whole train behind it
  song: 'song_noon_train',
  goal: { type: 'boss', enemy: 'hollis', said: "Opens the valve when he is losing, and runs along the boiler. Steam burns." },
  // Metres a second (about 47 km an hour), and the length of a rail: a joint knocks under the wheels every 0.6 s,
  // which is one beat of the level's music at 100 beats a minute (Hank, SD's number: his wheels keep that time).
  train: { speed: 13, rail: 7.8 },
  // This level's own sounds, fetched when it starts and not with the first load: the train's long loops (the
  // rest of that set is heard in other places too: a plate breaking, a fall).
  sounds: ['wave-3-train/train_bed', 'wave-3-train/train_wind', 'wave-3-train/train_engine', 'wave-3-train/car_rattle', 'wave-9-bosses/boss_steam'],
  hear: 0.6, // over the wheels and the wind the outlaws hear less far than in a street
  houses,

  // Two horses in the stock car's stalls (Robin, 2026-12-24: horses "everywhere it makes sense").
  horses: [
    { id: 'bay', at: [stock[0] - 1.5, stock[1] - 1.25], y: 1.2, deg: 0, tied: [stock[0] - 2.2, 2.15, stock[1] - 2.0] },
    { id: 'grey', at: [stock[0] - 1.5, stock[1] + 3.35], y: 1.2, deg: 180, tied: [stock[0] - 2.2, 2.15, stock[1] + 4.1] },
  ],

  enemies: [
    // The stock car: a man among the horses.
    { id: 'groom', type: 'gunman', post: 'stock/stalls' },
    // The box car: one looks out of the open door at the land, one keeps the far end.
    { id: 'door', type: 'gunman', post: 'box/door' },
    { id: 'crates', type: 'gunman', post: 'box/back' },
    // The flat car, and the man on the passenger car's roof who looks down on it and along the roofs.
    { id: 'timber', type: 'shotgunner', post: 'flat/timber' },
    { id: 'lookout', type: 'rifleman', post: 'coach/roof' },
    { id: 'aisle', type: 'gunman', post: 'coach/aisle' },
    { id: 'seats', type: 'gunman', post: 'coach/front' },
    // The dining car: one at the tables, one in the kitchen behind its door.
    { id: 'diner', type: 'gunman', post: 'diner/far' },
    { id: 'cook', type: 'shotgunner', post: 'diner/kitchen' },
    // The sleeping car: one in the corridor, one in the room whose door stands open.
    { id: 'porter', type: 'gunman', post: 'sleeper/corridor' },
    { id: 'sleeper', type: 'gunman', post: 'sleeper/room' },
    // The saloon car: one behind the bar, one at the cards.
    { id: 'barman', type: 'shotgunner', post: 'saloon/bar' },
    { id: 'gambler', type: 'gunman', post: 'saloon/tables' },
    // The express car, where the money is.
    { id: 'clerk', type: 'gunman', post: 'express/cage' },
    // On the firewood, looking back over the roofs; and the leader in the cab.
    { id: 'woodpile', type: 'rifleman', post: 'tender/top' },
    { id: 'hollis', type: 'boss', post: 'engine/cab', name: 'Slim Hollis', bounty: 500, fight: { kind: 'steam', posts: ['engine/front', 'engine/cab'] } },
  ],

  pickups: [
    { kind: 'ammo-revolver', in: 'caboose', at: [1.2, -1.2], y: 1.2 },
    { kind: 'tonic', in: 'stock', at: [1.85, -4.1], y: 2.2 }, // on the hay
    { kind: 'ammo-rifle', in: 'stock', at: [1.2, 3.2], y: 1.2 },
    { kind: 'ammo-longrifle', in: 'box', at: [0, 2.5], y: 4.2 }, // on the roof, for those who go over the top
    { kind: 'weapon-sawnoff', in: 'box', at: [-1.2, 3.0], y: 1.2 }, // the guard's
    { kind: 'ammo-rifle', in: 'flat', at: [-1.65, 3.3], y: 1.75 }, // on the low stack of timber
    { kind: 'canteen', in: 'coach', at: [1.5, -3.25], y: 1.67 }, // on a seat
    { kind: 'ammo-revolver', in: 'coach', at: [-1.5, 3.55], y: 1.67 },
    { kind: 'knife', in: 'coach', at: [0, -1.0], y: 4.55 }, // on the roof
    { kind: 'tonic', in: 'diner', at: [-0.9, 5.2], y: 1.2 }, // in the kitchen
    { kind: 'ammo-shotgun', in: 'diner', at: [2.05, 2.95], y: 2.15 }, // on the sideboard
    { kind: 'weapon-derringer', in: 'sleeper', at: [-0.5, -5.0], y: 1.2 }, // in the first room: a lady left in a hurry
    { kind: 'tonic', in: 'sleeper', at: [-1.3, 1.6], y: 1.7 }, // on a bunk in the third
    { kind: 'ammo-longrifle', in: 'sleeper', at: [-0.5, 5.4], y: 1.2 }, // in the last
    { kind: 'ammo-rifle', in: 'sleeper', at: [0, 3.0], y: 4.55 }, // on the roof
    { kind: 'canteen', in: 'saloon', at: [-1.6, 0.2], y: 1.2 }, // behind the bar
    { kind: 'ammo-shotgun', in: 'saloon', at: [-1.6, -4.6], y: 1.2 },
    { kind: 'ammo-revolver', in: 'saloon', at: [-0.4, 3.2], y: 1.2 },
    { kind: 'tonic', in: 'express', at: [-0.6, -3.2], y: 1.2 }, // in the cage, with the money
    { kind: 'ammo-longrifle', in: 'express', at: [-1.8, -4.1], y: 2.8 }, // on the safe
    { kind: 'ammo-dynamite', in: 'express', at: [1.6, 1.45], y: 2.3 }, // on the clerk's counter
    { kind: 'ammo-rifle', in: 'tender', at: [1.5, 0.6], y: 3.4 },
    { kind: 'tonic', in: 'tender', at: [-0.4, 3.9], y: 1.2 },
  ],

  // Three gold stars (Robin, 2026-12-27), each hidden in a way of its own and with a hint (Robin, 2026-12-28; the ways:
  // src/sim/stars.js). The places and the hints are Wade, GD's.
  stars: [
    { in: 'flat', at: [0.6, -1.0], y: 5.6, hangs: true, hint: 'It flies over the open car, higher than a man can jump.' },
    { in: 'sleeper', at: [-1.7, 5.2], y: 1.2, box: 'trunk', hint: 'A trunk rides in the last room of the sleeping car, and it has no ticket. Its lid shines. Open it.' },
    { with: 'clerk', hint: 'The man who guards the money has something better in his coat.' },
  ],

  secrets: [],
};
