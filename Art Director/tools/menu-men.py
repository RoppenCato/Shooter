# The engraved men, halved and written as .webp for the game's menus: work/menu/men/*-print.png -> out/menu/men/*.webp
# python tools/menu-men.py        and a sheet of all nine on paper: out/menu/men.jpg
import os, json
from PIL import Image
N=['crane','varn','hollis','rook','shrike','quill','marten','pell','tarr']; os.makedirs('out/menu/men',exist_ok=True); ims=[]; data={}
for n in N:
    if not os.path.exists(f'work/menu/men/{n}-print.png'): continue
    a=Image.open(f'work/menu/men/{n}-print.png').convert('RGBA').getchannel('A').resize((720,920),Image.BOX)
    a=a.point(lambda v:0 if v<26 else 255 if v>229 else round(v/51)*51); im=Image.new('RGBA',a.size,(33,21,31,0)); im.paste((33,21,31,255),(0,0),Image.new('L',a.size,255)); im.putalpha(a)
    p=f'out/menu/men/{n}.webp'; im.save(p,lossless=True,quality=100,method=6,exact=False); data[n]={'kb':round(os.path.getsize(p)/1024,1),'ink_box':a.getbbox()}; ims.append(Image.open(p).convert('RGBA'))
print(json.dumps(data))
s=Image.new('RGB',(720*len(ims),920),(234,223,194))
for i,im in enumerate(ims): s.paste(im,(720*i,0),im)
s.save('work/menu/men-full.jpg',quality=90); s.resize((s.width*2//5,368),Image.LANCZOS).save('out/menu/men.jpg',quality=80)
