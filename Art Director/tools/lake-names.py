# The lake's painted names from work\lake\names as one small .webp each, into stage\lib\amber\ (sync.sh and the delivery take them along).  Virgil, AD, 2026-12-27.
from PIL import Image
import os, glob
for p in glob.glob('work/lake/names/*.png'):
    n = os.path.splitext(os.path.basename(p))[0]; im = Image.open(p).convert('RGBA'); o = f'stage/lib/amber/{n}.webp'; im.save(o, quality=80, method=6, alpha_quality=85); print(n, im.size, os.path.getsize(o))
