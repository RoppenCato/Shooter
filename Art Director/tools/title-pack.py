# The title boards from work\menu\title as .webp under 90 KB into out\menu\title, and one numbered sheet.  Virgil, AD, 2026-12-27.
from PIL import Image, ImageDraw, ImageFont
import os
IDS = ['long-gone', 'shooter', 'gunpowder-waltz', 'six-feet-west', 'six-bad-men', 'paid-in-lead', 'bitter-wells', 'big-sky-bad-men']
OUT = 'out/menu/title'; os.makedirs(OUT, exist_ok=True)
ims = {}
for n in IDS:
    im = Image.open(f'work/menu/title/{n}.png').convert('RGBA'); assert im.size == (1520, 520), im.size
    for q in (90, 86, 82, 76, 70):
        im.save(f'{OUT}/{n}.webp', quality=q, method=6, alpha_quality=95); k = os.path.getsize(f'{OUT}/{n}.webp')
        if k < 90000: break
    ims[n] = im; print(n, q, k)
S = Image.new('RGB', (1640, 3 * 300 + 30), (120, 98, 78)); d = ImageDraw.Draw(S); f = ImageFont.truetype('C:/Windows/Fonts/georgiab.ttf', 40)
for i, n in enumerate(IDS[2:]):
    x, y = 60 + (i % 2) * 800, 24 + (i // 2) * 300; im = ims[n].resize((740, 253), Image.LANCZOS); S.paste(im, (x, y), im); d.text((x - 42, y + 96), str(i + 1), font=f, fill=(255, 240, 206))
S.save(f'{OUT}/names.jpg', quality=80); print(os.path.getsize(f'{OUT}/names.jpg'))
