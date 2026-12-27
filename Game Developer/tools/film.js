// A move looked at moment by moment, in the browser pane (?drive=1). In the page:
//   await import('/tools/film.js'); await film('heavy', [[0.1, () => dev.press('fire')]], [0, 0.12, 0.2, 0.4])
// brings that weapon up, lets it settle, runs each act at its time (seconds) and lays the picture of every moment asked
// for on one sheet over the page, to be photographed. `crop` is the part of the 1920 by 1080 picture to show. filmOff().
window.film = async (weapon, acts, times, { crop = [0, 0, 1920, 1080], cols = 4, settle = 70 } = {}) => {
  const src = document.getElementById('view');
  const k = src.width / 1920;
  let c = document.getElementById('film');
  if (!c) {
    c = document.createElement('canvas');
    c.id = 'film';
    document.body.append(c);
  }
  c.width = 1920;
  c.height = 1080;
  c.style.cssText = 'position:fixed;inset:0;z-index:99999;width:100vw;height:100vh;background:#222';
  const x = c.getContext('2d');
  x.fillStyle = '#222';
  x.fillRect(0, 0, 1920, 1080);
  x.font = '20px sans-serif';
  const W = 1920 / cols;
  const H = (W * crop[3]) / crop[2];
  if (weapon) dev.press('weapon', weapon);
  dev.frames(settle);
  const step = (t) => Math.round(t * 60);
  const end = Math.max(...times.map(step));
  for (let n = 0; n <= end; n++) {
    for (const [t, act] of acts) if (step(t) === n) act();
    dev.frames(1);
    times.forEach((t, i) => {
      if (step(t) !== n) return;
      const at = [(i % cols) * W, Math.floor(i / cols) * H];
      x.drawImage(src, crop[0] * k, crop[1] * k, crop[2] * k, crop[3] * k, at[0], at[1], W - 4, H - 4);
      x.fillStyle = '#fff';
      x.fillText(t.toFixed(2), at[0] + 8, at[1] + 22);
    });
  }
  return dev.state();
};
window.filmOff = () => document.getElementById('film')?.remove();
