// M7 端對端：雲端存檔（自動上傳、換裝置載入、衝突比較）與等級排行榜（假 lt-save）（node tools/e2e_m61.js）
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), http = require('http');
const root = path.join(__dirname, '..');
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(root, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8' }); r.end(d) }) }).listen(8775);
const BASE = 'http://127.0.0.1:8775/';
let fail = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++ };
// 注意：測試時面板與宿主同源，面板開機會把 isk. 開頭的 localStorage 搬走，所以同步碼在開機後才放進宿主頁
// 假的 lt-save：saves 依 code|role|key；rank 依 rid
const DB = { saves: {}, rank: {}, posts: 0 };
async function fake(route) {
  const q = route.request(), u = new URL(q.url()), code = q.headers()['x-sync-code'] || '', m = q.method();
  const send = (st, o) => route.fulfill({ status: st, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(o) });
  if (m === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
  const b = q.postData() ? JSON.parse(q.postData()) : null, P = u.pathname, S = u.searchParams;
  if (P === '/v1/rank' && m === 'POST') { DB.posts++; if (b.off) { delete DB.rank[b.rid]; return send(200, { ok: true }) } DB.rank[b.rid] = b; const all = Object.values(DB.rank).sort((x, y) => y.lv - x.lv || y.deep - x.deep); return send(200, { ok: true, n: all.indexOf(b) + 1, total: all.length }) }
  if (P === '/v1/rank' && m === 'GET') { const all = Object.values(DB.rank).sort((x, y) => y.lv - x.lv || y.deep - x.deep); return send(200, { items: all.map((x, i) => ({ n: i + 1, name: x.anon ? '' : x.name, anon: x.anon ? 1 : 0, lv: x.lv, deep: x.deep, deepName: x.deepName, job: x.job })), total: all.length }) }
  const role = (b && b.role) || S.get('role'), key = (b && b.key) || S.get('key'), id = code + '|' + role + '|' + key;
  if (P === '/v1/save' && m === 'POST') { const cur = DB.saves[id]; if ((cur ? cur.ver : 0) !== b.base) return send(409, { error: 'conflict', remote: cur ? { ver: cur.ver, updated: cur.updated, label: cur.label } : null }); DB.saves[id] = { ver: (cur ? cur.ver : 0) + 1, updated: Date.now(), label: b.label, data: b.data }; return send(200, { ver: DB.saves[id].ver, updated: DB.saves[id].updated }) }
  if (P === '/v1/save' && m === 'GET') { const x = DB.saves[id]; return x ? send(200, x) : send(404, { error: 'not_found' }) }
  if (P === '/v1/list') { const items = Object.keys(DB.saves).filter(k => k.startsWith(code + '|' + role + '|')).map(k => ({ key: k.split('|')[2], ver: DB.saves[k].ver, updated: DB.saves[k].updated, size: DB.saves[k].data.length, label: DB.saves[k].label })); return send(200, { items }) }
  return send(404, { error: 'not_found' });
}
const CODE = 'ABCDEFGHJKMNPQRS';
async function boot(b, hostCode, started) {
  const ctx = await b.newContext(); await ctx.route('https://lt-save.chicofy.workers.dev/**', fake);
  const h = await ctx.newPage(); const errs = []; h.on('pageerror', e => errs.push(e.message));
  const loader = fs.readFileSync(path.join(root, 'loader', 'loader.js'), 'utf8').split('https://yenshijeng.github.io/isekai-panel/').join(BASE);
  await h.goto(BASE + 'test/fake_host.html?roleId=role-1');
  await h.evaluate(src => { const s = document.createElement('script'); s.textContent = src; document.body.appendChild(s) }, loader);
  let f; for (let i = 0; i < 50 && !f; i++) { f = h.frames().find(x => /8775\/\?/.test(x.url())); await h.waitForTimeout(100) }
  await f.waitForFunction(() => window.__t && window.__t.booted());
  await f.evaluate(st => { window.LT_CLOUD_DELAY = 300; window.LT_RANK_DELAY = 200; if (st) { const T = window.__t, G = T.G(); G.started = true; G.tourDone = true; G.name = '林恩'; G.conv = 'C1'; T.fixSave() } }, started);
  const conv = () => h.evaluate(c => { if (c) localStorage.setItem('isk.cloud.code', c); document.querySelector('#is-root iframe').contentWindow.postMessage({ lt: 1, t: 'conv', id: 'C1', u: 1, role: 'role-1', cloud: localStorage.getItem('isk.cloud.code') || '' }, '*') }, hostCode);
  return { h, f, errs, conv, ctx };
}
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  { // 1. 裝置 A：頁面上的同步碼被採用、自動上傳、排行榜上榜
    const { h, f, errs, conv, ctx } = await boot(b, CODE, true);
    ok(await h.evaluate(() => window.ISK.ver === '1.7'), '載入器 v1.7');
    await conv(); await h.waitForTimeout(2500);
    await f.evaluate(() => { const G = window.__t.G(); G.lv = 5; G.guard[2] = true; window.__t.persist() });
    await h.waitForTimeout(2500);
    const k = 'ABCDEFGHJKMNPQRS|role-1|conv:C1';
    ok(!!DB.saves[k], '自動上傳到雲端（conv:C1）');
    ok(await f.evaluate(() => /☁ ✓/.test(document.getElementById('chips').textContent)), '頂欄顯示 ☁ ✓');
    const rk = Object.values(DB.rank)[0];
    ok(rk && rk.name === '林恩' && rk.lv === 5 && rk.deepName && rk.role === 'role-1', '排行榜上榜（名字、等級、最深樓層）');
    await f.evaluate(() => { window.__t.setTab('sys') }); await h.waitForTimeout(300);
    ok(await f.evaluate(() => /同步碼/.test(document.body.innerText) && /等級排行榜/.test(document.body.innerText) && /第 1 名/.test(document.body.innerText)), '系統頁有雲端存檔與排行榜卡片');
    await f.evaluate(() => document.querySelector('[data-act="rkAnon"]').click()); await h.waitForTimeout(800);
    ok(Object.values(DB.rank)[0].anon === 1, '改成匿名後重新上傳');
    await f.evaluate(() => document.querySelector('[data-act="rkShow"]').click()); await h.waitForTimeout(600);
    ok(await f.evaluate(() => /匿名探索者/.test(document.getElementById('rk-list').innerText) && /（你）/.test(document.getElementById('rk-list').innerText)), '排行榜視窗：匿名、標出自己');
    await f.evaluate(() => { document.querySelector('[data-m="close"]').click(); document.querySelector('[data-act="rkOn"]').click() }); await h.waitForTimeout(500);
    ok(Object.keys(DB.rank).length === 0, '退出排行榜會刪掉那筆');
    ok(!errs.length, '沒有錯誤：' + errs.join(' | '));
    await ctx.close();
  }
  { // 2. 裝置 B：沒有本機存檔，有同步碼 → 問要不要載入雲端進度
    const { h, f, errs, conv, ctx } = await boot(b, CODE, false);
    await conv(); await h.waitForTimeout(2500);
    ok(await f.evaluate(() => /雲端有這個對話的進度/.test(document.getElementById('mbox').innerText)), '新裝置跳出「雲端有這個對話的進度」');
    await f.evaluate(() => document.querySelector('[data-act="clLoad"]').click()); await h.waitForTimeout(1000);
    ok(await f.evaluate(() => { const G = window.__t.G(); return G.started && G.name === '林恩' && G.lv === 5 && G.conv === 'C1' }), '載入雲端進度（林恩 Lv.5）');
    ok(!errs.length, '沒有錯誤：' + errs.join(' | '));
    await ctx.close();
  }
  { // 3. 裝置 A 的舊進度 vs 雲端較新 → 並排比較
    const k = 'ABCDEFGHJKMNPQRS|role-1|conv:C1'; const v0 = DB.saves[k].ver;
    const { h, f, errs, conv, ctx } = await boot(b, CODE, true);
    await f.evaluate(v => { /* 假裝這台上次同步的是舊版本 */ }, v0);
    await conv(); await h.waitForTimeout(2500);
    ok(await f.evaluate(() => /雲端和這台的進度不一樣/.test(document.getElementById('mbox').innerText) && /用雲端的進度/.test(document.getElementById('mbox').innerText)), '版本不同時跳出並排比較');
    await f.evaluate(() => document.querySelector('[data-act="clUseCloud"]').click()); await h.waitForTimeout(1000);
    ok(await f.evaluate(() => window.__t.G().lv === 5), '選「用雲端的進度」後載入雲端那份');
    ok(!errs.length, '沒有錯誤：' + errs.join(' | '));
    await ctx.close();
  }
  await b.close(); srv.close(); console.log(fail ? '有 ' + fail + ' 項失敗' : '全部通過'); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
