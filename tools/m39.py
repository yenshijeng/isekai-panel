# M4 實測修正：ally 事件沒有實際變化時不報錯；時空列地點別名補強
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,('anchor',a[:60],s.count(a))
    s=s.replace(a,b)
rep("if(ev.story!=null){var sn=parseInt(ev.story,10);",
    "if(ev.story!=null&&parseInt(ev.story,10)>=1){var sn=parseInt(ev.story,10);")
rep("return a.name+'：'+(out.join('、')||'已更新')}",
    "return out.length?a.name+'：'+out.join('、'):null}")
open(dst,'w',encoding='utf-8').write(s)
s=open(dst,encoding='utf-8').read()
def rep2(a,b):
    global s
    assert s.count(a)==1,('anchor',a[:60],s.count(a))
    s=s.replace(a,b)
# tail：地點、go、狀態欄、入口
rep2("t+='現在在地面「'+LOC[G.loc]+'」，只寫地面的劇情。",
 "t+='現在在地面「'+LOC[G.loc]+'」，只寫地面的劇情。時空列的地點只用手帳的地點名稱；劇情換地點時，isk 區塊要輸出 go 事件，place 用代碼（'+Object.keys(LOC).map(function(k){return k+'＝'+LOC[k]}).join('、')+'）。狀態欄只寫在場、隊伍、今天、線索四行，不寫數字。';if(gateDg())t+='玩家現在就在迷宮入口：正文停在黑牆前，行動按鈕不可以是走進黑牆或進入迷宮，最後一段寫「📒 準備好了就在探索手帳按「進入迷宮」。」';t+='")
# 劇情頁：在入口時，按鈕或輸入是「走進黑牆」就改成手帳的進入迷宮
rep2("if(!G.in&&G.started&&!G.dead&&text.length<=16&&DESC.test(text)){",
 "if(!G.in&&G.started&&!G.dead&&gateDg()&&ENTER(text)){ACT.enterAsk();return}\n if(!G.in&&G.started&&!G.dead&&text.length<=16&&DESC.test(text)){")
rep2("var DESC=/^",
 "function ENTER(t){t=String(t||'');if(t.length>40||/[？?]|問/.test(t))return false;return (/(黑牆|迷宮|牆裡|裡面)/.test(t)&&/(進去|進入|走進|踏進|按上|穿過|跨進|鑽進|下去)/.test(t))||/(然後|就|一起)?(進去|進入)[。！!]?$/.test(t)}\nvar DESC=/^")
open(dst,'w',encoding='utf-8').write(s)
s=open(dst,encoding='utf-8').read()
a="keys:0,ua:0,ud:0,loc:'inn',"
assert s.count(a)==1
s=s.replace(a,"keys:0,ua:0,ud:0,loc:'smith',")  # 開場白就在殘火工坊
open(dst,'w',encoding='utf-8').write(s)
s=open(dst,encoding='utf-8').read()
a="if(!d.busy&&G.started&&!G.in&&!BT&&G.ls!==d.id){var st0=null;"
assert s.count(a)==1
s=s.replace(a,"if(!d.busy&&G.started&&!G.in&&!BT&&G.ls!==d.id){var st0=null,hasGo=/\"type\"\\s*:\\s*\"go\"/.test(String(d.raw||''));")
a2="  if(st0){var AL=D.LOC_ALIAS,hit=null,hl=0;"
assert s.count(a2)==1
s=s.replace(a2,"  if(st0&&!hasGo){var AL=D.LOC_ALIAS,hit=null,hl=0;")  # 這則有 go 事件就以事件為準
open(dst,'w',encoding='utf-8').write(s)
s=open(dst,encoding='utf-8').read()
a="t+='【新東西】可以自由創造新的人物、地點、物品、魔物與同伴，但出現時要在 ```isk 區塊宣告，手帳才記得住："
assert s.count(a)==1
s=s.replace(a,"t+='【新東西】可以自由創造新的人物、地點、物品、魔物與同伴，但出現時要在 ```isk 區塊宣告，手帳才記得住（這一回合正文裡第一次出現的有名字的人、委託或傳聞、交到玩家手上的東西，每一樣都要宣告）：")
open(dst,'w',encoding='utf-8').write(s)
s=open(dst,encoding='utf-8').read()
def rep3(a,b):
    global s
    assert s.count(a)==1,('anchor',a[:60],s.count(a))
    s=s.replace(a,b)
# 送出戰鬥結果／探索紀錄時記下，下一則 AI 回覆若再扣血或重複加同一筆納爾就略過
rep3("function sendOut(text){ST.evs=[];",
 "function sendOut(text){var mr=/^【(戰鬥結果|探索紀錄)】/.test(String(text||''));if(mr){var mp=String(text).match(/納爾\\s*\\+\\s*(\\d+)/);G.postRes={pts:mp?parseInt(mp[1],10):-1}}else G.postRes=null;ST.evs=[];")
rep3(" ST.evs=[];ST.res='';ST.go=null;ST.busy=true;persist();post({t:'fill',text:text,send:true,keep:true});",
 " G.postRes=null;ST.evs=[];ST.res='';ST.go=null;ST.busy=true;persist();post({t:'fill',text:text,send:true,keep:true});")
rep3(" evs.forEach(function(ev){try{var r=apply(ev);",
 " var PR=G.postRes;if(PR)evs=evs.filter(function(ev){var t=ev&&ev.type,n=parseInt(ev&&ev.n,10);if(t==='hp'&&n<0){bad.push('略過重複的扣血（戰鬥傷害已在手帳算過）');return false}if(t==='points'&&n===PR.pts&&n>0){bad.push('略過重複的納爾（戰利品已入帳）');PR.pts=-1;return false}return true});G.postRes=null;\n evs.forEach(function(ev){try{var r=apply(ev);")
open(dst,'w',encoding='utf-8').write(s)
s=open(dst,encoding='utf-8').read()
a="t+='如果是【戰鬥結果】：只寫戰後，不重演、不改結果。';"
assert s.count(a)==1
s=s.replace(a,"t+='如果是【戰鬥結果】：只寫戰後，不重演、不改結果。【戰鬥結果】【探索紀錄】裡的經驗、納爾、生命、道具都已經入帳，不要再用 points、hp、gift 重複加減；只有委託人另外付的報酬才用 points，金額不要照抄戰利品。';")
open(dst,'w',encoding='utf-8').write(s)
s=open(dst,encoding='utf-8').read()
a=" var rc=recruitable();if(rc.length)o['可以招募（還沒加入）']=rc.map(function(n){return n+'：'+D.RECRUIT[n].d});"
assert s.count(a)==1
s=s.replace(a,a+"\n var um=Object.keys(D.RECRUIT).filter(function(n){return !person(n)&&rc.indexOf(n)<0});if(um.length)o['還沒遇到的同伴（照初遇條件登場，不要提前安排在別處）']=um.map(function(n){return n+'：'+D.RECRUIT[n].d});")
open(dst,'w',encoding='utf-8').write(s)
s=open(dst,encoding='utf-8').read()
a="招募：只有「可以招募」清單裡的人能用 ally_join 加入，其他人可以出場但不會加入。"
assert s.count(a)==1
s=s.replace(a,"招募：只有「可以招募」清單裡的人能用 ally_join 加入。「還沒遇到的同伴」清單裡的人，這次不能出場、也不能被別人提起；劇情需要新面孔或應徵的隊友時，自己創造新角色。")
open(dst,'w',encoding='utf-8').write(s)
s=open(dst,encoding='utf-8').read()
s=s.replace("先取得據點並蓋她的個人房","先取得據點並蓋個人房")
open(dst,'w',encoding='utf-8').write(s)
s=open(dst,encoding='utf-8').read()
def rep4(a,b):
    global s
    assert s.count(a)==1,('anchor',a[:60],s.count(a))
    s=s.replace(a,b)
# 玩家在手帳按地點：下一則 AI 回覆不再用時空列改位置（AI 常從出發地寫起），並立刻重畫
rep4("goLoc:function(k){if(ST.busy||!LOC[k])return;G.loc=k;persist();storySay('我前往'+LOC[k]+'。')},",
     "goLoc:function(k){if(ST.busy||!LOC[k])return;G.loc=k;G.pmove=k;persist();storySay('我前往'+LOC[k]+'。');render()},")
rep4("hasGo=/\"type\"\\s*:\\s*\"go\"/.test(String(d.raw||''));",
     "hasGo=/\"type\"\\s*:\\s*\"go\"/.test(String(d.raw||''))||!!G.pmove;G.pmove=null;")
open(dst,'w',encoding='utf-8').write(s)
s=open(dst,encoding='utf-8').read()
def rep5(a,b):
    global s
    assert s.count(a)==1,('anchor',a[:60],s.count(a))
    s=s.replace(a,b)
# 真站：AI 回覆最後一次內容變動時還在「生成中」，之後只送 busy 結束、不再送 story，
# 所以時空列換位置一直沒跑。改成 busy 結束時，用最後一則 story 補跑一次。
rep5("ST.id=d.id;ST.busy=!!d.busy;\n if(!d.busy&&G.started",
     "ST.id=d.id;ST.busy=!!d.busy;ST.lastD=d;\n if(!d.busy&&G.started")
rep5("else if(d.t==='busy'){ST.busy=!!d.on;",
     "else if(d.t==='busy'){ST.busy=!!d.on;if(!d.on&&ST.lastD&&ST.lastD.busy&&ST.lastD.id===ST.id){storyPush(Object.assign({},ST.lastD,{busy:false}));return}")
open(dst,'w',encoding='utf-8').write(s)
