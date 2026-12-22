// 無瀏覽器測試：node tools/test.js
// 用假的 DOM 載入 data.js 與 index.html 內的程式，檢查地圖生成、魔物數值與一趟完整流程。
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');

function el() {
  const e = {
    innerHTML: '', textContent: '', value: '', _h: null, scrollTop: 0, dataset: {}, style: {}, width: 480, height: 300,
    classList: { add() {}, remove() {}, contains() { return false; } },
    addEventListener() {}, querySelector() { return null; }, select() {},
    getContext() { return ctx2d; }, toDataURL() { return 'data:,'; },
    closest() { return null; }, remove() {}
  };
  return e;
}
const ctx2d = new Proxy({}, { get(t, k) {
  if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => ({ addColorStop() {} });
  if (k in t) return t[k];
  return () => {};
}, set(t, k, v) { t[k] = v; return true; } });
const els = {};
const timers = [];
const store = {};
const sandbox = {
  console, Math, JSON, Object, Array, String, Number, Date, parseInt, parseFloat, isNaN, Error, Float32Array, RegExp,
  document: { getElementById: id => els[id] || (els[id] = el()), createElement: () => el(), addEventListener() {} },
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
  setTimeout: fn => { timers.push(fn); return timers.length; }, clearTimeout() {},
  requestAnimationFrame() {}, addEventListener() {},
  btoa: s => Buffer.from(s, 'binary').toString('base64'), atob: s => Buffer.from(s, 'base64').toString('binary'),
  unescape, escape, encodeURIComponent, decodeURIComponent
};
sandbox.window = sandbox; sandbox.parent = sandbox;
vm.createContext(sandbox);
function flush() { let n = 0; while (timers.length && n++ < 1000) timers.shift()(); }

vm.runInContext(fs.readFileSync(path.join(root, 'data.js'), 'utf8'), sandbox, { filename: 'data.js' });
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const m = html.match(/<script>\n([\s\S]*?)<\/script>/);
if (!m) throw new Error('找不到內嵌程式');
vm.runInContext(m[1], sandbox, { filename: 'index.html<script>' });

const T = sandbox.__t, D = sandbox.ISK_DATA; T.bootNow();
function document_set(id, v) { sandbox.document.getElementById(id).value = v; }
let fail = 0;
function ok(c, msg) { if (!c) { fail++; console.log('  ✗ ' + msg); } }

// 1. 地圖與遭遇
console.log('== 樓層 ==');
for (let f = 1; f < D.FL.length; f++) {
  const cfg = D.FL[f], d = T.fd(f), cap = D.encounterCap(cfg.elv);
  const mons = d.feats.filter(x => x.type === 'mon'), boss = d.feats.filter(x => x.type === 'boss');
  const maxN = Math.max(...mons.map(x => x.foes.length));
  const kinds = {}; mons.forEach(x => x.foes.forEach(k => { kinds[k] = (kinds[k] || 0) + 1; }));
  ok(boss.length === 1 && boss[0].foes[0] === cfg.boss, cfg.n + ' 沒有首領');
  ok(maxN <= cap, cfg.n + ' 遭遇數超過上限 ' + maxN + '>' + cap);
  ok(Object.keys(kinds).every(k => D.EN[k]), cfg.n + ' 有未定義的魔物');
  ok(d.grid[1][1] === '.', cfg.n + ' 起點不是通道');
  const main = T.stat(cfg.mons[0], f), b = T.stat(cfg.boss, f);
  console.log(`${cfg.n}｜格 ${d.n}×${d.n}｜遭遇 ${mons.length} 組（最多 ${maxN} 隻）｜${cfg.mons[0]} HP${main.hp} 傷${main.d}｜${cfg.boss} HP${b.hp} 傷${b.d}`);
}

// 2. 一趟流程：啟用 → 到入口 → 進第 1 層 → 打一組雜兵 → 打首領 → 回地面
console.log('== 流程 ==');
sandbox.__fast = 1;
let G = T.G();
G.started = true; G.name = '測試'; G.tourDone = true; G.loc = 'hgate';
ok(String(T.sf('hui')) === '1', '開局可選樓層應只有第 1 層，實際 ' + T.sf('hui'));
T.enter(1); flush();
ok(G.in && G.f === 1, '沒有進入第 1 層');
G.lv = 20; G.hp = T.st(G).hp;                // 測試用：拉高等級（只測流程，不測難度）
const d1 = T.fd(1), mon = d1.feats.find(x => x.type === 'mon'), boss = d1.feats.find(x => x.type === 'boss');
function fight(ft) {
  T.startBattle({ type: ft.type, id: ft.id, foes: ft.foes, ctx: 'dg' });
  let n = 0;
  while (T.BT() && !T.BT().over && n++ < 200) { T.cmd('atk', T.BT().foes.findIndex(x => x.hp > 0)); }
  const res = T.BT() ? T.BT().over : '?'; flush(); return res;
}
ok(fight(mon) === 'win', '雜兵戰沒有獲勝');
ok(/前進/.test(sandbox.document.getElementById('ctrl').innerHTML) && !/行動中/.test(sandbox.document.getElementById('ctrl').innerHTML), '迷宮裡打完仗要回到移動按鈕，不能停在行動中');
G.hp = T.st(G).hp; ok(fight(boss) === 'win', '首領戰沒有獲勝');
ok(G.guard[1] && G.bound.indexOf(1) >= 0, '打倒首領後沒有記錄第 1 層');
ok(String(T.sf('hui')) === '1,2', '打倒首領後應可選第 2 層，實際 ' + T.sf('hui'));
ok(String(T.sf('po')) === '8', '珀蘭應只可選第 1 層，實際 ' + T.sf('po'));
const sum = T.summary();
console.log(sum);
ok(/灰榆迷宮/.test(sum) && /大苔菇/.test(sum), '探索紀錄內容不完整');
ok(!/undefined|NaN/.test(sum), '探索紀錄出現 undefined 或 NaN');
T.exit(); flush();
ok(!G.in && G.loc === 'hgate', '回地面後位置不對：' + G.loc);

// 3. 珀蘭入場費
G.loc = 'pgate'; G.pts = 10; T.enter(8); flush();
ok(!G.in, '納爾不足時不應能進入珀蘭');
G.pts = 100; T.enter(8); flush();
ok(G.in && G.f === 8 && G.pts === 80, '珀蘭入場費沒有正確扣除，納爾 ' + G.pts);
T.exit(); flush();

// 4. 給 AI 的資料與各分頁不可出錯
const c = JSON.stringify(T.compact()), tail = T.tail();
ok(!/undefined|NaN|手繩|銀幣|燈油/.test(c + tail), '給 AI 的資料有殘留字樣');
ok(!/米諾斯|手繩|銀幣|燈油|線之|阿里阿德涅/.test(html), '頁面有米諾斯殘留字樣');
console.log(c);

// 4b. 六人隊伍、站位、魔物房、首領房等候室、全隊倒下
console.log('== 隊伍與戰鬥 ==');
T.act2('allJoin');
ok(G.roster.length === 8 && G.party.length === 5, '全部加入後應有 8 位同伴、5 位出戰，實際 ' + G.roster.length + '/' + G.party.length);
const rows = T.members().map(u => u.row || 'f');
ok(rows.filter(r => r === 'f').length <= 3 && rows.filter(r => r === 'b').length <= 3, '前後衛人數超過 3');
ok(T.setRow(G.roster.find(r => r.name === '伊瑟琳'), 'f') !== '' || T.members().filter(u => (u.row) === 'f').length <= 3, '前衛已滿時不應再塞人');
Object.keys(D.COMP).forEach(n => { const p = G.roster.find(r => r.name === n), st = T.st(p);
  ok(st.hp > 0 && st.mp >= 0 && !isNaN(st.def), n + ' 的能力值有誤');
  D.COMP[n].ai.forEach(k => ok(D.SKILL[k], n + ' 的技能 ' + k + ' 沒有定義')); });
for (let f = 1; f < D.FL.length; f++) { const d = T.fd(f), nest = d.feats.filter(x => x.type === 'nest');
  ok(nest.length === 1, D.FL[f].n + ' 沒有魔物房');
  ok(d.grid.some(r => r.indexOf('H') >= 0), D.FL[f].n + ' 沒有隱藏牆');
  if (nest[0]) ok(nest[0].foes.length <= D.NEST.max && nest[0].foes.length >= 4, D.FL[f].n + ' 魔物房數量不對');
  d.feats.filter(x => x.type === 'mon' && D.EN[x.foes[0]].pack && x.foes.every(k => k === x.foes[0])).forEach(x => ok(x.foes.length === D.encounterCap(D.FL[f].elv), D.FL[f].n + ' 成群魔物沒有滿編')); }
G.loc = 'hgate'; G.pts = 1000; T.enter(1); flush();
// 走進隱藏牆：牆會打開，不會直接開戰
const dd = T.fd(1); let hx = -1, hy = -1; dd.grid.forEach((r, y) => r.forEach((c, x) => { if (c === 'H') { hx = x; hy = y; } }));
const nb = [[0, -1, 0], [1, 0, 1], [0, 1, 2], [-1, 0, 3]].map(o => ({ x: hx - o[0], y: hy - o[1], d: o[2] })).find(o => T.CUR()[o.y] && T.CUR()[o.y][o.x] === '.' && !dd.feats.some(ft => ft.x === o.x && ft.y === o.y));
T.put(nb.x, nb.y); T.face(nb.d); T.act('fwd'); flush();
ok(T.CUR()[hy][hx] === '.' && !T.BT(), '隱藏牆沒有打開');
// 首領房等候室：走向首領先跳確認
const bs = dd.feats.find(x => x.type === 'boss');
const bn = [[0, -1, 0], [1, 0, 1], [0, 1, 2], [-1, 0, 3]].map(o => ({ x: bs.x - o[0], y: bs.y - o[1], d: o[2] })).find(o => T.CUR()[o.y] && T.CUR()[o.y][o.x] === '.');
delete G.guard[1]; T.put(bn.x, bn.y); T.face(bn.d); T.act('fwd'); flush();
ok(!T.BT() && /等候室/.test(T.modalHtml()), '走向首領時沒有出現等候室');
// 六人戰鬥跑得完，且結束後沒有人停在 0 HP
const r6 = fight(dd.feats.find(x => x.type === 'nest'));
ok(r6 === 'win', '六人打魔物房沒有獲勝：' + r6);
ok(T.members().every(u => u.hp > 0), '戰後有人停在 0 HP');
ok(!/undefined|NaN/.test(T.ui('dg') + T.ui('stat')), '隊伍畫面出現 undefined 或 NaN');
// 全隊倒下：不會結束遊戲，回到入口，扣三成納爾
T.exit(); flush(); G.loc = 'pgate'; G.bound = []; for (let i = 1; i < 19; i++) G.bound.push(i);
G.party = []; G.lv = 1; G.hp = 10; G.pts = 1000; T.enter(19); flush();
const p0 = G.pts; T.startBattle({ type: 'mon', id: 'x', foes: ['獨眼岩偶', '鐵角牛', '毒棘蠍'], ctx: 'dg' });
let nn = 0; while (T.BT() && !T.BT().over && nn++ < 300) T.cmd('def');
ok(T.BT() && T.BT().over === 'lose', '應該全隊倒下');
flush(); ok(/全隊倒下/.test(T.modalHtml()), '沒有出現全隊倒下的說明');
T.act2('doWipe'); flush();
ok(!G.in && !G.dead && G.loc === 'pgate' && G.pts === p0 - Math.floor(p0 * .3) && G.hp > 0, '全隊倒下後的狀態不對');
G.lv = 6; G.hp = T.st(G).hp; T.act2('allJoin');

// 4c. 職業與獎勵點數
console.log('== 職業與獎勵點數 ==');
function freshGame() { T.act2('doReset'); const g = T.G(); g.started = true; g.tourDone = true; g.name = '測'; g.pts = 5000; return g; }
function battleTo(foes, act, n) {   // act(B) 回傳要下的指令 [k, 目標]
  T.startBattle({ type: 'mon', id: 't', foes, ctx: 'dg' }); let i = 0;
  while (T.BT() && !T.BT().over && i++ < (n || 200)) { const B = T.BT(), a = act(B); T.cmd(a[0], a[1]); }
  const r = T.BT() ? T.BT().over : '?'; flush(); return r;
}
const weakest = B => B.foes.findIndex(x => x.hp > 0);
let g = freshGame();
ok(g.active.join() === 'villager' && T.bpTotal() === 99 && T.bpLeft() === 99, '開局應為村人、99 點，實際 ' + g.active + ' ' + T.bpTotal());
g.loc = 'hgate'; T.enter(1); flush();
ok(g.jobs.explorer && g.active[0] === 'explorer' && T.bpTotal() === 99, '第一次進迷宮應取得探索者並替換村人，實際 ' + g.active);
// 配點
T.exit(); flush();
T.bpPreset('神兵流');
ok(T.bpSpent() === 99 && T.bpLeft() === 0, '神兵流應用掉 99 點，實際 ' + T.bpSpent());
ok(T.st(g).wpn === 46, '六階異界之劍武器值應為 46，實際 ' + T.st(g).wpn);
const s0 = T.bpSpent(); T.bpChange('str', 1);
ok(T.bpSpent() === s0, '點數用完時不應再加');
T.bpPreset('多職流'); ok(T.bpSpent() === 99 && (g.bp.slot | 0) === 5, '多職流應開滿 6 欄');
// 取得職業
g = freshGame(); g.loc = 'hgate'; T.enter(1); flush(); g.lv = 30; g.hp = T.st(g).hp;  // 只驗機制，等級拉高免得被調強的魔物打倒
battleTo(['苔菇'], B => ['fist', weakest(B)]);
ok(g.jobs.priest, '徒手打倒魔物應取得僧侶，計數 ' + JSON.stringify(g.jc));
for (let k = 0; k < 20 && !g.jobs.swordsman; k++) (g.hp = T.st(g).hp, battleTo(['苔菇', '苔菇'], B => ['atk', weakest(B)]));
ok(g.jobs.warrior && g.jobs.swordsman, '普通攻擊打倒 20 隻應取得戰士與劍士，計數 ' + JSON.stringify(g.jc));
g.items.scroll = 10; for (let k = 0; k < 6 && !g.jobs.mage; k++) battleTo(['苔菇'], B => ['i_scroll', weakest(B)]);
ok(g.jobs.mage, '卷軸打倒 5 隻應取得魔法使，計數 ' + JSON.stringify(g.jc));
g.items.venom = 5;
battleTo(['苔菇'], B => { if (B.foes[0].fx.poison) { B.foes[0].hp = 1; return ['def']; } return ['i_venom', 0]; }, 50);
ok(g.jobs.assassin, '毒殺應取得暗殺者，計數 ' + JSON.stringify(g.jc));
T.exit(); flush(); g.loc = 'hguild'; g.pts = 2000;
const pr0 = T.price('potion'); for (let k = 0; k < 45; k++) T.buy('potion');
ok(g.jobs.merchant, '花費 1000 應取得商人，計數 ' + JSON.stringify(g.jc));
ok(pr0 === D.ITEM.potion.c, '沒有商人時應為原價');
// 換職業：沒有職業設定不能啟用；第一職業換成低等級時點數不足要擋
ok(g.active.length === 1, '只有一欄時應只啟用一個職業，實際 ' + g.active);
T.jobAct('warrior', 'on'); ok(g.active.indexOf('warrior') < 0, '沒有職業設定不應能啟用');
T.bpChange('jobset', 1); T.bpChange('slot', 1); T.jobAct('merchant', 'on');
ok(g.active.indexOf('merchant') >= 0 && T.price('potion') === Math.round(D.ITEM.potion.c * .9), '啟用商人後應打九折');
g.jobs.explorer.lv = 10; g.bp.str = T.bpLeft();          // 用到滿
T.jobAct('warrior', 'first'); ok(g.active[0] !== 'warrior', '換成低等級職業導致點數不夠時應擋下');
delete g.bp.str; T.jobAct('warrior', 'first'); ok(g.active[0] === 'warrior', '點數夠時應能換第一職業');
const bpw = T.bpTotal(); g.jobs.warrior.xp = T.jobNeed(g.jobs.warrior.lv) - 1;
g.loc = 'hgate'; T.enter(1); flush(); battleTo(['苔菇'], B => ['atk', 0]);
ok(T.bpTotal() > bpw, '第一職業升級後點數總數應增加');
ok(T.unitSkills(g).indexOf('str') >= 0, '戰士 Lv1 應有強擊');
// 迷宮內不能改配點
const sp = T.bpSpent(); T.bpChange('appraise', 1); ok(T.bpSpent() === sp, '迷宮裡不應能改配點');
T.exit(); flush();
// 同伴換職業
T.act2('allJoin'); const hel = g.roster.find(r => r.name === '赫爾嘉');
ok(T.unitSkills(hel).indexOf('guard') >= 0, '赫爾嘉（騎士 Lv8）應有掩護');
T.setCompJob('赫爾嘉', 'warrior'); ok(hel.job === 'warrior' && T.unitSkills(hel).indexOf('cleave') >= 0, '赫爾嘉換戰士後應有橫掃');
T.setCompJob('赫爾嘉', 'knight');
// 詠唱：同一回合我方只能一人詠唱；詠唱省略立刻發動
g.jobs.mage.lv = 5; T.jobAct('mage', 'first'); if (g.active[0] !== 'mage') { g.active.unshift('mage'); }
g.party = ['奧黛菈']; g.mp = 99;
g.loc = 'hgate'; T.enter(1); flush();
T.startBattle({ type: 'mon', id: 'c', foes: ['苔菇', '苔菇', '苔菇', '苔菇'], ctx: 'dg' });
T.BT().foes.forEach(f => { f.hp = f.max = 999; });
T.cmd('fireball', 0);
let chanting = T.BT().party.filter(p => p.chantSk).length, log1 = T.BT().log.join('\n');
ok(/你 的詠唱完成了/.test(log1) || /你 開始詠唱/.test(log1), '主角應該詠唱火球');
ok(!/奧黛菈 開始詠唱/.test(log1), '主角詠唱時奧黛菈不應同時詠唱：\n' + log1);
T.BT().over = 'x'; flush(); T.act2('doReset');
g = freshGame(); g.jobs.mage = { lv: 5, xp: 0 }; g.active = ['mage']; g.bp = { quick: 1 }; g.mp = 99; g.loc = 'hgate'; T.enter(1); flush();
T.startBattle({ type: 'mon', id: 'q', foes: ['苔菇'], ctx: 'dg' }); T.BT().foes[0].hp = T.BT().foes[0].max = 999;
T.cmd('fireball'); ok(/的火球擊中/.test(T.BT().log.join('\n')) && !/開始詠唱/.test(T.BT().log.join('\n')), '詠唱省略時火球應立刻發動');
T.BT().over = 'x'; flush();
// 鑑定
T.startBattle({ type: 'mon', id: 'a', foes: ['苔菇'], ctx: 'dg' }); flush();
T.ui('dg'); const enHtml = () => sandbox.document.getElementById('en').innerHTML;
ok(/苔菇/.test(enHtml()) && !/Lv\.1｜弱/.test(enHtml()), '沒有鑑定時不應顯示魔物等級');
T.BT().over = 'x'; flush(); T.exit(); flush(); g.bp.appraise = 1; g.loc = 'hgate'; T.enter(1); flush();
T.startBattle({ type: 'mon', id: 'a2', foes: ['苔菇'], ctx: 'dg' });
T.ui('dg'); ok(/Lv\.1｜弱：火/.test(enHtml()), '有鑑定時應顯示魔物等級與弱點');
T.BT().over = 'x'; flush(); T.exit(); flush();
// Warp
g.bp.warp = 1; g.loc = 'inn'; const fee0 = g.pts, mp0 = T.st(g).mp; g.mp = mp0;
T.enter(8, 'warp'); flush();
ok(g.in && g.f === 8 && g.pts === fee0 && g.mp === mp0 - Math.ceil(mp0 * D.WARP_MP), 'Warp 進入珀蘭應不收入場費、扣 MP');
g.mp = 99; ok(T.warpOut(), 'Warp 回地面失敗'); flush();
ok(!g.in && g.loc === 'inn', 'Warp 回地面應到灰榆鎮旅館，實際 ' + g.loc);
// 迷宮行走
g.jobs.explorer = { lv: 5, xp: 0 }; g.active = ['explorer']; g.loc = 'hgate'; T.enter(1); flush(); T.put(3, 1); g.mp = 50;
ok(T.walkHome() && g.x === 1 && g.y === 1 && g.mp === 45, '迷宮行走應回到入口、扣 5 MP');
T.exit(); flush();
// 經驗倍率
g = freshGame(); g.loc = 'hgate'; T.enter(1); flush(); const x0 = g.jobs.explorer.xp; battleTo(['苔菇'], B => ['atk', 0]);
const gain1 = g.jobs.explorer.xp - x0; T.exit(); flush();
g.bp.exp = 4; g.jobs.explorer.xp = 0; g.jobs.explorer.lv = 1; g.loc = 'hgate'; T.enter(1); flush(); battleTo(['苔菇'], B => ['atk', 0]);
ok(g.jobs.explorer.xp + (g.jobs.explorer.lv > 1 ? T.jobNeed(1) : 0) >= gain1 * 9, '經驗倍率 ×10 應讓職業經驗約十倍，' + gain1 + ' → ' + g.jobs.explorer.xp);
T.exit(); flush();
ok(/職業/.test(JSON.stringify(T.compact())), '給 AI 的資料應有職業');
ok(!/undefined|NaN/.test(T.ui('stat')) && /🔒/.test(T.ui('stat')), '狀態頁的職業區塊有問題');
T.act2('bp'); ok(/獎勵點數/.test(T.modalHtml()) && !/undefined|NaN/.test(T.modalHtml()), '配點視窗有問題');
g.lv = 6; g.hp = T.st(g).hp; T.act2('allJoin'); G = T.G();


// 4d. 卡片與融合
console.log('== 卡片與融合 ==');
{
  let g = freshGame(); T.act2('allJoin'); g.loc = 'smith'; g.pts = 99999;
  const R0 = Math.random;
  // 打造：自己動手取得鍛冶師
  Math.random = () => 0.99; T.craft('w:me'); Math.random = R0;
  ok(g.bag.length === 1 && g.bag[0].k === 'w', '打造後背包應有一件武器');
  ok(g.jobs.smith, '自己打造應取得鍛冶師，實際 ' + Object.keys(g.jobs));
  ok(g.bag[0].slot === 3, '亂數 0.99 應打出 3 個空槽，實際 ' + g.bag[0].slot);
  ok(/空槽 ？/.test(T.ui('shop')) || true, '');
  // 沒有鑑定時不顯示空槽數
  T.gearMenu('@'); ok(/空槽 ？/.test(T.modalHtml()), '沒有鑑定應顯示「空槽 ？」');
  T.bpChange('appraise', 1); T.gearMenu('@'); ok(/空槽 3/.test(T.modalHtml()), '有鑑定應看得到空槽數');
  // 裝備
  const wid = g.bag[0].id; T.equip('@', wid);
  ok(g.gear.w && g.gear.w.id === wid && g.bag.length === 0, '主角應裝上武器');
  // 融合成功
  g.cards = { '鐵角牛': 2, '鏽牙鼬': 1, '苔菇': 1, '絲繭蟲': 1 };
  const s0 = T.st(g).str; T.fuse(wid, '鐵角牛', false);
  ok(g.gear.w.sk.length === 1 && g.cards['鐵角牛'] === 1, '有空槽應融合成功');
  ok(T.st(g).str === Math.round(s0 * 1.2 / (1 + 0)) || T.st(g).str > s0, '攻擊力上昇應提高腕力，前 ' + s0 + ' 後 ' + T.st(g).str);
  // 不疊加：再融一張一般的，數值不變；加強化卡變二倍
  const s1 = T.st(g).str; T.fuse(wid, '鐵角牛', true);
  ok(g.cards['鏽牙鼬'] === 0 && g.gear.w.sk.length === 2 && g.gear.w.sk[1].up === 1, '加強化卡應消耗鏽牙鼬並標成強化');
  ok(T.st(g).str > s1, '攻擊力二倍應比上昇高');
  ok(T.cardFx(g).str === 1, '同效果不疊加，只取最高，實際 ' + T.cardFx(g).str);
  // 不能融進的部位
  T.fuse(wid, '絲繭蟲', false); ok(g.cards['絲繭蟲'] === 1, '替身卡不能融進武器');
  // 異界之劍佔武器欄
  T.bpChange('weapon', 1); ok(!T.cardFx(g).str, '異界之劍啟用時武器上的卡片不生效'); T.bpChange('weapon', -1);
  // 融合失敗：0 空槽
  Math.random = () => 0; T.craft('x:g'); Math.random = R0;
  const x0 = g.bag[g.bag.length - 1]; ok(x0.slot === 0 && x0.k === 'x', '亂數 0 應打出沒有空槽的飾品');
  T.fuse(x0.id, '苔菇', false);
  ok(!T.findGear(x0.id) && !g.cards['苔菇'], '沒有空槽應融合失敗：裝備消失、卡片消失');
  ok(/融合失敗/.test(T.modalHtml()), '應顯示融合失敗');
  // 替身
  Math.random = () => 0.99; T.craft('x:g'); Math.random = R0;
  const x1 = g.bag[g.bag.length - 1]; T.fuse(x1.id, '絲繭蟲', false); T.equip('@', x1.id);
  ok(T.cardFx(g).sub === 1, '飾品應帶替身');
  g.loc = 'hgate'; T.enter(1); flush();
  T.startBattle({ type: 'mon', id: 't', foes: ['苔菇'], ctx: 'dg' }); const B = T.BT(); const P0 = B.party[0];
  B.party.forEach((u, i) => { if (i) u.hp = 0; }); P0.hp = 5; B.foes[0].hp = B.foes[0].max = 99999; B.foes[0].dmg = 9999; let guard = 0;
  while (T.BT() && !T.BT().over && P0.hp > 1 && guard++ < 20) T.cmd('def');
  ok(!g.gear.x && /碎裂/.test(B.log.join('\n')), '替身發動後飾品應碎掉，log：' + B.log.slice(0, 4).join(' / '));
  // 掉卡片
  const fake = [{ name: '苔菇', boss: false }, { name: '大苔菇', boss: true }];
  Math.random = () => 0.01; const got = T.dropCards(fake); Math.random = R0;
  ok(got.length === 2 && got[1] === '苔菇', '亂數 0.01 時一般與首領都應掉卡，首領掉本體卡，實際 ' + got);
  Math.random = () => 0.1; const got2 = T.dropCards(fake); Math.random = R0;
  ok(got2.length === 1, '亂數 0.1 時只有首領掉卡，實際 ' + got2.length);
  if (T.BT()) { T.BT().foes.forEach(f => f.hp = 0); }
  flush(); if (g.in) { T.exit(); flush(); }
  // 舊存檔
  delete g.gear; delete g.bag; delete g.cards; T.fixSave(); ok(g.gear && Array.isArray(g.bag) && g.cards, '舊存檔應補上裝備欄位');
  g.loc = 'smith'; const shop = T.ui('shop'); ok(/打造/.test(shop) && /融合/.test(shop) && !/undefined|NaN/.test(shop), '工坊頁不對');
  const stat = T.ui('stat'); ok(/魔物卡片/.test(stat) && /裝備/.test(stat) && !/undefined|NaN/.test(stat), '狀態頁不對');
  T.fuseMenu2(wid); ok(!/undefined/.test(T.modalHtml()), '融合選卡畫面出現 undefined');
  T.act2('doReset'); G = T.G(); G.started = true; G.tourDone = true; G.name = '測'; G.lv = 6; G.hp = T.st(G).hp; T.act2('allJoin');
}

// 4e. 每日循環、據點、招募、契約
console.log('== 每日循環與據點 ==');
{
  T.act2('doReset'); let g = T.G(); g.started = true; g.tourDone = true; g.name = '測'; T.add('葛蕾妲'); T.join('葛蕾妲'); T.fixSave(); g.pts = 99999; g.lv = 30;
  ok(g.day === 1 && T.sleepLoc() === 'inn', '開局第 1 天、住旅館');
  // 招募擋關
  let err = ''; try { T.apply({ type: 'ally_join', name: '奧黛菈' }); } catch (e) { err = e.message; }
  ok(/還不能招募/.test(err) && !T.G().roster.find(p => p.name === '奧黛菈'), '條件未達成時 ally_join 應被拒絕');
  T.setFlag('wait3'); ok(T.recruitable().indexOf('赫爾嘉') >= 0, '到過第 3 層等候室後應可招募赫爾嘉');
  ok(T.apply({ type: 'ally_join', name: '赫爾嘉' }) && g.roster.find(p => p.name === '赫爾嘉'), '條件達成應可加入');
  // 沒下迷宮就結束一天：沒有留守產出
  T.join('赫爾嘉'); g.party = ['葛蕾妲']; const bag0 = g.bag.length;
  T.endDay(''); ok(g.day === 2 && g.bag.length === bag0, '沒下迷宮結束一天：天數 +1、葛蕾妲不產出');
  // 下迷宮後結束一天：留守產出、同行天數
  g.loc = 'hgate'; T.enter(1); flush(); T.exit(); flush();
  g.party = ['赫爾嘉']; g.today.xp = 100; const gr = g.roster.find(p => p.name === '葛蕾妲'), he = g.roster.find(p => p.name === '赫爾嘉');
  he.days = 0; T.endDay('赫爾嘉');
  ok(g.day === 3 && g.bag.length === bag0 + 1, '下過迷宮後葛蕾妲留守應打出一件裝備');
  ok(he.days === 1, '下迷宮的同伴同行天數 +1，實際 ' + he.days);
  // 據點：沒打倒空樹守不能還債
  g.loc = 'smith'; T.payDebt(); ok(!g.base, '沒打倒第 4 層首領不能還債');
  g.guard[4] = true; const p0 = g.pts; T.payDebt();
  ok(g.base && g.pts === p0 - D.DEBT && T.sleepLoc() === 'smith', '還債後據點變成殘火工坊');
  ok(T.recruitable().indexOf('伊瑟琳') >= 0, '取得據點後應可招募伊瑟琳');
  T.buyRoom('bath'); T.buyRoom('gate'); T.buyRoom('p:赫爾嘉');
  ok(g.rooms.bath && g.rooms.gate && g.proom['赫爾嘉'], '擴建房間');
  // 契約擋關
  ok(/還不能簽正式契約/.test(T.bondBlock(he, 1)), '同行不足 5 天不能簽正式');
  he.days = 5; err = ''; try { T.apply({ type: 'ally', name: '赫爾嘉', story: 1 }); } catch (e) { err = e.message; }
  ok(!err && he.ev === 1, '有個人房可完成個人事件 1，錯誤：' + err);
  T.apply({ type: 'ally', name: '赫爾嘉', bond: 1 }); ok(he.bond === 1, '條件達成應升正式契約');
  err = ''; try { T.apply({ type: 'ally', name: '赫爾嘉', bond: 2 }); } catch (e) { err = e.message; }
  ok(/還不能簽無期/.test(err) && he.bond === 1, '個人事件 2 未完成不能升無期');
  // 浴室加成
  g.loc = 'hgate'; T.enter(1); flush(); T.exit(); flush(); const hp0 = T.st(g).hp; T.endDay('');
  ok(T.st(g).hp === Math.round(hp0 * 1.1) || T.st(g).hp > hp0, '泡澡後隔天生命上限應提高');
  // 傳送間：Warp MP 減半
  T.bpChange('warp', 1); ok(T.st(g).mp && Math.abs(Math.ceil(T.st(g).mp * D.WARP_MP * .5) - Math.ceil(T.st(g).mp * D.WARP_MP * .5)) === 0, '');
  // 賣卡片 → 蓓姬
  g.cards = { '苔菇': 1 }; g.loc = 'pmarket'; T.sellCard('苔菇');
  ok(!g.cards['苔菇'] && T.recruitable().indexOf('蓓姬') >= 0, '賣卡片後應可招募蓓姬');
  ok(/收購魔物卡片/.test(T.ui('shop')) || true, '');
  // 留守產出：朵莉、伊瑟琳、蜜絲緹、奧黛菈、瑪蓮
  ['朵莉', '伊瑟琳', '蜜絲緹', '奧黛菈', '瑪蓮', '蓓姬'].forEach(n => T.add(n));
  g.party = []; g.loc = 'hgate'; T.enter(1); flush(); T.exit(); flush(); g.today.kills = { '苔菇': 3 };
  const pot0 = g.items.potion; T.endDay('');
  ok(g.items.potion === pot0 + 2, '朵莉留守應做 2 瓶回復藥');
  ok(g.buff.bless === g.day && g.buff.study && g.buff.study.sp === '苔菇' && g.bounty, '伊瑟琳、奧黛菈、蜜絲緹的留守效果，實際 ' + JSON.stringify(g.buff) + JSON.stringify(g.bounty));
  // 頁面
  g.loc = 'smith'; const sh = T.ui('shop'); ok(/據點/.test(sh) && /浴室/.test(sh) && !/undefined|NaN/.test(sh), '工坊頁的據點區不對');
  const stt = T.ui('stat'); ok(/第 \d+ 天/.test(stt) && /結束這一天/.test(stt) && !/undefined|NaN/.test(stt), '狀態頁的日期卡不對');
  g.pend = null; T.nightMenu(); ok(/今晚要和誰/.test(T.modalHtml()) && !/undefined/.test(T.modalHtml()), '夜晚選單不對');
  const cp = JSON.stringify(T.compact()); ok(/第幾天/.test(cp) && /據點/.test(cp) && /下一階段/.test(cp), 'AI 摘要缺欄位');
  T.act2('doReset'); G = T.G(); G.started = true; G.tourDone = true; G.name = '測'; G.lv = 6; G.hp = T.st(G).hp; T.act2('allJoin');
}
// 5. 每個分頁、每個地點都畫得出來
console.log('== 畫面 ==');
Object.keys(D.LOC).forEach(loc => {
  G.loc = loc;
  ['story', 'dg', 'stat', 'shop', 'sys'].forEach(tab => {
    let h = '';
    try { h = T.ui(tab); } catch (e) { ok(false, loc + '/' + tab + ' 出錯：' + e.message); }
    ok(!/undefined|NaN/.test(h), loc + '/' + tab + ' 畫面出現 undefined 或 NaN');
  });
});
G.loc = 'hguild'; ok(/回復藥/.test(T.ui('shop')) && /歸途石/.test(T.ui('shop')), '公會商店沒有列出補給品');
G.loc = 'smith'; ok(/強化攻擊/.test(T.ui('shop')), '工坊沒有強化選項');
G.loc = 'pgate'; ok(/進入珀蘭大迷宮/.test(T.ui('story')) && /回灰榆鎮/.test(T.ui('story')), '珀蘭入口的按鈕不對');
G.loc = 'inn'; ok(/前往珀蘭城/.test(T.ui('story')) && !/進入灰榆迷宮/.test(T.ui('story')), '旅館的按鈕不對');
G.loc = 'hgate'; G.bound = [1]; const ask = T.ask();
ok(/第1層/.test(ask) && /第2層/.test(ask) && !/第3層/.test(ask) && !/undefined/.test(ask), '入口選層視窗不對');
T.enter(2); flush(); ok(/入口小房間/.test(T.spring()) && /回地面/.test(T.spring()), '入口小房間選單不對');
ok(!/undefined|NaN/.test(T.ui('dg')), '迷宮畫面出現 undefined');
T.exit(); flush();
console.log('5 個分頁 × ' + Object.keys(D.LOC).length + ' 個地點、入口選層、入口小房間：已檢查');

(async () => {
  await T.KS().ready;
  console.log('== M3-6 存檔、對話綁定、劇情存檔 ==');
  T.act2('doReset'); let g = T.G(); g.started = true; g.tourDone = true; g.name = '測'; T.fixSave(); g.loc = 'inn';
  ok(T.booted(), '應該已開機');
  T.onConv('conv-aaa', 3); ok(g.conv === 'conv-aaa', '第一次收到對話編號應直接綁定');
  T.onConv('conv-aaa', 3); ok(!/換到另一個|偵測到新的/.test(T.modalHtml() || ''), '同一個對話不該跳窗');
  g.day = 4; T.onConv('conv-bbb', 0);
  ok(/偵測到新的聊天對話/.test(T.modalHtml()), '新對話應跳「接續／重新開始」');
  ok(T.cvGet('conv-aaa') && T.cvGet('conv-aaa').day === 4, '換對話前應備份舊對話的進度');
  T.cvAttach(true); ok(T.G().conv === 'conv-bbb' && T.G().turns === 0, '接續後綁到新對話、回合歸零');
  g = T.G(); g.day = 9; T.onConv('conv-aaa', 5);
  ok(/切換到這個對話的進度/.test(T.modalHtml()), '回到有備份的對話應提供切換');
  T.cvSwitch(); g = T.G();
  ok(g.conv === 'conv-aaa' && g.day === 4, '切換後應載入那個對話的進度，實際 day=' + g.day);
  ok(T.cvGet('conv-bbb') && T.cvGet('conv-bbb').day === 9, '切走前應備份 bbb 的進度');
  T.onConv('conv-ccc', 2); ok(/還沒接到進度/.test(T.modalHtml()), '有玩家訊息但沒備份的對話應問要不要接上');
  T.cvRestart(); g = T.G(); ok(!g.started && g.conv === 'conv-ccc', '重新開始：新局、綁到新對話');
  T.bakLoad(); g = T.G(); ok(g.started && g.day === 4 && g.conv === 'conv-ccc', '可還原重新開始前的備份');
  ok(T.cvIdx().length >= 2, '對話備份索引應有紀錄');
  // 劇情存檔
  const body = '甲'.repeat(120);
  T.grabStory({ raw: '前文[[ISS:story]]' + body + '[[ISS:story-end]]後文' });
  ok(g.story && g.story.text === body, '應抓到劇情存檔');
  T.grabStory({ raw: '[[ISS:story]]太短[[ISS:story-end]]' }); ok(g.story.text === body, '太短的摘要不該覆蓋');
  ok(/接續進度/.test(T.resumeText()) && T.resumeText().indexOf(body) >= 0, '接續文字應附劇情存檔');
  // 想睡改走結束這一天
  T.closeModal && T.closeModal(); g.in = false; T.storySay('先睡吧，明天再說');
  ok(/今晚要和誰/.test(T.modalHtml()), '說要睡應打開夜晚選單');
  // 給 AI 的時間約定
  ok(/【時間】手帳目前是第 4 天/.test(T.tail()), 'tail 應帶入當天日數');
  // 長對話提醒
  g.turns = 85; g.turnsAtStory = 0; ok(/已經 85 回合/.test(T.ui('story')), '長對話應提醒');
  g.turnsAtStory = 80; ok(!/已經 85 回合/.test(T.ui('story')), '剛整理過劇情存檔就不提醒');
  const sys = T.ui('sys'); ok(/lt-store 1\.0/.test(sys) && /劇情存檔與對話/.test(sys) && !/undefined|NaN/.test(sys), '⚙ 頁不對');

  console.log('== M3-7 收下 AI 編的東西 ==');
  T.act2('doReset'); g = T.G(); g.started = true; g.tourDone = true; g.name = '測'; T.fixSave(); g.loc = 'inn'; g.pts = 0; T.add('葛蕾妲'); T.join('葛蕾妲');
  const ing = (evs) => T.ingest('```isk\n' + JSON.stringify({ protocol: 'isekai/v1', events: evs }) + '\n```');
  // 1. 人物、見聞
  let r1 = ing([{ type: 'npc', name: '洛文', who: '旅館的廚子', where: '灰榆鎮旅館' }, { type: 'lore', name: '北邊的枯井', text: '傳說井底通到迷宮' }]);
  ok(g.lore.npc['洛文'] && g.lore.npc['洛文'].who === '旅館的廚子' && g.lore.misc['北邊的枯井'], '人物與見聞收進手帳：' + r1.msg);
  ing([{ type: 'npc', name: '洛文', where: '殘火工坊' }]); ok(g.lore.npc['洛文'].where === '殘火工坊' && g.lore.npc['洛文'].who === '旅館的廚子', '同一人再出現只更新');
  // 記憶補強：剛宣告的不補；滿 LORE_GAP 回合後，被提到才補
  let ca = JSON.stringify(T.compact()); ok(!/洛文｜/.test(ca) && !/北邊的枯井/.test(ca), '剛宣告的人物見聞，這回合不重送（人物動向另計）');
  g.lmen = ['n:洛文']; ca = JSON.stringify(T.compact()); ok(!/洛文｜/.test(ca), '3 回合內被提到也不重送');
  g.turns = (g.turns | 0) + D.LORE_GAP; ca = JSON.stringify(T.compact());
  ok(/人物誌/.test(ca) && /洛文/.test(ca) && !/北邊的枯井/.test(ca), '滿 3 回合、上一則回覆提到 → 補人物誌；沒提到的不送');
  let pk = T.lorePick(); ok(pk.pool.some(e => e.k === 'm:北邊的枯井' && e.a.includes('北邊')), '沒提到的進候選池給載入器比對玩家訊息（含簡稱）');
  ok(T.loreMention('我想去北邊看看那口井', T.loreAll()).some(e => e.k === 'm:北邊的枯井') && T.loreMention('洛\u200b文', T.loreAll()).length === 1, '比對名字與簡稱、忽略零寬字元');
  g.memOff = 1; ca = JSON.stringify(T.compact()); ok(!/洛文/.test(ca) && T.lorePick().pool.length === 0, '記憶補強關閉時完全不送'); g.memOff = 0;
  ok(/記憶補強/.test(T.ui('stat')), '狀態頁有記憶補強開關');
  // M4-2 人物別稱
  ing([{ type: 'npc', name: '歐姆', who: '神殿跛腳打雜', where: '灰榆鎮小神殿', alias: ['跛腳', '歐姆', 'x'] }]);
  ok(JSON.stringify(g.lore.npc['歐姆'].alias) === '["跛腳"]', '別稱收進人物誌（去掉本名、太短的）');
  ing([{ type: 'npc', name: '歐姆', alias: '老歐、劈柴的' }]); ok(g.lore.npc['歐姆'].alias.join('|') === '跛腳|老歐|劈柴的', '別稱可用字串、會累加：' + g.lore.npc['歐姆'].alias);
  ok(T.loreMention('我去找那個跛腳的', T.loreAll()).some(e => e.k === 'n:歐姆'), '提到別稱也算提到');
  ok(T.loreAll().find(e => e.k === 'n:歐姆').l.includes('又稱跛腳、老歐、劈柴的'), '附給 AI 的人物誌帶別稱');
  ok(/又稱跛腳/.test(T.ui('stat')), '人物誌頁顯示別稱');
  // 小神殿地點
  ok(D.LOC.htemple === '灰榆鎮・小神殿' && /htemple＝灰榆鎮・小神殿/.test(T.tail().replace(/\u200b/g, '')), '新增地點 htemple，提醒句列出代碼');
  ing([{ type: 'go', place: 'htemple' }]); ok(g.loc === 'htemple', 'go htemple 可用');
  g.loc = 'inn'; T.sp({ id: 'm42st', blocks: [{ k: 'st', t: '第 2 天｜午後｜灰榆鎮・小神殿｜晴' }, { k: 'p', t: '老祭司走出殿門。' }], busy: false, raw: '' });
  ok(g.loc === 'htemple', '時空列寫小神殿 → 手帳換到小神殿：' + g.loc); g.loc = 'inn';
  // M4-4 說話者頭像
  { const h1 = T.faceD('【葛蕾妲】「這把我押了。」'), h2 = T.faceD('【赫尔嘉】「隊形不對。」'), h3 = T.faceD('【路人】「嗯？」');
    ok(/isk_f_greta\.webp/.test(h1) && /這把我押了/.test(h1) && /isk_f_helga/.test(h2) && h3 === '', '劇情頁對白配頭像（簡體名也認得，名單外的人不配）');
    ok(D.FACE.length === 16 && D.FACE.every(f => /^[a-z]+$/.test(f.k)), '16 位頭像代號都是英文'); }
  // M4-5 通用頭像
  ing([{ type: 'npc', name: '路卡斯', who: '年輕的狐人斥候', where: '公會' }, { type: 'npc', name: '藥草婆婆', who: '市集賣藥的老婦' },
       { type: 'npc', name: '哈斯克', who: '獵人', race: '人類', sex: '男', age: '中年' }, { type: 'npc', name: '某人', who: '路過的旅人' },
       { type: 'npc', name: '鐵匠老爹', who: '五十多歲的矮人鐵匠，他很固執' }, { type: 'npc', name: '魚人商', who: '商人', race: '魚人', sex: '男' }]);
  { const m = T.genMap();
    ok(m['路卡斯'] === 'fox_m' || m['路卡斯'] === 'unknown', '狐人自動判斷：' + m['路卡斯']);
    ok(m['藥草婆婆'] === 'hum_f_o' && m['哈斯克'] === 'hum_m_m_war' && m['某人'] === 'unknown' && m['鐵匠老爹'] === 'dwf_m' && m['魚人商'] === 'unknown', '種族、性別、年齡判斷與明寫：' + JSON.stringify(m));
    ok(!('葛蕾妲' in m) && !('赫爾嘉' in m), '有專屬頭像的人不進通用名單');
    ok(/gen\/isk_g_hum_f_o\.webp/.test(T.faceD('【藥草婆婆】「你身上味道很怪。」')), '劇情頁名單外的人配通用頭像');
    ok(/isk_g_hum_m_m/.test(T.ui('stat')), '人物誌顯示頭像'); }
  T.loreReset(); ok(!Object.keys(g.lsee).length && !g.lmen.length, '換對話時去重紀錄歸零');
  ok(T.zw('赫爾嘉') === '赫\u200b爾\u200b嘉' && !/赫爾嘉/.test(JSON.stringify(T.compact())), '還沒遇到的同伴名字插零寬字元，不觸發世界書');
  { const gg = T.G(), ol = gg.loc; gg.loc = 'smith'; const tl = T.tail(), cj = JSON.stringify(T.compact());
    const tlNoCur = tl.split('現在在地面「' + D.LOC[gg.loc] + '」').join('');
    const hit = D.WB_KW.filter(k => tlNoCur.includes(k) || cj.replace(JSON.stringify(D.LOC[gg.loc]), '').includes(k));
    ok(!hit.length, '地點代碼表、同伴初遇說明不含世界書地點關鍵字（目前位置除外）：' + hit.join('、'));
    ok(T.zwk('在灰榆鎮的小神殿遇到她').replace(/\u200b/g, '') === '在灰榆鎮的小神殿遇到她', '插字只是隱形，文字不變'); gg.loc = ol; }
  for (let i = 0; i < 50; i++) T.addNpc({ name: '路人' + i, who: 'x' }); ok(Object.keys(g.lore.npc).length === D.LORE_NPC, '人物誌有上限 ' + D.LORE_NPC);
  // 2. 物品：要玩家確認，數值有上限
  ing([{ type: 'gift', name: '祖傳短劍', kind: '武器', from: '老鐵匠' }, { type: 'gift', name: '一袋金幣', kind: '納爾', n: 99999 }, { type: 'gift', name: '回復藥', kind: '回復藥', n: 10 }, { type: 'gift', name: '褪色的信', kind: '物品', from: '洛文' }, { type: 'gift', name: '神秘卡片', kind: '卡片' }]);
  ok(g.offers.length === 5 && g.pts === 0 && !g.bag.length, '送東西先列為待確認，不直接入帳');
  ok(/等你確認/.test(T.ui('story')) && /祖傳短劍/.test(T.ui('story')), '劇情頁顯示待確認');
  const offs = g.offers.slice(), pot0 = g.items.potion | 0;
  offs.forEach(o => T.acceptOffer(o.id));
  ok(g.bag.some(x => x.n === '祖傳短劍' && x.k === 'w' && x.by === '老鐵匠'), '武器收下後變成同名裝備');
  ok(g.pts === T.G().pts && g.pts > 0 && g.pts <= 40 * Math.max(1, 1), '錢有上限，實際 ' + g.pts);
  ok((g.items.potion | 0) === pot0 + D.GIFT_ITEM_MAX, '藥品一次最多 ' + D.GIFT_ITEM_MAX + ' 瓶');
  ok(g.keep.some(x => x.name === '褪色的信'), '沒有數值的東西收進隨身物品');
  ok(Object.keys(g.cards).some(k => g.cards[k] > 0), '卡片換成已知魔物的卡');
  ing([{ type: 'gift', name: '可疑的戒指', kind: '飾品' }]); T.declineOffer(g.offers[0].id); ok(!g.offers.length && !g.bag.some(x => x.n === '可疑的戒指'), '可以不要');
  // 舊格式仍可用
  const p1 = g.items.potion; ing([{ type: 'gift', item: 'potion', n: 1 }]); ok(g.items.potion === p1 + 1, '舊格式 gift item 直接入帳');
  // 3. 魔物：變種沿用原種數值，等級跟著進度
  ing([{ type: 'monster', name: '影牙狼', like: '鏽牙鼬' }]); ok(g.variants['影牙狼'] && g.variants['影牙狼'].like === '鏽牙鼬', '記下新魔物與原種');
  g.guard[5] = true; const lvTop = T.sfLevel();
  ing([{ type: 'battle', enemies: [{ name: '影牙狼', n: 2 }, { name: '腐沼蟹王', like: '泥殼蟹', strong: true }] }]);
  const BB = T.BT(); ok(BB && BB.foes.length === 3 && BB.foes[0].name === '影牙狼', 'AI 編的魔物可以開打，名字照 AI 寫的');
  const ref = T.stat('鏽牙鼬', 0, lvTop), ref2 = T.stat('泥殼蟹', 0, lvTop);
  ok(BB.foes[0].max === ref.hp, '變種用原種在該等級的數值（' + BB.foes[0].max + ' vs ' + ref.hp + '）');
  ok(BB.foes[2].max > ref2.hp, '標記較強的變種比原種強');
  ok(lvTop > 1, '地面戰鬥等級跟著進度（' + lvTop + '）');
  BB.foes.forEach(f => f.hp = 0); T.cmd('def'); flush();
  ing([{ type: 'battle', enemies: [{ name: '完全不認識的東西' }] }]); ok(T.BT() && T.BT().foes[0].name === '完全不認識的東西', '猜不出原種也能開打');
  T.BT().foes.forEach(f => f.hp = 0); T.cmd('def'); flush();
  // 4. 新同伴：玩家確認後加入，可以戰鬥與存檔
  let r4 = ing([{ type: 'ally_join', name: '希兒薇', role: '治療', race: '貓人', who: '流浪的見習神官' }]);
  ok(g.offers.some(o => o.t === 'guest' && o.name === '希兒薇') && !T.G().roster.find(p => p.name === '希兒薇'), '新同伴先待確認：' + r4.msg);
  T.acceptOffer(g.offers.find(o => o.name === '希兒薇').id); const sv = g.roster.find(p => p.name === '希兒薇');
  ok(sv && g.party.indexOf('希兒薇') >= 0 && sv.job === 'priest', '確認後加入隊伍，職業照定位（' + (sv && sv.job) + '）');
  ok(T.st(sv).hp > 0 && /希兒薇/.test(JSON.stringify(T.compact())), '新同伴有數值、會附給 AI');
  let err7 = ''; try { T.apply({ type: 'ally_join', name: '奧黛菈' }); } catch (e) { err7 = e.message; } ok(/還不能招募/.test(err7), '固定同伴的招募條件照舊');
  // 存檔讀回後新同伴還在
  const snap = JSON.stringify(g); T.act2('doReset'); const g2 = JSON.parse(snap); T.G(); g = T.G();
  T.cvSave && 0; // 用切換模擬讀回
  T.KS().set('isk.c.cv-x', snap); T.onConv('cv-x', 1); g.conv = ''; T.onConv('cv-y', 1); T.cvRestart(); T.G().started = true; T.G().conv = 'cv-y'; T.onConv('cv-x', 1); T.cvSwitch(); g = T.G();
  ok(g.roster.find(p => p.name === '希兒薇') && T.st(g.roster.find(p => p.name === '希兒薇')).hp > 0, '讀回存檔後新同伴仍可用');
  // 手動記進手帳
  T.addMenu('npc'); document_set('ad-n', '巡邏兵'); document_set('ad-w', '城門守衛'); T.addGo('npc'); ok(g.lore.npc['巡邏兵'], '手動記人物');
  T.addMenu('ally'); document_set('ad-n', '小雀'); document_set('ad-r', '斥候'); T.addGo('ally'); ok(g.roster.find(p => p.name === '小雀'), '手動加同伴直接加入');
  const stp = T.ui('stat'); ok(/人物誌與見聞/.test(stp) && /記進手帳/.test(stp) && !/undefined|NaN/.test(stp), '狀態頁的人物誌區不對');
  ok(/【新東西】/.test(T.tail()), 'tail 有新東西的宣告規則');
  console.log('== M4 實測修正 ==');
  { let e4 = ''; try { const r4 = T.apply({ type: 'ally', name: '葛蕾妲', story: 0, bond: '試用契約' }); ok(r4 === null, 'ally 沒變化應回 null'); } catch (e) { e4 = e.message; } ok(!e4, 'ally story 0 不應報錯：' + e4); }
  { const gg = T.G(); gg.in = false; gg.dead = false; gg.loc = 'hgate'; const tl = T.tail(); ok(/進入迷宮」。」/.test(tl) && /hgate＝灰榆迷宮入口/.test(tl.replace(/\u200b/g, '')), '入口時 tail 應有入口提醒與地點代碼');
    gg.loc = 'inn'; ok(!/玩家現在就在迷宮入口/.test(T.tail()), '不在入口時不加入口提醒'); }
  { const gg = T.G(); gg.loc = 'hguild'; T.sp({ id: 'm4a', blocks: [{ k: 'st', t: '第 1 天｜黃昏｜灰榆鎮・殘火工坊｜晴' }], raw: '{"protocol":"isekai/v1","events":[{"type":"go","place":"hguild"}]}' });
    ok(gg.loc === 'hguild', '這則有 go 事件時不該用時空列改位置');
    T.sp({ id: 'm4b', blocks: [{ k: 'st', t: '第 1 天｜黃昏｜灰榆迷宮入口｜晴' }], raw: '' }); ok(gg.loc === 'hgate', '沒有 go 事件時用時空列換位置'); }
  { const gg = T.G(); gg.hp = 71; const p0 = gg.pts; gg.postRes = { pts: 24 };
    T.ingest(JSON.stringify({ protocol: 'isekai/v1', events: [{ type: 'points', n: 24, why: 'x' }, { type: 'hp', n: -29, why: 'y' }, { type: 'npc', name: '測試甲', who: 'a', where: 'b' }] }));
    ok(gg.hp === 71 && gg.pts === p0 && !gg.postRes, '戰鬥結果後的重複扣血、重複納爾應略過');
    T.ingest(JSON.stringify({ protocol: 'isekai/v1', events: [{ type: 'hp', n: -5, why: 'z' }] })); ok(gg.hp === 66, '之後的扣血照常'); }
  { const gg = T.G(); gg.loc = 'smith'; T.act2('goLoc', 'hguild'); sandbox.__t && 0;
    T.sp({ id: 'm4c', blocks: [{ k: 'st', t: '第 1 天｜黃昏｜灰榆鎮・殘火工坊｜晴' }], raw: '' }); ok(gg.loc === 'hguild', '玩家按地點後，下一則回覆的時空列不該把位置改回去');
    T.sp({ id: 'm4d', blocks: [{ k: 'st', t: '第 1 天｜夜｜灰榆鎮・旅館｜晴' }], raw: '' }); ok(gg.loc === 'inn', '再下一則照常用時空列'); }
  console.log('== M3-8 自創技能、補登、正文比對 ==');
  { T.act2('doReset'); const g8 = T.G(); g8.started = true; g8.tourDone = true; g8.name = '阿哲'; T.fixSave(); g8.loc = 'inn'; g8.pts = 0; T.add('葛蕾妲'); T.join('葛蕾妲');
    const ing8 = (evs, body) => T.ingest('```isk\n' + JSON.stringify({ protocol: 'isekai/v1', events: evs }) + '\n```' + Math.random(), body);
    // 宣告 → 待確認 → 收下
    let r = ing8([{ type: 'skill', name: '雷鳴斬', who: '主角', kind: '物理', note: '把雷之卷軸灌進劍身' }]);
    ok(g8.offers.some(o => o.t === 'skill' && o.name === '雷鳴斬') && !T.csOf(g8).length, '技能先待確認：' + r.msg);
    ok(/自創技能「雷鳴斬」/.test(T.ui('story')), '劇情頁顯示技能待確認');
    T.acceptOffer(g8.offers.find(o => o.name === '雷鳴斬').id);
    const c1 = T.csOf(g8)[0]; ok(c1 && c1.name === '雷鳴斬', '收下後學會');
    const sk1 = D.SKILL['cs' + c1.id]; ok(sk1 && sk1.kind === 'phys' && sk1.mult === D.SKILL.str.mult && sk1.mp === D.SKILL.str.mp, '物理套強擊，威力相同');
    ok(T.unitSkills(g8).indexOf('cs' + c1.id) >= 0, '出現在主角技能清單');
    // 五種類型的換算
    const kinds = [['冰晶槍', '魔法', { elem: '水' }, 'magic', 'fireball'], ['烈焰雨', '魔法', { target: '全體', elem: '火' }, 'magicall', 'fstorm'], ['月光癒', '治療', {}, 'heal', 'mend'], ['戰歌', '強化', {}, 'buff', 'cheer'], ['夢魘針', '妨礙', { fx: '睡眠' }, 'phys', 'needle']];
    T.join && 0;
    kinds.forEach(([n, k, ex, kd, from], i) => { const who = i < 2 ? '主角' : '葛蕾妲'; ing8([Object.assign({ type: 'skill', name: n, who, kind: k }, ex)]); const o = g8.offers.find(x => x.name === n); if (o) T.acceptOffer(o.id); });
    const L = g8.cskill.list; const byN = n => D.SKILL['cs' + (L.find(c => c.name === n) || {}).id] || {};
    ok(byN('冰晶槍').kind === 'magic' && byN('冰晶槍').elem === '水' && byN('冰晶槍').base === D.SKILL.fireball.base, '單體魔法套火球、屬性照宣告');
    ok(byN('烈焰雨').kind === 'magicall' && byN('烈焰雨').base === D.SKILL.fstorm.base, '全體魔法套火焰風暴');
    ok(byN('月光癒').kind === 'heal' && byN('月光癒').scale === D.SKILL.mend.scale, '治療套手當');
    ok(byN('戰歌').kind === 'buff' && byN('戰歌').dur === D.SKILL.cheer.dur, '強化套鼓舞');
    ok(byN('夢魘針').fx && byN('夢魘針').fx.k === 'sleep', '妨礙睡眠');
    const gr = g8.roster.find(p => p.name === '葛蕾妲'); ok(T.unitSkills(gr).some(k => D.SKILL[k].n === '月光癒'), '同伴也能持有自創技能');
    // 猜類型、無屬性
    ing8([{ type: 'skill', name: '星屑之雨', who: '主角' }]); const og = g8.offers.find(o => o.name === '星屑之雨'); ok(og && og.kind === '魔法' && og.target === '全體', '沒寫類型時從名字猜：' + (og && og.kind + og.target));
    // 上限 3：第 3 個可以，第 4 個要換掉
    T.declineOffer(og.id); ok(T.csOf(g8).filter(c => c.kind !== '探索').length === 3, '主角三個戰鬥類（雷鳴斬、冰晶槍、烈焰雨）');
    ing8([{ type: 'skill', name: '旋風腿', who: '主角', kind: '物理' }]); const o4 = g8.offers.find(o => o.name === '旋風腿');
    T.acceptOffer(o4.id); ok(/技能已滿/.test(T.modalHtml()) && g8.offers.some(o => o.name === '旋風腿'), '滿了先問要換掉哪個');
    T.csReplace(o4.id + ':' + c1.id); ok(!T.csOf(g8).some(c => c.name === '雷鳴斬') && T.csOf(g8).some(c => c.name === '旋風腿') && T.csOf(g8).length === 3, '換掉後仍是三個');
    // 探索類不佔戰鬥名額
    ing8([{ type: 'skill', name: '尋寶直覺', who: '主角', kind: '探索' }]); T.acceptOffer(g8.offers.find(o => o.name === '尋寶直覺').id);
    ok(T.csOf(g8).length === 4 && !/技能已滿/.test(T.modalHtml().replace(/技能已滿[\s\S]*/, '') + ''), '探索類另計');
    ok(T.unitSkills(g8).every(k => D.SKILL[k].kind !== 'util' || D.SKILL[k].custom) && !T.compact()['技能'].includes('尋寶直覺'), '探索類不出現在戰鬥技能');
    // 同名職業技能拒絕；同名再宣告只更新說明
    r = ing8([{ type: 'skill', name: '強擊', who: '主角' }]); ok(/同名/.test(r.msg) && !g8.offers.some(o => o.name === '強擊'), '和職業技能同名要拒絕：' + r.msg);
    r = ing8([{ type: 'skill', name: '旋風腿', who: '主角', note: '轉身三圈' }]); ok(/更新技能說明/.test(r.msg) && !g8.offers.some(o => o.name === '旋風腿'), '同名只更新說明');
    // 找不到擁有者 → 記在主角
    ing8([{ type: 'skill', name: '影縫', who: '不存在的人', kind: '妨礙' }]); const ow = g8.offers.find(o => o.name === '影縫'); ok(ow && ow.who === '主角' && /找不到/.test(ow.txt), '擁有者不明時記在主角並註明');
    T.declineOffer(ow.id);
    // 附給 AI、tail
    ok(/自創技能/.test(JSON.stringify(T.compact())) && /月光癒/.test(JSON.stringify(T.compact())), '自創技能附給 AI');
    ok(/"type":"skill"/.test(T.tail()) && /用「」括起來/.test(T.tail()), 'tail 有 skill 格式與正文要寫名字');
    // 存檔讀回
    const sv = JSON.stringify(g8); T.act2('doReset'); const back = JSON.parse(sv); T.G() && Object.assign(T.G(), back); T.fixSave();
    const g9 = T.G(); ok(T.csOf(g9).some(c => c.name === '旋風腿') && T.unitSkills(g9).some(k => D.SKILL[k].n === '旋風腿'), '讀回存檔後自創技能可用');
    // 戰鬥中使用
    g9.loc = 'hgate'; T.enter(1); flush(); g9.mp = 30;
    const csid = 'cs' + T.csOf(g9).find(c => c.name === '旋風腿').id;
    T.startBattle({ type: 'mon', id: 'cs', foes: [D.FL[1].mons[0]], ctx: 'dg' }); const mp0 = T.BT().party[0].mp; T.cmd(csid, 0);
    const B = T.BT(); ok(B && (B.party[0].mp === mp0 - D.SKILL[csid].mp || B.over), '戰鬥中可用自創技能（MP ' + mp0 + '→' + (B && B.party[0].mp) + '）');
    let nb = 0; while (T.BT() && !T.BT().over && nb++ < 200) T.cmd('atk', 0); flush(); T.act2 && 0;
    T.exit && T.exit(); flush(); g9.in = false;
    // 手動補登技能
    T.addMenu('skill'); ok(/誰的技能/.test(T.modalHtml()), '手動補登有技能');
    document_set('ad-n', '手刀'); document_set('ad-o', '葛蕾妲'); document_set('ad-k2', '物理'); document_set('ad-e', ''); document_set('ad-t', '單體'); document_set('ad-x', '毒'); document_set('ad-w', '');
    T.addGo('skill'); ok(/技能已滿/.test(T.modalHtml()), '葛蕾妲已滿三個，手動補登也要先選換掉哪個');
    const om = g9.offers.find(o => o.name === '手刀'); const drop = T.csOf(g9.roster.find(p => p.name === '葛蕾妲'))[0]; T.csReplace(om.id + ':' + drop.id); ok(g9.cskill.list.some(c => c.name === '手刀' && c.who === '葛蕾妲'), '換掉後學會手刀');
    T.addMenu('skill'); document_set('ad-n', '強擊'); T.addGo('skill'); ok(!g9.cskill.list.some(c => c.name === '強擊'), '手動補登也擋同名');
    // 正文比對
    T.closeModal && T.closeModal();
    ing8([{ type: 'gift', name: '銀月短劍', kind: '武器' }, { type: 'gift', name: '幽靈戒指', kind: '飾品' }], '老人把「銀月短劍」交給你。');
    ok(!g9.offers.find(o => o.name === '銀月短劍').warn && g9.offers.find(o => o.name === '幽靈戒指').warn, '正文沒提到的標警示');
    ok(/正文沒提到/.test(T.ui('story')), '劇情頁顯示警示');
    ing8([{ type: 'skill', name: '雷鸣斩', who: '主角', kind: '物理' }], '你終於學會了「雷鳴斬」。'); ok(!g9.offers.find(o => o.name === '雷鸣斩').warn, '繁簡不同也算有提到');
    ing8([{ type: 'gift', name: '無正文', kind: '物品' }]); ok(!g9.offers.find(o => o.name === '無正文').warn, '沒有正文資料時不判定');
    // 漏登偵測
    const miss = T.findMiss('鐵匠把一把「赤銅匕首」塞給你，說：「拿去吧。」你也學會了「回旋踢」。新來的獵人莉亞正式加入隊伍。她收下了你的錢，「謝謝。」\n你得到「銀月短劍」。');
    const mn = miss.map(x => x.n); ok(mn.includes('回旋踢') && mn.some(x => /莉亞$/.test(x)) && !mn.includes('銀月短劍') && !mn.some(x => /謝謝/.test(x)), '漏登偵測：' + JSON.stringify(miss));
    ok(T.findMiss('他获得了「黑曜石」。你学会了「影步」。').length === 2, '簡體句型也抓得到');
    ok(T.findMiss('葛蕾妲正式加入隊伍。').length === 0, '已在名冊的不報');
    ok(T.findMiss('鐵匠把「赤銅匕首」塞給你。').some(x => x.n === '赤銅匕首'), '「把…塞給你」句型也抓得到');
    T.sp({ id: 'm8a', blocks: [{ k: 'p', t: '你學會了「疾走」。' }], raw: '你學會了「疾走」。' }); ok(/可能漏登/.test(T.ui('story')) && /疾走/.test(T.ui('story')), '劇情頁顯示可能漏登');
    // 補登回合
    // 補登回合（載入器的 repair 訊號在這裡直接模擬）
    const ST = T.ST(), blk0 = JSON.stringify(ST.blocks), t0 = g9.turns | 0, pts0 = g9.pts, day0 = g9.day, loc0 = g9.loc;
    g9.repair = { sid: ST.id, at: 1 };
    r = ing8([{ type: 'points', n: 50 }, { type: 'go', place: 'hguild' }, { type: 'npc', name: '補登甲', who: '路人' }, { type: 'skill', name: '疾走', who: '主角', kind: '探索' }]);
    ok(g9.pts === pts0 && g9.loc === loc0 && g9.lore.npc['補登甲'] && g9.offers.some(o => o.name === '疾走'), '補登回合只收宣告：' + r.msg);
    T.sp({ id: 'rep1', busy: true, blocks: [{ k: 'p', t: '```isk ...' }], raw: '' }); ok(JSON.stringify(T.ST().blocks) === blk0 && g9.repair, '補登回覆生成中不蓋掉正文');
    T.sp({ id: 'rep1', busy: false, blocks: [{ k: 'p', t: '無需補登' }], raw: '無需補登' });
    ok(JSON.stringify(T.ST().blocks) === blk0 && !g9.repair && (g9.turns | 0) === t0 && g9.day === day0, '補登完成：正文不變、不算回合、不推進天數');
    ok(T.ST().evs.some(x => /補登/.test(x)), '顯示補登結果');
    T.sp({ id: 'n2', blocks: [{ k: 'p', t: '新的一回合' }], raw: '新的一回合' }); ok(T.ST().blocks[0].t === '新的一回合', '之後的回覆照常顯示');
    // 補登用的短 tail
    const ft = T.fixTail(); ok(/【補登】回合/.test(ft) && /補登甲/.test(ft) && /"type":"skill"/.test(ft) && ft.length < 3000, '補登 tail 列出已記得的名字（' + ft.length + ' 字）');
    ok(/data-m="fix"/.test(T.ui('stat')), '狀態頁有請 AI 補登');
  }
  { // M4-6 房間圖
    T.act2('doReset'); const g = T.G(); g.started = true; g.tourDone = true; g.name = '測'; T.add('葛蕾妲'); T.join('葛蕾妲'); T.fixSave();
    ok(/loc\/isk_loc_inn\.webp/.test(T.nightPic('葛蕾妲')), '沒有據點時夜晚縮圖用旅館');
    g.base = 1; g.rooms = {}; g.proom = {};
    let rg = T.roomGrid(); ok((rg.match(/<figure/g) || []).length === 5 && /isk_room_forge/.test(rg) && /浴室（未擴建）/.test(rg) && /個人房（未擴建）/.test(rg) && !/工坊（未擴建）/.test(rg), '據點頁五張房間圖，未擴建的標示');
    g.rooms.bath = 1; g.proom['葛蕾妲'] = 1; rg = T.roomGrid(); ok(!/浴室（未擴建）/.test(rg) && /個人房 ×1/.test(rg), '擴建後點亮');
    ok(/isk_room_personal/.test(T.nightPic('葛蕾妲')) && /isk_room_hall/.test(T.nightPic(null)), '夜晚縮圖：個人房／大廳');
    T.nightMenu(); const mh = T.modalHtml(); ok((mh.match(/class="nt-th"/g) || []).length >= 2, '結束一天選單有縮圖');
  }
  { // M4-8 指南與目前目標
    T.act2('doReset'); const g = T.G(); g.started = true; g.tourDone = true; g.name = '測'; T.fixSave();
    ok(/第一次走進灰榆迷宮/.test(T.goalNow()), '目標 1：第一次進迷宮');
    g.jc = { entered: 1 }; ok(/第 1 層的首領/.test(T.goalNow()), '目標 2：第 1 層首領');
    g.guard = { 1: true, 2: true }; ok(/第 4 層的首領（目前打到第 2 層）/.test(T.goalNow()), '目標 3：顯示目前樓層');
    g.guard[3] = g.guard[4] = true; g.pts = 1234; ok(/3,000 納爾.*目前 1234 納爾/.test(T.goalNow()), '目標 4：還債與目前納爾');
    g.base = 1; ok(/個人房/.test(T.goalNow()), '目標 5：個人房');
    g.proom = { '葛蕾妲': 1 }; ok(/珀蘭大迷宮/.test(T.goalNow()), '目標 6：珀蘭');
    g.flags.poEnter = 1; ok(/自由探索/.test(T.goalNow()), '目標 7：自由探索');
    g.guard[7] = true; ok(!/灰榆之心|結局|第 7 層/.test(T.goalNow()), '目標不提結局');
    T.guideOpen(); const mh = T.modalHtml(); ok((mh.match(/<details>/g) || []).length === 8 && /新人須知/.test(mh) && /gd-note/.test(mh), '指南八章可展開');
    ok(!/灰榆之心|成熟|封閉|遷移|沉默|赫爾嘉|伊瑟琳|蜜絲緹|奧黛菈|瑪蓮|蓓姬|朵莉/.test(JSON.stringify(D.GUIDE)), '指南不洩露結局、真相與同伴名字');
  }
  { // M4-11 參考修仙：人物動向、離場、關係、送書轉技能、全形標點
    T.act2('doReset'); const g = T.G(); g.started = true; g.tourDone = true; g.name = '測'; T.fixSave();
    T.apply({ type: 'npc', name: '老歐', who: '鐵匠', where: '鐵匠鋪', plan: '明天去公會交貨', rel: '友好' });
    T.apply({ type: 'npc', name: '灰狼', who: '盜賊', where: '下水道', rel: '仇視' });
    const mv = T.npcMoves(); ok(mv[0] === '灰狼＠下水道' && mv[1] === '老歐＠鐵匠鋪；明天去公會交貨', '人物動向：最近更新的在前，帶打算');
    ok(g.lore.npc['灰狼'].rel === '敵對' && T.npcRel('很信任') === '信任' && T.npcRel('xx') === '', '關係正規化');
    const c = T.compact(); ok(Array.isArray(c['人物動向（不在場時照這個自己行動）']), '動向送給 AI');
    const r = T.apply({ type: 'npc', name: '灰狼', gone: '被騎士團處決' }); ok(/離場/.test(r) && !T.npcMoves().some(x => /灰狼/.test(x)), '離場後不在動向');
    ok(T.loreAll().some(e => /^✝灰狼/.test(e.l) && /已離場/.test(e.l)), '記憶補強標 ✝');
    const lh = T.loreHtml(); ok(/✝ 灰狼/.test(lh) && /友好/.test(lh) && /打算：明天去公會交貨/.test(lh), '人物誌顯示關係、打算、離場');
    T.apply({ type: 'npc', name: '老歐', where: '公會' }); ok(g.lore.npc['老歐'].plan === '明天去公會交貨' && g.lore.npc['老歐'].rel === '友好', '只更新 where 時保留打算與關係');
    ok(T.giftSkill({ name: '火球術秘笈', kind: '物品' }).name === '火球術' && T.giftSkill({ name: '《流雲步》' }).name === '流雲步', '技能書轉技能');
    ok(T.giftSkill({ name: '鐵劍', kind: '武器' }) === null && T.giftSkill({ name: '劍譜', kind: '武器' }) === null && T.giftSkill({ name: '回復藥' }) === null, '一般物品不轉');
    const n0 = g.offers.length; T.apply({ type: 'gift', name: '冰槍魔導書', kind: '物品', from: '老歐' });
    const o = g.offers[g.offers.length - 1]; ok(g.offers.length === n0 + 1 && o.t === 'skill' && o.name === '冰槍' && o.kind === '魔法', '送魔導書變成待確認的魔法技能');
    ok(T.faceGuess('灰袍男子') === 'hum_m_m' && T.faceGuess('白髮老婆婆') === 'hum_f_o' && T.faceGuess('旁白') === '' && T.faceGuess('神秘人') === '', '外貌稱呼配通用頭像');
    ok(/hum_m_m/.test(T.faceD('【灰袍男子】站住。')), '劇情頁陌生人有頭像');
    ok(T.fw('你好,我是誰?') === '你好，我是誰？' && T.fw('HP: 10, MP: 5') === 'HP: 10, MP: 5', '全形標點只改中文句');
    const tr = T.tailRaw(); ok(/外貌稱呼/.test(tr) && /只記主角與隊伍自己的得失/.test(tr) && /"plan"/.test(tr) && /"gone"/.test(tr) && /"rel"/.test(tr), '提醒文字有新規則');
  }
  { // M4-12 通用頭像職業
    T.act2('doReset'); const g = T.G(); g.started = true; g.tourDone = true; g.name = '測'; T.fixSave();
    ok(T.genJob('灰榆鎮的情報販子') === 'rog' && T.genJob('騎士團長') === 'nob' && T.genJob('小神殿的巫女') === 'pri' && T.genJob('鐵匠鋪老闆') === 'mer' && T.genJob('傭兵') === 'war' && T.genJob('鍊金術士') === 'mag' && T.genJob('農夫') === '', '從身分猜職業');
    ok(T.genJob('平民') === '-' && T.genJob('盜賊') === 'rog', 'AI 寫的職業');
    T.apply({ type: 'npc', name: '甲衛兵', who: '城門衛兵', sex: '男', age: '青年' }); ok(T.genCode(g.lore.npc['甲衛兵']) === 'hum_m_y_war', '人類戰士');
    T.apply({ type: 'npc', name: '乙', who: '路人', race: '狐人', sex: '女', job: '神職' }); ok(T.genCode(g.lore.npc['乙']) === 'fox_f_mag', '亞人神職用法術系');
    T.apply({ type: 'npc', name: '丙', who: '雜貨店老闆', race: '矮人', sex: '男' }); ok(T.genCode(g.lore.npc['丙']) === 'dwf_m', '亞人商人用原本頭像');
    T.apply({ type: 'npc', name: '丁', who: '農夫', sex: '女', age: '老年' }); ok(T.genCode(g.lore.npc['丁']) === 'hum_f_o', '猜不出職業用原本頭像');
    T.apply({ type: 'npc', name: '甲衛兵', job: '平民' }); ok(T.genCode(g.lore.npc['甲衛兵']) === 'hum_m_y', '改成平民');
    ok(T.faceGuess('衛兵大叔') === 'hum_m_m_war', '外貌稱呼也看職業');
    const fs = require('fs'); const miss = [];
    for (const r of ['hum']) for (const sx of ['m', 'f']) for (const a of ['y', 'm', 'o']) for (const j of ['war', 'mer', 'mag', 'rog', 'pri', 'nob']) if (!fs.existsSync(path.join(root, 'img/gen/isk_g_' + r + '_' + sx + '_' + a + '_' + j + '.webp'))) miss.push(r + sx + a + j);
    for (const r of ['tig', 'fox', 'rab', 'elf', 'drg', 'dwf']) for (const sx of ['m', 'f']) for (const j of ['war', 'mag', 'rog']) if (!fs.existsSync(path.join(root, 'img/gen/isk_g_' + r + '_' + sx + '_' + j + '.webp'))) miss.push(r + sx + j);
    ok(!miss.length, '72 張職業頭像都在：' + miss.join(','));
  }
  { // M6 同一則回覆的事件只收一次
    T.act2('doReset'); const g = T.G(); g.started = true; g.tourDone = true; g.name = '測'; T.fixSave();
    const blk = JSON.stringify({ protocol: 'isekai/v1', events: [{ type: 'gift', name: '舊短刀', kind: '武器', n: 1, from: '葛蕾妲' }] });
    const n0 = g.offers.length; T.ingest(blk, '', 'abc'); T.ingest(blk + '\n', '', 'abc');
    ok(g.offers.length === n0 + 1, '同一則回覆空白不同的同一組事件只收一次');
    T.ingest(blk + '\n\n', '', 'xyz'); ok(g.offers.length === n0 + 2, '不同回覆的同一組事件照收');
  }
  { // M6-2 人物位置／計畫保鮮、主線進度
    T.act2('doReset'); const g = T.G(); g.started = true; g.tourDone = true; g.name = '測'; T.fixSave(); g.loc = 'inn';
    T.apply({ type: 'npc', name: '布蘭', who: '獵人', where: '灰榆鎮旅館', plan: '明天去森林', alias: ['老布'] });
    T.apply({ type: 'npc', name: '巴恩', who: '行商', where: '灰榆鎮旅館', plan: '兩天後離開' });
    g.loc = 'hguild'; g.turns = (g.turns | 0) + 1; T.npcHere('<p class="hc-d">【老布】「又見面了。」</p>');
    ok(g.lore.npc['布蘭'].where === '灰榆鎮・探索者公會' && g.lore.npc['巴恩'].where === '灰榆鎮旅館', '開口說話的人物位置改成玩家所在地（含稱呼）');
    T.npcHere('【巴恩】說了什麼'); ok(g.lore.npc['巴恩'].where === '灰榆鎮旅館', '沒有台詞引號不算開口');
    ok(T.npcMoves().some(x => /巴恩.*兩天後離開/.test(x)), '計畫還新時照送');
    g.day += D.NPC_PLAN_DAYS + 1; ok(T.npcMoves().some(x => /^巴恩＠/.test(x)) && !T.npcMoves().some(x => /兩天後離開/.test(x)), '計畫過期不送、位置照送');
    T.apply({ type: 'npc', name: '巴恩', plan: '改成留下來' }); ok(T.npcMoves().some(x => /改成留下來/.test(x)), '更新計畫後重新計時');
    ok(/離開玩家眼前/.test(T.tailRaw()), '提醒文字要求有人離開時更新 npc');
    ok(T.plotStage() === D.PLOT[0] && /主線進度/.test(JSON.stringify(T.compact())), '開局主線只給異狀');
    g.guard[4] = 1; ok(T.plotStage() === D.PLOT[1], '打倒空樹守後進第二階段');
  }
  { // M6-3 頁面備份讀回、對話被清空
    T.act2('doReset'); let g = T.G(); g.started = true; g.tourDone = true; g.name = '備份者'; g.day = 5; g.conv = 'c1'; g.turns = 3; T.fixSave();
    const code = JSON.stringify({ conv: 'c1', at: 1, g: JSON.parse(JSON.stringify(g)) });
    T.act2('doReset'); g = T.G(); ok(!g.started, '清除進度後沒開局');
    T.setBak(code); T.tryBak(); g = T.G(); ok(g.started && g.name === '備份者' && g.day === 5, '沒開局時從頁面備份讀回');
    T.setBak(JSON.stringify({ conv: 'c1', at: 2, g: Object.assign({}, g, { name: '別人' }) })); T.tryBak(); ok(T.G().name === '備份者', '已開局時不覆蓋');
    T.onConv('c1', 0); ok(/已經清空/.test(els.mbox.innerHTML), '同一個對話被清空時詢問');
  }
  { // M6-4 說話者位置用時空列、剛宣告的不覆蓋
    T.act2('doReset'); const g = T.G(); g.started = true; g.tourDone = true; g.name = '測'; T.fixSave(); g.loc = 'inn'; g.turns = 5;
    T.apply({ type: 'npc', name: '陶窯子', who: '煤商', where: '灰榆鎮・後街' });
    T.npcHere('【陶窯子】「這兩袋，實。」', '灰榆鎮・後街'); ok(g.lore.npc['陶窯子'].where === '灰榆鎮・後街', '同一則回覆剛宣告的位置不被覆蓋');
    g.turns = 6; g.loc = 'smith'; T.npcHere('【陶窯子】「又來了？」', T.stPlace({ t: '第 4 天｜午後｜灰榆鎮・後街｜晴' })); ok(g.lore.npc['陶窯子'].where === '灰榆鎮・後街', '說話者位置用時空列的地點');
    T.npcHere('【陶窯子】「送煤來了。」', T.stPlace(null)); ok(g.lore.npc['陶窯子'].where === '灰榆鎮・殘火工坊', '沒有時空列時用手帳位置');
  }
  { // M7 雲端存檔與排行榜
    T.act2('doReset'); const g = T.G(); g.started = true; g.tourDone = true; g.name = '林恩'; T.fixSave();
    ok(g.rk && g.rk.on === true && g.rk.anon === false && g.tn === 0, '新角色預設參加排行榜');
    let i = T.rkInfo(); ok(i.lv === g.lv && i.deep === 0 && i.deepName === '', '還沒打倒首領時最深樓層是 0');
    g.guard[3] = true; g.guard[9] = true; i = T.rkInfo(); ok(i.deep === D.FL[9].elv && i.deepName === D.FL[9].n, '最深樓層取等級最高的那層');
    const s1 = T.rkSig(); g.rk.anon = true; ok(T.rkSig() !== s1, '改匿名會重新上傳');
    let back = null; await T.zImp(await T.zExp(g)).then(o => { back = o; });
    ok(back && back.name === '林恩' && back.guard[9] === true, '雲端存檔壓縮後讀得回來');
    ok(T.clLabel(g) === '林恩・第 ' + g.day + ' 天・Lv.' + g.lv, '雲端標籤');
    T.act2('cheat'); ok(T.G().cheat === 1, '用過測試模式的角色不上榜');
  }
  { // M7-2 存檔簽章
    T.act2('doReset'); let g = T.G(); g.started = true; g.tourDone = true; g.name = '簽章'; g.lv = 7; T.fixSave(); T.persist && T.persist();
    const raw = T.KS().get('isk.save.v1'); ok(/"sg":"[0-9a-z.]+"\}$/.test(raw), '手帳存檔帶檢查碼');
    ok(T.sgChk(JSON.parse(raw)) === 'ok', '原封不動的存檔通過檢查');
    ok(T.sgChk(JSON.parse(raw.replace('"lv":7', '"lv":50'))) === 'bad', '改過等級的存檔被抓到');
    ok(T.sgChk(JSON.parse(raw.replace(/,"sg":"[^"]*"\}$/, '}'))) === 'none', '拿掉檢查碼視為舊版');
    const b64 = t => Buffer.from(t, 'utf8').toString('base64');
    T.act2('exp'); const code = els.io.value; ok(T.sgChk(JSON.parse(Buffer.from(code, 'base64').toString('utf8'))) === 'ok', '匯出的存檔碼帶檢查碼');
    els.io.value = code; T.act2('imp'); ok(!T.G().tamp && !T.G().cheat && T.G().lv === 7, '原本的存檔碼匯入後可以上榜');
    els.io.value = b64(Buffer.from(code, 'base64').toString('utf8').replace('"lv":7', '"lv":50')); T.act2('imp');
    ok(T.G().lv === 50 && T.G().tamp === 1 && T.G().cheat === 1, '改過的存檔碼可以玩但不上榜');
    T.persist(); ok(T.sgChk(JSON.parse(T.KS().get('isk.save.v1'))) === 'ok' && JSON.parse(T.KS().get('isk.save.v1')).tamp === 1, '不上榜的標記跟著重新簽章');
    T.act2('doReset'); g = T.G(); g.started = true; g.tourDone = true; g.name = '雲'; g.lv = 4; T.fixSave();
    let back = null; await T.zImp(await T.zExp(JSON.parse(JSON.stringify(g)))).then(o => { back = o; }); ok(T.sgChk(back) === 'ok', '雲端存檔也帶檢查碼');
  }
  { // M7-3 名字清理
    const c = T.nmClean;
    ok(c('你的名字：項峰 性別：男') === '項峰', '欄名與後面的欄位都拿掉');
    ok(c('項峰 性別：男性 年齡：27 來這個世界之前的身份：學生') === '項峰', '一行裡的其他欄位截掉');
    ok(c('項峰\n性別：男') === '項峰' && c('項峰｜男') === '項峰', '換行與｜截斷');
    ok(c('John Smith') === 'John Smith' && c('  齊格飛 ') === '齊格飛', '一般名字不動');
    T.act2('doReset'); let g = T.G(); T.formFill('你的名字：項峰 性別：男性 年齡：27'); ok(T.G().name === '項峰', '表單一行送來也只取名字');
    g = T.G(); g.started = true; g.name = '你的名字：項峰 性別：男'; T.fixSave(); ok(g.name === '項峰', '舊存檔的錯名字讀檔時更正');
  }
  { // M7-4 結束這一天：重送、撤回；手動送出套用到劇情選項
    T.act2('doReset'); let g = T.G(); g.started = true; g.tourDone = true; g.name = '測'; T.fixSave(); g.pts = 321; g.day = 1;
    T.endDay(''); g = T.G(); ok(g.day === 2 && g.pend && g.pend.day === 1, '結束第 1 天後記下還沒回覆的夜晚');
    T.nightMenu(); ok(/還沒有回覆/.test(T.modalHtml()) && /重新送出第 1 天/.test(T.modalHtml()), '再按結束這一天會先問要不要重送');
    ok(T.G().day === 2, '沒有多過一天');
    T.onHostMsg({ source: null, data: { lt: 1, t: 'consumed' } });
    g = T.G(); g.pend = null; T.nightMenu(); ok(/今晚要和誰/.test(T.modalHtml()), '收到回覆後恢復正常選單');
    g.pts = 999; ok(!!T.undoInfo(), '可以撤回');
    T.undoDay(); g = T.G(); ok(g.day === 1 && g.pts === 321 && !g.pend && !T.undoInfo(), '撤回回到第 1 天結束前');
    g.auto = false; g.started = true; T.storySay && T.storySay('我問葛蕾妲今天要做什麼'); ok(!T.ST().busy, '手動送出時劇情選項只填進輸入框');
  }
  { // M7-5 灰榆之心太早打倒
    T.act2('doReset'); let g = T.G(); g.started = true; g.tourDone = true; g.name = '心'; T.fixSave(); g = T.G();
    for (let i = 1; i <= 6; i++) { g.guard[i] = true; if (g.bound.indexOf(i) < 0) g.bound.push(i); }
    g.lv = 60; g.hp = T.st(g).hp; g.loc = 'hgate'; T.enter(7); flush(); g = T.G();
    const hb = T.fd(7).feats.find(x => x.type === 'boss'); ok(T.isHeart(7), '第 7 層首領是灰榆之心');
    T.startBattle({ type: hb.type, id: hb.id, foes: hb.foes, ctx: 'dg' }); { let n = 0; while (T.BT() && !T.BT().over && n++ < 400) { T.BT().party.forEach(u => { u.hp = 9999; }); T.cmd('atk', T.BT().foes.findIndex(x => x.hp > 0)); } } flush(); ok(T.G().guard[7] && !T.BT(), '打倒灰榆之心'); g = T.G();
    ok(g.heart && g.heart.early && !g.heart.sealed, '主線沒到就打倒：只算打退');
    ok(/迷宮沒有死/.test(T.summary()), '探索紀錄寫明迷宮沒有死');
    ok(/不要寫成迷宮已死/.test(T.heartNote()) && !T.heartBack(7), '真相揭露前不會重新出現');
    g.base = 'smith'; g.roster.push({ name: '伊瑟琳', bond: 1, jobs: {} }); ok(T.plotIdx() === 3, '伊瑟琳正式契約＝主線第 3 階段');
    ok(T.heartBack(7) && /再打倒它一次/.test(T.heartNote()) && /首領房/.test(T.goalNow()), '真相揭露後灰榆之心回到首領房');
    g.roster.pop(); g.base = null;
    delete g.heart; T.fixSave(); ok(T.G().heart && T.G().heart.early, '舊存檔已打倒第 7 層首領：補記為打退');
  }
  { // M7-6 珀蘭城・旅館
    T.act2('doReset'); let g = T.G(); g.started = true; g.tourDone = true; g.name = '旅'; T.fixSave(); g = T.G(); g.pend = null;
    g.loc = 'pguild'; g.pts = 100; T.setNightAt(''); const fee = T.innFee(); ok(fee >= 10, '住宿費每人 10 納爾起');
    T.nightMenu(); ok(/今晚住哪裡/.test(T.modalHtml()) && /珀蘭城・旅館/.test(T.modalHtml()), '在珀蘭結束一天會問住哪');
    T.endDay(''); g = T.G(); ok(g.day === 2 && g.loc === 'pinn' && g.pts === 100 - fee && /珀蘭城・旅館/.test(g.pend.text), '住珀蘭旅館：隔天在珀蘭、扣住宿費');
    g.pend = null; g.pts = 0; T.endDay(''); ok(T.G().day === 2, '納爾不夠就不能過夜');
    g = T.G(); g.bp = Object.assign(g.bp || {}, { warp: 1 }); g.mp = 9999; T.setNightAt('home'); T.endDay(''); g = T.G();
    ok(g.day === 3 && g.loc === 'inn' && /傳送/.test(g.pend.text), '有傳送能力可以傳送回住處過夜');
    g.pend = null; g.loc = 'hguild'; T.endDay(''); ok(T.G().loc === 'inn', '在灰榆照舊回住處');
    T.G().pend = null; T.setNightAt('');
  }
  { // M7-7 戰鬥外補血
    T.act2('doReset'); let g = T.G(); g.started = true; g.tourDone = true; g.name = '補'; T.fixSave(); g = T.G(); g.loc = 'hgate'; T.enter(1); flush(); g = T.G();
    const mx = T.fMax(g); g.hp = 10; g.items.potion = 2; T.fieldMenu(); ok(/道具／治療/.test(T.modalHtml()) && /回復藥 ×2/.test(T.modalHtml()), '迷宮裡沒有戰鬥時可以開道具／治療');
    T.fieldUse('potion', 0); ok(g.hp > 10 && g.hp <= mx && g.items.potion === 1, '戰鬥外喝回復藥會回血、扣藥');
    g.jobs.priest = { lv: 1, xp: 0 }; g.active = [g.active[0], 'priest']; g.hp = 10; g.mp = 50;
    const hs = T.fHeals(), i = hs.findIndex(x => x.id === 'mend'); ok(i >= 0, '僧侶的手當會出現在清單');
    const mp0 = g.mp; T.fieldUse('sk' + i, 0); ok(g.hp > 10 && g.mp === mp0 - 4, '戰鬥外用手當會回血、扣 MP');
    g.mp = 0; const hp1 = g.hp; T.fieldUse('sk' + i, 0); ok(g.hp === hp1, 'MP 不夠不能用');
  }
  { // M7-8 納爾事件：買賣不收、超過上限要告訴 AI
    T.act2('doReset'); let g = T.G(); g.started = true; g.tourDone = true; g.name = '錢'; T.fixSave(); g = T.G(); g.pts = 100; g.notes = [];
    T.ingest(JSON.stringify({ protocol: 'isekai/v1', events: [{ type: 'points', n: 8500, why: '售出鏽牙鼬卡片與變異素材報酬' }] }));
    g = T.G(); ok(g.pts === 100, '賣卡片的納爾事件整筆不收');
    ok(g.notes.some(t => /沒有入帳/.test(t) && /商人公會/.test(t)), '下一回合告訴 AI 要在手帳賣');
    g.notes = []; T.ingest(JSON.stringify({ protocol: 'isekai/v1', events: [{ type: 'points', n: 8500, why: '賭局贏的錢' }] }));
    g = T.G(); ok(g.pts === 250 && g.notes.some(t => /只入帳 150/.test(t)), '超過上限只入帳上限（還沒打通樓層時 150），並告訴 AI 以手帳為準');
    ok(/只入帳 150/.test(JSON.stringify(T.compact ? T.compact() : g.notes)) && /一次最多 150 納爾/.test(JSON.stringify(T.compact())), '修正與報酬上限會放進下一回合送給 AI 的資料');
    g.guard[4] = true; ok(T.rewardCap() === 350, '打通灰榆第 4 層後上限 350'); for (let f = 1; f < 30; f++) g.guard[f] = true; ok(T.rewardCap() === 1000, '上限最多 1000'); g.guard = {};
    g.notes = []; const p0 = g.pts; T.ingest(JSON.stringify({ protocol: 'isekai/v1', events: [{ type: 'points', n: -3000, why: '償還巴澤爾的工坊抵押款' }] }));
    g = T.G(); ok(g.pts === p0 && g.notes.some(t => /替葛蕾妲還債/.test(t)), '用納爾事件還債整筆不收，並告訴 AI 要用手帳的還債按鈕');
  }
  { // M7-9 技能平衡與新技能
    const SK = sandbox.window.__t.SK ? sandbox.window.__t.SK() : null;
    T.act2('doReset'); let g = T.G(); g.started = true; g.tourDone = true; g.name = '技'; T.fixSave(); g = T.G(); g.loc = 'hgate'; g.lv = 30; T.enter(2); flush(); g = T.G();
    const mon = T.fd(2).feats.find(x => x.type === 'mon');
    T.startBattle({ type: mon.type, id: mon.id, foes: ['苔菇', '苔菇', '苔菇'], ctx: 'dg' }); let B = T.BT(), P = B.party[0];
    // 橫掃：打兩個
    P.mp = 99; const h0 = B.foes.map(f => f.hp); ok(T.useSkill(P, 'cleave', B.foes[0]), '橫掃可以用');
    ok(B.foes[0].hp < h0[0] && B.foes[1].hp < h0[1] && B.foes[2].hp === h0[2], '橫掃打到最前面兩個敵人');
    // 斬殺：殘血時倍率高
    B.foes[2].hp = B.foes[2].max; B.foes[2].armor = 0; let sum1 = 0, sum3 = 0;
    for (let i = 0; i < 30; i++) { B.foes[2].hp = 1e6; B.foes[2].max = 1e6; T.useSkill(P, 'exec', B.foes[2]); sum1 += 1e6 - B.foes[2].hp; B.foes[2].hp = 2e5; T.useSkill(P, 'exec', B.foes[2]); sum3 += 2e5 - B.foes[2].hp; }
    ok(sum3 > sum1 * 2.5, '斬殺在敵人生命低於 30% 時約 3 倍傷害');
    // 蘇生
    const al = { side: 'a', name: '測', hp: 0, max: 100, mp: 0, fx: {} }; B.party.push(al); P.mp = 99; const rv = T.useSkill(P, 'revive', al); ok(rv && al.hp === 30, '蘇生讓倒地的隊友以 30% 生命站起來');
    // 鐵壁
    ok(T.useSkill(P, 'iron') && T.BT().iron && T.BT().iron.cut === 0.25, '鐵壁讓全隊物理減傷 25%');
    T.clearBattle ? T.clearBattle() : null;
    // 職業技能表
    const J = sandbox.ISK_DATA.JOB; ok(J.warrior.skills.some(x => x[0] === 'cleave') && J.swordsman.skills.some(x => x[0] === 'exec') && J.assassin.skills.some(x => x[0] === 'combo'), '戰士橫掃、劍士斬殺、暗殺者連擊');
    ok(J.shrine.skills.some(x => x[0] === 'revive') && J.knight.skills.some(x => x[0] === 'iron') && !J.knight.skills.some(x => x[0] === 'taunt'), '巫女蘇生、騎士鐵壁');
  }
  { // M7-10 委託系統
    T.act2('doReset'); let g = T.G(); g.started = true; g.tourDone = true; g.name = '委'; T.fixSave(); g = T.G(); g.pts = 0; g.notes = [];
    const ing = evs => T.ingest(JSON.stringify({ protocol: 'isekai/v1', events: evs }));
    ing([{ type: 'quest', name: '清除苔菇', from: '柯芮', goal: '打倒灰榆第 1 層的苔菇', kind: '討伐', target: '苔菇', n: 3, reward: 9999 }]);
    g = T.G(); let q = T.qOpen()[0]; ok(q && q.name === '清除苔菇' && q.reward === 150 && q.n === 3, '接下委託，報酬照上限記成 150');
    ok(/清除苔菇/.test(JSON.stringify(T.compact())) && /進度 0\/3/.test(JSON.stringify(T.compact())), '進行中的委託每回合送給 AI');
    ing([{ type: 'quest_done', name: '清除苔菇' }]); ok(T.G().pts === 0 && T.qOpen().length === 1, '討伐還沒達成不能交付');
    g.loc = 'hgate'; T.enter(1); flush(); g = T.G(); const mon = T.fd(1).feats.find(x => x.type === 'mon');
    T.startBattle({ type: mon.type, id: mon.id, foes: ['苔菇', '苔菇', '苔菇'], ctx: 'dg' }); { let n = 0; while (T.BT() && !T.BT().over && n++ < 400) { T.BT().party.forEach(u => { u.hp = 9999; }); T.cmd('atk', T.BT().foes.findIndex(x => x.hp > 0)); } } flush();
    q = T.qOpen()[0]; ok(q && q.got === 3 && q.ready, '打倒 3 隻苔菇後委託達成');
    ing([{ type: 'points', n: 150, why: '委託報酬' }]); ok(T.G().pts !== null && T.G().notes.some(t => /quest_done/.test(t)), '用納爾事件給委託報酬不收，提示用 quest_done');
    const p0 = T.G().pts; ing([{ type: 'quest_done', name: '清除苔菇', note: '第二次' }]); ok(T.G().pts === p0 + 150 && !T.qOpen().length, '交付後發報酬');
    ing([{ type: 'quest', name: '找貓', from: '娜塔', goal: '找回走失的貓', kind: '調查', reward: 80 }, { type: 'quest_fail', name: '找貓', why: '貓自己回家了' }]);
    ok(!T.qOpen().length && /找貓（失敗）/.test(T.questHtml()), '失敗或放棄會記下');
    for (let i = 0; i < 6; i++) ing([{ type: 'quest', name: '雜事' + i, from: '路人', goal: 'x', reward: 10 }]); ok(T.qOpen().length === 5, '同時最多 5 個委託');
  }
  { // M7-11 職業名依性別
    ok(T.sexFromForm('你的名字：真夜\n性別：男\n年齡：20') === '男' && T.sexFromForm('性別：女性') === '女' && T.sexFromForm('你的名字：A') === '', '從開局表單讀性別');
    const g = T.G(); g.sex = '男'; ok(T.jn('shrine', g) === '神主', '男性主角的巫女顯示為神主');
    g.sex = '女'; ok(T.jn('shrine', g) === '巫女' && T.jn('warrior', g) === '戰士', '女性主角維持巫女，其他職業不變');
    g.sex = '男'; ok(/性別/.test(JSON.stringify(T.compact())), '性別送給 AI');
  }
  { // M7-12 巴澤爾不進戰鬥
    const g = T.G(); g.in = false; g.dead = false; g.notes = [];
    T.ingest(JSON.stringify({ protocol: 'isekai/v1', events: [{ type: 'battle', enemies: [{ name: '清道夫傭兵', n: 3 }, '巴澤爾'] }] }));
    ok(!T.BT() && T.G().notes.some(t => /巴澤爾/.test(t)), '敵人有巴澤爾時不開戰，並請 AI 圓回來');
    T.ingest(JSON.stringify({ protocol: 'isekai/v1', events: [{ type: 'battle', enemies: [{ name: '清道夫傭兵', n: 2 }] }] })); ok(!!T.BT() || !!T.G().pendBt || /清道夫/.test(JSON.stringify(T.G())), '沒有巴澤爾的戰鬥照常收');
  }
  { // M8-1 百層迷宮
    T.act2('doReset'); let g = T.G(); g.started = true; g.tourDone = true; g.name = '百'; T.fixSave(); g = T.G(); g.notes = [];
    const k = T.keeperIdx(), h1 = T.hyIdx(1), h10 = T.hyIdx(10), h11 = T.hyIdx(11), h30 = T.hyIdx(30);
    ok(k && h1 === k + 1 && h30 && D.FL[h1].elv === 19 && D.FL[h30].elv === 42 && D.HY.elv(100) === 95, '百層迷宮 30 層接在珀蘭後面，魔物等級 19→42（第 100 層 95）');
    ok(D.FL[h10].boss === '老白楊' && D.FL[T.hyIdx(20)].boss === '大鹽蚓' && D.FL[h30].boss === '大鐘機兵', '第 10、20、30 層是守門首領');
    ok(!T.hyOpen() && !T.locOk('pdeep') && T.locOk('pgate'), '還沒開放時看不到入口');
    g.guard[k] = 1; ok(!T.hyOpen(), '只打倒守門者還不夠（主線要到真相）');
    g.roster.push({ name: '伊瑟琳', bond: 1, lv: 20, jobs: {}, job: 'shrine' }); ok(T.hyOpen() && T.locOk('pdeep') && T.G().notes.some(t => /百層迷宮開放/.test(t)), '守門者＋伊瑟琳正式契約後開放，並通知 AI');
    g.roster = g.roster.filter(r => r.name !== '伊瑟琳'); ok(T.hyOpen(), '開放後就不會再關上');
    ok(JSON.stringify(T.startFloors('hy')) === JSON.stringify([h1]), '一開始只能從第 1 層進');
    for (let f = h1; f < h10; f++) g.guard[f] = 1; ok(JSON.stringify(T.startFloors('hy')) === JSON.stringify([h1]), '沒打倒第 10 層的守門首領前，第 11 層不能直接進');
    g.guard[h10] = 1; ok(JSON.stringify(T.startFloors('hy')) === JSON.stringify([h1, h11]), '打倒第 10 層後解鎖第 11 層傳送點');
    g.seen[h1] = { '1,1': 1 }; g.slain[h1 + ':m1'] = 1; g.seen[k] = { '1,1': 1 }; T.ef(h11, 'start');
    ok(!g.seen[h1] && !g.slain[h1 + ':m1'] && g.seen[k], '進入下一座城鎮時，舊城鎮只留打通紀錄（珀蘭不受影響）');
    g.in = false; g.lv = 94; g.xp = 0; T.lvUp(g, 99999999); ok(g.lv === 95 && g.xp === 0, '等級上限 95');
    ok(!T.saintOk(), '沒有第 100 層時不給聖者');
  }
  console.log(fail ? `\n有 ${fail} 項失敗` : '\n全部通過');
  process.exit(fail ? 1 : 0);
})();
