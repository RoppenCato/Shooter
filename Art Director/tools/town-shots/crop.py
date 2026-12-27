import sys
from PIL import Image
# python tools/town-shots/crop.py out.png "name:x0,y0,x1,y1" ...   the same piece of a view before and after, at full size
L=[a.split(':') for a in sys.argv[2:]]; B=[tuple(map(int,b.split(','))) for _,b in L]; w=max(b[2]-b[0] for b in B); H=[b[3]-b[1] for b in B]; W=Image.new('RGB',(w*2+6,sum(H)+6*len(H))); y=0
for (n,_),b,h in zip(L,B,H):
    for c,p in enumerate(['5204','5203']): W.paste(Image.open(f'work/game/ab-{n}-{p}.png').convert('RGB').crop(b),(c*(w+6),y))
    y+=h+6
W.save(sys.argv[1])
