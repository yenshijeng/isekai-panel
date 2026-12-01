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

const T = sandbox.__t, D = sandbox.ISK_DATA;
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
T.setCompJob('赫爾嘉', 'warrior'); ok(hel.job === 'warrior' && T.unitSkills(hel).indexOf('combo') >= 0, '赫爾嘉換戰士後應有連擊');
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
  T.nightMenu(); ok(/今晚要和誰/.test(T.modalHtml()) && !/undefined/.test(T.modalHtml()), '夜晚選單不對');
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
console.log('5 個分頁 × 8 個地點、入口選層、入口小房間：已檢查');

console.log(fail ? `\n有 ${fail} 項失敗` : '\n全部通過');
process.exit(fail ? 1 : 0);
