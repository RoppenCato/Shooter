// Every plan by its name, as the game reads it (houses.json). Virgil, AD, 2026-12-24.
import { casa, cabin, family, balcony, ranch } from './homes.js';
import { jail } from './jail.js';
import { hotel } from './hotel.js';
export const MAKERS = { casa, cabin, family, balcony, ranch, jail, hotel };
export const plans = () => Object.fromEntries(Object.entries(MAKERS).map(([id, make]) => [id, make().finish()]));
