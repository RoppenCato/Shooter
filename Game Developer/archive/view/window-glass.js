// The windows' glass as it was until 2026-12-29: three painted squares, whole, cracked (always in the same spot) and the teeth
// left round the frame. Wade, GD's stand-in for Virgil, AD's panes.webp, from src/view/loose.js.
import * as THREE from 'three';

/** Clean glass, cracked glass, and what is left in the frame: three squares side by side. */
function glassTexture() {
  const n = 256;
  const c = document.createElement('canvas');
  c.width = n * 3;
  c.height = n;
  const x = c.getContext('2d');
  let seed = 7;
  const r = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const sheet = (ox) => {
    x.fillStyle = 'rgba(176, 206, 208, 0.13)';
    x.fillRect(ox, 0, n, n);
    // The shine of the sky across it, and the dust in its corners.
    const g = x.createLinearGradient(ox, n, ox + n, 0);
    g.addColorStop(0.2, 'rgba(255,255,255,0)');
    g.addColorStop(0.34, 'rgba(255,255,255,0.2)');
    g.addColorStop(0.42, 'rgba(255,255,255,0.03)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.13)');
    g.addColorStop(0.58, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(ox, 0, n, n);
    const e = x.createRadialGradient(ox + n / 2, n / 2, n * 0.3, ox + n / 2, n / 2, n * 0.74);
    e.addColorStop(0, 'rgba(120,100,70,0)');
    e.addColorStop(1, 'rgba(120,100,70,0.3)');
    x.fillStyle = e;
    x.fillRect(ox, 0, n, n);
  };
  sheet(0);
  sheet(n);
  // The crack: a hole, lines out from it, and rings between the lines.
  const cx = n + n * 0.46;
  const cy = n * 0.52;
  const rays = 11;
  const ends = [];
  x.lineCap = 'round';
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2 + r() * 0.4;
    const pts = [[cx, cy]];
    let d = 0;
    while (d < n) {
      d += 14 + r() * 26;
      const b = a + (r() - 0.5) * 0.16;
      pts.push([cx + Math.cos(b) * d, cy + Math.sin(b) * d]);
    }
    ends.push(pts);
    x.save();
    x.beginPath();
    x.rect(n, 0, n, n);
    x.clip();
    x.strokeStyle = 'rgba(255,255,255,0.85)';
    x.lineWidth = 1.6;
    x.beginPath();
    pts.forEach((p, k) => (k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
    x.stroke();
    x.restore();
  }
  x.save();
  x.beginPath();
  x.rect(n, 0, n, n);
  x.clip();
  x.strokeStyle = 'rgba(255,255,255,0.6)';
  x.lineWidth = 1.1;
  for (const k of [1, 2, 3]) {
    for (let i = 0; i < rays; i++) {
      if (r() < 0.3) continue;
      const a = ends[i][k];
      const b = ends[(i + 1) % rays][k];
      if (!a || !b) continue;
      x.beginPath();
      x.moveTo(a[0], a[1]);
      x.lineTo(b[0], b[1]);
      x.stroke();
    }
  }
  x.fillStyle = 'rgba(255,255,255,0.28)';
  x.beginPath();
  x.arc(cx, cy, 22, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = 'rgba(8,6,5,0.9)';
  x.beginPath();
  x.arc(cx, cy, 6, 0, Math.PI * 2);
  x.fill();
  x.restore();
  // Broken: teeth of glass left round the frame.
  const ox = n * 2;
  const tooth = (ax, ay, bx, by, tx, ty) => {
    x.fillStyle = 'rgba(186, 214, 216, 0.4)';
    x.strokeStyle = 'rgba(255,255,255,0.75)';
    x.lineWidth = 1.4;
    x.beginPath();
    x.moveTo(ox + ax, ay);
    x.lineTo(ox + tx, ty);
    x.lineTo(ox + bx, by);
    x.closePath();
    x.fill();
    x.stroke();
  };
  for (let u = 0; u < n; ) {
    const wd = 18 + r() * 44;
    const deep = 10 + r() * 52;
    const at = u + wd * (0.2 + r() * 0.6);
    tooth(u, 0, Math.min(n, u + wd), 0, at, deep);
    const deep2 = 14 + r() * 60;
    tooth(u, n, Math.min(n, u + wd), n, at, n - deep2);
    const deep3 = 8 + r() * 40;
    tooth(0, u, 0, Math.min(n, u + wd), deep3, at);
    const deep4 = 8 + r() * 40;
    tooth(n, u, n, Math.min(n, u + wd), n - deep4, at);
    u += wd;
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  return t;
}

