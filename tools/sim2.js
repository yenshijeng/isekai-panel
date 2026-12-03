// 進度模擬：node tools/sim2.js [配法...]
// 從灰榆第 1 層一路打到珀蘭第 12 層。每層打 10 組雜兵（每 4 組在入口休息一次），休息後打首領；輸了就休息重打（最多 3 次）。
// 玩家行為：第 1 層先刻意拿僧侶（徒手）、魔法使（卷軸 5 次）、暗殺者（毒）；之後依配法把想要的職業放進職業欄。
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
function el(){return{innerHTML:'',textContent:'',value:'',_h:null,scrollTop:0,dataset:{},style:{},width:480,height:300,classList:{add(){},remove(){},contains(){return false}},addEventListener(){},querySelector(){return null},select(){},getContext(){return ctx2d},toDataURL(){return'data:,'},closest(){return null},remove(){}}}
const ctx2d=new Proxy({},{get(t,k){if(k==='createLinearGradient'||k==='createRadialGradient')return()=>({addColorStop(){}});if(k in t)return t[k];return()=>{}},set(t,k,v){t[k]=v;return true}});
const els={},timers=[],store={};
const sb={console,Math,JSON,Object,Array,String,Number,Date,parseInt,parseFloat,isNaN,Error,Float32Array,RegExp,
 document:{getElementById:id=>els[id]||(els[id]=el()),createElement:()=>el(),addEventListener(){}},
 localStorage:{getItem:k=>(k in store?store[k]:null),setItem:(k,v)=>{store[k]=String(v)}},
 setTimeout:fn=>{timers.push(fn);return timers.length},clearTimeout(){},requestAnimationFrame(){},addEventListener(){},
 btoa:s=>Buffer.from(s,'binary').toString('base64'),atob:s=>Buffer.from(s,'base64').toString('binary'),unescape,escape,encodeURIComponent,decodeURIComponent};
sb.window=sb;sb.parent=sb;vm.createContext(sb);
const flush=()=>{let n=0;while(timers.length&&n++<1000)timers.shift()()};
vm.runInContext(fs.readFileSync(path.join(root,'data.js'),'utf8'),sb);
vm.runInContext(fs.readFileSync(path.join(root,'index.html'),'utf8').match(/<script>\n([\s\S]*?)<\/script>/)[1],sb);
const T=sb.__t;T.bootNow();const T_=T,D=sb.ISK_DATA;sb.__fast=1;sb.toast=()=>{};
['EN_HP','EN_DMG','SCALE','XP_GAP','XP_GAP_MIN'].forEach(k=>{if(process.env[k])D[k]=+process.env[k]});
if(process.env.BHP){D.BOSS_MULT.normal.hp=+process.env.BHP;D.BOSS_MULT.uniq.hp=Math.round(+process.env.BHP*1.1)}

const JOIN={'葛蕾妲':1,'朵莉':2,'赫爾嘉':3,'伊瑟琳':5,'瑪蓮':8,'蜜絲緹':11,'蓓姬':12,'奧黛菈':15};
const PICK=['赫爾嘉','葛蕾妲','伊瑟琳','蜜絲緹','奧黛菈','瑪蓮','朵莉','蓓姬'];
const WANT={
 '不配點':[],
 '神兵流':['knight','swordsman','warrior','explorer'],
 '多職流':['wizard','shrine','knight','mage','priest','warrior','swordsman','explorer','assassin'],
 '練功流':['knight','swordsman','warrior','priest','explorer']
};
let G;

// ===== M3-5 加成（EXTRA=1）：掉到的卡片自動融合、取得據點後泡澡、伊瑟琳留守祈福（她不在隊上時） =====
const EXTRA=!!process.env.EXTRA;let FUSED=0;
const PRIO=['鐵角牛','水道蛭','泥殼蟹','灰羽梟','燐火蛾','鏡鱗魚人','珊瑚傀','毒棘蠍','苔菇','纏根木','獨眼岩偶','絲繭蟲','絨角兔'];
function slotFor(u,k){const gs=u===G?G.gear:(u.gear||(u.gear={}));if(k==='w'&&u===G&&G.bp.weapon)return null;
  let g=gs[k];if(g&&g.slot-g.sk.length>0)return g;
  for(let i=0;i<12;i++){G.loc='smith';T.craft(k+':g');const n=G.bag[G.bag.length-1];if(n&&n.slot>0){T.equip(u===G?'@':u.name,n.id);return gs[k]}G.bag.pop()}return null}
function autoFuse(){const mem=[G].concat(G.party.map(n=>G.roster.find(r=>r.name===n)));
  for(const c of PRIO){while(G.cards[c]>0){const C=D.CARD[c];let done=false;
    for(const u of mem){const fx=T.cardFx(u);for(const k of['w','a','x']){const e=k==='w'?C.w:C.a;if(!e||fx[e[0]])continue;const g=slotFor(u,k);if(!g)continue;
      const up=(G.cards['鏽牙鼬']|0)>0&&!!e[2];const n0=G.cards[c];T.fuse(g.id,c,up);if(G.cards[c]===n0)return;FUSED++;done=true;break}if(done)break}
    if(!done)break}}}
function extraDay(f){if(!EXTRA)return;autoFuse();if(f>4){G.base=true;G.rooms.bath=1;G.buff.bath=G.day}
  if(G.roster.some(r=>r.name==='伊瑟琳')&&G.party.indexOf('伊瑟琳')<0)G.buff.bless=G.day}
function heal(){[G].concat(G.roster).forEach(u=>{const s=T.st(u);u.hp=s.hp;u.mp=s.mp})}
function arrange(preset){const w=WANT[preset];if(!w.length)return;
  // 想要的職業裡，已經擁有的依序放進職業欄；上級職業取代下級
  const up={knight:'warrior',wizard:'mage',shrine:'priest',adventurer:'explorer'},own=w.filter(j=>G.jobs[j]);
  const list=own.filter(j=>!Object.keys(up).some(u=>up[u]===j&&G.jobs[u]));
  const act=list.slice(0,1+((G.bp.slot)|0));
  // 第一職業挑等級最高的（點數最多），不夠點數就保持原狀
  act.sort((a,b)=>G.jobs[b].lv-G.jobs[a].lv);
  if(T.bpSpent()<=98+G.jobs[act[0]].lv)G.active=act;}
function hero(B){const P=B.party[0],fsL=B.foes.map((x,i)=>[x,i]).filter(o=>o[0].hp>0),sk=T.unitSkills(G),has=k=>sk.indexOf(k)>=0&&P.mp>=D.SKILL[k].mp;
  const low=B.party.filter(p=>p.hp>0&&p.hp<p.max*.4);
  if(low.length&&has('mend')){B.healSk='mend';return['__heal',B.party.indexOf(low[0])]}
  if(fsL.length>=3&&has('storm'))return['storm'];if(fsL.length>=3&&has('fstorm'))return['fstorm'];
  const tg=fsL.sort((a,b)=>a[0].hp-b[0].hp)[0];
  if(has('ball'))return['ball',tg[1]];
  for(const[k,e]of[['fireball','火'],['waterball','水'],['windball','風'],['earthball','土']])if(has(k)&&tg[0].weak.indexOf(e)>=0)return[k,tg[1]];
  for(const k of['str','slash','dclaw','wild'])if(has(k))return[k,tg[1]];
  if(has('fireball')&&G.bp.int)return['fireball',tg[1]];
  return['atk',tg[1]];}
function fight(type,foes,preset){T.startBattle({type,id:'s'+Math.random(),foes,ctx:'dg'});let n=0;
  while(T.BT()&&!T.BT().over&&n++<400){const B=T.BT();if(B.mode!=='cmd')break;const a=hero(B);
    if(a[0]==='__heal'){T.cmd('mend');T.healP(a[1]);continue}T.cmd(a[0],a[1]);}
  const B=T.BT(),res=B?B.over:'?',rounds=B?B.round:0,downs=B?B.party.filter(p=>p.hp<=0).length:0;flush();return{res,rounds,downs};}
function healCmd(i){/* mend 走治療選單：直接呼叫內部治療 */}
function groupFor(cfg){const cap=D.encounterCap(cfg.elv||cfg.lv),r=Math.random,kind=r()<.6?cfg.mons[0]:cfg.mons[Math.floor(r()*cfg.mons.length)];
  let cnt=Math.min(cap,1+(r()<.5?1:0)+(r()<.25?1:0)+(r()<.12?1:0));if(D.EN[kind].pack)cnt=cap;const o=[];for(let i=0;i<cnt;i++)o.push(D.EN[kind].pack||r()<.7?kind:cfg.mons[Math.floor(r()*cfg.mons.length)]);return o}
function run(preset){
  T.act2('doReset');G=T.G();G.started=true;G.tourDone=true;G.name='測';G.pts=99999;
  T.join('葛蕾妲');T.fixSave();FUSED=0;
  if(preset!=='不配點')T.bpPreset(preset);
  const rows=[];let wipes=0;
  for(let f=1;f<D.FL.length;f++){const cfg=D.FL[f];
    Object.keys(JOIN).forEach(n=>{if(JOIN[n]===f){T.add(n);const pick=PICK.filter(x=>G.roster.some(r=>r.name===x)).slice(0,5);G.party=pick}});
    G.loc=cfg.dg==='hui'?'hgate':'pgate';G.bound=[];for(let i=1;i<f;i++)G.bound.push(i);
    extraDay(f);G.loc=cfg.dg==='hui'?'hgate':'pgate';T.enter(f);flush();arrange(preset);heal();
    if(f===1){ // 刻意拿職業
      fight('mon',['苔菇'],preset);  // 先打一場熱身
      T.startBattle({type:'mon',id:'fist',foes:['苔菇'],ctx:'dg'});T.BT().foes[0].hp=1;T.cmd('fist',0);flush();
      G.items.scroll=6;for(let i=0;i<5;i++){T.startBattle({type:'mon',id:'sc'+i,foes:['苔菇'],ctx:'dg'});T.BT().foes[0].hp=10;T.cmd('i_scroll',0);let k=0;while(T.BT()&&!T.BT().over&&k++<20)T.cmd('def');flush()}
      G.items.venom=1;T.startBattle({type:'mon',id:'vn',foes:['苔菇'],ctx:'dg'});T.cmd('i_venom',0);let k=0;while(T.BT()&&!T.BT().over&&k++<20){T.BT().foes[0].hp=1;T.cmd('def')}flush();
      arrange(preset);heal();}
    let worst=100,lost=0;
    for(let i=0;i<10;i++){if(i%4===0)heal();const r=fight('mon',groupFor(cfg),preset);if(r.res==='lose'){lost++;T.act2('doWipe');flush();G.loc=cfg.dg==='hui'?'hgate':'pgate';T.enter(f);flush();heal()}
      const pct=Math.round(100*[G].concat(G.party.map(n=>G.roster.find(r=>r.name===n))).reduce((a,u)=>a+u.hp,0)/[G].concat(G.party.map(n=>G.roster.find(r=>r.name===n))).reduce((a,u)=>a+T.st(u).hp,0));worst=Math.min(worst,pct)}
    heal();let br,tries=0;do{br=fight('boss',[cfg.boss],preset);tries++;if(br.res==='lose'){lost++;T.act2('doWipe');flush();G.loc=cfg.dg==='hui'?'hgate':'pgate';T.enter(f);flush();heal()}}while(br.res!=='win'&&tries<3);
    wipes+=lost;
    rows.push({bd:br.downs,f:cfg.n.replace('大迷宮','').replace('迷宮',''),lv:G.lv,first:D.JOB[G.active[0]].n+G.jobs[G.active[0]].lv,act:G.active.map(j=>D.JOB[j].n).join('、'),bp:T.bpTotal(),worst,boss:br.res==='win'?br.rounds+'回':'✗',lost,tries});
    if(G.in){T.exit();flush()}
  }
  return{rows,wipes};
}
const presets=process.argv.slice(2).length?process.argv.slice(2):['不配點','神兵流','多職流','練功流'];
const QUIET=!!process.env.QUIET;
for(const p of presets){const{rows,wipes}=run(p);
  const avg=a=>(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1),wh=rows.map(r=>r.worst),br=rows.filter(r=>r.boss!=='✗').map(r=>parseInt(r.boss)),fail=rows.filter(r=>r.boss==='✗').length,hard=rows.filter(r=>r.lost>0).map(r=>r.f);
  console.log(`${p}${EXTRA?'（含卡片'+FUSED+'張）':''}｜全滅 ${wipes}｜雜兵後最低HP 平均 ${avg(wh)}%、最低 ${Math.min(...wh)}%｜首領 平均 ${avg(br)} 回、平均倒地 ${avg(rows.map(r=>r.bd))} 人${fail?'、打不過 '+fail+' 層':''}${hard.length?'｜吃過全滅：'+hard.join(' '):''}`);
  if(QUIET)continue;console.log('\n### '+p+'（全程全滅 '+wipes+' 次）');
  console.log('樓層｜主角 Lv｜第一職業｜點數總數｜雜兵後最低HP%｜首領｜全滅');
  rows.forEach(r=>console.log(`${r.f}｜${r.lv}｜${r.first}｜${r.bp}｜${r.worst}%｜${r.boss}｜${r.lost}`));
  console.log('最後啟用：'+rows[rows.length-1].act);}
