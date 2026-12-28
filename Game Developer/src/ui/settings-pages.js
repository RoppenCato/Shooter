// The settings as the player reads them: five pages, each a list of rows. What a setting is, where it is kept and how
// far it goes is src/game/settings.js; how a row looks is src/ui/menu.js and ui.css. A new setting is a line here, a
// line there, and what it does.
//
//   { key, name, slide: step, say }   a rule to pull along, from the range in settings.js; `say(value)` its number
//   { key, name, pick: [[value, word], …], note }   one of a few; `note(value)` a line under it
//   { key, name, on: [no, yes] }      off or on, in words
//   { act, name, word, sure }         something to do; `sure` is asked before it is done

import { DIFFICULTY } from '../data/enemies.js';

const pct = (v) => `${Math.round(v * 100)}%`;
const times = (v) => v.toFixed(2);

export const PAGES = [
  {
    id: 'mouse',
    name: 'Mouse',
    rows: [
      { key: 'sensitivity', name: 'Mouse speed', slide: 0.05, say: times },
      { key: 'aimSpeed', name: 'Mouse speed with the sights up', slide: 0.05, say: times },
      { key: 'invertY', name: 'Mouse forward looks', on: ['Up', 'Down'] },
      { key: 'wheel', name: 'The wheel changes guns', on: ['No', 'Yes'] },
      { key: 'aimToggle', name: 'Sights stay up', on: ['While held', 'Until pressed again'] },
      { key: 'crouchToggle', name: 'Crouch', on: ['While held', 'Until pressed again'] },
      { key: 'sprintToggle', name: 'Sprint', on: ['While held', 'Until pressed again'] },
    ],
  },
  { id: 'keys', name: 'Keys', keys: true, rows: [] },
  {
    id: 'sound',
    name: 'Sound',
    rows: [
      { key: 'volume', name: 'Everything', slide: 0.05, say: pct },
      { key: 'music', name: 'Music', slide: 0.05, say: pct },
      { key: 'place', name: 'Wind, water and the train', slide: 0.05, say: pct },
      { key: 'quiet', name: 'When another window is in front', on: ['Keep playing', 'Silent'] },
      { act: 'try', name: 'How loud is that?', word: 'Fire a shot' },
    ],
  },
  {
    id: 'picture',
    name: 'Picture',
    rows: [
      { key: 'quality', name: 'Quality', pick: [['low', 'Low'], ['medium', 'Medium'], ['high', 'High']], late: true },
      { key: 'sharp', name: 'Sharpness', slide: 0.05, say: pct, hint: 'Lower runs faster' },
      { key: 'bright', name: 'Brightness', slide: 0.05, say: pct },
      { key: 'fov', name: 'Width of view', slide: 1, say: (v) => `${v}°` },
      { key: 'shake', name: 'Shaking from blasts and hits', slide: 0.1, say: (v) => (v ? pct(v) : 'None') },
      { key: 'fullscreen', name: 'Whole screen while playing', on: ['No', 'Yes'] },
      { key: 'fps', name: 'Show frames a second', on: ['No', 'Yes'] },
    ],
  },
  {
    id: 'game',
    name: 'Game',
    rows: [
      { key: 'difficulty', name: 'The outlaws', pick: Object.entries(DIFFICULTY).map(([id, d]) => [id, d.name]), note: (v) => HOW_HARD[v] },
      { key: 'cross', name: 'Crosshair', pick: [['lines', 'Lines'], ['dot', 'Dot'], ['none', 'None']] },
      { key: 'crossSize', name: 'Size of the crosshair', slide: 0.1, say: pct },
      { key: 'hitmark', name: 'Mark when you hit', on: ['No', 'Yes'] },
      { key: 'words', name: 'Size of the words while playing', slide: 0.05, say: pct },
      { key: 'way', name: 'Show the way with a gold mark', on: ['No', 'Yes'] },
      { key: 'hints', name: "Tell the guns' keys and other ways", on: ['No', 'Yes'] },
      { key: 'beat', name: 'Guns on the beat (a test)', pick: [[0, 'Off'], [1, 'In time'], [2, 'Locked']] },
      { act: 'forget', name: 'Cleared levels, times and stars', word: 'Forget them all', sure: 'Sure? Press again' },
    ],
  },
];

/** What each difficulty means, in the menu's own words. */
export const HOW_HARD = {
  easy: 'They miss a good deal, and one shoots at a time.',
  normal: 'They shoot as well as you would.',
  hard: 'They shoot straight, three at a time, and it hurts.',
};
