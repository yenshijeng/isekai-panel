# M4-11 參考修仙大世界：人物動向、離場、關係、陌生人用外貌稱呼、只記自己得失、送書轉技能、全形標點
import sys, io
P='index.html'; s=io.open(P,encoding='utf-8').read()
DP='data.js'; d=io.open(DP,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    if s.count(a)!=cnt: sys.exit('找不到或不唯一：'+a[:60]+' ×'+str(s.count(a)))
    s=s.replace(a,b)

# data
a="D.NPC_ALIAS_MAX=3;"
if d.count(a)!=1: sys.exit('data anchor')
d=d.replace(a,"D.NPC_MOVE_MAX=8; // 人物動向：每回合送給 AI 最近更新的幾位人物（位置＋打算，玩家看不到）\nD.NPC_REL=['陌生','友好','信任','冷淡','敵對'];\nD.NPC_REL_COL={'陌生':'#8a8f98','友好':'#7fb27f','信任':'#d9b45a','冷淡':'#7f9cb2','敵對':'#c96a5a'};\n"+a)

# 1 2 5 npc 事件欄位
rep('"age":"青年|中年|老年"}（alias、race、sex、age 可省略；有寫手帳才配得到對的頭像）',
    '"age":"青年|中年|老年","rel":"陌生|友好|信任|冷淡|敵對（對主角的態度）","plan":"接下來打算做什麼（一句）","gone":"死亡或永久離開時才寫，寫原因"}（alias、race、sex、age、rel、plan、gone 可省略；race、sex、age 有寫手帳才配得到對的頭像；人物換地方、改變打算或態度時，再輸出一次同名 npc 更新 where、plan、rel）')
rep("o.who=cut(ev.who||ev.role||o.who,24);o.where=cut(ev.where||o.where,20);genSet(o,ev,n);",
    "o.who=cut(ev.who||ev.role||o.who,24);o.where=cut(ev.where||o.where,20);if(ev.plan!=null&&String(ev.plan).trim())o.plan=cut(ev.plan,30);var rl=npcRel(ev.rel);if(rl)o.rel=rl;var wasGone=o.gone;if(ev.gone&&String(ev.gone).trim()){o.gone=cut(ev.gone,20);o.plan=''}genSet(o,ev,n);")
rep("lruTrim(G.lore.npc,D.LORE_NPC);return isNew?'人物誌：'+n:null}",
    "lruTrim(G.lore.npc,D.LORE_NPC);return isNew?'人物誌：'+n+(o.gone?'（已離場）':''):(o.gone&&!wasGone?'人物誌：'+n+' 離場（'+o.gone+'）':null)}\n"
    "function npcRel(v){v=String(v||'');if(!v)return'';if(D.NPC_REL.indexOf(v)>=0)return v;if(/敵|仇|恨/.test(v))return'敵對';if(/冷|戒|疑|厭/.test(v))return'冷淡';if(/信|親|摯|敬/.test(v))return'信任';if(/友|善|好|熟/.test(v))return'友好';if(/陌|生疏|初/.test(v))return'陌生';return''}\n"
    "function npcMoves(){return Object.keys(G.lore.npc).filter(function(n){var o=G.lore.npc[n];return !o.gone&&!person(n)&&(o.where||o.plan)}).sort(function(a,b){return(G.lore.npc[b].t|0)-(G.lore.npc[a].t|0)}).slice(0,D.NPC_MOVE_MAX).map(function(n){var o=G.lore.npc[n];return n+'＠'+(o.where||'不明')+(o.plan?'；'+o.plan:'')})}")
# 人物動向送給 AI
rep("if(G.notes.length)o['新事件']=G.notes.slice();if(G.dead)o['狀態']='全隊覆沒，本局結束';return o}",
    "var mv=G.memOff?[]:npcMoves().map(zwk);if(mv.length)o['人物動向（不在場時照這個自己行動）']=mv;if(G.notes.length)o['新事件']=G.notes.slice();if(G.dead)o['狀態']='全隊覆沒，本局結束';return o}")
# 記憶補強的人物資料帶關係與離場
rep("l:n+'｜'+[x.who,x.where,x.alias&&x.alias.length?'又稱'+x.alias.join('、'):''].filter(Boolean).join('｜'),t:x.t|0})});",
    "l:(x.gone?'✝':'')+n+'｜'+[x.who,x.gone?'已離場：'+x.gone:x.where,x.rel&&x.rel!=='陌生'?'對主角'+x.rel:'',x.alias&&x.alias.length?'又稱'+x.alias.join('、'):''].filter(Boolean).join('｜'),t:x.t|0})});")
# 人物誌顯示
rep("object-fit:cover\">'+esc(n)+'</span><span class=\"mut\">'+esc([o.who,o.where,o.alias&&o.alias.length?'又稱'+o.alias.join('、'):''].filter(Boolean).join('｜'))+'</span></div>'",
    "object-fit:cover'+(o.gone?';filter:grayscale(1);opacity:.6':'')+'\">'+(o.gone?'✝ ':'')+esc(n)+(o.rel?' <small style=\"color:'+(D.NPC_REL_COL[o.rel]||'#8a8f98')+'\">'+esc(o.rel)+'</small>':'')+'</span><span class=\"mut\">'+esc([o.who,o.gone?'已離場：'+o.gone:o.where,o.plan?'打算：'+o.plan:'',o.alias&&o.alias.length?'又稱'+o.alias.join('、'):''].filter(Boolean).join('｜'))+'</span></div>'")

# 3 4 提醒文字
rep("資料裡的「人物誌」「見聞」「記下的魔物」「隨身物品」「自創技能」是之前出現過的，請沿用，不要改設定。';",
    "資料裡的「人物誌」「見聞」「記下的魔物」「隨身物品」「自創技能」是之前出現過的，請沿用，不要改設定。還不知道名字的人，對白用外貌稱呼（例如【灰袍男子】），不要替他取名，也先不要宣告 npc；他自報姓名或被人叫出名字時才宣告。標 ✝ 的人已經離場，不要再讓他出現。「人物動向」是不在場人物的位置和打算，他們不在玩家眼前時照這個自己行動。points 和 gift 只記主角與隊伍自己的得失，別人之間的買賣、送禮不要輸出。';")

# 6 送技能書轉成技能
rep("case'gift':{var k=String(ev.item||''),nn=clamp(parseInt(ev.n,10)||1,1,2);if(!ev.kind&&(k==='potion'||k==='fire')){G.items[k]+=nn;return itemName(k)+'×'+nn}return offerGift(ev)}",
    "case'gift':{var k=String(ev.item||''),nn=clamp(parseInt(ev.n,10)||1,1,2);if(!ev.kind&&(k==='potion'||k==='fire')){G.items[k]+=nn;return itemName(k)+'×'+nn}var gsk=giftSkill(ev);if(gsk)return offerSkill(gsk);return offerGift(ev)}")
rep("function offerGift(ev){",
    "function giftSkill(ev){var n=String(ev.name||'').trim(),k=String(ev.kind||'');if(/武器|防具|飾品|回復藥|解毒藥|卡片|納爾/.test(k))return null;\n"
    " var m=/^《([^》]{2,12})》$/.exec(n)||/^(.{2,12}?)(?:的)?(?:秘笈|秘傳書|秘傳|技能書|劍譜|心法|奧義書|魔導書)$/.exec(n);if(!m)return null;\n"
    " return{type:'skill',name:m[1].trim(),who:ev.to||ev.who||'主角',note:'從「'+n+'」學到'+(/魔導書/.test(n)?'的魔法':''),kind:/魔導書/.test(n)?'魔法':undefined}}\n"
    "function offerGift(ev){")

# 3 陌生人外貌稱呼也配通用頭像（面板劇情頁）
rep("var f=faceOf(m[1]);if(!f){var gm=genMap()[m[1].replace(/\\u200b/g,'')];if(!gm)return '';",
    "var f=faceOf(m[1]);if(!f){var nm0=m[1].replace(/\\u200b/g,''),gm=genMap()[nm0];if(!gm)gm=faceGuess(nm0);if(!gm)return '';")
rep("function faceD(t){",
    "function faceGuess(n){if(!n||n===G.name||/旁白|系統|系统|眾人|众人|大家/.test(n))return'';var sx=genSex(n);if(!sx)return'';return genCode({race:genRace(n)||'hum',sex:sx,age:genAge(n)||'m'})}\nfunction faceD(t){")

# 8 劇情頁全形標點
rep("ST.blocks=(d.blocks||[]).map(function(b){if(b.k!=='btn')return b;",
    "ST.blocks=(d.blocks||[]).map(function(b){if(b.k!=='btn')return fwB(b);")
rep("function storyPush(d){",
    "var FW_CJK='[\\u3400-\\u9fff\\u3000-\\u303f\\uff00-\\uffef]',FW_RX=new RegExp('('+FW_CJK+')\\\\s*([,?!:;])|([,?!:;])\\\\s*(?='+FW_CJK+')','g'),FW_MAP={',':'，','?':'？','!':'！',':':'：',';':'；'};\n"
    "function fw(x){return String(x).replace(FW_RX,function(m0,a,p1,p2){return a?a+FW_MAP[p1]:FW_MAP[p2]})}\n"
    "function fwB(b){var c={};for(var k in b)c[k]=(k==='t'||k==='h')&&typeof b[k]==='string'?fw(b[k]):b[k];return c}\n"
    "function storyPush(d){")
# test hooks
rep("goalNow:goalNow,","goalNow:goalNow,npcMoves:npcMoves,npcRel:npcRel,giftSkill:giftSkill,faceGuess:faceGuess,fw:fw,loreHtml:loreHtml,tailRaw:tailRaw,nwSpec:nwSpec,")
io.open(P,'w',encoding='utf-8').write(s); io.open(DP,'w',encoding='utf-8').write(d); print('m51 ok')
