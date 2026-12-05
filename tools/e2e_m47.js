// M4-7 端對端：開新對話按「重新開始」後，開局表單的名字要帶進手帳（載入器 1.4）（node tools/e2e_m47.js）
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), http = require('http');
const root = path.join(__dirname, '..');
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(root, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8' }); r.end(d) }) }).listen(8774);
const BASE = 'http://127.0.0.1:8774/';
let fail = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++ };
async function boot(b) {
  const h = await (await b.newContext()).newPage(); const errs = []; h.on('pageerror', e => errs.push(e.message));
  const loader = fs.readFileSync(path.join(root, 'loader', 'host_v1.4.js'), 'utf8').replace('https://yenshijeng.github.io/isekai-panel/', BASE);
  await h.goto(BASE + 'test/fake_host.html?roleId=test-role');
  // 模擬 SPA：上一個對話的訊息還留在 DOM 裡，只是藏起來
  await h.evaluate(() => { document.querySelectorAll('.message-item.is-user,[data-lt-role="user"]').forEach(x => x.remove());
    const old = document.createElement('div'); old.style.display = 'none';
    old.innerHTML = '<div class="message-item is-user"><div class="message-bubble"><p>你的名字：舊角色<br>年齡：27</p></div></div><div class="message-item is-ai ai-message"><div class="message-bubble"><p class="hc-p">舊的回覆</p></div></div>';
    document.body.insertBefore(old, document.body.firstChild) });
  await h.evaluate(src => { const s = document.createElement('script'); s.textContent = src; document.body.appendChild(s) }, loader);
  let f; for (let i = 0; i < 50 && !f; i++) { f = h.frames().find(x => /8774\/\?/.test(x.url())); await h.waitForTimeout(100) }
  await f.waitForFunction(() => window.__t && window.__t.booted());
  await f.evaluate(() => { const T = window.__t, G = T.G(); G.started = true; G.tourDone = true; G.name = '舊角色'; G.conv = 'A'; T.fixSave(); });
  await h.waitForTimeout(1500);
  return { h, f, errs };
}
const addUser = (h, txt) => h.evaluate(t => { const a = document.createElement('div'); a.className = 'message-item is-user'; a.innerHTML = '<div class="message-bubble"><p>' + t + '</p></div>'; document.body.insertBefore(a, document.querySelector('textarea')) }, txt);
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  { // 1. 先按重新開始，再送表單；舊對話藏在 DOM 裡
    const { h, f, errs } = await boot(b);
    ok(await h.evaluate(() => window.ISK.ver === '1.4'), '載入器是 v1.4');
    await f.evaluate(() => { const T = window.__t; T.onConv('B', 0); T.cvRestart() });
    await h.waitForTimeout(500);
    ok(await f.evaluate(() => window.__t.G().name === ''), '重新開始後不會帶入舊對話的名字');
    await addUser(h, '你的名字：齊格飛<br>性別：男性<br>年齡：50');
    await h.waitForTimeout(2500);
    ok(await f.evaluate(() => window.__t.G().name === '齊格飛' && document.getElementById('su-name').value === '齊格飛'), '表單名字帶進手帳與啟用頁');
    ok(!errs.length, '沒有錯誤：' + errs.join(' | '));
  }
  { // 2. 先送表單（舊進度還在），再按重新開始
    const { h, f } = await boot(b);
    await f.evaluate(() => window.__t.onConv('B', 0));
    await addUser(h, '你的名字：齊格飛<br>年齡：50');
    await h.waitForTimeout(2500);
    ok(await f.evaluate(() => window.__t.G().name === '舊角色'), '還沒決定前不動目前的進度');
    await f.evaluate(() => window.__t.cvRestart());
    await h.waitForTimeout(500);
    ok(await f.evaluate(() => window.__t.G().name === '齊格飛'), '之後按重新開始，名字補帶進來');
  }
  { // 3. 送出時直接帶表單（不靠畫面）
    const { h, f } = await boot(b);
    await f.evaluate(() => { const T = window.__t; T.onConv('B', 0); T.cvRestart() });
    await h.waitForTimeout(800);
    await h.evaluate(() => { const ta = document.querySelector('textarea'); ta.value = '你的名字：小八\n年齡：30'; document.querySelector('[data-lt="send"]').click() });
    await h.waitForTimeout(800);
    ok(await f.evaluate(() => window.__t.G().name === '小八'), '送出表單當下就帶入名字');
    ok(await h.evaluate(() => /\[\[ISS\]\]/.test(SENT[SENT.length - 1])), '表單仍附上手帳資料');
  }
  await b.close(); srv.close(); console.log(fail ? '有 ' + fail + ' 項失敗' : '全部通過'); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
