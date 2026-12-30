// Level 3: a train held by a gang, under way across the plain at noon. Robin, 2026-12-26: "Build a train level.
// A moving train that you are on. You need to progress all the way ti the front to take down the leader of the
// train." And of its first build, the same day: "The train looks too small and needs a lot more details. It should
// also have different kinds of carts. Some with seats and rooms. Now it looks too thin and empty." Eleven cars then;
// sixteen and 240 m since 2026-12-28 ("Make the other levels longer. THis was a great change."), each car 5 m wide. The level is the train itself, standing still in its own metres; the
// land runs past it (the picture), and who comes down on the land is left behind (the rules). From the caboose
// forward: through the cars, or up a ladder and over the roofs. Three keys lie on the way, each inside a car, so that the
// roofs are a way round a fight and not round the level: the brakeman's for the express car, a gambler's for the cage in
// it, the clerk's for the iron doors Hollis has shut over the cab. The way a level is written is at the top of
// bitter-wells.js; the cars are plans in src/data/cars.js. The cars, the outlaws and every number are Wade, GD's
// ("mine"); the names are stand-ins.

import { coupled } from '../cars.js';

const TRAIN = [
  ['engine'], ['tender'], ['express'], ['saloon'], ['sleeper'], ['sleeper2', 'sleeper'], ['diner'], ['coach'], ['coach2', 'coach'],
  ['flat'], ['box'], ['stock'], ['flat2', 'flat'], ['box2', 'box'], ['stock2', 'stock'], ['caboose'],
]; // [its name here, and its kind when that is another]
const LOCKS = { express: { rear: 'brass', front: 'brass', cage: 'iron' } };
const houses = coupled(TRAIN.map(([id, kind]) => `car-${kind ?? id}`), TRAIN.map(([id]) => id)).map((h) => (LOCKS[h.id] ? { ...h, locks: LOCKS[h.id] } : h));
const at = (car) => houses.find((h) => h.id === car).at;
const [stock, stock2, coach2, engine] = ['stock', 'stock2', 'coach2', 'engine'].map(at);

export default {
  id: 'noon-train',
  name: 'The Noon Train',
  brief: "Hollis got on the noon train and never bought a ticket. He has shut himself in with the engine. Work your way up from the caboose, through the cars or over the roofs, and find the keys. Fall off, and the train goes on without you.",
  sky: 'noon',
  sun: { azimuth: 246, height: 41 }, // lower than the noon sky's own: a lit side and a shadow side on the cars (Virgil, AD)
  seed: 1883,
  par: 660,
  bounds: [-12.25, engine[1] - 20, 12.25, 133],
  spawn: { at: [0, at('caboose')[1] + 2.6], y: 1.2, yaw: 0 }, // in the caboose, looking up the train
  front: { at: [-7, engine[1] - 18], y: 2.0, yaw: 209, pitch: 5 }, // on the sunny side of the engine, the whole train behind it
  song: 'song_noon_train',
  goal: { type: 'boss', enemy: 'hollis', said: "Opens the valve when he is losing, and runs along the boiler. Steam burns." },
  parts: [
    { said: 'Find the brakeman, Ike Tolliver, in one of the two box cars. He has the key to the express car', done: { key: 'brass' } },
    { said: 'Go forward to the passenger cars', done: { at: [-4, coach2[1] - 9, 4, coach2[1] + 8] } },
    { said: 'Faro Ned Ames has the key to the cage with the money. He sleeps in one of the two sleeping cars', done: { key: 'iron' } },
    { said: 'Go through the saloon car to the express car', done: { open: 'express-rear' } },
    { said: 'The clerk in the cage has the key to the engine’s cab', done: { key: 'gate' } },
    { said: 'Go over the firewood to the engine, and open the cab', done: { open: 'cab-gate' } },
  ],
  gates: [{ id: 'cab-gate', at: [engine[0], engine[1] + 6.36], y: 1.2, width: 4.2, height: 3.1, along: 'x', locked: 'gate', bolt: 'n', sound: 'cab_doors', hint: 'Hollis has shut the cab. The clerk in the express car has the key' }],
  // Metres a second (about 47 km an hour), and the length of a rail: a joint knocks under the wheels every 0.6 s,
  // which is one beat of the level's music at 100 beats a minute (Hank, SD's number: his wheels keep that time).
  train: { speed: 13, rail: 7.8 },
  // This level's own sounds, fetched when it starts and not with the first load: the train's long loops (the
  // rest of that set is heard in other places too: a plate breaking, a fall).
  sounds: ['wave-3-train/train_bed', 'wave-3-train/train_wind', 'wave-3-train/train_engine', 'wave-3-train/car_rattle', 'wave-9-bosses/boss_steam', 'wave-13-wells/gate_open', 'wave-13-wells/gate_close', 'wave-16-ways/cab_doors'],
  hear: 0.6, // over the wheels and the wind the outlaws hear less far than in a street
  houses,

  // Two horses in the stock car's stalls (Robin, 2026-12-24: horses "everywhere it makes sense").
  horses: [
    { id: 'bay', at: [stock[0] - 1.5, stock[1] - 1.25], y: 1.2, deg: 0, tied: [stock[0] - 2.2, 2.15, stock[1] - 2.0] },
    { id: 'grey', at: [stock[0] - 1.5, stock[1] + 3.35], y: 1.2, deg: 180, tied: [stock[0] - 2.2, 2.15, stock[1] + 4.1] },
    { id: 'chestnut', at: [stock2[0] - 1.5, stock2[1] + 1.05], y: 1.2, deg: 0, tied: [stock2[0] - 2.2, 2.15, stock2[1] + 0.3] },
  ],

  enemies: [
    // The stock cars: a man among the horses in each.
    { id: 'groom2', type: 'gunman', post: 'stock2/stalls' },
    { id: 'groom', type: 'gunman', post: 'stock/stalls' },
    // The gang's own box car, with their card table.
    { id: 'cards', type: 'gunman', in: 'box2', at: [0.5, 1.6], y: 1.2, face: 180, leash: 5 },
    { id: 'cards2', type: 'shotgunner', post: 'box2/back', leash: 5 },
    { id: 'boards', type: 'gunman', post: 'flat2/timber' },
    // The other box car: one looks out of the open door at the land, and at the far end the brakeman who sold the gang his key.
    { id: 'door', type: 'gunman', post: 'box/door' },
    { id: 'ike', type: 'shotgunner', name: 'Ike Tolliver', bounty: 70, post: 'box/back', leash: 5, keeps: true, carries: 'key-brass' },
    // The flat car, and the man on the passenger car's roof who looks down on it and along the roofs.
    { id: 'timber', type: 'shotgunner', post: 'flat/timber' },
    { id: 'lookout', type: 'rifleman', post: 'coach/roof' },
    { id: 'aisle2', type: 'gunman', post: 'coach2/aisle', leash: 7 },
    { id: 'back2', type: 'shotgunner', post: 'coach2/front', leash: 6 },
    { id: 'aisle', type: 'gunman', post: 'coach/aisle' },
    { id: 'seats', type: 'gunman', post: 'coach/front' },
    // The dining car: one at the tables, one in the kitchen behind its door.
    { id: 'diner', type: 'gunman', post: 'diner/far' },
    { id: 'cook', type: 'shotgunner', post: 'diner/kitchen' },
    // The sleeping cars: one in each corridor, and behind the doors a few who should have stayed in bed. The foremost room of
    // the car nearest the engine is Faro Ned's.
    { id: 'porter2', type: 'gunman', post: 'sleeper2/corridor', leash: 7 },
    { id: 'guest1', type: 'gunman', in: 'sleeper2', at: [-0.6, 5.3], y: 1.2, face: 270, leash: 2, keeps: true },
    { id: 'guest2', type: 'shotgunner', in: 'sleeper2', at: [-0.6, -4.9], y: 1.2, face: 270, leash: 2, keeps: true },
    { id: 'roof2', type: 'rifleman', post: 'sleeper2/roof', leash: 4 },
    { id: 'porter', type: 'gunman', post: 'sleeper/corridor' },
    { id: 'sleeper', type: 'gunman', post: 'sleeper/room' },
    { id: 'ned', type: 'shotgunner', name: 'Faro Ned Ames', bounty: 90, in: 'sleeper', at: [-0.6, -4.9], y: 1.2, face: 270, leash: 2, keeps: true, carries: 'key-iron' },
    // The saloon car: one behind the bar, one at the cards.
    { id: 'barman', type: 'shotgunner', post: 'saloon/bar' },
    { id: 'gambler', type: 'gunman', post: 'saloon/tables' },
    { id: 'piano', type: 'gunman', post: 'saloon/piano', leash: 4 },
    // The express car, where the money is.
    { id: 'guard', type: 'shotgunner', post: 'express/counter', leash: 3, keeps: true },
    { id: 'clerk', type: 'gunman', post: 'express/cage', leash: 2, keeps: true, carries: 'key-gate' },
    // On the firewood, looking back over the roofs; and the leader in the cab.
    { id: 'woodpile', type: 'rifleman', post: 'tender/top' },
    { id: 'hollis', type: 'boss', post: 'engine/cab', name: 'Slim Hollis', bounty: 500, fight: { kind: 'steam', posts: ['engine/front', 'engine/cab'] } },
  ],

  // What the gang has made itself at home with, in the second box car.
  props: [
    { kind: 'table', in: 'box2', at: [1.55, 0.2], y: 1.2, rot: 90 },
    { kind: 'chair', in: 'box2', at: [0.6, 0.1], y: 1.2, rot: 90 },
    { kind: 'chair', in: 'box2', at: [1.5, 1.3], y: 1.2, rot: 0 },
    { kind: 'bottle', in: 'box2', at: [1.5, 0.35], y: 1.97 },
    { kind: 'bottle', in: 'box2', at: [1.7, -0.1], y: 1.97 },
    { kind: 'glass', in: 'box2', at: [1.35, 0.0], y: 1.97 },
  ],

  pickups: [
    { kind: 'ammo-revolver', in: 'stock2', at: [1.2, 3.2], y: 1.2 },
    { kind: 'tonic', in: 'box2', at: [0.2, -4.7], y: 1.2 },
    { kind: 'ammo-shotgun', in: 'box2', at: [-1.2, 3.0], y: 1.2 },
    { kind: 'ammo-revolver', in: 'flat2', at: [-1.65, 3.3], y: 1.75 },
    { kind: 'canteen', in: 'coach2', at: [-1.5, 3.55], y: 1.67 },
    { kind: 'weapon-thirty', in: 'coach2', at: [1.5, -3.25], y: 1.67 }, // on a seat: the long cars are the place for it
    { kind: 'tonic', in: 'sleeper2', at: [-1.3, -1.8], y: 1.7 },
    { kind: 'ammo-revolver', in: 'sleeper2', at: [-0.5, 1.9], y: 1.2 },
    { kind: 'ammo-shotgun', in: 'sleeper2', at: [0, -3.0], y: 4.55 }, // on the roof
    { kind: 'tonic', in: 'saloon', at: [0.2, 6.4], y: 1.2 }, // by the piano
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
    { in: 'flat', at: [0.6, -1.0], y: 5.6, hangs: true, hint: 'It flies over an open car, the one nearest the engine, higher than a man can jump.' },
    { in: 'sleeper', at: [-1.7, 5.2], y: 1.2, box: 'trunk', hint: 'A trunk rides in a bedroom and has no ticket. It is in the sleeping car nearest the engine, in the first room you come to. Its lid shines. Open it.' },
    { with: 'cook', hint: 'The cook keeps more than knives in his kitchen.' },
  ],

  secrets: [],
};
