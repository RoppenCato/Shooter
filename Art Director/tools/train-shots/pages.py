from PIL import Image, ImageDraw, ImageFont
import os
G='work/game/'; O='out/concepts-train/'; os.makedirs(O,exist_ok=True)
F=lambda n: ImageFont.truetype('C:/Windows/Fonts/georgiab.ttf',n)
def num(im,n,r,at):
    d=ImageDraw.Draw(im); x,y=at; d.ellipse([x-r,y-r,x+r,y+r],fill='#f4c14a',outline='#1c1a22',width=max(3,r//12)); d.text((x,y),str(n),font=F(int(r*1.25)),fill='#1c1a22',anchor='mm')
def save(im,p,top=295):
    q=90
    while True:
        im.save(p,quality=q,optimize=True,progressive=True)
        if os.path.getsize(p)<top*1000 or q<45: break
        q-=3
    print(p,im.size,q,os.path.getsize(p)//1000,'KB')
names=['The lady: a proud passenger train','The hauler: a mountain work train','The ironclad: the gang\'s own train']
sheet=Image.new('RGB',(1500,3*(422+46)+0),'#1c1a22')
for i in range(3):
    p,q,r=[Image.open(f'{G}{k}{i}.png').convert('RGB') for k in 'pqr']
    pg=Image.new('RGB',(1600,900+8+446),'#1c1a22'); pg.paste(p.resize((1600,900),Image.LANCZOS),(0,0))
    pg.paste(r.resize((796,448),Image.LANCZOS),(0,908)); pg.paste(q.resize((796,448),Image.LANCZOS),(804,908)); num(pg,i+1,58,(84,84)); save(pg,f'{O}{i+1}.jpg')
    y=i*468; sheet.paste(p.resize((747,420),Image.LANCZOS),(0,y)); sheet.paste(r.resize((747,420),Image.LANCZOS),(753,y)); num(sheet,i+1,36,(50,y+50))
    ImageDraw.Draw(sheet).text((14,y+443),names[i],font=F(26),fill='#f3ead6',anchor='lm')
save(sheet,O+'sheet.jpg')
for i,n in enumerate((1,2,3)):
    im=Image.new('RGBA',(120,120),(0,0,0,0)); num(im,n,50,(60,60)); im.save(f'work/train/n{n}.png')
