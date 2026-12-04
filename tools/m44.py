# M4-4 說話者頭像：劇情頁對白配頭像（data.js D.FACE；圖在 img/face/isk_f_<代號>.webp）
import sys, io
P='index.html'; DJ='data.js'
s=io.open(P,encoding='utf-8').read(); d=io.open(DJ,encoding='utf-8').read()
def rep(src,a,b,cnt=1):
    n=src.count(a)
    if n!=cnt: sys.exit('找不到或不唯一(%d)：%s'%(n,a[:80]))
    return src.replace(a,b)
FACE = """// ===== 說話者頭像 =====
// 對白「【名字】「…」」的名字對到這裡就配頭像；圖在 img/face/isk_f_<代號>.webp（版面規則用同一組圖與顏色）。
D.FACE=[
 {n:['葛蕾妲'],k:'greta',c:'#e0703f'},
 {n:['赫爾嘉','赫尔嘉'],k:'helga',c:'#a9b0bb'},
 {n:['伊瑟琳'],k:'isereen',c:'#cfd8e6'},
 {n:['蜜絲緹','蜜丝缇'],k:'misty',c:'#a46ad0'},
 {n:['奧黛菈','奥黛菈'],k:'audela',c:'#6b8ae0'},
 {n:['瑪蓮','玛莲'],k:'marlene',c:'#c9a24a'},
 {n:['蓓姬'],k:'becky',c:'#5aa67a'},
 {n:['朵莉'],k:'dolly',c:'#9ccc70'},
 {n:['柯芮'],k:'kori',c:'#7fae84'},
 {n:['娜塔'],k:'nata',c:'#e09a5a'},
 {n:['巴澤爾','巴泽尔'],k:'bazel',c:'#b8965f'},
 {n:['老祭司'],k:'priest',c:'#c2baa8'},
 {n:['汎妮'],k:'fanny',c:'#7f97c8'},
 {n:['羅德里克','罗德里克'],k:'roderick',c:'#c4645a'},
 {n:['瑟雷恩'],k:'serein',c:'#e3cf8a'},
 {n:['烏瑟','乌瑟'],k:'ussa',c:'#a3a9b8'}
];
"""
d=rep(d,"D.WB_KW=",FACE+"D.WB_KW=")
s=rep(s,".s-d{color:#f4dfa0;",".s-face{display:flex;gap:10px;align-items:flex-start;border-left-color:var(--fc,#b99a4a)}.s-face img{width:40px;height:40px;min-width:40px;border-radius:50%;object-fit:cover;border:2px solid var(--fc,#b99a4a);margin-top:2px}.s-face .fn{font-weight:bold;letter-spacing:1px;color:var(--fc,#f4dfa0)}\n.s-d{color:#f4dfa0;")
old="else if(b.k==='d')h+='<div class=\"s-d\">'+esc(b.t).replace(/^([^\\s：:「」『』]{1,10})([：:])/,'<b>$1</b>$2').replace(/\\n/g,'<br>')+'</div>';"
new="else if(b.k==='d')h+=faceD(b.t)||('<div class=\"s-d\">'+esc(b.t).replace(/^([^\\s：:「」『』]{1,10})([：:])/,'<b>$1</b>$2').replace(/\\n/g,'<br>')+'</div>');"
s=rep(s,old,new)
s=rep(s,"function storyMen(d){",
 "function faceOf(n){n=String(n||'').replace(/\\u200b/g,'');for(var i=0;i<(D.FACE||[]).length;i++){if(D.FACE[i].n.indexOf(n)>=0)return D.FACE[i]}return null}\n"
 "function faceD(t){var m=/^\\s*【([^】\\n]{1,10})】\\s*([\\s\\S]*)$/.exec(String(t||''));if(!m)return '';var f=faceOf(m[1]);if(!f)return '';"
 "return'<div class=\"s-d s-face\" style=\"--fc:'+f.c+'\"><img src=\"'+IMG_BASE+'face/isk_f_'+f.k+'.webp\" alt=\"\" onerror=\"this.remove()\"><div><div class=\"fn\">'+esc(m[1])+'</div>'+esc(m[2]).replace(/\\n/g,'<br>')+'</div></div>'}\n"
 "function storyMen(d){")
s=rep(s,"zwk:zwk,","zwk:zwk,faceD:faceD,faceOf:faceOf,")
io.open(P,'w',encoding='utf-8',newline='').write(s); io.open(DJ,'w',encoding='utf-8',newline='').write(d)
print('ok',len(s.encode()),len(d.encode()))
