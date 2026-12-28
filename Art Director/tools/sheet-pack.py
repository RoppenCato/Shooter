# A painted sheet with see-through parts, made small for the game:  python tools/sheet-pack.py work/low/low.png out/low-water/models/low/low.webp [quality]
# Points with no paint take the colour beside them, so an edge never shows black (as tools/signs-pack.py does for the town's signs).   Virgil, AD, 2026-12-28.
import os, sys
from PIL import Image, ImageFilter
import numpy as np
src, dst, q = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 72
a = np.array(Image.open(src).convert('RGBA')); al = a[..., 3:4].astype(float) / 255; rgb = a[..., :3].astype(float); fill = np.zeros_like(rgb); have = np.zeros(al.shape)
for r in (2, 6, 18):
    f = lambda v: np.array(Image.fromarray(np.clip(v, 0, 255).astype('uint8')).filter(ImageFilter.BoxBlur(r))).astype(float)
    w = f(np.repeat(al * 255, 3, 2)); c = f(rgb * al); ok = (w[..., :1] > 2) & (have == 0); fill = np.where(ok, c / np.maximum(w, 1) * 255, fill); have = np.where(ok, 1, have)
Image.fromarray(np.dstack([np.where(al > 0.5, rgb, np.clip(fill, 0, 255)), a[..., 3:4]]).astype('uint8'), 'RGBA').save(dst, quality=q, method=6, exact=True, alpha_quality=80); print(dst, os.path.getsize(dst) // 1024, 'KB')
