# The numbered page of the three looks of All Souls and their stills, from work/game/<look>-hill-0.png and -hall-0.png.   python tools/souls-shots/page.py
import os
from PIL import Image, ImageDraw, ImageFont
K=[('1','gothic','The black cathedral','Cut stone, needle spires, angels, a cold moon. Below: a stone prison, cells on two floors.'),
   ('2','mission','A thousand candles','A broken mission church lit from below by the graves. Below: a chapel built of bones.'),
   ('3','timber','The crooked church','Black timber in green fog, all of it leaning. Below: a pit of cages, coffins and black water.')]
OUT='out/concepts-souls'; os.makedirs(OUT,exist_ok=True)
W,H,g,cap=860,484,6,92; F=lambda s,b=True: ImageFont.truetype('C:/Windows/Fonts/'+('georgiab.ttf' if b else 'georgia.ttf'),s)
sheet=Image.new('RGB',(2*W+g,3*(H+cap)),'#12100f'); d=ImageDraw.Draw(sheet); y=0
for no,k,name,line in K:
    for i,(p,f) in enumerate((('hill','gate'),('hall','dungeon'))):
        im=Image.open(f'work/game/{k}-{p}-0.png').convert('RGB'); im.save(f'{OUT}/{no}-{f}.jpg',quality=84,optimize=True,progressive=True); sheet.paste(im.resize((W,H),Image.LANCZOS),(i*(W+g),y))
    d.ellipse((16,y+16,108,y+108),fill='#12100f',outline='#f2d9a0',width=4); d.text((62,y+60),no,font=F(60),fill='#f2d9a0',anchor='mm'); d.text((20,y+H+28),name,font=F(36),fill='#f2d9a0',anchor='lm'); d.text((20,y+H+66),line,font=F(27,False),fill='#d8cbb4',anchor='lm'); y+=H+cap
for q in range(84,30,-3):
    sheet.save(f'{OUT}/sheet.jpg',quality=q,optimize=True,progressive=True)
    if os.path.getsize(f'{OUT}/sheet.jpg')<298000: break
print(q,[(f,os.path.getsize(f'{OUT}/{f}')//1000) for f in sorted(os.listdir(OUT))])
