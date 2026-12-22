// What lies about to be picked up by walking over it. The words are stand-ins (docs/names.md).

export const PICKUPS = {
  'ammo-revolver': { ammo: 'revolver', amount: 12, text: 'Revolver rounds' },
  'ammo-rifle': { ammo: 'rifle', amount: 8, text: 'Rifle rounds' },
  'ammo-shotgun': { ammo: 'shotgun', amount: 6, text: 'Shotgun shells' },
  tonic: { health: 25, text: 'Tonic' },
  canteen: { health: 10, text: 'Canteen' },
  'weapon-rifle': { weapon: 'rifle', text: 'Repeater' },
  'weapon-shotgun': { weapon: 'shotgun', text: 'Coach gun' },
  'key-iron': { key: 'iron', text: 'Iron key' },
  'key-brass': { key: 'brass', text: 'Brass key' },
};

/** What the score card pays, in dollars ("mine"). */
export const BOUNTY = { headshot: 5, secret: 25, underPar: 50 };
