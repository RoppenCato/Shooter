# The numbered page of the three lakes and their stills, from the pictures in work/game (F: outside, E: the halls).   python tools/lake-shots/page.py
from PIL import Image, ImageDraw, ImageFont
K=[('harvest','1','The harvest village','Timber and plaster cottages, gold trees, a brick brewery. Sunrise.'),('stilts','2','The village on stilts','Painted houses over the water, a timber tower with a great wheel. Before sunrise, lamps lit.'),('cliffs','3','Under the red cliffs','Stone cottages with grass roofs, round towers, water on arches from the cliffs. Clear morning.')]
N=[('F','shore'),('F','quay'),('E','hall')]; g=8; W=1440+g; cap=74
F=lambda s,b=True: ImageFont.truetype('C:/Windows/Fonts/'+('georgiab.ttf' if b else 'georgia.ttf'),s)
sheet=Image.new('RGB',(W,3*(540+g+cap)+g),'#17130f'); d=ImageDraw.Draw(sheet); y=g
for k,no,name,line in K:
    I={n:Image.open(f'work/game/{p}{k}{n}.png').convert('RGB') for p,n in N}
    for n,im in I.items(): im.resize((1280,720),Image.LANCZOS).save(f'out/concepts-lake/{no}-{n}.jpg',quality=84,optimize=True,progressive=True)
    sheet.paste(I['shore'].resize((960,540),Image.LANCZOS),(0,y)); sheet.paste(I['quay'].resize((480,270),Image.LANCZOS),(960+g,y)); sheet.paste(I['hall'].resize((480,270-g),Image.LANCZOS),(960+g,y+270+g))
    d.ellipse((18,y+18,112,y+112),fill='#17130f',outline='#f2d9a0',width=4); d.text((65,y+63),no,font=F(62),fill='#f2d9a0',anchor='mm')
    d.text((20,y+540+37),name,font=F(34),fill='#f2d9a0',anchor='lm'); d.text((436,y+540+39),line,font=F(22,False),fill='#d8cbb4',anchor='lm'); y+=540+g+cap
sheet.save('out/concepts-lake/sheet.jpg',quality=49,optimize=True,progressive=True)
