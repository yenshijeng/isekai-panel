# 頭像表（3×2）切成 6 張通用頭像 webp 192
import glob,os,sys
import numpy as np
from PIL import Image
SRC=sys.argv[1] if len(sys.argv)>1 else '/mnt/user-data/uploads/PIC'
OUT=sys.argv[2] if len(sys.argv)>2 else 'img/gen'
HUM=[('m','y'),('m','m'),('m','o'),('f','y'),('f','m'),('f','o')]
DEMI=[('m','war'),('m','mag'),('m','rog'),('f','war'),('f','mag'),('f','rog')]
def gap(prof,center,win):
    lo,hi=int(center-win),int(center+win);seg=prof[lo:hi];return lo+int(np.argmin(seg))
def cuts(a):
    g=a.mean(axis=2);H,W=g.shape
    cp=g.mean(axis=0);rp=g.mean(axis=1)
    xs=[0,gap(cp,W/3,W*.05),gap(cp,2*W/3,W*.05),W];ys=[0,gap(rp,H/2,H*.05),H];return xs,ys
def trim(cell):
    # 去掉邊上的深色分隔線
    g=np.asarray(cell.convert('L'),dtype=float);H,W=g.shape;med=np.median(g)
    t=0
    while t<12 and g[t].mean()<med*.6:t+=1
    b=H
    while b>H-12 and g[b-1].mean()<med*.6:b-=1
    l=0
    while l<12 and g[:,l].mean()<med*.6:l+=1
    r=W
    while r>W-12 and g[:,r-1].mean()<med*.6:r-=1
    return cell.crop((l+3,t+3,r-3,b-3))
os.makedirs(OUT,exist_ok=True);made=[]
for f in sorted(glob.glob(SRC+'/isk_sheet_*.png')):
    key=os.path.basename(f)[10:-4];im=Image.open(f).convert('RGB');a=np.asarray(im,dtype=float)
    xs,ys=cuts(a);i=0
    for r in range(2):
        for c in range(3):
            cell=trim(im.crop((xs[c],ys[r],xs[c+1],ys[r+1])));W,H=cell.size
            s=int(min(W,H)*.86);x0=(W-s)//2;y0=int(H*.02)
            sq=cell.crop((x0,y0,x0+s,y0+s)).resize((192,192),Image.LANCZOS)
            if key.startswith('hum_'):sx,ag=HUM[i];name='isk_g_hum_%s_%s_%s'%(sx,ag,key[4:])
            else:sx,jb=DEMI[i];name='isk_g_%s_%s_%s'%(key,sx,jb)
            sq.save(OUT+'/'+name+'.webp','WEBP',quality=85,method=6);made.append(name);i+=1
print(len(made));print(' '.join(made))
