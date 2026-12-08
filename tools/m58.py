# m58: NPC 位置／計畫保鮮（a 說話者自動更新位置、b 計畫過期、c 規則）＋ d 主線進度
import io
p='index.html';s=io.open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:70],s.count(a));s=s.replace(a,b)
# b: 記下計畫是哪天訂的；過期不送
rep("""if(ev.plan!=null&&String(ev.plan).trim())o.plan=cut(ev.plan,30);""","""if(ev.plan!=null&&String(ev.plan).trim()){o.plan=cut(ev.plan,30);o.pday=G.day}""")
rep("""return n+'＠'+(o.where||'不明')+(o.plan?'；'+o.plan:'')})}""","""return n+'＠'+(o.where||'不明')+(o.plan&&planLive(o)?'；'+o.plan:'')})}
function planLive(o){return G.day-((o.pday||o.day||G.day)|0)<=D.NPC_PLAN_DAYS}
// a: AI 回覆裡開口說話的已知人物，位置改成玩家目前所在地
function npcHere(raw){if(G.in||!raw)return[];var sp={};String(raw).replace(/【([^】\\s]{1,12})】\\s*[「『]/g,function(_,n){sp[n]=1});var here=LOC[G.loc],out=[];if(!here)return out;
 Object.keys(G.lore.npc).forEach(function(n){var o=G.lore.npc[n];if(o.gone||person(n))return;var hit=sp[n]||(o.alias||[]).some(function(a){return a.length>=2&&sp[a]});if(!hit||o.where===here)return;o.where=here;o.t=++G.lseq;out.push(n)});return out}""")
rep("""  G.ls=d.id;ST.miss=findMiss(String(d.raw||''));persist()}""","""  npcHere(String(d.raw||''));G.ls=d.id;ST.miss=findMiss(String(d.raw||''));persist()}""")
# c: 規則
rep("""他們不在玩家眼前時照這個自己行動。""","""他們不在玩家眼前時照這個自己行動；有人離開玩家眼前、換了地方或改變打算時，要再輸出一次他的 npc，寫上新的 where 和 plan。""")
# d: 主線進度
rep("""var mv=G.memOff?[]:npcMoves().map(zwk);""","""o['主線進度（揭露不可超過這一步）']=zwk(plotStage());var mv=G.memOff?[]:npcMoves().map(zwk);""")
rep("""function tailFor(){""","""function plotStage(){var I=person('伊瑟琳'),b=I?(I.bond|0):-1;
 if(b>=1)return D.PLOT[3];if(I&&G.base)return D.PLOT[2];if(G.guard[4])return D.PLOT[1];return D.PLOT[0]}
function tailFor(){""")
rep("window.__t={offerSkill:offerSkill,","window.__t={npcHere:npcHere,npcMoves:npcMoves,plotStage:plotStage,offerSkill:offerSkill,")
io.open(p,'w',encoding='utf-8').write(s)
d=io.open('data.js',encoding='utf-8').read()
a="D.NPC_MOVE_MAX=8;"
assert d.count(a)==1
d=d.replace(a,a+"""
D.NPC_PLAN_DAYS=3; // 人物的「打算」超過幾天沒更新就不再送給 AI（位置照送）
D.PLOT=[ // 主線進度：每回合送給 AI，揭露不可超過這一步
 '只給零碎異狀（迷宮變深、夜裡地鳴、井水變淺、老人說的舊事）；不要讓任何人說出迷宮會吞掉小鎮、珀蘭的來歷或神殿知情',
 '異狀可以更明顯（地鳴變多、迷宮長出新的岔路），但真相仍不說；伊瑟琳還沒加入前，沒有人知道全貌',
 '伊瑟琳夜裡會抄一份樓層紀錄，可以被撞見，但她不肯說紀錄是什麼；其他人仍不知道真相',
 '伊瑟琳可以說出紀錄是歷代被迷宮吞掉的城鎮名單、最後一行是灰榆；大神殿與蜜絲緹僱主的關係，要等蜜絲緹的個人線推進才浮現'];""")
assert d.count("D.VER='0.8.1';")==1
d=d.replace("D.VER='0.8.1';","D.VER='0.8.2';")
io.open('data.js','w',encoding='utf-8').write(d)
print('ok')
