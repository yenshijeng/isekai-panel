#!/usr/bin/env python3
# M3-7：收下 AI 自己編的人物、物品、魔物、同伴（不再回絕），另加手動「記進手帳」
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
def rep(a, b):
    global s
    n = s.count(a)
    assert n == 1, ('找不到或不唯一(%d)：' % n) + a[:90]
    s = s.replace(a, b)

# --- 存檔欄位 ---
rep("G.conv=G.conv||'';G.turns=G.turns|0;", "G.conv=G.conv||'';G.turns=G.turns|0;G.lore=G.lore||{npc:{},misc:{}};G.lore.npc=G.lore.npc||{};G.lore.misc=G.lore.misc||{};G.keep=G.keep||[];G.offers=G.offers||[];G.variants=G.variants||{};G.guests=G.guests||{};G.oid=G.oid|0;G.lseq=G.lseq|0;Object.keys(G.guests).forEach(regGuest);")

# --- 魔物：變種沿用原種數值；地面戰鬥的等級跟著進度 ---
rep("function enemyStat(k,f){var s=1+D.SCALE*(lvOf(f)-1),b=BOSS[k],t,e;", "function enemyStat(k,f,lv){var s=1+D.SCALE*((lv||lvOf(f))-1),b=BOSS[k],t,e;")
rep(" e=EN[k];var elite=false;\n if(!e){", " e=EN[k];var elite=false,vr=G.variants&&G.variants[k];if(!e&&vr&&EN[vr.like]){e=EN[vr.like];elite=!!vr.strong}\n if(!e){")
rep("var foes=c.foes.map(function(k,i){var t=enemyStat(k,c.ctx==='dg'?G.f:0);", "var foes=c.foes.map(function(k,i){var t=enemyStat(k,c.ctx==='dg'?G.f:0,c.ctx==='dg'?0:c.lv);")
rep("G.battle={pending:true,type:cfg.type,id:cfg.id||null,foes:cfg.foes.slice(),ctx:cfg.ctx,", "G.battle={pending:true,type:cfg.type,id:cfg.id||null,foes:cfg.foes.slice(),ctx:cfg.ctx,lv:cfg.lv||0,")
rep("function spOf(n){return BOSS[n]?BOSS[n].base:n}", "function spOf(n){var b=BOSS[n]?BOSS[n].base:n;return(G.variants&&G.variants[b]&&G.variants[b].like)||b}")
rep("var sp=BOSS[f.name]?BOSS[f.name].base:f.name;if(!D.CARD[sp])return;", "var sp=spOf(f.name);if(!D.CARD[sp])return;")

# --- AI 事件：送物品、新魔物、新人物、新同伴 ---
rep(" case'gift':{var k=String(ev.item||''),nn=clamp(parseInt(ev.n,10)||1,1,2);if(k==='potion'||k==='fire'){G.items[k]+=nn;return itemName(k)+'×'+nn}throw new Error('不能給這個道具')}",
    " case'gift':{var k=String(ev.item||''),nn=clamp(parseInt(ev.n,10)||1,1,2);if(!ev.kind&&(k==='potion'||k==='fire')){G.items[k]+=nn;return itemName(k)+'×'+nn}return offerGift(ev)}\n case'npc':return addNpc(ev);\n case'lore':return addLore(ev);\n case'monster':{var vn=addVariant(ev);return vn?'記下魔物：'+vn:null}")
rep("case'ally_join':{var nm=String(ev.name||'').trim();if(!D.COMP[nm])throw new Error('沒有這位同伴：'+nm);",
    "case'ally_join':{var nm=String(ev.name||'').trim().slice(0,12);if(!nm)throw new Error('沒有名字');if(!D.COMP[nm])return offerGuest(ev);")
rep("case'battle':{if(G.in||G.dead)throw new Error('現在不能開戰');var foes=[];(Array.isArray(ev.enemies)?ev.enemies:[]).forEach(function(e){var k=String(e.k||e.kind||e.name||'地痞'),n=clamp(parseInt(e.n,10)||1,1,4);for(var i=0;i<n&&foes.length<5;i++)foes.push(k)});\n  if(!foes.length)foes=['地痞','地痞'];startBattle({type:'sf',foes:foes,ctx:'sf',",
    "case'battle':{if(G.in||G.dead)throw new Error('現在不能開戰');var foes=[];(Array.isArray(ev.enemies)?ev.enemies:[]).forEach(function(e){if(typeof e==='string')e={name:e};var k=String(e.name||e.k||e.kind||'地痞').slice(0,12),n=clamp(parseInt(e.n,10)||1,1,4);if(!EN[k]&&!BOSS[k])k=addVariant({name:k,like:e.like||e.k||e.kind,strong:e.strong})||'地痞';for(var i=0;i<n&&foes.length<5;i++)foes.push(k)});\n  if(!foes.length)foes=['地痞','地痞'];startBattle({type:'sf',foes:foes,ctx:'sf',lv:sfLevel(ev.lv),")

# --- 新函式 ---
NEW = r"""
// ===== M3-7 收下 AI 編的人物、物品、魔物、同伴 =====
function cut(x,n){return String(x==null?'':x).replace(/[<>]/g,'').trim().slice(0,n)}
function lruTrim(o,max){var ks=Object.keys(o);if(ks.length<=max)return;ks.sort(function(a,b){return(o[a].t|0)-(o[b].t|0)}).slice(0,ks.length-max).forEach(function(k){delete o[k]})}
function addNpc(ev){var n=cut(ev.name,12);if(!n)throw new Error('人物沒有名字');if(D.COMP[n]&&!G.guests[n])return null;var o=G.lore.npc[n]||{first:G.day};
 o.who=cut(ev.who||ev.role||o.who,24);o.where=cut(ev.where||o.where,20);if(ev.note)o.note=cut(ev.note,60);o.day=G.day;o.t=++G.lseq;var isNew=!G.lore.npc[n];G.lore.npc[n]=o;lruTrim(G.lore.npc,D.LORE_NPC);return isNew?'人物誌：'+n:null}
function addLore(ev){var n=cut(ev.name,16);if(!n)throw new Error('沒有名稱');var isNew=!G.lore.misc[n];G.lore.misc[n]={text:cut(ev.text||ev.note,80),day:G.day,t:++G.lseq};lruTrim(G.lore.misc,D.LORE_MISC);return isNew?'見聞：'+n:null}
function guessLike(n,like){like=cut(like,12);if(EN[like]&&!BOSS[like])return like;if(G.variants[like])return G.variants[like].like;
 var hit=Object.keys(EN).sort(function(a,b){return b.length-a.length}).filter(function(x){return n.indexOf(x)>=0||(like&&like.indexOf(x)>=0)})[0];return hit||D.VARIANT_DEFAULT}
function addVariant(ev){var n=cut(ev.name,12);if(!n)return null;if(EN[n]||BOSS[n])return n;var v=G.variants[n]||{first:G.day};v.like=guessLike(n,ev.like||v.like);if(ev.strong!=null)v.strong=!!ev.strong;if(ev.note)v.note=cut(ev.note,60);v.t=++G.lseq;G.variants[n]=v;lruTrim(G.variants,D.LORE_MON);return n}
function sfLevel(lv){var top=Math.max(1,lvOf(deepest())),d=Math.max(1,top-D.SF_LV_GAP);lv=parseInt(lv,10);return lv>0?clamp(lv,1,top+1):d}
var KIND={'武器':'w','防具':'a','飾品':'x','w':'w','a':'a','x':'x','回復藥':'potion','藥':'potion','藥水':'potion','potion':'potion','解毒藥':'antidote','antidote':'antidote','火焰瓶':'fire','fire':'fire','卡片':'card','card':'card','納爾':'money','錢':'money','money':'money','物品':'item','item':'item'};
function giftKind(ev){var k=KIND[cut(ev.kind,6)];if(k)return k;var nm=String(ev.name||ev.item||'');if(/劍|刀|槍|斧|槌|錘|弓|杖|匕首/.test(nm))return'w';if(/甲|盔|袍|盾|衣/.test(nm))return'a';if(/戒|環|項鍊|耳環|護符|手套|墜/.test(nm))return'x';if(/卡片/.test(nm))return'card';if(/解毒/.test(nm))return'antidote';if(/藥/.test(nm))return'potion';if(/納爾|錢|幣/.test(nm))return'money';return'item'}
function giftPlan(ev){var k=giftKind(ev),nm=cut(ev.name||ev.item,12)||'不知名的東西',n=clamp(parseInt(ev.n,10)||1,1,999),p={kind:k,name:nm,from:cut(ev.from,12),note:cut(ev.note,40)};
 if(k==='w'||k==='a'||k==='x'){p.txt=D.GEAR[k].n+'「'+nm+'」（空槽照一般機率）';}
 else if(k==='potion'||k==='antidote'||k==='fire'){p.n=Math.min(n,D.GIFT_ITEM_MAX);p.txt=ITEM[k].n+' ×'+p.n+(n>p.n?'（上限 '+D.GIFT_ITEM_MAX+'）':'')}
 else if(k==='card'){var c=cut(ev.card||'',8);if(!D.CARD[c])c=Object.keys(D.CARD).filter(function(x){return nm.indexOf(x)>=0})[0]||'';if(!D.CARD[c]){var ks=knownSpecies().filter(function(x){return D.CARD[x]});c=ks[Math.floor(Math.random()*ks.length)]||'苔菇'}p.card=c;p.txt=c+'的卡片'}
 else if(k==='money'){var cap=lvOf(deepest())*D.GIFT_PTS_PER_LV;p.n=Math.min(n,cap);p.txt=p.n+' 納爾'+(n>p.n?'（上限 '+cap+'）':'')}
 else p.txt='隨身物品「'+nm+'」（沒有數值，會記在手帳裡）';return p}
function offerGift(ev){var p=giftPlan(ev);p.t='gift';p.id=++G.oid;G.offers.push(p);if(G.offers.length>D.OFFER_MAX)G.offers.shift();tabDot('story');return'收到：'+p.name+'（待你確認）'}
function guestPlan(ev){var role=cut(ev.role,4);if(!D.GUEST_ROLE[role])role=/治|醫|僧|巫|祭/.test(role+(ev.who||''))?'治療':/魔|法|術/.test(role+(ev.who||''))?'魔法':/斥|盜|刺|弓|獵/.test(role+(ev.who||''))?'斥候':'前衛';
 var lvs=members().map(function(u){return u.lv|0}),lv=Math.max(1,Math.round(lvs.reduce(function(a,b){return a+b},0)/lvs.length));
 return{t:'guest',name:cut(ev.name,12),role:role,race:cut(ev.race,6)||'人類',who:cut(ev.who||ev.note,40),lv:lv}}
function offerGuest(ev){var p=guestPlan(ev);if(G.offers.some(function(o){return o.t==='guest'&&o.name===p.name}))return null;p.id=++G.oid;
 p.txt='新同伴「'+p.name+'」｜'+p.race+'・'+p.role+'・Lv.'+p.lv+(p.who?'｜'+p.who:'');G.offers.push(p);if(G.offers.length>D.OFFER_MAX)G.offers.shift();tabDot('story');addNpc({name:p.name,who:p.who||p.role});return p.name+' 想加入（待你確認）'}
function regGuest(n){var g=G.guests[n],R0=g&&D.GUEST_ROLE[g.role];if(!R0||(D.COMP[n]&&!D.COMP[n].guest))return;var jb={};jb[R0.job]=Math.max(1,g.lv|0);
 D.COMP[n]={guest:true,job:R0.job,jobs:jb,race:g.race,lv:g.lv,row:R0.row,wpn:R0.wpn,arm:R0.arm,col:R0.col,ranged:!!R0.ranged,base:R0.base,grow:R0.grow,ai:R0.ai||[]};D.BOND_GATE[n]=g.gate}
function acceptOffer(id){var i=G.offers.findIndex(function(o){return o.id===+id});if(i<0)return;var o=G.offers[i],msg='';G.offers.splice(i,1);
 if(o.t==='guest'){if(D.COMP[o.name]&&!G.guests[o.name]){msg=o.name+' 已經是固定角色';}else{G.guests[o.name]={role:o.role,race:o.race,who:o.who,lv:o.lv,gate:Math.min(FL.length-1,deepest()+D.GUEST_GATE_ADD),day:G.day};regGuest(o.name);var er=joinParty(o.name);msg=o.name+(er==='隊伍已滿'?' 加入名冊（隊伍已滿，先待命）':' 加入隊伍');note('新同伴：'+o.name)}}
 else{var k=o.kind;if(k==='w'||k==='a'||k==='x'){var g=newGear(k,D.GIFT_GEAR_LV);g.n=o.name;g.by=o.from||'贈禮';G.bag.push(g);msg='收下'+g.n+gearSlotTxt(g)}
  else if(k==='potion'||k==='antidote'||k==='fire'){G.items[k]=(G.items[k]|0)+o.n;msg=ITEM[k].n+' +'+o.n}
  else if(k==='card'){G.cards[o.card]=(G.cards[o.card]|0)+1;msg='收下'+o.card+'的卡片'}
  else if(k==='money'){G.pts+=o.n;msg='納爾 +'+o.n}
  else{G.keep.push({name:o.name,from:o.from,note:o.note,day:G.day});if(G.keep.length>D.KEEP_MAX)G.keep.shift();msg='收進隨身物品：'+o.name}
  note('收下：'+o.name)}
 persist();toast(msg);render()}
function declineOffer(id){G.offers=G.offers.filter(function(o){return o.id!==+id});persist();render()}
function offersHtml(){if(!G.offers.length)return'';return'<div class="card" style="border-color:#7a6430"><b style="color:var(--amb)">📦 等你確認</b>'+G.offers.map(function(o){return'<div class="row"><span>'+esc(o.txt)+(o.from?'<br><small class="mut">來自 '+esc(o.from)+'</small>':'')+'</span><span><button class="btn sm amb" data-m="offok" data-a="'+o.id+'">收下</button><button class="btn sm" data-m="offno" data-a="'+o.id+'">不要</button></span></div>'}).join('')+'</div>'}
function loreHtml(){var h='<h3>人物誌與見聞</h3><div class="card">',np=Object.keys(G.lore.npc).sort(function(a,b){return G.lore.npc[b].t-G.lore.npc[a].t}),ms=Object.keys(G.lore.misc).sort(function(a,b){return G.lore.misc[b].t-G.lore.misc[a].t}),vs=Object.keys(G.variants);
 if(!np.length&&!ms.length&&!vs.length&&!G.keep.length)h+='<div class="mut">故事裡出現的新人物、地點、傳聞、魔物和收到的東西，會記在這裡，之後每回合提醒 AI。</div>';
 if(np.length)h+='<h4>人物</h4>'+np.map(function(n){var o=G.lore.npc[n];return'<div class="row"><span>'+esc(n)+'</span><span class="mut">'+esc([o.who,o.where].filter(Boolean).join('｜'))+'</span></div>'}).join('');
 if(ms.length)h+='<h4>見聞</h4>'+ms.map(function(n){return'<div class="row"><span>'+esc(n)+'</span><span class="mut">'+esc(G.lore.misc[n].text)+'</span></div>'}).join('');
 if(vs.length)h+='<h4>魔物</h4>'+vs.map(function(n){var v=G.variants[n];return'<div class="row"><span>'+esc(n)+'</span><span class="mut">像'+esc(v.like)+(v.strong?'（強化）':'')+'</span></div>'}).join('');
 if(G.keep.length)h+='<h4>隨身物品</h4>'+G.keep.map(function(o){return'<div class="row"><span>'+esc(o.name)+'</span><span class="mut">'+esc(o.from?'來自 '+o.from:'')+'</span></div>'}).join('');
 return h+'<button class="btn wide" data-m="addmenu">＋ 記進手帳（AI 漏記時手動補）</button></div>'}
function addMenu(kind){kind=kind||'npc';var K={npc:'人物',item:'物品',mon:'魔物',ally:'同伴'},h='<h3>＋ 記進手帳</h3><div class="btns">'+Object.keys(K).map(function(k){return'<button class="btn sm'+(k===kind?' amb':'')+'" data-m="addmenu" data-a="'+k+'">'+K[k]+'</button>'}).join('')+'</div>';
 h+='<label>名字</label><input id="ad-n" maxlength="12">';
 if(kind==='npc')h+='<label>身分（例：鐵匠鋪學徒）</label><input id="ad-w" maxlength="24"><label>在哪裡</label><input id="ad-p" maxlength="20">';
 if(kind==='item')h+='<label>種類</label><div class="btns">'+['武器','防具','飾品','回復藥','解毒藥','卡片','納爾','物品'].map(function(x,i){return'<label class="mut" style="display:inline-flex;align-items:center;gap:4px;margin:0 12px 6px 0"><input type="radio" style="width:auto;margin:0" name="ad-k" value="'+x+'"'+(i===7?' checked':'')+'>'+x+'</label>'}).join(' ')+'</div><label>數量</label><input id="ad-c" type="number" min="1" value="1"><label>誰給的</label><input id="ad-f" maxlength="12">';
 if(kind==='mon')h+='<label>最像哪種魔物</label><select id="ad-l">'+Object.keys(EN).map(function(x){return'<option>'+esc(x)+'</option>'}).join('')+'</select><label class="mut" style="display:inline-flex;align-items:center;gap:6px"><input type="checkbox" style="width:auto;margin:0" id="ad-s">比原種強</label>';
 if(kind==='ally')h+='<label>定位</label><select id="ad-r">'+Object.keys(D.GUEST_ROLE).map(function(x){return'<option>'+x+'</option>'}).join('')+'</select><label>種族</label><input id="ad-a" maxlength="6" value="人類"><label>來歷</label><input id="ad-w" maxlength="40">';
 h+='<button class="btn amb wide" data-m="addgo" data-a="'+kind+'">記下</button><button class="btn" data-m="close">取消</button>';modal(h)}
function val(id){var e=$(id);return e?String(e.value||'').trim():''}
function addGo(kind){var n=val('ad-n');if(!n){toast('請填名字');return}var r='';
 if(kind==='npc')r=addNpc({name:n,who:val('ad-w'),where:val('ad-p')})||'人物誌已更新';
 else if(kind==='mon'){addVariant({name:n,like:val('ad-l'),strong:!!($('ad-s')&&$('ad-s').checked)});r='記下魔物：'+n}
 else if(kind==='item'){var ck=document.querySelector('input[name="ad-k"]:checked');offerGift({name:n,kind:ck?ck.value:'物品',n:val('ad-c'),from:val('ad-f')});acceptOffer(G.oid);closeModal();return}
 else if(kind==='ally'){offerGuest({name:n,role:val('ad-r'),race:val('ad-a'),who:val('ad-w')});var og=G.offers.filter(function(o){return o.t==='guest'&&o.name===n})[0];if(og){acceptOffer(og.id);closeModal();return}r='已經在名冊上'}
 persist();closeModal();toast(r);render()}
function loreForAI(){var o={},np=Object.keys(G.lore.npc).sort(function(a,b){return G.lore.npc[b].t-G.lore.npc[a].t}).slice(0,D.LORE_AI_NPC);
 if(np.length)o['人物誌']=np.map(function(n){var x=G.lore.npc[n];return n+'｜'+[x.who,x.where].filter(Boolean).join('｜')});
 var ms=Object.keys(G.lore.misc).sort(function(a,b){return G.lore.misc[b].t-G.lore.misc[a].t}).slice(0,D.LORE_AI_MISC);if(ms.length)o['見聞']=ms.map(function(n){return n+'：'+G.lore.misc[n].text});
 var vs=Object.keys(G.variants).sort(function(a,b){return G.variants[b].t-G.variants[a].t}).slice(0,D.LORE_AI_MON);if(vs.length)o['記下的魔物']=vs.map(function(n){return n+'（像'+G.variants[n].like+'）'});
 if(G.keep.length)o['隨身物品']=G.keep.slice(-D.LORE_AI_KEEP).map(function(x){return x.name});
 if(G.offers.length)o['等玩家確認']=G.offers.map(function(x){return x.txt});return o}
"""
rep("function apply(ev){", NEW + "function apply(ev){")

# --- 畫面 ---
rep("function storyHtml(){var h='<div class=\"sv\">';", "function storyHtml(){var h='<div class=\"sv\">'+offersHtml();")
rep(" h+='<h3>魔物卡片</h3><div class=\"card\">'+cardList()+'</div>';", " h+=loreHtml();\n h+='<h3>魔物卡片</h3><div class=\"card\">'+cardList()+'</div>';")
rep(" if(m==='storyask'){storyAsk();return}", " if(m==='offok'){acceptOffer(a);return}if(m==='offno'){declineOffer(a);return}if(m==='addmenu'){addMenu(a);return}if(m==='addgo'){addGo(a);return}\n if(m==='storyask'){storyAsk();return}")
rep("if(st2.length)h+='<div class=\"row\"><span>留守</span><span>'+st2.map(function(p){return esc(p.name)}).join('、')+'</span></div><div class=\"mut\">'+st2.map(function(p){return esc(p.name)+'：'+(D.STAY[p.name]||'')}).join('<br>')+'</div>';",
    "if(st2.length)h+='<div class=\"row\"><span>留守</span><span>'+st2.map(function(p){return esc(p.name)}).join('、')+'</span></div><div class=\"mut\">'+st2.map(function(p){return esc(p.name)+'：'+(D.STAY[p.name]||'沒有特別的產出')}).join('<br>')+'</div>';")

# --- 給 AI ---
rep(" if(G.bounty)o['懸賞']=G.bounty.sp+' '+G.bounty.n+'/'+G.bounty.need;", " if(G.bounty)o['懸賞']=G.bounty.sp+' '+G.bounty.n+'/'+G.bounty.need;\n var lf=loreForAI();Object.keys(lf).forEach(function(k){o[k]=lf[k]});")
rep(" t+='敵人撲上來時，正文停在開打前，",
    " t+='【新東西】可以自由創造新的人物、地點、物品、魔物與同伴，但出現時要在 ```isk 區塊宣告，手帳才記得住：新人物 {\"type\":\"npc\",\"name\":\"名字\",\"who\":\"身分\",\"where\":\"在哪裡\"}；地點或傳聞 {\"type\":\"lore\",\"name\":\"名稱\",\"text\":\"一句說明\"}；送東西 {\"type\":\"gift\",\"name\":\"物品名\",\"kind\":\"武器|防具|飾品|回復藥|解毒藥|卡片|納爾|物品\",\"n\":數量,\"from\":\"誰給的\"}（數值由手帳換算，玩家確認才入帳，正文不要寫數值）；新魔物 {\"type\":\"monster\",\"name\":\"名字\",\"like\":\"最像的現有魔物\"}；想加入的新同伴 {\"type\":\"ally_join\",\"name\":\"名字\",\"role\":\"前衛|斥候|治療|魔法\",\"race\":\"種族\",\"who\":\"來歷\"}（玩家確認才加入）。資料裡的「人物誌」「見聞」「記下的魔物」「隨身物品」是之前出現過的，請沿用，不要改設定。';\n t+='敵人撲上來時，正文停在開打前，")

# --- 測試鉤子 ---
rep("window.__t={bootNow:boot,", "window.__t={offerGift:offerGift,offerGuest:offerGuest,acceptOffer:acceptOffer,declineOffer:declineOffer,addNpc:addNpc,addLore:addLore,addVariant:addVariant,addMenu:addMenu,addGo:addGo,giftPlan:giftPlan,loreForAI:loreForAI,regGuest:regGuest,sfLevel:sfLevel,bootNow:boot,")

open(dst, 'w', encoding='utf-8').write(s)
print('ok', len(s.encode('utf-8')))
