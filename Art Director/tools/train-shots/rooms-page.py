from PIL import Image, ImageDraw, ImageFont
import os
G='work/game/'; O='out/train-rooms/'; F=ImageFont.truetype('C:/Windows/Fonts/georgiab.ttf',27)
T=[('in-coach1','The passenger car'),('in-diner0','The dining car'),('in-diner1',"The dining car's kitchen"),('in-sleeper1','The sleeping car: one of its four rooms'),('in-saloon1','The saloon car'),('in-express1','The express car: the safe behind its cage')]
w,h,c=800,450,42; o=Image.new('RGB',(w*2+8,(h+c)*3),'#1c1a22'); d=ImageDraw.Draw(o)
for i,(p,t) in enumerate(T):
    x,y=(i%2)*(w+8),(i//2)*(h+c); o.paste(Image.open(f'{G}{p}.png').convert('RGB').resize((w,h),Image.LANCZOS),(x,y)); d.text((x+12,y+h+c/2),t,font=F,fill='#f3ead6',anchor='lm')
q=88
while True:
    o.save(O+'sheet.jpg',quality=q,optimize=True,progressive=True)
    if os.path.getsize(O+'sheet.jpg')<296000: break
    q-=2
print(q,o.size,os.path.getsize(O+'sheet.jpg'))
