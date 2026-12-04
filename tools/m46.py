# M4-6 房間圖接進面板：據點頁房間圖卡、結束一天的選單縮圖
import sys, io
P='index.html'; DJ='data.js'
s=io.open(P,encoding='utf-8').read(); d=io.open(DJ,encoding='utf-8').read()
def rep(src,a,b,cnt=1):
    n=src.count(a)
    if n!=cnt: sys.exit('找不到或不唯一(%d)：%s'%(n,a[:80]))
    return src.replace(a,b)
d=rep(d,"D.ROOM_PERSONAL=500;","// 房間圖 img/room/isk_room_<代號>.webp；工坊、大廳開局就有\nD.ROOM_PIC=[['forge','工坊'],['hall','大廳'],['bath','浴室'],['gate','傳送間'],['personal','個人房']];\nD.ROOM_PERSONAL=500;")
s=rep(s,".s-pic img{display:block;width:100%;height:200px;object-fit:cover;object-position:50% 35%}",
 ".s-pic img{display:block;width:100%;height:200px;object-fit:cover;object-position:50% 35%}"
 ".rm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px;margin:8px 0 10px}"
 ".rm-grid figure{margin:0;position:relative;border-radius:8px;overflow:hidden;border:1px solid var(--line);background:#14110d}"
 ".rm-grid img{display:block;width:100%;height:84px;object-fit:cover}"
 ".rm-grid figcaption{position:absolute;left:0;right:0;bottom:0;padding:10px 6px 3px;font-size:12px;color:#f3e9d6;background:linear-gradient(transparent,rgba(0,0,0,.8))}"
 ".rm-grid .rm-off img{filter:grayscale(1) brightness(.45)}.rm-grid .rm-off figcaption{color:#9a8c74}"
 ".nt-th{width:44px;height:30px;object-fit:cover;border-radius:4px;vertical-align:middle;margin-right:8px;border:1px solid var(--line)}")
s=rep(s," h+='<div class=\"mut\">房間：工坊、大廳。擴建後的效果在結束一天時生效。</div>';",
 " h+=roomGrid()+'<div class=\"mut\">房間：工坊、大廳。擴建後的效果在結束一天時生效。</div>';")
s=rep(s,"function baseHtml(){",
r"""function roomHas(k){if(k==='forge'||k==='hall')return true;if(k==='personal')return Object.keys(G.proom||{}).length>0;return !!(G.rooms&&G.rooms[k])}
function roomGrid(){var np=Object.keys(G.proom||{}).length;return'<div class="rm-grid">'+D.ROOM_PIC.map(function(r){var on=roomHas(r[0]),cap=r[1]+(r[0]==='personal'&&np?' ×'+np:'')+(on?'':'（未擴建）');
 return'<figure class="'+(on?'':'rm-off')+'"><img src="'+IMG_BASE+'room/isk_room_'+r[0]+'.webp" alt="" loading="lazy" onerror="this.parentNode.remove()"><figcaption>'+cap+'</figcaption></figure>'}).join('')+'</div>'}
function nightPic(n){return IMG_BASE+(G.base?'room/isk_room_'+(n&&G.proom[n]?'personal':'hall'):'loc/isk_loc_inn')+'.webp'}
function baseHtml(){""")
s=rep(s,"h+='<button class=\"btn wide\" data-m=\"night\" data-a=\"'+esc(p.name)+'\">'+esc(p.name)+'｜'",
 "h+='<button class=\"btn wide\" data-m=\"night\" data-a=\"'+esc(p.name)+'\"><img class=\"nt-th\" src=\"'+nightPic(p.name)+'\" alt=\"\" onerror=\"this.remove()\">'+esc(p.name)+'｜'")
s=rep(s,"h+='<button class=\"btn wide\" data-m=\"night\" data-a=\"\">獨自休息</button>",
 "h+='<button class=\"btn wide\" data-m=\"night\" data-a=\"\"><img class=\"nt-th\" src=\"'+nightPic(null)+'\" alt=\"\" onerror=\"this.remove()\">獨自休息</button>")
s=rep(s,"genMap:genMap,","genMap:genMap,roomGrid:roomGrid,nightPic:nightPic,")
io.open(P,'w',encoding='utf-8').write(s); io.open(DJ,'w',encoding='utf-8').write(d); print('m46 ok')
