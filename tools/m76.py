# m76: 百層迷宮（結局後內容）前 30 層：資料、開放條件、入口、每 10 層傳送點、等級上限 95、聖者稱號、存檔精簡
import io
d=io.open('data.js',encoding='utf-8').read()
def drep(a,b):
    global d
    assert d.count(a)==1,(a[:60],d.count(a));d=d.replace(a,b)
drep(" pgate:'珀蘭大迷宮入口'\n};"," pgate:'珀蘭大迷宮入口',\n pdeep:'百層迷宮入口'   // 結局後才開放（見 D.HY）\n};")
drep(" pgate:['珀蘭大迷宮入口','珀蘭大迷宮','大迷宮入口']\n};"," pgate:['珀蘭大迷宮入口','珀蘭大迷宮','大迷宮入口'],\n pdeep:['百層迷宮入口','百層迷宮','名單之門']\n};")
drep(" po:{n:'珀蘭大迷宮',gate:'pgate',fee:20,lvOff:6,intro:'城中心的石造入口，公會的人在門口收入場費。'}\n};",
 " po:{n:'珀蘭大迷宮',gate:'pgate',fee:20,lvOff:6,intro:'城中心的石造入口，公會的人在門口收入場費。'},\n"
 " hy:{n:'百層迷宮',gate:'pdeep',fee:0,intro:'珀蘭大迷宮第 12 層，守門者身後的石門。門上刻滿細小的紋路，像一份很長的名單。每 10 層是一座被迷宮吞掉的城鎮。'}\n};")
# 魔物
drep(" // 地面戰鬥用\n",
 " // 百層迷宮：白楊村（1–10 層）\n"
 " '荊棘稻草人':{hp:22,d:6, xp:6,pts:8, shape:'human',col:'#b89a4a',img:'scarecrow',weak:['火'],agi:6, hit:{k:'bind',p:.2}},\n"
 " '苔背野豬':  {hp:25,d:7, xp:7,pts:9, shape:'quad', col:'#5a6a3a',img:'boar',     weak:['風'],agi:8, charge:{every:3,mult:1.8}},\n"
 " '螢藤精':    {hp:16,d:6, xp:6,pts:8, shape:'ghost',col:'#a8c84a',img:'vinewisp', weak:['火'],agi:12,cast:{elem:'土',mult:1.3,n:'藤鞭'}},\n"
 " // 百層迷宮：鹽井鎮（11–20 層）\n"
 " '鹽晶蜥':    {hp:22,d:6.5, xp:7,pts:9, shape:'quad', col:'#d8d8d0',img:'saltlizard',weak:['水'],arm:2,agi:9},\n"
 " '礦坑蝙蝠':  {hp:16,d:6, xp:6,pts:8, shape:'bug',  col:'#6a5a4a',img:'minebat',  weak:['土'],agi:15,drain:.4},\n"
 " '鹽偶礦工':  {hp:27,d:7, xp:8,pts:10,shape:'human',col:'#e0dcd0',img:'saltminer',weak:['水'],agi:5, hit:{k:'stone',p:.1}},\n"
 " // 百層迷宮：鐘塔城（21–30 層）\n"
 " '發條獵犬':  {hp:20,d:7, xp:7,pts:9, shape:'quad', col:'#c8a04a',img:'clockhound',weak:['水'],agi:15,pack:1},\n"
 " '石像鬼':    {hp:26,d:7, xp:8,pts:10,shape:'ghost',col:'#8a8a92',img:'gargoyle', weak:['風'],arm:3,agi:7},\n"
 " '鐘樓人偶':  {hp:20,d:6.5, xp:8,pts:10,shape:'human',col:'#6a4a7a',img:'bellpuppet',weak:['土'],agi:9, aoe:{every:3,mult:.6,elem:'風',n:'鐘聲'}},\n"
 " // 地面戰鬥用\n")
drep(" '歷代名單的守門者':{base:'獨眼岩偶',uniq:1,img:'keeper',shape:'giant',col:'#6a6a7a'}\n};",
 " '歷代名單的守門者':{base:'獨眼岩偶',uniq:1,img:'keeper',shape:'giant',col:'#6a6a7a'},\n"
 " // 百層迷宮：每段前 9 層是該段魔物的大型個體，第 10 層是守門首領\n"
 " '大荊棘稻草人':{base:'荊棘稻草人'},'大苔背野豬':{base:'苔背野豬'},'大螢藤精':{base:'螢藤精'},\n"
 " '老白楊':{base:'荊棘稻草人',uniq:1,img:'poplar',shape:'giant',col:'#d8d8c8'},\n"
 " '大鹽晶蜥':{base:'鹽晶蜥'},'大礦坑蝙蝠':{base:'礦坑蝙蝠'},'大鹽偶礦工':{base:'鹽偶礦工'},\n"
 " '大鹽蚓':{base:'鹽晶蜥',uniq:1,img:'saltworm',shape:'giant',col:'#e8dcd8'},\n"
 " '大發條獵犬':{base:'發條獵犬'},'大石像鬼':{base:'石像鬼'},'大鐘樓人偶':{base:'鐘樓人偶'},\n"
 " '大鐘機兵':{base:'石像鬼',uniq:1,img:'bellgolem',shape:'giant',col:'#b8903a'}\n};")
# 樓層
drep(" fl('po',12,15,'歷代名單的守門者',['獨眼岩偶','鐵角牛','毒棘蠍'])\n];",
 " fl('po',12,15,'歷代名單的守門者',['獨眼岩偶','鐵角牛','毒棘蠍'])\n];\n\n"
 "// ===== 百層迷宮（結局後內容）=====\n"
 "// 每 10 層是一座被迷宮吞掉的城鎮；第 10、20、30… 層是守門首領。魔物等級＝18＋⌈0.77×層數⌉（第 100 層＝95）。\n"
 "// 開放：打倒珀蘭第 12 層的守門者，且主線進度到真相（伊瑟琳正式契約）。\n"
 "D.HY={floors:30,band:10,bands:[\n"
 " {n:'白楊村',mons:['荊棘稻草人','苔背野豬','螢藤精'],boss:'老白楊',wall:[[196,206,184],[150,166,140]],door:[120,104,72]},\n"
 " {n:'鹽井鎮',mons:['鹽晶蜥','礦坑蝙蝠','鹽偶礦工'],boss:'大鹽蚓',wall:[[230,228,222],[196,200,206]],door:[150,138,126]},\n"
 " {n:'鐘塔城',mons:['發條獵犬','石像鬼','鐘樓人偶'],boss:'大鐘機兵',wall:[[176,200,180],[140,164,150]],door:[168,124,64]}\n"
 "]};\n"
 "D.HY.elv=function(n){return 18+Math.ceil(.77*n)};\n"
 "(function(){for(var n=1;n<=D.HY.floors;n++){var b=D.HY.bands[Math.floor((n-1)/10)],k=(n-1)%10,ms=b.mons,mons=[ms[k%3],ms[(k+1)%3],ms[(k+2)%3]];\n"
 " D.FL.push({dg:'hy',lv:n,elv:D.HY.elv(n),n:'百層迷宮・第'+n+'層（'+b.n+'）',size:Math.min(16,13+Math.floor((n-1)/10)+(k>=5?1:0)),seed:9000+n*1101,boss:k===9?b.boss:'大'+ms[k%3],mons:mons,nM:14,band:Math.floor((n-1)/10)})}})();\n"
 "D.LV_MAX=95;          // 主角與同伴的等級上限\n"
 "D.SAINT='聖者';       // 等級 95 且打通百層迷宮第 100 層的稱號\n")
drep(" else{var u=(f.lv-1)/11;D.PAL.push(pal(mix([216,214,206],[164,188,224],u),[146,124,100]))}",
 " else if(f.dg==='hy'){var B=D.HY.bands[f.band],v=((f.lv-1)%10)/9;D.PAL.push(pal(mix(B.wall[0],B.wall[1],v),B.door))}\n"
 " else{var u=(f.lv-1)/11;D.PAL.push(pal(mix([216,214,206],[164,188,224],u),[146,124,100]))}")
drep("D.VER='0.9.14';","D.VER='0.10.0';")
io.open('data.js','w',encoding='utf-8').write(d)

p='index.html';s=io.open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:70],s.count(a));s=s.replace(a,b)
# 開放、地點過濾、樓段
rep("function dgFloors(dg){",
 "function keeperIdx(){for(var f=1;f<FL.length;f++)if(FL[f].boss==='歷代名單的守門者')return f;return 0}\n"
 "function hyOpen(){if(G.hyOpen)return true;var k=keeperIdx();if(k&&G.guard&&G.guard[k]&&plotIdx()>=3){G.hyOpen=G.day||1;note('百層迷宮開放了：珀蘭大迷宮第 12 層守門者身後的石門打開，地點「'+LOC.pdeep+'」可以去了。石門上刻的紋路，正是伊瑟琳那份紀錄上的城鎮名單；每 10 層是一座被迷宮吞掉的城鎮（白楊村、鹽井鎮、鐘塔城…）。可以照劇情寫隊伍發現石門開了。');toast('百層迷宮開放了');return true}return false}\n"
 "function locOk(k){return k!=='pdeep'||hyOpen()}\n"
 "function hyIdx(n){for(var f=1;f<FL.length;f++)if(FL[f].dg==='hy'&&FL[f].lv===n)return f;return 0}\n"
 "function saintOk(){var f=hyIdx(100);return !!(f&&G.guard[f]&&G.lv>=D.LV_MAX)}\n"
 "function hyPrune(f){var F=FL[f];if(!F||F.dg!=='hy')return;Object.keys(G.seen).forEach(function(k){var X=FL[+k];if(X&&X.dg==='hy'&&X.band!==F.band)delete G.seen[k]});Object.keys(G.slain).forEach(function(k){var X=FL[+k.split(':')[0]];if(X&&X.dg==='hy'&&X.band!==F.band)delete G.slain[k]})}\n"
 "function dgFloors(dg){")
rep("function startFloors(dg){var fs=dgFloors(dg),o=[fs[0]];",
 "function startFloors(dg){var fs=dgFloors(dg),o=[fs[0]];if(dg==='hy'){for(var j=1;j<fs.length;j++)if(FL[fs[j]].lv%D.HY.band===1&&G.guard[fs[j-1]])o.push(fs[j]);return o}")
rep("function enterFloor(f,mode){G.f=f;","function enterFloor(f,mode){G.f=f;hyPrune(f);")
rep("(FL[G.f].dg==='po'?'再往下的樓層還沒有開放。':'這裡已經是迷宮的最深處。')","(FL[G.f].dg!=='hui'?'再往下的樓層還沒有開放。':'這裡已經是迷宮的最深處。')")
# 城鎮地點按鈕、go 事件、時空列換地點、AI 的地點代碼
rep("keys=Object.keys(LOC).filter(function(k){return(k.charAt(0)==='p'?'p':'h')===town});","keys=Object.keys(LOC).filter(function(k){return(k.charAt(0)==='p'?'p':'h')===town&&locOk(k)});")
rep(" case'go':{if(G.in)return null;if(LOC[ev.place]){"," case'go':{if(G.in)return null;if(LOC[ev.place]&&locOk(ev.place)){")
rep("Object.keys(AL).forEach(function(k){AL[k].forEach(function(a){","Object.keys(AL).filter(locOk).forEach(function(k){AL[k].forEach(function(a){")
rep("place 用代碼（'+Object.keys(LOC).map(","place 用代碼（'+Object.keys(LOC).filter(locOk).map(")
rep(" goLoc:function(k){if(ST.busy||!LOC[k])return;"," goLoc:function(k){if(ST.busy||!LOC[k]||!locOk(k))return;")
# 迷宮頁、傳送：未開放不列
rep(" Object.keys(DG).forEach(function(k){var fs=dgFloors(k),n=fs.filter(function(f){return G.guard[f]}).length;",
    " Object.keys(DG).forEach(function(k){if(k==='hy'&&!hyOpen())return;var fs=dgFloors(k),n=fs.filter(function(f){return G.guard[f]}).length;")
rep(" Object.keys(DG).forEach(function(k){h+='<div class=\"mut\" style=\"margin-top:6px\">'+DG[k].n+'</div><div class=\"btns\">'+startFloors(k)",
    " Object.keys(DG).forEach(function(k){if(k==='hy'&&!hyOpen())return;h+='<div class=\"mut\" style=\"margin-top:6px\">'+DG[k].n+'</div><div class=\"btns\">'+startFloors(k)")
rep("<br>只能選第一層，或是已經到過的樓層。</div>'","<br>'+(dg==='hy'?'每打倒一位守門首領（第 10、20…層），下一座城鎮的第一層就能直接進入。':'只能選第一層，或是已經到過的樓層。')+'</div>'")
# 入口小房間：百層迷宮顯示城鎮
rep("function springMenu(){var h='<h3>⬛ 入口小房間（'+FL[G.f].n+'）</h3><div class=\"mut\">'",
    "function springMenu(){var h='<h3>⬛ 入口小房間（'+FL[G.f].n+'）</h3>'+(FL[G.f].dg==='hy'?'<figure class=\"s-pic\"><img src=\"'+IMG_BASE+'loc/isk_loc_b'+(FL[G.f].band+1)+'.webp\" alt=\"\" onerror=\"this.parentNode.remove()\"></figure>':'')+'<div class=\"mut\">'")
# 等級上限
rep("while(u.xp>=xpNeed(u.lv)){u.xp-=xpNeed(u.lv);u.lv++}\n  var jx","while(u.lv<D.LV_MAX&&u.xp>=xpNeed(u.lv)){u.xp-=xpNeed(u.lv);u.lv++}if(u.lv>=D.LV_MAX)u.xp=0;\n  var jx")
rep("function lvUp(u,x){u.xp=(u.xp||0)+x;var l0=u.lv;while(u.xp>=xpNeed(u.lv)){u.xp-=xpNeed(u.lv);u.lv++}",
    "function lvUp(u,x){u.xp=(u.xp||0)+x;var l0=u.lv;while(u.lv<D.LV_MAX&&u.xp>=xpNeed(u.lv)){u.xp-=xpNeed(u.lv);u.lv++}if(u.lv>=D.LV_MAX)u.xp=0;")
rep("cheat:function(){rkCheat();G.pts+=500;G.lv++;","cheat:function(){rkCheat();G.pts+=500;if(G.lv<D.LV_MAX)G.lv++;")
# 稱號：狀態頁、送給 AI
rep("<div class=\"row\"><span>性別</span>","'+(saintOk()?'<div class=\"row\"><span>稱號</span><b>✨ '+D.SAINT+'</b></div>':'')+'<div class=\"row\"><span>性別</span>")
rep("'性別':G.sex||'未設定',","'性別':G.sex||'未設定','稱號':saintOk()?D.SAINT:'','百層迷宮':G.hyOpen?'已開放':'未開放',")
rep("qOpen:qOpen,questHtml:questHtml,","qOpen:qOpen,questHtml:questHtml,hyOpen:hyOpen,hyIdx:hyIdx,lvUp:lvUp,saintOk:saintOk,keeperIdx:keeperIdx,startFloors:startFloors,locOk:locOk,")
io.open(p,'w',encoding='utf-8').write(s)
print('ok')
