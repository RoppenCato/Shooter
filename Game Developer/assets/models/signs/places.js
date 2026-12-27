// Where the signs hang in each level, beside those the level's buildings and the houses' plans name themselves.
// at: [x, y, z] in metres (with in: 'jail', in that house's own metres, its front to the south); face: which way it looks.
//   wall   painted on a wall, or a board on it            bills   handbills; tilt in degrees
//   panel  bare boards for handbills                      posts   on two posts of its own
//   arms   a pointer on a post that stands there          hang    swinging: out = metres of iron from the wall; no out = by two straps
// Virgil, AD, 2026-12-24. All of it is mine.
export default {
  'bitter-wells': {
    wall: [
      { sign: 'wall-rye', at: [-15, 2.32, 10], face: 's' }, // the saloon's side, down the street
      { sign: 'wall-bank', at: [15, 2.35, 9], face: 's' },
      { sign: 'wall-store', at: [-15, 2.25, 17], face: 'n' }, // on the cross road
      { sign: 'closed', at: [-9, 1.85, 21.05], face: 'e', tilt: -1, thick: 0.02 },
      { sign: 'LIVERY', in: 'stable', at: [0, 3.12, 5], face: 's', thick: 0.07 }, // on the gable
      { sign: 'SALOON', in: 'saloon', at: [0, 4.9, 6], face: 's', off: 0.012, thick: 0.07 },
      { sign: 'FREIGHT & HAULING', in: 'freight', at: [0, 5.5, 7], face: 's', off: 0.012, thick: 0.07 },
      { sign: 'GENERAL STORE', in: 'store', at: [0, 4.25, 6], face: 's', off: 0.012, thick: 0.07 },
      { sign: 'BANK', in: 'bank', at: [0, 4.3, 5.5], face: 's', off: 0.012, thick: 0.07 },
      { sign: 'ASSAY OFFICE', in: 'assay', at: [0, 3.9, 4], face: 's', off: 0.012, thick: 0.07 },
    ],
    posts: [{ sign: 'town', at: [8.9, 1.95, 41.6], face: 'w', tilt: -1.5 }], // behind the corral's fence, across from the livery's doors
    arms: [
      { sign: 'arm-gulch', at: [-7.4, 2.42, 11.42], face: 's', tilt: 1 },
      { sign: 'arm-rail', at: [-7.4, 2.14, 11.42], face: 's', tilt: -2, back: true },
      { sign: 'arm-water', at: [7.52, 2.42, 15.9], face: 'e', tilt: -1.5 },
      { sign: 'arm-mine', at: [7.52, 2.14, 15.9], face: 'e', tilt: 2, back: true },
    ],
    hang: [
      { sign: 'hang-mug', at: [-9, 5.5, 9.35], face: 'e', out: 1.25 },
      { sign: 'hang-boot', at: [-9, 4.85, 26.65], face: 'e', out: 1.15 },
      { sign: 'hang-picks', at: [-23, 4.35, -23.85], face: 'e', out: 1.2 },
      { sign: 'hang-coin', at: [9.5, 4.35, 8.5], face: 'w', out: 1.15 },
      { sign: 'hang-shoe', at: [-11, 3.45, 34.5], face: 'e', out: 1.25 },
      { sign: 'hang-saloon', at: [-7.0, 2.88, 2], face: 'e', drop: 0.06 },
      { sign: 'hang-star', in: 'jail', at: [-6.4, 4.2, 8.2], face: 's', out: 1.2 },
      { sign: 'hang-key', in: 'hotel', at: [0, 3.86, 10.0], face: 's' }, // over the steps to the big door
      { sign: 'hang-meals', in: 'hotel', at: [-12.15, 3.35, 0], face: 'w', out: 1.35 }, // the restaurant's own door
      { sign: 'hang-dress', in: 'family', at: [-0.1, 3.05, 6.75], face: 's' },
      { sign: 'hang-coffin', in: 'cabin', at: [-2.9, 3.0, 8.92], face: 's', out: 1.5 },
      { sign: 'hang-bread', in: 'casa', at: [0.35, 2.85, 4.2], face: 's', out: 1.3 },
    ],
    panel: [{ in: 'jail', at: [1.75, 1.92, 8.2], face: 's', size: [1.86, 1.42] }],
    bills: [
      // the sheriff's board
      { sign: 'bill-1', in: 'jail', at: [1.13, 2.24, 8.24], face: 's', tilt: 2 }, { sign: 'bill-crane', in: 'jail', at: [1.76, 1.92, 8.25], face: 's', tilt: -1 }, { sign: 'bill-2', in: 'jail', at: [2.39, 2.25, 8.24], face: 's', tilt: 1 },
      { sign: 'bill-4', in: 'jail', at: [1.14, 1.58, 8.24], face: 's', tilt: -3 }, { sign: 'bill-mule', in: 'jail', at: [2.40, 1.57, 8.24], face: 's', tilt: -2 },
      // by the doors in the street
      { sign: 'bill-dance', at: [-9, 1.98, 4.35], face: 'e', tilt: -2 }, { sign: 'bill-sale', at: [-9, 1.92, 4.95], face: 'e', tilt: 3 }, { sign: 'bill-crane', at: [-9, 1.98, -0.6], face: 'e', tilt: 1.5 },
      { sign: 'bill-stage', at: [-9, 1.95, 23.35], face: 'e', tilt: 2 }, { sign: 'bill-mule', at: [-9, 1.90, 20.55], face: 'e', tilt: -2.5 },
      { sign: 'bill-3', at: [9.5, 1.75, 4.75], face: 'w', tilt: -1.5 }, { sign: 'bill-2', at: [-23, 1.95, -29.0], face: 'e', tilt: 2 },
      { sign: 'bill-1', at: [-11, 1.75, 35.55], face: 'e', tilt: -2 }, { sign: 'bill-dance', at: [-2.4, 1.75, -41], face: 's', tilt: 2 }, { sign: 'bill-4', at: [2.3, 1.72, -41], face: 's', tilt: -3 },
    ],
  },
};
