# m73: 委託系統（規範）。AI 用 quest／quest_done／quest_fail 宣告，手帳記錄、數擊倒數、發報酬
import io
p='index.html';s=io.open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:70],s.count(a));s=s.replace(a,b)
QF=r"""/* ===== 委託 ===== */
function qList(){G.quests=G.quests||[];return G.quests}
function qOpen(){return qList().filter(function(q){return q.st==='open'})}
function qFind(n){n=cut(n,24);return qOpen().filter(function(q){return q.name===n})[0]||qOpen().filter(function(q){return n&&(q.name.indexOf(n)>=0||n.indexOf(q.name)>=0)})[0]}
function qHit(q,foe){if(!q.target)return false;var b=spOf(foe);return foe.indexOf(q.target)>=0||q.target.indexOf(b)>=0||b.indexOf(q.target)>=0}
function qKills(k){qOpen().forEach(function(q){if(!q.target||q.got>=q.n)return;Object.keys(k).forEach(function(nm){if(qHit(q,nm))q.got=Math.min(q.n,(q.got|0)+k[nm])});if(q.got>=q.n&&!q.ready){q.ready=1;note('委託「'+q.name+'」的目標已經達成（'+q.target+' ×'+q.n+'），回去交付時輸出 quest_done。')}})}
function qReady(q){return !q.target||(q.got|0)>=q.n}
function qAdd(ev){var name=cut(ev.name,24);if(!name)throw new Error('委託沒有名字');if(qFind(name))return'';
 if(qOpen().length>=D.QUEST_MAX){note('委託「'+name+'」沒有記下：同時最多 '+D.QUEST_MAX+' 個進行中的委託，請先完成或放棄其他委託。');throw new Error('進行中的委託已滿 '+D.QUEST_MAX+' 個')}
 var raw=Math.max(0,parseInt(ev.reward,10)||0),cap=rewardCap(),rw=Math.min(raw,cap),tg=cut(ev.target,10),n=tg?clamp(parseInt(ev.n,10)||1,1,D.QUEST_KILL_MAX):0;
 var q={name:name,from:cut(ev.from,12),goal:cut(ev.goal,40),kind:cut(ev.kind,4)||'其他',target:tg,n:n,got:0,reward:rw,st:'open',day:G.day};qList().unshift(q);
 if(raw>cap)note('委託「'+name+'」的報酬寫了 '+raw+'，超過上限，記成 '+rw+' 納爾。交付時照這個數字寫。');
 while(qList().length>D.QUEST_KEEP)qList().pop();return'接下委託「'+name+'」'+(rw?'（報酬 '+rw+' 納爾）':'')}
function qDone(ev){var q=qFind(ev.name);if(!q)throw new Error('沒有進行中的委託「'+cut(ev.name,24)+'」');
 if(!qReady(q)){note('委託「'+q.name+'」還沒達成：'+q.target+' '+(q.got|0)+'/'+q.n+'。還不能交付，不要寫成已經完成。');throw new Error('委託「'+q.name+'」還沒達成（'+(q.got|0)+'/'+q.n+'）')}
 q.st='done';q.dday=G.day;G.pts+=q.reward;return'完成委託「'+q.name+'」'+(q.reward?'，報酬 +'+q.reward+' 納爾':'')}
function qFail(ev){var q=qFind(ev.name);if(!q)throw new Error('沒有進行中的委託「'+cut(ev.name,24)+'」');q.st='fail';q.why=cut(ev.why,30);q.dday=G.day;return'委託「'+q.name+'」失敗或放棄'}
function qLine(q){return q.name+'｜委託人：'+(q.from||'不明')+'｜'+(q.goal||'')+(q.target?'｜進度 '+(q.got|0)+'/'+q.n+(qReady(q)?'（已達成，可以交付）':''):'')+'｜報酬 '+q.reward+' 納爾'}
function questHtml(){var o=qOpen(),dn=qList().filter(function(q){return q.st!=='open'}).slice(0,3);if(!o.length&&!dn.length)return'';
 var h='<h3>📜 委託</h3><div class="card">';if(!o.length)h+='<div class="mut">目前沒有進行中的委託。</div>';
 o.forEach(function(q){h+='<div style="padding:6px 0;border-top:1px solid var(--line)"><b>'+esc(q.name)+'</b><span class="tag">'+esc(q.kind)+'</span><div class="mut">'+esc(q.from||'')+(q.goal?'｜'+esc(q.goal):'')+'</div><div class="row"><span>'+(q.target?esc(q.target)+' '+(q.got|0)+'/'+q.n+(qReady(q)?' ✔':''):'交付後完成')+'</span><span>報酬 '+q.reward+' 納爾</span></div></div>'});
 if(dn.length)h+='<div class="mut" style="margin-top:6px">最近：'+dn.map(function(q){return esc(q.name)+(q.st==='done'?'（完成）':'（失敗）')}).join('、')+'</div>';return h+'</div>'}
function statHtml(){"""
rep("function statHtml(){",QF)
rep(" h+='<h3>道具</h3><div class=\"card\">';var any=0;"," h+=questHtml();\n h+='<h3>道具</h3><div class=\"card\">';var any=0;")
rep(" case'npc':return addNpc(ev);"," case'npc':return addNpc(ev);\n case'quest':return qAdd(ev);\n case'quest_done':return qDone(ev);\n case'quest_fail':return qFail(ev);")
# 納爾事件寫成委託報酬：不收，請用 quest_done
rep("  if(/賣|售|收購|買|出價|成交/.test(why)){",
    "  if(raw>0&&/委託|懸賞|任務/.test(why)){var qq=qOpen()[0];note('上一回合用納爾事件給了委託報酬（'+cut(why,20)+'，'+raw+'），沒有入帳：委託要先用 quest 記下，完成時輸出 quest_done，手帳才會發報酬。'+(qq?'進行中的委託有：'+qOpen().map(function(q){return'「'+q.name+'」'}).join('、')+'。':'')+'請照手帳資料的納爾寫，並在劇情裡圓回來。');throw new Error('委託報酬要用 quest_done，沒有入帳')}\n"
    "  if(/賣|售|收購|買|出價|成交/.test(why)){")
# 擊倒數
rep("BT.foes.forEach(function(f){xp+=f.tr.xp;pts+=f.tr.pts;k[f.name]=(k[f.name]||0)+1});pts=Math.round(pts*advMul());",
    "BT.foes.forEach(function(f){xp+=f.tr.xp;pts+=f.tr.pts;k[f.name]=(k[f.name]||0)+1});pts=Math.round(pts*advMul());qKills(k);")
# 每回合送給 AI
rep(" o['委託報酬、賞金']='一次最多 '+rewardCap()+' 納爾（打通更深的樓層會提高）；大筆的分次給或改給物品。收購素材、賣卡片不是委託，不用納爾事件';",
    " o['委託報酬上限']='一次最多 '+rewardCap()+' 納爾（打通更深的樓層會提高）';var qo=qOpen();o['進行中的委託']=qo.length?qo.map(qLine):'無';")
# 規範：放進每回合的規則與事件格式
rep(" t+='招募：只有「可以招募」清單裡的人能用 ally_join 加入。",
    " t+='【委託】委託、懸賞、任務一律這樣處理：玩家答應接下時才輸出 quest（還在談、還沒答應就不要輸出）；討伐類寫 target（魔物名）與 n（數量），手帳會自己數玩家打倒的數量；報酬不超過「委託報酬上限」，大筆的分次給或改給物品。玩家回去交付、委託真正完成時輸出 quest_done，手帳才發報酬，不要另外用納爾事件給報酬；討伐類要等手帳顯示「已達成」才能交付。失敗、放棄或過期輸出 quest_fail。同時最多 '+D.QUEST_MAX+' 個進行中的委託。收購素材、賣卡片、還債都不是委託。';\n"
    " t+='招募：只有「可以招募」清單裡的人能用 ally_join 加入。")
rep("（玩家確認才學會，威力由手帳換算，正文不要寫數值；和職業技能同名的不收）'}",
    "（玩家確認才學會，威力由手帳換算，正文不要寫數值；和職業技能同名的不收）；接下委託 {\"type\":\"quest\",\"name\":\"委託名\",\"from\":\"委託人\",\"goal\":\"要做什麼（一句）\",\"kind\":\"討伐|採集|護送|調查|其他\",\"target\":\"魔物名（討伐才寫）\",\"n\":數量,\"reward\":報酬納爾}；完成委託 {\"type\":\"quest_done\",\"name\":\"委託名\"}；委託失敗或放棄 {\"type\":\"quest_fail\",\"name\":\"委託名\",\"why\":\"原因\"}'}")
rep("var REP_OK=['npc','lore','gift','monster','ally_join','skill'];","var REP_OK=['npc','lore','gift','monster','ally_join','skill','quest'];")
rep("function fixSave(){","function fixSave(){G.quests=G.quests||[];")
rep("tryBak:tryBak,sj:sj,","tryBak:tryBak,sj:sj,qOpen:qOpen,questHtml:questHtml,")
io.open(p,'w',encoding='utf-8').write(s)
d=io.open('data.js',encoding='utf-8').read()
def drep(a,b):
    global d
    assert d.count(a)==1,a;d=d.replace(a,b)
drep("D.REWARD_BASE=150;","D.QUEST_MAX=5; D.QUEST_KEEP=20; D.QUEST_KILL_MAX=30;   // 委託：同時進行最多幾個、清單保留幾筆、討伐數量上限\nD.REWARD_BASE=150;")
drep("D.VER='0.9.11';","D.VER='0.9.12';")
io.open('data.js','w',encoding='utf-8').write(d)
print('ok')
