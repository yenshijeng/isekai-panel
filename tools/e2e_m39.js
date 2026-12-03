// M4 真站問題重現：AI 回覆生成中時時空列換位置不會跑，生成結束後要補跑（node tools/e2e_m39.js；PAGE=index.m38.html 可看舊版失敗）
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), http = require('http');
const root = path.join(__dirname, '..'); const PAGE = process.env.PAGE || 'index.html';
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += PAGE; const f = path.join(root, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8' }); r.end(d) }) }).listen(8766);
const BASE = 'http://127.0.0.1:8766/';
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await b.newContext(); const h = await ctx.newPage(); const errs=[]; h.on('pageerror', e => errs.push(e.message));
  const loader = fs.readFileSync(path.join(root, 'loader', 'host_v1.0.js'), 'utf8').replace("https://yenshijeng.github.io/isekai-panel/", BASE);
  await h.goto(BASE + 'test/fake_host.html?roleId=test-role');
  await h.evaluate(src => { const s = document.createElement('script'); s.textContent = src; document.body.appendChild(s) }, loader);
  let f; for (let i = 0; i < 50 && !f; i++) { f = h.frames().find(x => /8766\/\?/.test(x.url())); await h.waitForTimeout(100) }
  f.on && 0; await f.waitForFunction(() => window.__t && window.__t.booted());
  f.page().on('console', m => {});
  await f.evaluate(() => { const T = window.__t, G = T.G(); G.started = true; G.tourDone = true; G.name = '阿哲'; G.loc='smith'; T.fixSave(); T.ui('story'); });
  await h.waitForTimeout(2000);
  const log = async (tag) => console.log(tag, JSON.stringify(await f.evaluate(() => ({ loc: window.__t.G().loc, cur: (document.querySelector('#sbar .locs .cur')||{}).textContent, busy: document.querySelector('#sbar .locs button') && document.querySelector('#sbar .locs button').disabled }))));
  await log('開始');
  await f.evaluate(() => { window.__t.G().loc='smith'; window.__t.ui('story') }); await log('設工坊');
  await h.evaluate(() => { const w = document.createElement('div'); w.id = 'gen'; w.textContent = '正在回覆'; document.body.appendChild(w);
    const a = document.createElement('div'); a.className = 'message-item is-ai ai-message'; a.innerHTML = '<div class="message-bubble"><p class="hc-st">第 1 天｜黃昏｜灰榆鎮・探索者公會｜晴</p><p class="hc-p">你已經站在公會的櫃檯前。</p><hc-btn send="問柯芮">問柯芮</hc-btn><hc-collapse title="現況">在場：柯芮</hc-collapse></div>'; document.body.insertBefore(a, document.querySelector('textarea')); });
  await h.waitForTimeout(2500); await log('生成中');
  await h.evaluate(() => document.getElementById('gen').remove());
  await h.waitForTimeout(5000); await log('生成結束後');
  const fin = await f.evaluate(() => window.__t.G().loc); console.log(fin === 'hguild' ? '✓ 生成結束後位置換成公會' : '✗ 位置沒有換（' + fin + '）'); process.exitCode = fin === 'hguild' ? 0 : 1;
  console.log('errs', errs);
  await b.close(); srv.close();
})();
