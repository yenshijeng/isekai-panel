#!/usr/bin/env python3
# M3-4：魔物卡片、裝備欄、空技能槽、打造與融合
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
def rep(a, b):
    global s
    n = s.count(a)
    assert n == 1, ('找不到或不唯一(%d)：' % n) + a[:80]
    s = s.replace(a, b)

# --- 存檔欄位 ---
rep("roster:[],party:[],notes:[]", "roster:[],party:[],gear:{},bag:[],cards:{},gid:0,notes:[]")
rep("function newRun(){return{kills:{},", "function newRun(){return{cards:[],broke:[],kills:{},")

# --- 能力：卡片的腕力／知力加成 ---
rep(" jobOf(u).forEach(function(j){var fx=JOB[j]?JOB[j].fx:{};Object.keys(fx).forEach(function(k){pct[k]=(pct[k]||0)+fx[k]})});\n ['hp',",
    " jobOf(u).forEach(function(j){var fx=JOB[j]?JOB[j].fx:{};Object.keys(fx).forEach(function(k){pct[k]=(pct[k]||0)+fx[k]})});\n var cf=cardFx(u);if(cf.str)pct.str=(pct.str||0)+cf.str;if(cf.int)pct.int=(pct.int||0)+cf.int;\n ['hp',")

# --- 鍛冶師職業條件 ---
rep("case'craft':return false;", "case'craft':return jcv('craft')>=1;")
rep("if(c.t==='craft')return'在工坊完成一件裝備（M3-4 開放）';", "if(c.t==='craft')return'在殘火工坊自己動手打造一件裝備';")

# --- 戰鬥單位帶卡片效果 ---
rep("ranged:!!t.ranged,ai:me?[]:aiList(u),lv:u.lv,fx:{}}}", "ranged:!!t.ranged,ai:me?[]:aiList(u),lv:u.lv,fx:{},eq:cardFx(u)}}")

# --- 狀態異常耐性 ---
rep("function tryFx(tg,fx,src){if(!fx)return;var p=fx.p;",
    "function tryFx(tg,fx,src){if(!fx)return;var p=fx.p;if(tg.eq){var rk=tg.eq[fx.k+'Res'];if(rk>=1){if(Math.random()<p)blog(nm(tg)+' 的裝備擋下了'+D.FX[fx.k].n);return}if(rk)p*=1-rk}")

# --- 替身 ---
rep("function applyDmg(a,d,v,tag,weak){d.hp-=v;",
    "function applyDmg(a,d,v,tag,weak){if(d.side!=='e'&&d.eq&&d.eq.sub&&d.hp>0&&v>=d.hp){v=d.hp-1;subBreak(d)}d.hp-=v;")

# --- 物理攻擊：屬性、遞增、遞減、削取、附加狀態、詠唱延遲 ---
rep(" if(d.fx.expose)m*=1+D.FX.expose.bonus;\n var v=atk*m*rf(.85,1.15);if(d.def)v*=.5;v=Math.max(1,Math.round(v-(opt.pierce?0:d.armor)));\n var out=applyDmg(a,d,v,tag||' 攻擊 ');",
    " if(d.fx.expose)m*=1+D.FX.expose.bonus;\n var wk=false,E=(a.side!=='e'&&!opt.fist)?a.eq:null;if(E){if(E.fireAtk&&d.weak&&d.weak.indexOf('火')>=0){m*=D.WEAK*E.fireAtk;wk=true}else if(E.waterAtk&&d.weak&&d.weak.indexOf('水')>=0){m*=D.WEAK*E.waterAtk;wk=true}\n  if(E.ramp){if(a.rampT===d.id)a.ramp=(a.ramp|0)+1;else{a.ramp=0;a.rampT=d.id}m*=1+Math.min(.5,a.ramp*E.ramp)}}\n m*=defMod(a,d,null);\n var v=atk*m*rf(.85,1.15);if(d.def)v*=.5;v=Math.max(1,Math.round(v-(opt.pierce?0:d.armor)));\n var out=applyDmg(a,d,v,tag||' 攻擊 ',wk);if(E)onHitFx(a,d,out,E);")

# --- 魔法：遞減與屬性減傷 ---
rep(" if(d.side!=='e'&&BT.wall)m*=.5;var v=pw*m*rf(.9,1.1);",
    " if(d.side!=='e'&&BT.wall)m*=.5;m*=defMod(a,d,elem);var v=pw*m*rf(.9,1.1);")

# --- 敵人詠唱被拖慢 ---
rep(" if(f.chant){f.chant=null;blog(f.name+' 的詠唱完成了！');",
    " if(f.chant&&f.stall){f.stall=0;blog(f.name+' 重新調整詠唱的節奏');return}\n if(f.chant){f.chant=null;blog(f.name+' 的詠唱完成了！');")

# --- 勝利：掉卡片、首領房遺留裝備 ---
rep(" var drop='';if(Math.random()<.25){G.items.potion++;drop='，撿到一瓶回復藥'}",
    " var drop='';if(Math.random()<.25){G.items.potion++;drop='，撿到一瓶回復藥'}\n var cd=c.ctx==='dg'?dropCards(BT.foes):[];if(cd.length)drop+='，掉落了'+cd.map(function(x){return x+'的卡片'}).join('、');")
rep("   if(Math.random()<.25){var ex=lvOf(G.f)*40;G.pts+=ex;r.pts+=ex;msg+='房間角落散著前一支隊伍留下的裝備，換得 '+ex+' 納爾。'}}",
    "   if(Math.random()<.25){if(Math.random()<D.GEAR_KEEP){var lg=newGear(pick(['w','a','x']),D.GEAR_LEFT_LV);lg.by='前一支隊伍';G.bag.push(lg);r.items['遺留的'+lg.n]=1;msg+='房間角落留著前一支隊伍的裝備：撿到'+lg.n+gearSlotTxt(lg)+'。'}else{var ex=lvOf(G.f)*40;G.pts+=ex;r.pts+=ex;msg+='房間角落散著前一支隊伍留下的裝備，換得 '+ex+' 納爾。'}}}")

# --- 探索紀錄 ---
rep(" L.push('收穫：'+(it.join('、')||'無'));",
    " L.push('收穫：'+(it.join('、')||'無'));\n if(r.cards&&r.cards.length)L.push('魔物卡片：'+r.cards.join('、'));if(r.broke&&r.broke.length)L.push('替身發動：'+r.broke.join('、'));")

# --- 新函式 ---
NEW = r"""
// ===== M3-4 卡片、裝備、打造、融合 =====
function gearOf(u){if(u===G)return G.gear||(G.gear={});return u.gear||(u.gear={})}
function cardEff(c,k){var C=D.CARD[c];if(!C)return null;return(k==='w'?C.w:C.a)||null}
function cardFx(u){var o={},gs=u.gear||(u===G?G.gear:null)||{};['w','a','x'].forEach(function(k){var g=gs[k];if(!g)return;if(k==='w'&&u===G&&bpv('weapon'))return;
  (g.sk||[]).forEach(function(c){var e=cardEff(c.c,k);if(!e)return;var v=D.CARD_FX[e[0]][c.up?1:0];if(!(o[e[0]]>=v))o[e[0]]=v})});return o}
function skName(c,k){var e=cardEff(c.c,k);return e?(c.up&&e[2]?e[2]:e[1]):'?'}
function gearSlotTxt(g){return bpv('appraise')?'（空槽 '+(g.slot-g.sk.length)+'）':'（空槽 ？）'}
function gearLine(g){if(!g)return'—';return esc(g.n)+(g.sk.length?'〔'+g.sk.map(function(c){return skName(c,g.k)}).join('、')+'〕':'')+gearSlotTxt(g)}
function newGear(k,lv){var B=D.GEAR[k],r=D.SLOT_ROLL(lv),n=0,x=Math.random();if(x>=r.p0){var y=(x-r.p0)/(1-r.p0);n=y<r.w[0]?1:y<r.w[0]+r.w[1]?2:3}
 G.gid=(G.gid|0)+1;return{id:G.gid,k:k,n:pick(B.base),slot:n,sk:[]}}
function smithLv(who){if(who==='me')return G.jobs.smith?G.jobs.smith.lv:0;var p=person('葛蕾妲');return p&&p.jobs.smith?p.jobs.smith.lv:0}
function craftCost(k){return Math.round(D.GEAR[k].c*(partyHas('merchant')?.9:1))}
function canFuse(){return !!person('葛蕾妲')||hasJob(G,'smith')}
function ownerKey(u){return u===G?'@':u.name}
function unitBy(key){return key==='@'?G:person(key)}
function allOwners(){return[G].concat(G.roster.filter(function(r){return r.state!=='dead'}))}
function findGear(id){id=+id;var bi=G.bag.findIndex(function(g){return g.id===id});if(bi>=0)return{g:G.bag[bi],bag:bi};
 var hit=null;allOwners().forEach(function(u){var gs=gearOf(u);['w','a','x'].forEach(function(k){if(gs[k]&&gs[k].id===id)hit={g:gs[k],u:u,k:k}})});return hit}
function dropGear(h){if(h.bag!=null)G.bag.splice(h.bag,1);else gearOf(h.u)[h.k]=null}
function dropCards(foes){var got=[];foes.forEach(function(f){var sp=BOSS[f.name]?BOSS[f.name].base:f.name;if(!D.CARD[sp])return;
  if(Math.random()<(f.boss?D.CARD_RATE.boss:D.CARD_RATE.mon)){G.cards[sp]=(G.cards[sp]|0)+1;got.push(sp);R().cards.push(sp+'的卡片')}});return got}
function craft(a){if(G.in||BT||G.loc!==D.SMITH){toast('要在殘火工坊才能打造');return}
 var p=String(a).split(':'),k=p[0],who=p[1],B=D.GEAR[k];if(!B)return;if(who==='g'&&!person('葛蕾妲'))return;
 var c=craftCost(k);if(G.pts<c){toast('納爾不夠');return}G.pts-=c;jcAdd('spent',c);
 var g=newGear(k,smithLv(who==='me'?'me':'g'));g.by=who==='me'?(G.name||'你'):'葛蕾妲';G.bag.push(g);var got=[];
 if(who==='me'){jcAdd('craft');got=grantJobs()}
 note('打造：'+g.by+'做了'+g.n);toast('打造完成：'+g.n+gearSlotTxt(g));persist();render()}
function equip(key,id){if(BT){toast('戰鬥中不能換裝備');return}var u=unitBy(key),h=findGear(id);if(!u||!h||h.bag==null)return;var g=h.g,gs=gearOf(u);
 if(g.k==='w'&&u===G&&bpv('weapon')){toast('異界之劍佔著你的武器欄');return}
 G.bag.splice(h.bag,1);if(gs[g.k])G.bag.push(gs[g.k]);gs[g.k]=g;persist();gearMenu(key);render()}
function unequip(key,k){if(BT)return;var u=unitBy(key),gs=u?gearOf(u):null;if(!gs||!gs[k])return;G.bag.push(gs[k]);gs[k]=null;persist();gearMenu(key);render()}
function subBreak(d){var u=d.ref,gs=gearOf(u),hit=null;['a','x'].forEach(function(k){var g=gs[k];if(!hit&&g&&g.sk.some(function(c){return cardEff(c.c,k)&&cardEff(c.c,k)[0]==='sub'}))hit=k});
 if(!hit){d.eq.sub=0;return}var g=gs[hit];gs[hit]=null;d.eq=cardFx(u);blog(nm(d)+' 的'+g.n+'碎裂了，替'+(d.side==='p'?'你':'她')+'擋下致命的一擊！');R().broke.push(uname(u)+'的'+g.n)}
function defMod(a,d,elem){if(d.side==='e'||!d.eq||a.side!=='e')return 1;var m=1,E=d.eq;
 if(E.decay){d.hitBy=d.hitBy||{};var n=d.hitBy[a.id]|0;m*=1-Math.min(.5,n*E.decay);d.hitBy[a.id]=n+1}
 if(elem==='火'&&E.fireRes)m*=1-E.fireRes;if(elem==='水'&&E.waterRes)m*=1-E.waterRes;return m}
function onHitFx(a,d,out,E){if(E.hpd&&a.hp>0&&a.hp<a.max){var h=Math.max(1,Math.round(out*E.hpd));a.hp=Math.min(a.max,a.hp+h);blog(nm(a)+' 的武器吸收了 '+h+' 生命')}
 if(E.mpd&&a.mp<a.mmp){a.mp=Math.min(a.mmp,a.mp+Math.max(1,Math.round(out*E.mpd)))}
 if(d.hp<=0)return;
 if(E.stoneHit)tryFx(d,{k:'stone',p:E.stoneHit},a);if(d.hp>0&&E.poisonHit)tryFx(d,{k:'poison',p:E.poisonHit},a);if(d.hp>0&&E.sleepHit&&!d.fx.stone)tryFx(d,{k:'sleep',p:E.sleepHit},a);
 if(E.delay&&d.chant&&Math.random()<D.CHANT_HIT){if(E.delay>=2){d.chant=null;d.stall=0;blog(nm(d)+' 的詠唱被打斷了！')}else if(!d.stall){d.stall=1;blog(nm(d)+' 的詠唱被打亂，慢了一拍')}}}
function fuse(id,card,up){if(G.in||BT||G.loc!==D.SMITH){toast('要在殘火工坊才能融合');return}if(!canFuse()){toast('需要鍛冶師（葛蕾妲，或啟用鍛冶師職業的你）');return}
 var h=findGear(id);if(!h)return;var g=h.g,eff=cardEff(card,g.k);if(!eff){toast('這張卡片不能融進'+D.GEAR[g.k].n);return}
 if(!(G.cards[card]>0)||(up&&(card===D.UPCARD||!(G.cards[D.UPCARD]>0))))return;if(up&&!eff[2])up=0;
 G.cards[card]--;if(up)G.cards[D.UPCARD]--;
 var ok=g.slot-g.sk.length>0,msg;
 if(ok){g.sk.push({c:card,up:up?1:0});msg='融合成功！'+g.n+'得到了「'+skName(g.sk[g.sk.length-1],g.k)+'」。';note('融合成功：'+g.n+'＋'+card+'卡')}
 else{dropGear(h);msg='融合失敗……'+g.n+'在火光裡碎成了素材'+(g.sk.length?'，原本的'+g.sk.map(function(c){return skName(c,g.k)}).join('、')+'也一起消失了':'')+'。';note('融合失敗：'+g.n+'毀了')}
 persist();modal('<h3>'+(ok?'✨ 融合成功':'💥 融合失敗')+'</h3><div class="mut">'+esc(msg)+'</div><button class="btn" data-m="close">關閉</button>');render()}
function smithTop(){var h='',gd=person('葛蕾妲');h+='<h3>殘火工坊・打造</h3><div class="mut">做出來的裝備有 0～3 個空技能槽，越熟練的鍛冶師越容易做出空槽'+(bpv('appraise')?'。':'；你沒有鑑定，看不到幾個。')+'自己動手第一次完成，就會取得鍛冶師職業。</div><div class="card">';
 ['w','a','x'].forEach(function(k){var c=craftCost(k);h+='<div class="shop-item"><div class="nm">'+D.GEAR[k].n+'<small>'+(k==='x'?'便宜，常拿來融替身':'')+'</small></div><span class="price">'+c+'</span>'+(gd?'<button class="btn" data-m="craft" data-a="'+k+':g" '+(G.pts>=c?'':'disabled')+'>葛蕾妲打</button>':'')+'<button class="btn" data-m="craft" data-a="'+k+':me" '+(G.pts>=c?'':'disabled')+'>自己打</button></div>'});
 h+='</div><div class="mut">鍛冶師等級：'+(gd?'葛蕾妲 Lv.'+smithLv('g')+'　':'')+'你 '+(G.jobs.smith?'Lv.'+smithLv('me'):'（還沒有鍛冶師職業）')+'</div>';
 h+='<h3>殘火工坊・卡片融合</h3><div class="card">'+cardList()+'</div><button class="btn amb wide" data-m="fz0" '+(canFuse()?'':'disabled')+'>選裝備和卡片來融合</button>'+(canFuse()?'':'<div class="mut">需要鍛冶師：葛蕾妲在隊上，或你啟用鍛冶師職業。</div>');return h}
function cardList(){var ks=Object.keys(G.cards||{}).filter(function(k){return G.cards[k]>0});if(!ks.length)return'<div class="mut">還沒有魔物卡片。打倒魔物時有小機率掉落（首領機率較高）。</div>';
 return ks.map(function(k){var C=D.CARD[k],t=C.up?'強化卡：和別的卡一起融，效果升一級':[C.w?'武器：'+C.w[1]:'',C.a?'防具／飾品：'+C.a[1]:''].filter(Boolean).join('｜');return'<div class="row"><span>'+esc(k)+'的卡片 ×'+G.cards[k]+'</span><span class="mut">'+t+'</span></div>'}).join('')}
function gearMenu(key){var u=unitBy(key);if(!u)return;var gs=gearOf(u),lock=BT?' disabled':'',h='<h3>🛡 '+esc(uname(u))+' 的裝備</h3>';
 if(!bpv('appraise'))h+='<div class="mut">沒有「鑑定」看不到空技能槽，只會顯示「？」。</div>';
 ['w','a','x'].forEach(function(k){var g=gs[k],sw=k==='w'&&u===G&&bpv('weapon');h+='<div class="row"><span>'+D.GEAR[k].n+'</span><span>'+(sw?'異界之劍'+(g?'（'+esc(g.n)+'的技能不生效）':''):gearLine(g))+'</span></div>'+(g?'<button class="btn sm" data-m="unq" data-a="'+esc(key)+':'+k+'"'+lock+'>卸下'+esc(g.n)+'</button>':'')});
 if(G.bag.length){h+='<h4>背包裡的裝備</h4>';G.bag.forEach(function(g){h+='<div class="row"><span>'+D.GEAR[g.k].n+'｜'+gearLine(g)+'</span><button class="btn sm" data-m="eqp" data-a="'+esc(key)+':'+g.id+'"'+lock+'>裝上</button></div>'})}
 else h+='<div class="mut">背包裡沒有其他裝備。可以在殘火工坊打造。</div>';
 modal(h+'<button class="btn" data-m="close">關閉</button>')}
function allGear(){var o=[];allOwners().forEach(function(u){var gs=gearOf(u);['w','a','x'].forEach(function(k){if(gs[k])o.push({g:gs[k],who:uname(u)})})});G.bag.forEach(function(g){o.push({g:g,who:'背包'})});return o}
function fuseMenu(){var h='<h3>🔥 卡片融合</h3><div class="mut">'+(bpv('appraise')?'鑑定看得到空槽：有空槽必定成功。':'⚠ 你看不到空技能槽。沒有空槽硬融會失敗：裝備分解，原有技能一起消失，卡片也沒了。')+'</div>',list=allGear();
 if(!list.length)return modal(h+'<div class="mut">沒有裝備可以融合，先打造一件。</div><button class="btn" data-m="close">關閉</button>');
 h+='<h4>選一件裝備</h4>'+list.map(function(o){return'<button class="btn wide" data-m="fz1" data-a="'+o.g.id+'">'+D.GEAR[o.g.k].n+'｜'+gearLine(o.g)+'｜'+esc(o.who)+'</button>'}).join('');modal(h+'<button class="btn" data-m="close">取消</button>')}
function fuseMenu2(id){var hh=findGear(id);if(!hh)return;var g=hh.g,h='<h3>🔥 融進'+esc(g.n)+'</h3><div class="mut">'+gearLine(g)+'</div><h4>選一張卡片</h4>',any=0,upc=G.cards[D.UPCARD]|0;
 Object.keys(G.cards).forEach(function(c){if(!(G.cards[c]>0)||c===D.UPCARD)return;var e=cardEff(c,g.k);if(!e)return;any=1;
  h+='<div class="row"><span>'+esc(c)+'的卡片 ×'+G.cards[c]+'</span><span><button class="btn sm" data-m="fz2" data-a="'+g.id+':'+esc(c)+':0">'+e[1]+'</button>'+(e[2]&&upc?'<button class="btn sm amb" data-m="fz2" data-a="'+g.id+':'+esc(c)+':1">＋強化卡→'+e[2]+'</button>':'')+'</span></div>'});
 if(!any)h+='<div class="mut">沒有能融進'+D.GEAR[g.k].n+'的卡片。</div>';modal(h+'<button class="btn" data-m="fz0">換一件</button><button class="btn" data-m="close">取消</button>')}
"""
rep("function apply(ev){", NEW + "function apply(ev){")

# --- 點擊 ---
rep(" if(m==='cjob'){setCompJob(a,b.dataset.j);return}\n",
    " if(m==='cjob'){setCompJob(a,b.dataset.j);return}\n if(m==='gear'){gearMenu(a);return}if(m==='eqp'){var q=a.split(':');equip(q[0],q[1]);return}if(m==='unq'){var q2=a.split(':');unequip(q2[0],q2[1]);return}\n if(m==='craft'){craft(a);return}if(m==='fz0'){fuseMenu();return}if(m==='fz1'){fuseMenu2(a);return}if(m==='fz2'){var z=a.split(':');fuse(z[0],z[1],z[2]==='1');return}\n")

# --- 狀態頁：裝備按鈕與卡片 ---
rep("'<button class=\"btn sm'+(r==='f'?' amb':'')+'\" data-act=\"row\"",
    "'<div class=\"mut\">'+['w','a','x'].map(function(k){var g=gearOf(u)[k];return D.GEAR[k].n+'：'+(k==='w'&&me&&bpv('weapon')?'異界之劍':(g?esc(g.n)+(g.sk.length?'〔'+g.sk.map(function(c){return skName(c,k)}).join('、')+'〕':''):'—'))}).join('｜')+'</div>'+\n  '<button class=\"btn sm\" data-m=\"gear\" data-a=\"'+esc(key)+'\">裝備</button><button class=\"btn sm'+(r==='f'?' amb':'')+'\" data-act=\"row\"")
rep(" h+='<h3>迷宮進度</h3>",
    " h+='<h3>魔物卡片</h3><div class=\"card\">'+cardList()+'</div>';\n h+='<h3>迷宮進度</h3>")

# --- 工坊頁：打造與融合 ---
rep("else if(G.loc===D.SMITH){h+='<h3>殘火工坊・強化</h3>", "else if(G.loc===D.SMITH){h+=smithTop();h+='<h3>殘火工坊・強化</h3>")
rep("裝備強化在「'+LOC.smith+'」。</div>';", "裝備強化、打造與卡片融合在「'+LOC.smith+'」。</div>';")

# --- AI 摘要 ---
rep("'攻擊強化':(G.ua|0),'防禦強化':(G.ud|0)};", "'攻擊強化':(G.ua|0),'防禦強化':(G.ud|0),'卡片':Object.keys(G.cards||{}).filter(function(k){return G.cards[k]>0}).map(function(k){return k+'×'+G.cards[k]}).join('、')||'無'};")

# --- 舊存檔補欄位 ---
rep("function R(){return G.run||(G.run=newRun())}",
    "function R(){var r=G.run||(G.run=newRun());r.cards=r.cards||[];r.broke=r.broke||[];return r}\nfunction fixSave(){G.gear=G.gear||{};G.bag=G.bag||[];G.cards=G.cards||{};G.gid=G.gid|0;(G.roster||[]).forEach(function(p){p.gear=p.gear||{}})}")

# --- 測試鉤子 ---
rep("window.__t={sf:startFloors,", "window.__t={craft:craft,fuse:fuse,equip:equip,unequip:unequip,cardFx:cardFx,newGear:newGear,dropCards:dropCards,findGear:findGear,gearMenu:gearMenu,fuseMenu2:fuseMenu2,fixSave:fixSave,sf:startFloors,")

# --- 導覽 ---
rep("殘火工坊可以強化攻擊與防禦。'", "殘火工坊可以強化攻擊與防禦、打造裝備、把魔物卡片融進裝備。'")

rep("G=load()||fresh();", "G=load()||fresh();fixSave();")
rep("function addComp(nm){var t=D.COMP[nm];if(!t)return null;var p=person(nm);if(!p){p={name:nm,", "function addComp(nm){var t=D.COMP[nm];if(!t)return null;var p=person(nm);if(!p){p={gear:{},name:nm,")
open(dst, 'w', encoding='utf-8').write(s)
print('ok', len(s.encode('utf-8')))
