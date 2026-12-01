#!/usr/bin/env python3
# M3-5：每日循環、據點（還債、房間）、留守產出、招募條件、契約階段、賣卡片
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
def rep(a, b):
    global s
    n = s.count(a)
    assert n == 1, ('找不到或不唯一(%d)：' % n) + a[:90]
    s = s.replace(a, b)

# --- 存檔欄位 ---
rep("gear:{},bag:[],cards:{},gid:0,notes:[]", "gear:{},bag:[],cards:{},gid:0,day:1,today:{went:0,xp:0,kills:{}},base:false,rooms:{},proom:{},flags:{},buff:{},bounty:null,broker:0,recSeen:{},notes:[]")
rep("function newRun(){return{cards:[],broke:[],", "function newRun(){return{chance:[],cards:[],broke:[],")
rep("r.cards=r.cards||[];r.broke=r.broke||[];return r}", "r.cards=r.cards||[];r.broke=r.broke||[];r.chance=r.chance||[];return r}")
rep("G.gid=G.gid|0;(G.roster||[]).forEach(function(p){p.gear=p.gear||{}})}",
    "G.gid=G.gid|0;G.day=G.day||1;G.today=G.today||{went:0,xp:0,kills:{}};G.today.kills=G.today.kills||{};G.rooms=G.rooms||{};G.proom=G.proom||{};G.flags=G.flags||{};G.buff=G.buff||{};G.recSeen=G.recSeen||{};G.broker=G.broker|0;\n (G.roster||[]).forEach(function(p){p.gear=p.gear||{};p.days=p.days|0;p.ev=p.ev|0});G.roster.forEach(function(p){G.recSeen[p.name]=1})}")
rep("function addComp(nm){var t=D.COMP[nm];if(!t)return null;var p=person(nm);if(!p){p={gear:{},name:nm,",
    "function addComp(nm){var t=D.COMP[nm];if(!t)return null;var p=person(nm);if(!p){G.recSeen[nm]=1;p={gear:{},days:0,ev:0,name:nm,")

# --- 浴室：隔天生命上限 +10% ---
rep(" var wt=u===G?bpv('weapon'):0;", " if(G.buff&&G.buff.bath===G.day)o.hp=Math.round(o.hp*(1+D.BATH_HP));\n var wt=u===G?bpv('weapon'):0;")

# --- Warp 回據點、傳送間 ---
rep("function warpCost(){return Math.ceil(mmp()*D.WARP_MP)}", "function warpCost(){return Math.ceil(mmp()*D.WARP_MP*(G.rooms&&G.rooms.gate?.5:1))}")
rep("var txt=summary();G.loc=R().warp?'inn':DG[FL[G.f].dg].gate;", "recruitCheck();var txt=summary();G.loc=R().warp?sleepLoc():DG[FL[G.f].dg].gate;")
rep("if(r.warp)L.push('離開方式：Warp，直接回到灰榆鎮旅館。');", "if(r.warp)L.push('離開方式：Warp，直接回到'+LOC[sleepLoc()]+'。');\n if(r.chance&&r.chance.length)L.push('招募契機：'+r.chance.join('；')+'（可以安排相遇的場面，並在合適時用 ally_join 讓她加入）');")
rep("'<div data-lock><h3>Warp 回灰榆鎮？</h3><div class=\"mut\">消耗 MP '+warpCost()+'，立刻回到灰榆鎮旅館，",
    "'<div data-lock><h3>Warp 回'+(G.base?'據點':'灰榆鎮')+'？</h3><div class=\"mut\">消耗 MP '+warpCost()+'，立刻回到'+LOC[sleepLoc()]+'，")

# --- 進迷宮：今天下過迷宮、進珀蘭的旗標 ---
rep(" G.in=true;G.run=newRun();G.run.deep=f;", " G.today.went=1;\n G.in=true;G.run=newRun();G.run.deep=f;")
rep(" if(!jcv('entered')){jcAdd('entered');var gj=grantJobs();gj.forEach(say)}", " if(dg==='po')setFlag('poEnter');if(!jcv('entered')){jcAdd('entered');var gj=grantJobs();gj.forEach(say)}")
# --- 首領房等候室 ---
rep("function bossAsk(m){PB=m;", "function bossAsk(m){PB=m;if(G.f===D.WAIT_FLOOR)setFlag('wait3');")
# --- 魔物房 ---
rep("if(c.type==='nest'){G.taken[G.f+':'+c.id]=1;", "if(c.type==='nest'){if(FL[G.f].dg==='hui')setFlag('nestHui');G.taken[G.f+':'+c.id]=1;")

# --- 勝利：今天的經驗、擊倒數、懸賞 ---
rep(" if(c.ctx==='dg')noteDowns();standUp();G.pts+=pts;var ups=gainXp(BT.foes,c.ctx==='dg'?lvOf(G.f):1);xp=Math.round(xp*expMult());",
    " if(c.ctx==='dg')noteDowns();standUp();G.pts+=pts;var ups=gainXp(BT.foes,c.ctx==='dg'?lvOf(G.f):1);xp=Math.round(xp*expMult());\n G.today.xp+=xp;Object.keys(k).forEach(function(n){var sp=spOf(n);G.today.kills[sp]=(G.today.kills[sp]|0)+k[n]});var bty=bountyHit(k);")
rep(" var gain='經驗 +'+xp+'、納爾 +'+pts+drop+", " if(bty){pts+=bty.pay;drop+='，'+bty.msg}\n var gain='經驗 +'+xp+'、納爾 +'+pts+drop+")

# --- 奧黛菈的弱點研究：魔法傷害 +20% ---
rep(" if(d.side!=='e'&&BT.wall)m*=.5;m*=defMod(a,d,elem);",
    " if(d.side!=='e'&&BT.wall)m*=.5;m*=defMod(a,d,elem);if(a.side!=='e'&&d.side==='e'&&G.buff.study&&G.buff.study.day===G.day&&spOf(d.name)===G.buff.study.sp)m*=1+D.STUDY;")

# --- 伊瑟琳的祝福：每場戰鬥開始回 10% ---
rep(" BT={cfg:c,party:party,foes:foes,round:1,", " if(G.buff.bless===G.day&&c.ctx==='dg')party.forEach(function(p){if(p.hp>0&&p.hp<p.max)p.hp=Math.min(p.max,p.hp+Math.round(p.max*D.BLESS))});\n BT={cfg:c,party:party,foes:foes,round:1,")

# --- AI 事件：招募與契約要符合條件 ---
rep("case'ally_join':{var nm=String(ev.name||'').trim();if(!D.COMP[nm])throw new Error('沒有這位同伴：'+nm);if(G.party.indexOf(nm)>=0)return null;",
    "case'ally_join':{var nm=String(ev.name||'').trim();if(!D.COMP[nm])throw new Error('沒有這位同伴：'+nm);if(G.party.indexOf(nm)>=0)return null;if(!person(nm)&&!recruitOk(nm))throw new Error('還不能招募'+nm+'：'+D.RECRUIT[nm].d);")
rep("  if(ev.bond!=null){var b=typeof ev.bond==='string'?BOND.indexOf(ev.bond):parseInt(ev.bond,10);if(b>=0&&b<BOND.length){a.bond=b;out.push(BOND[b])}}",
    "  if(ev.story!=null){var sn=parseInt(ev.story,10);var se=storyBlock(a,sn);if(se)throw new Error(se);if(sn>(a.ev|0)){a.ev=sn;out.push('個人事件 '+sn+' 完成');note(a.name+'：個人事件 '+sn+' 完成')}}\n  if(ev.bond!=null){var b=typeof ev.bond==='string'?BOND.indexOf(ev.bond):parseInt(ev.bond,10);if(b>=0&&b<BOND.length&&b!==(a.bond|0)){var be=bondBlock(a,b);if(be)throw new Error(be);a.bond=b;out.push(BOND[b]);note(a.name+'：'+BOND[b])}}")

# --- 新函式 ---
NEW = r"""
// ===== M3-5 每日循環、據點、招募、契約 =====
function sleepLoc(){return G.base?'smith':'inn'}
function spOf(n){return BOSS[n]?BOSS[n].base:n}
function setFlag(k){if(G.flags[k])return;G.flags[k]=1;recruitCheck()}
function recruitOk(n){var c=D.RECRUIT[n];if(!c)return D.START_PARTY.indexOf(n)>=0;switch(c.t){case'wait':return !!G.flags.wait3;case'nest':return !!G.flags.nestHui;case'base':return !!G.base;case'enter':return !!G.flags.poEnter;case'boss':return !!G.guard[c.f];case'sell':return !!G.flags.sold}return false}
function recruitable(){return Object.keys(D.RECRUIT).filter(function(n){return !person(n)&&recruitOk(n)})}
function recruitCheck(){recruitable().forEach(function(n){if(G.recSeen[n])return;G.recSeen[n]=1;var d=D.RECRUIT[n].d;note('招募契機：'+n);if(G.in||G.run)R().chance.push(n+'（'+d+'）');toast('🤝 招募契機：'+n)})}
function nextBond(p){var b=p.bond|0;if(b===0)return'正式契約：同行 '+Math.min(p.days|0,D.BOND_DAYS)+'/'+D.BOND_DAYS+' 天、個人事件 1 '+((p.ev|0)>=1?'✔':'（需要'+(G.base?'她的個人房':'先取得據點並蓋她的個人房')+'）');
 if(b===1){var gf=D.BOND_GATE[p.name];return'無期契約：個人事件 2 '+((p.ev|0)>=2?'✔':'未完成')+'、打倒'+FL[gf].n+'首領 '+(G.guard[gf]?'✔':'未達成')}return'已是無期契約'}
function storyBlock(p,n){if(n===1&&!G.proom[p.name])return p.name+'還沒有個人房，不能進行個人事件 1';if(n===2&&(p.bond|0)<1)return p.name+'要先簽正式契約，才能進行個人事件 2';if(n<1||n>2)return'個人事件只有 1、2';return''}
function bondBlock(p,b){var cur=p.bond|0;if(b<cur)return'契約不能降級';if(b>cur+1)return'契約一次只能升一階';
 if(b===1&&!((p.days|0)>=D.BOND_DAYS&&(p.ev|0)>=1))return p.name+'還不能簽正式契約：'+nextBond(p);
 if(b===2&&!((p.ev|0)>=2&&G.guard[D.BOND_GATE[p.name]]))return p.name+'還不能簽無期契約：'+nextBond(p);return''}
function payDebt(){if(G.in||BT||G.base||G.loc!==D.SMITH)return;if(!G.guard[D.BASE_NEED]){toast('要先打倒'+FL[D.BASE_NEED].n+'的首領');return}if(G.pts<D.DEBT){toast('納爾不夠（要 '+D.DEBT+'）');return}
 G.pts-=D.DEBT;G.base=true;note('替葛蕾妲還清債務，殘火工坊成為隊伍的據點');recruitCheck();persist();toast('殘火工坊成為據點');render()}
function buyRoom(k){if(G.in||BT||!G.base||G.loc!==D.SMITH)return;var c,nm;
 if(k.indexOf('p:')===0){nm=k.slice(2);if(!person(nm)||G.proom[nm])return;c=D.ROOM_PERSONAL;if(G.pts<c){toast('納爾不夠');return}G.pts-=c;G.proom[nm]=1;note('擴建：'+nm+'的個人房')}
 else{var R0=D.ROOMS[k];if(!R0||G.rooms[k])return;c=R0.c;if(G.pts<c){toast('納爾不夠');return}G.pts-=c;G.rooms[k]=1;note('擴建：'+R0.n)}
 persist();render()}
function cardPrice(k){return Math.round((D.CARD_PRICE[k]||500)*(partyHas('merchant')?1.1:1))}
function sellCard(k){if(G.in||BT||G.loc!==D.CARD_SHOP||!(G.cards[k]>0))return;var p=cardPrice(k);G.cards[k]--;G.pts+=p;note('賣出'+k+'的卡片 '+p+' 納爾');setFlag('sold');persist();render()}
function bountyHit(k){var b=G.bounty;if(!b)return null;Object.keys(k).forEach(function(n){if(spOf(n)===b.sp)b.n+=k[n]});if(b.n<b.need)return null;G.bounty=null;note('懸賞完成：'+b.sp);return{pay:b.pay,msg:'完成蜜絲緹帶回的懸賞（'+b.sp+'×'+b.need+'），賞金 '+b.pay+' 納爾'}}
function knownSpecies(){var o={};for(var f=1;f<FL.length;f++){if(f===1||G.guard[f-1]||G.guard[f])FL[f].mons.forEach(function(m){o[m]=1})}return Object.keys(o)}
function deepest(){var d=1;for(var f=1;f<FL.length;f++)if(G.guard[f])d=f;return d}
function stayers(){return G.roster.filter(function(p){return G.party.indexOf(p.name)<0&&p.state!=='dead'})}
function lvUp(u,x){u.xp=(u.xp||0)+x;var l0=u.lv;while(u.xp>=xpNeed(u.lv)){u.xp-=xpNeed(u.lv);u.lv++}return u.lv>l0}
function nightPlace(n){if(!n)return G.base?'據點的大廳':'旅館的房間';if(G.base)return G.proom[n]?n+'的個人房':'據點的大廳';return'旅館'}
function endDay(who){if(G.in||BT||G.dead)return;if(who&&!person(who))return;var L=['【夜晚】第 '+G.day+' 天結束'],went=G.today.went,nd=G.day+1,out=[],stay=stayers();
 G.loc=sleepLoc();
 if(went){partyList().forEach(function(p){p.days=(p.days|0)+1});
  stay.forEach(function(p){var n=p.name;
   if(n==='葛蕾妲'){var g=newGear(pick(['w','a','x']),smithLv('g'));g.by='葛蕾妲';G.bag.push(g);out.push('葛蕾妲留在工坊打了一件'+g.n+gearSlotTxt(g))}
   else if(n==='赫爾嘉'){var oth=stay.filter(function(x){return x!==p}),x=Math.round(G.today.xp*D.STAY_XP);if(oth.length&&x>0){oth.forEach(function(o){lvUp(o,x)});out.push('赫爾嘉帶留守的人操練（'+oth.map(function(o){return o.name}).join('、')+' 經驗 +'+x+'）')}else out.push('赫爾嘉一個人練了一整天')}
   else if(n==='伊瑟琳'){G.buff.bless=nd;out.push('伊瑟琳替明天下迷宮的人祈福（每場戰鬥開始時回復 '+Math.round(D.BLESS*100)+'% 生命）')}
   else if(n==='蜜絲緹'){var sp=pick(knownSpecies()),pay=lvOf(deepest())*D.BOUNTY_PAY;G.bounty={sp:sp,n:0,need:D.BOUNTY_NEED,pay:pay};out.push('蜜絲緹帶回一張懸賞：打倒'+sp+' '+D.BOUNTY_NEED+' 隻，賞金 '+pay+' 納爾')}
   else if(n==='奧黛菈'){var ks=Object.keys(G.today.kills).sort(function(a,b){return G.today.kills[b]-G.today.kills[a]});if(ks.length){G.buff.study={sp:ks[0],day:nd};out.push('奧黛菈研究了'+ks[0]+'的弱點（明天對牠的魔法傷害 +'+Math.round(D.STUDY*100)+'%）')}else out.push('奧黛菈今天沒有資料可研究')}
   else if(n==='瑪蓮'){var tf=Math.min(FL.length-1,deepest()+1),c=revealPart(tf,D.SCOUT);out.push('瑪蓮去探了'+FL[tf].n+'的路（揭開 '+c+' 格地圖）')}
   else if(n==='蓓姬'){G.broker=(G.broker|0)+1;if(G.broker>=D.BROKER_DAYS){G.broker=0;var cs=knownSpecies().filter(function(x){return D.CARD[x]}),cc=pick(cs);G.cards[cc]=(G.cards[cc]|0)+1;out.push('蓓姬替你弄到一張'+cc+'的卡片')}else out.push('蓓姬在打聽卡片（'+G.broker+'/'+D.BROKER_DAYS+' 天）')}
   else if(n==='朵莉'){G.items.potion=(G.items.potion|0)+D.HERB_N;out.push('朵莉做了 '+D.HERB_N+' 瓶回復藥')}});
  if(G.base&&G.rooms.bath){G.buff.bath=nd;out.push('大家泡過澡（明天生命上限 +'+Math.round(D.BATH_HP*100)+'%）')}}
 else L.push('今天沒有下迷宮，留守的人沒有產出。');
 if(out.length)L.push('留守與據點：'+out.join('；'));
 if(G.today.xp)L.push('今天隊伍取得經驗 '+G.today.xp+'。');
 L.push('今晚：'+(who?'和'+who+'在'+nightPlace(who)+'度過':'獨自在'+nightPlace(null)+'休息')+'。請寫這一段夜晚的相處，最後寫到第 '+nd+' 天早上醒來。');
 G.day=nd;G.today={went:0,xp:0,kills:{}};healAll();note('第 '+nd+' 天');persist();closeModal();sendOut(L.join('\n'))}
function revealPart(f,ratio){var d=fd(f),s=G.seen[f]||(G.seen[f]={}),cells=[];d.grid.forEach(function(r,y){r.forEach(function(c,x){if(c!=='#'&&!s[x+','+y])cells.push([x,y])})});
 var n=Math.round(cells.length*ratio);for(var i=0;i<n&&cells.length;i++){var j=Math.floor(Math.random()*cells.length),c=cells.splice(j,1)[0];s[c[0]+','+c[1]]=1}return n}
function nightMenu(){if(G.in||BT)return;var h='<h3>🌙 結束第 '+G.day+' 天</h3><div class="mut">'+(G.today.went?'今天下過迷宮：留守的同伴會有產出。':'今天還沒下迷宮：留守的同伴不會有產出。')+'今晚要和誰一起度過？選了之後會把這一天的結算交給 AI，寫夜晚的場面。</div>';
 G.roster.filter(function(p){return p.state!=='dead'}).forEach(function(p){h+='<button class="btn wide" data-m="night" data-a="'+esc(p.name)+'">'+esc(p.name)+'｜'+BOND[p.bond|0]+'｜'+nightPlace(p.name)+'</button>'});
 h+='<button class="btn wide" data-m="night" data-a="">獨自休息</button><button class="btn" data-m="close">再等等</button>';modal(h)}
function dayCard(){var st2=stayers(),h='<h3>📅 第 '+G.day+' 天</h3><div class="card"><div class="row"><span>今天</span><span>'+(G.today.went?'已下過迷宮':'還沒下迷宮')+'</span></div><div class="row"><span>住處</span><span>'+LOC[sleepLoc()]+(G.base?'（據點）':'')+'</span></div>';
 if(st2.length)h+='<div class="row"><span>留守</span><span>'+st2.map(function(p){return esc(p.name)}).join('、')+'</span></div><div class="mut">'+st2.map(function(p){return esc(p.name)+'：'+(D.STAY[p.name]||'')}).join('<br>')+'</div>';
 if(G.bounty)h+='<div class="row"><span>懸賞</span><span>'+G.bounty.sp+' '+G.bounty.n+'/'+G.bounty.need+'（賞金 '+G.bounty.pay+'）</span></div>';
 var bf=[];if(G.buff.bless===G.day)bf.push('伊瑟琳的祝福');if(G.buff.bath===G.day)bf.push('泡過澡');if(G.buff.study&&G.buff.study.day===G.day)bf.push('弱點研究：'+G.buff.study.sp);if(bf.length)h+='<div class="row"><span>今天的加成</span><span>'+bf.join('、')+'</span></div>';
 return h+'<button class="btn amb wide" data-m="nightmenu"'+((G.in||BT)?' disabled':'')+'>🌙 結束這一天</button></div>'}
function baseHtml(){var h='<h3>據點</h3><div class="card">';
 if(!G.base){h+='<div class="mut">殘火工坊被放款商人巴澤爾抵押著。替葛蕾妲還清 '+D.DEBT+' 納爾的債，工坊就歸隊伍使用：可以在這裡過夜、擴建房間、讓同伴留守，Warp 也會改回這裡。</div>';
  h+=G.guard[D.BASE_NEED]?'<button class="btn amb wide" data-m="debt" '+(G.pts>=D.DEBT?'':'disabled')+'>替葛蕾妲還債（'+D.DEBT+' 納爾）</button>':'<div class="mut">🔒 要先打倒'+FL[D.BASE_NEED].n+'的首領（空樹守）。</div>';return h+'</div>'}
 h+='<div class="mut">房間：工坊、大廳。擴建後的效果在結束一天時生效。</div>';
 Object.keys(D.ROOMS).forEach(function(k){var R0=D.ROOMS[k];h+='<div class="shop-item"><div class="nm">'+R0.n+'<small>'+R0.d+'</small></div>'+(G.rooms[k]?'<span class="tag ok">已擴建</span>':'<span class="price">'+R0.c+'</span><button class="btn" data-m="room" data-a="'+k+'" '+(G.pts>=R0.c?'':'disabled')+'>擴建</button>')+'</div>'});
 G.roster.forEach(function(p){h+='<div class="shop-item"><div class="nm">'+esc(p.name)+'的個人房<small>可以留宿、解鎖她的個人事件</small></div>'+(G.proom[p.name]?'<span class="tag ok">已擴建</span>':'<span class="price">'+D.ROOM_PERSONAL+'</span><button class="btn" data-m="room" data-a="p:'+esc(p.name)+'" '+(G.pts>=D.ROOM_PERSONAL?'':'disabled')+'>擴建</button>')+'</div>'});
 return h+'</div>'}
function cardShopHtml(){var ks=Object.keys(G.cards||{}).filter(function(k){return G.cards[k]>0}),h='<h3>'+LOC[D.CARD_SHOP]+'・收購魔物卡片</h3><div class="card">';
 if(!ks.length)return h+'<div class="mut">你身上沒有魔物卡片。</div></div>';
 ks.forEach(function(k){var p=cardPrice(k);h+='<div class="shop-item"><div class="nm">'+esc(k)+'的卡片<small>持有 '+G.cards[k]+'</small></div><span class="price">'+p+'</span><button class="btn" data-m="sellc" data-a="'+esc(k)+'">賣</button></div>'});
 return h+'</div>'+(partyHas('merchant')?'<div class="mut">隊伍裡有商人，收購價 +10%。</div>':'')}
"""
rep("function apply(ev){", NEW + "function apply(ev){")

# --- 點擊 ---
rep(" if(m==='gear'){gearMenu(a);return}",
    " if(m==='nightmenu'){nightMenu();return}if(m==='night'){endDay(a);return}if(m==='debt'){payDebt();return}if(m==='room'){buyRoom(a);return}if(m==='sellc'){sellCard(a);return}\n if(m==='gear'){gearMenu(a);return}")

# --- 畫面 ---
rep("function statHtml(){var h='',s=st(G);", "function statHtml(){var h=G.in?'':dayCard(),s=st(G);")
rep("else if(G.loc===D.SMITH){h+=smithTop();", "else if(G.loc===D.SMITH){h+=baseHtml()+smithTop();")
rep("+'<div class=\"mut\">買了什麼，AI 會在你下次說話時知道。</div>'}", "+'<div class=\"mut\">買了什麼，AI 會在你下次說話時知道。</div>'+(G.loc===D.CARD_SHOP?cardShopHtml():'')}")

# --- AI 摘要 ---
rep(" o['隊伍']=partyList().map(function(p){var s=st(p),t=tplOf(p);return{'名':p.name,'職業':JOB[p.job].n+' Lv.'+p.jobs[p.job].lv,'等級':p.lv,'站位':rowOf(p)==='f'?'前衛':'後衛','生命':p.hp+'/'+s.hp,'契約':BOND[p.bond|0]}});\n var wait=G.roster.filter(function(r){return G.party.indexOf(r.name)<0});if(wait.length)o['待命同伴']=wait.map(function(p){return p.name});",
    " o['第幾天']=G.day+(G.today.went?'（今天已下過迷宮）':'');o['據點']=G.base?'殘火工坊（房間：工坊、大廳'+Object.keys(G.rooms).map(function(k){return'、'+D.ROOMS[k].n}).join('')+Object.keys(G.proom).map(function(n){return'、'+n+'的個人房'}).join('')+'）':'尚未取得（住旅館）';\n o['隊伍']=partyList().map(function(p){var s=st(p),t=tplOf(p);return{'名':p.name,'職業':JOB[p.job].n+' Lv.'+p.jobs[p.job].lv,'等級':p.lv,'站位':rowOf(p)==='f'?'前衛':'後衛','生命':p.hp+'/'+s.hp,'契約':BOND[p.bond|0],'同行天數':p.days|0,'個人事件':(p.ev|0)+'/2','下一階段':nextBond(p)}});\n var wait=G.roster.filter(function(r){return G.party.indexOf(r.name)<0});if(wait.length)o['留守／待命同伴']=wait.map(function(p){return{'名':p.name,'契約':BOND[p.bond|0],'個人事件':(p.ev|0)+'/2','下一階段':nextBond(p)}});\n var rc=recruitable();if(rc.length)o['可以招募（還沒加入）']=rc.map(function(n){return n+'：'+D.RECRUIT[n].d});\n if(G.bounty)o['懸賞']=G.bounty.sp+' '+G.bounty.n+'/'+G.bounty.need;")
rep("t+='如果是【戰鬥結果】：只寫戰後，不重演、不改結果。';",
    "t+='如果是【戰鬥結果】：只寫戰後，不重演、不改結果。';\n t+='如果是【夜晚】：寫當晚和指定同伴在指定地點的相處，再寫到隔天早上；留守產出與數字照紀錄，不要改。';\n t+='招募：只有「可以招募」清單裡的人能用 ally_join 加入，其他人可以出場但不會加入。契約：個人事件寫完時輸出 {\"type\":\"ally\",\"name\":\"名字\",\"story\":1 或 2}；只有「下一階段」的條件都打勾時，才能輸出 bond 升一階，否則手帳會拒絕。';")

# --- 測試鉤子 ---
rep("window.__t={craft:craft,", "window.__t={endDay:endDay,nightMenu:nightMenu,payDebt:payDebt,buyRoom:buyRoom,sellCard:sellCard,recruitOk:recruitOk,recruitable:recruitable,setFlag:setFlag,apply:apply,bondBlock:bondBlock,revealPart:revealPart,sleepLoc:sleepLoc,craft:craft,")

# --- 導覽 ---
rep("['離開迷宮',", "['一天的循環','白天下迷宮，回到地面後在狀態頁按「🌙 結束這一天」，選一位同伴共度夜晚。沒帶下去的同伴會留守，各自有產出（只有當天有人下迷宮才算）。打倒灰榆第 4 層首領後，可以在殘火工坊替葛蕾妲還債，把工坊變成據點。'],['離開迷宮',")

open(dst, 'w', encoding='utf-8').write(s)
print('ok', len(s.encode('utf-8')))
