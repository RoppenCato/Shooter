// What lies about to be picked up by walking over it. The words are stand-ins (docs/names.md).

export const PICKUPS = {
  // The kinds are in AMMO (src/data/weapons.js). Rounds he has no gun for turn into rounds for the six-shooter, so
  // nothing he walks over is ever of no use ("mine", after Robin's "not bothersome", 2026-12-27).
  'ammo-revolver': { ammo: 'rounds', amount: 12, text: 'Rounds' },
  'ammo-rifle': { ammo: 'rounds', amount: 8, text: 'Rounds' },
  'ammo-shotgun': { ammo: 'shells', amount: 6, text: 'Shells' },
  'ammo-longrifle': { ammo: 'big', amount: 5, text: 'Heavy rounds' },
  'ammo-dynamite': { ammo: 'sticks', amount: 2, text: 'Dynamite' },
  'ammo-harpoon': { ammo: 'harpoons', amount: 4, text: 'Harpoons' },
  'ammo-oil': { ammo: 'oil', amount: 2, text: 'Lamp oil' },
  'ammo-rocket': { ammo: 'rockets', amount: 2, text: 'Fireworks' },
  tonic: { health: 25, text: 'Tonic' },
  canteen: { health: 10, text: 'Canteen' },
  'weapon-rifle': { weapon: 'rifle', text: 'Repeater' },
  'weapon-shotgun': { weapon: 'shotgun', text: 'Coach gun' },
  'weapon-sawnoff': { weapon: 'sawnoff', text: 'Sawn-off' },
  'weapon-longrifle': { weapon: 'longrifle', text: 'Scoped rifle' },
  'weapon-heavy': { weapon: 'heavy', text: 'Heavy revolver' },
  'weapon-pair': { weapon: 'pair', text: 'Two six-shooters' },
  'weapon-derringer': { weapon: 'derringer', text: "Lady's pistol" },
  'weapon-dynamite': { weapon: 'dynamite', text: 'Dynamite' },
  'weapon-lasso': { weapon: 'lasso', text: 'Lasso' },
  'weapon-axe': { weapon: 'axe', text: 'Ice axe' },
  'weapon-harpoon': { weapon: 'harpoon', text: 'Harpoon gun' },
  'weapon-oil': { weapon: 'oil', text: 'Lamp oil' },
  'weapon-quick': { weapon: 'quick', text: 'Quick revolver' },
  'weapon-marshal': { weapon: 'marshal', text: 'Long revolver' },
  'weapon-nine': { weapon: 'nine', text: 'Nine-shooter' },
  'weapon-thirty': { weapon: 'thirty', text: 'Thirty-shot rifle' },
  'weapon-broom': { weapon: 'broom', text: 'Broom' },
  'weapon-hayfork': { weapon: 'hayfork', text: 'Hayfork' },
  'weapon-hook': { weapon: 'hook', text: 'Meat hook' },
  'weapon-anchor': { weapon: 'anchor', text: 'Anchor' },
  'weapon-rocket': { weapon: 'rocket', text: 'Fireworks' },
  knife: { weapon: 'knife', text: 'Bowie knife' }, // one more knife, if he carries fewer than three
  'key-iron': { key: 'iron', text: 'Iron key' },
  'key-brass': { key: 'brass', text: 'Brass key' },
  'key-gate': { key: 'gate', text: 'Gate key' },
  'key-silver': { key: 'silver', text: 'Silver key' },
  'key-gold': { key: 'gold', text: 'Gold key' },
  star: { star: true, text: 'A gold star' }, // three to a level (Robin, 2026-12-27); a level names its own under "stars"
};

/** What the score card pays, in dollars ("mine"). */
export const BOUNTY = { headshot: 5, secret: 25, underPar: 50 };
