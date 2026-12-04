from PIL import Image,ImageDraw
import sys
C={'audela':(450,185),'bazel':(465,120),'becky':(500,155),'dolly':(485,150),'fanny':(510,135),'greta':(495,150),
'helga':(495,140),'isereen':(565,130),'kori':(505,140),'marlene':(490,145),'misty':(450,225),'nata':(530,145),
'priest':(485,135),'roderick':(510,150),'serein':(525,140),'ussa':(548,130)}
S=360
sheet=Image.new('RGB',(160*8,170*2),'white');d=ImageDraw.Draw(sheet)
for i,(k,(cx,cy)) in enumerate(sorted(C.items())):
  im=Image.open('/mnt/user-data/uploads/PIC/portrait_%s.png'%k).convert('RGB')
  x0=max(0,min(1024-S,cx-S//2));y0=max(0,cy-S//2)
  f=im.crop((x0,y0,x0+S,y0+S)).resize((192,192),Image.LANCZOS)
  f.save('/home/claude/isk2/img/face/isk_f_%s.webp'%k,quality=85)
  im.resize((768,1152),Image.LANCZOS).save('/home/claude/isk2/img/portrait/isk_p_%s.webp'%k,quality=82)
  t=f.resize((150,150));m=Image.new('L',(150,150),0);ImageDraw.Draw(m).ellipse((0,0,149,149),fill=255)
  sheet.paste(t,((i%8)*160+5,(i//8)*170+18),m);d.text(((i%8)*160+5,(i//8)*170+2),k,fill='black')
sheet.save('/tmp/ct/faces.png')
