# The numbered page of the three looks of Low Water, dry and flooded, from work/game/<look>-dry-0.png and -flood-0.png.   python tools/low-shots/page.py
import os
from PIL import Image, ImageDraw, ImageFont
K=[('1','scaffold','The scaffold','Grey boards, a heavy sky. The dam is a wall of logs, held up by whole trunks.'),
   ('2','mills','The mill town','Gold light under a black storm. The water runs down the dam, over the street, onto the wheels.'),
   ('3','ships',"The ship builders' town",'Rain at nightfall. The dam is the side of a great ship, the roofs are boats turned over.')]
OUT='out/concepts-lowwater'; os.makedirs(OUT,exist_ok=True)
W,H,g,cap=860,484,6,92; F=lambda s,b=True: ImageFont.truetype('C:/Windows/Fonts/'+('georgiab.ttf' if b else 'georgia.ttf'),s)
sheet=Image.new('RGB',(2*W+g,3*(H+cap)),'#12100f'); d=ImageDraw.Draw(sheet); y=0
for no,k,name,line in K:
    for i,(p,f) in enumerate((('dry','dry'),('flood','flood'))):
        im=Image.open(f'work/game/{k}-{p}-0.png').convert('RGB'); [im.save(f'{OUT}/{no}-{f}.jpg',quality=q,optimize=True,progressive=True) for q in (84,80,76,72) if q==84 or os.path.getsize(f'{OUT}/{no}-{f}.jpg')>298000]; sheet.paste(im.resize((W,H),Image.LANCZOS),(i*(W+g),y))
    d.ellipse((16,y+16,108,y+108),fill='#12100f',outline='#f2d9a0',width=4); d.text((62,y+60),no,font=F(60),fill='#f2d9a0',anchor='mm'); d.text((20,y+H+28),name,font=F(36),fill='#f2d9a0',anchor='lm'); d.text((20,y+H+66),line,font=F(27,False),fill='#d8cbb4',anchor='lm'); y+=H+cap
for q in range(84,30,-3):
    sheet.save(f'{OUT}/sheet.jpg',quality=q,optimize=True,progressive=True)
    if os.path.getsize(f'{OUT}/sheet.jpg')<298000: break
print(q,[(f,os.path.getsize(f'{OUT}/{f}')//1000) for f in sorted(os.listdir(OUT))])
