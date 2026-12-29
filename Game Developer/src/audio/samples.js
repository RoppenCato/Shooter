// The sounds from Hank, SD's studio, as the game finds them. A set is a folder copied whole from
// `Sound Director\out\<set>\` into `assets/sound/<set>/` (but for the WAV masters, which are the studio's). Its
// `game\<set>.json` lists every sound by name: its files (OGG, mono), the gain that levels it against the
// six-shooter's shot (1.0), and `peak_ms` where it has it: where each file's loudest moment is. A place's air
// (`"loop": true`, stereo) is one file that runs end to start. Every set in the folder is found by itself; only
// what is in `game\` goes into the build. Each sound knows its set (`set`): a level's own set is fetched when the
// level starts, not with the first load (src/audio/sound.js); a song (it has a `place`) only when its place is entered.

const lists = import.meta.glob('../../assets/sound/*/game/*.json', { eager: true, import: 'default' });
const urls = import.meta.glob('../../assets/sound/*/game/*.ogg', { eager: true, query: '?url', import: 'default' });

/** Every sound by its name: { gain, loop, files: [{ url, peak (seconds into the file) }] }. */
export const SAMPLES = {};
for (const [path, list] of Object.entries(lists)) {
  const folder = path.slice(0, path.lastIndexOf('/') + 1);
  for (const [name, s] of Object.entries(list.sounds ?? {})) {
    SAMPLES[name] = {
      set: folder.split('/').slice(-3, -2)[0],
      gain: s.gain,
      loop: !!s.loop,
      // A song (src/audio/music.js): the length of a beat and of the whole in seconds, its key for the stars, and `again`: the second it comes back at after the flood.
      ...(s.place ? { place: s.place, title: s.title, beat: s.beat, length: s.frames / 48000, stars: s.star_rate ?? null, again: s.flood_from ?? null } : {}),
      files: s.files.map((file, i) => ({ url: urls[folder + file], peak: (s.peak_ms?.[i] ?? 0) / 1000 })),
    };
  }
}
