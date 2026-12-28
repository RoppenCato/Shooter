# The broad form of the painted clouds, for a sky that must be calm: the same strip as clouds.webp, its faces smoothed over the single balls, a quarter of the size.
#   python tools/clouds-soft.py in.webp out.webp [how wide: 26 dots]
# Read beside the sharp strip (its outline stays): only the light uses this one. Virgil, AD, 2026-12-28.
import sys
import numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32) / 255; w = float(sys.argv[3]) if len(sys.argv) > 3 else 26
k = np.exp(-0.5 * (np.arange(-int(3 * w), int(3 * w) + 1) / w) ** 2); k /= k.sum()
def blur(m):
    p = len(k) // 2; m = np.concatenate([m[:, -p:], m, m[:, :p]], 1); f = np.fft.rfft(m, axis=1) * np.fft.rfft(np.roll(np.pad(k, (0, m.shape[1] - len(k))), -p))[None]; m = np.fft.irfft(f, m.shape[1], axis=1)[:, p:-p]
    n = np.pad(m, ((p, p), (0, 0)), 'edge'); f = np.fft.rfft(n, axis=0) * np.fft.rfft(np.roll(np.pad(k, (0, n.shape[0] - len(k))), -p))[:, None]; return np.fft.irfft(f, n.shape[0], axis=0)[p:-p]
cut = int(a.shape[0] * 0.625); out = np.zeros_like(a[..., :3]) # the great clouds above, the small far ones below: never into each other
for y0, y1 in ((0, cut), (cut, a.shape[0])):
    q = a[y0:y1]; h = np.clip(q[..., 3], 0, 1) + 1e-4; s = blur(h)
    for c in range(3): out[y0:y1, :, c] = blur(q[..., c] * h) / np.maximum(s, 1e-4)
Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)).resize((a.shape[1] // 4, a.shape[0] // 4), Image.BOX).save(sys.argv[2], quality=88)
