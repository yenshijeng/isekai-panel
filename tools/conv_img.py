# 轉換齊格飛生成的圖（PNG）→ 面板用 webp
import glob,os,sys
from PIL import Image
SRC=sys.argv[1] if len(sys.argv)>1 else '/mnt/user-data/uploads/PIC'
OUT=sys.argv[2] if len(sys.argv)>2 else 'img'
def sv(im,p,q=82):os.makedirs(os.path.dirname(p),exist_ok=True);im.save(p,'WEBP',quality=q,method=6)
for f in sorted(glob.glob(SRC+'/isk_e_*.png')):  # 魔物：裁掉透明邊、補成正方形、384
  im=Image.open(f).convert('RGBA');bb=im.getchannel('A').point(lambda a:255 if a>12 else 0).getbbox();im=im.crop(bb)
  s=int(max(im.size)*1.06);c=Image.new('RGBA',(s,s),(0,0,0,0));c.paste(im,((s-im.width)//2,(s-im.height)//2));sv(c.resize((384,384),Image.LANCZOS),OUT+'/en/'+os.path.basename(f)[:-4]+'.webp',85)
for f in sorted(glob.glob(SRC+'/isk_loc_*.png')):  # 地點：1200×800
  sv(Image.open(f).convert('RGB').resize((1200,800),Image.LANCZOS),OUT+'/loc/'+os.path.basename(f)[:-4]+'.webp',80)
for f in sorted(glob.glob(SRC+'/isk_room_*.png')):  # 房間：720×1280
  im=Image.open(f).convert('RGB');sv(im.resize((720,int(720*im.height/im.width)),Image.LANCZOS),OUT+'/room/'+os.path.basename(f)[:-4]+'.webp',80)
for f in sorted(glob.glob(SRC+'/isk_g_*.png')):  # 通用頭像：臉部正方形 192
  im=Image.open(f).convert('RGB');W=im.width;s=int(W*.66);cx,cy=W//2,int(W*.40);x0=cx-s//2;y0=max(0,cy-s//2)
  sv(im.crop((x0,y0,x0+s,y0+s)).resize((192,192),Image.LANCZOS),OUT+'/gen/'+os.path.basename(f)[:-4]+'.webp',85)
print('ok')
