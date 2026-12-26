from PIL import Image, ImageDraw, ImageFont
K=[('temples','1','The white queen','White boards, lace verandas, slate-blue towers. Red canyon, golden evening.'),('peaks','2','The great lodge','Whole trees and boulders, a wall of lit glass. Pine mountains, blue dusk.'),('domes','3','The stone palace','Pale stone, green copper domes, coloured glass. White rock, a storm coming.')]
N=[('1','reveal'),('2','lobby'),('3','canyon')]; g=8; W=1440+g; cap=74
F=lambda s,b=True: ImageFont.truetype('C:/Windows/Fonts/'+('georgiab.ttf' if b else 'georgia.ttf'),s)
sheet=Image.new('RGB',(W,3*(540+g+cap)+g),'#17130f'); d=ImageDraw.Draw(sheet); y=g
for k,no,name,line in K:
    I={n:Image.open(f'work/game/f-{k}-{i}.png').convert('RGB') for i,n in N}
    for n,im in I.items(): im.save(f'out/concepts-queen/{no}-{n}.jpg',quality=84,optimize=True,progressive=True)
    sheet.paste(I['reveal'].resize((960,540),Image.LANCZOS),(0,y)); sheet.paste(I['lobby'].resize((480,270),Image.LANCZOS),(960+g,y)); sheet.paste(I['canyon'].resize((480,270-g),Image.LANCZOS),(960+g,y+270+g))
    d.ellipse((18,y+18,112,y+112),fill='#17130f',outline='#f2d9a0',width=4); d.text((65,y+63),no,font=F(62),fill='#f2d9a0',anchor='mm')
    d.text((20,y+540+37),name,font=F(36),fill='#f2d9a0',anchor='lm'); d.text((390,y+540+39),line,font=F(25,False),fill='#d8cbb4',anchor='lm'); y+=540+g+cap
sheet.save('out/concepts-queen/sheet.jpg',quality=54,optimize=True,progressive=True)
