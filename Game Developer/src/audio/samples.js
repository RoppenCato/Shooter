// The sounds from Hank, SD's studio, as the game finds them. A set is a folder copied whole from
// `Sound Director\out\<set>\` into `assets/sound/<set>/`. Its `game\<set>.json` lists every sound by name: its files
// (OGG, mono), the gain that levels it against the six-shooter's shot (1.0), and `peak_ms`, where each file's
// loudest moment is. Only what is in `game\` goes into the build.

import guns from '../../assets/sound/wave-1-guns/game/wave-1-guns.json';

const urls = import.meta.glob('../../assets/sound/*/game/*.ogg', { eager: true, query: '?url', import: 'default' });
const SETS = { 'wave-1-guns': guns };

/** Every sound by its name: { gain, files: [{ url, peak (seconds into the file) }] }. */
export const SAMPLES = {};
for (const [set, list] of Object.entries(SETS)) {
  for (const [name, s] of Object.entries(list.sounds)) {
    SAMPLES[name] = {
      gain: s.gain,
      files: s.files.map((file, i) => ({ url: urls[`../../assets/sound/${set}/game/${file}`], peak: (s.peak_ms?.[i] ?? 0) / 1000 })),
    };
  }
}
