// M3-8 端對端：載入器 v1.1 ＋ 面板（node tools/e2e_m40.js）
// 檢查：events 附正文 → 正文沒提到的標警示；請 AI 補登不蓋掉草稿；【補登】送出時改附短 tail、面板進入補登回合；補登回覆不算回合
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), http = require('http');
const root = path.join(__dirname, '..');
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(root, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8' }); r.end(d) }) }).listen(8767);
const BASE = 'http://127.0.0.1:8767/';
let fail = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++ };
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const h = await (await b.newContext()).newPage(); const errs = []; h.on('pageerror', e => errs.push(e.message));
  const loader = fs.readFileSync(path.join(root, 'loader', 'host_v1.1.js'), 'utf8').replace('https://yenshijeng.github.io/isekai-panel/', BASE);
  await h.goto(BASE + 'test/fake_host.html?roleId=test-role');
  await h.evaluate(src => { const s = document.createElement('script'); s.textContent = src; document.body.appendChild(s) }, loader);
  let f; for (let i = 0; i < 50 && !f; i++) { f = h.frames().find(x => /8767\/\?/.test(x.url())); await h.waitForTimeout(100) }
  await f.waitForFunction(() => window.__t && window.__t.booted());
  f.page().on('pageerror', e => errs.push('frame:' + e.message));
  await f.evaluate(() => { const T = window.__t, G = T.G(); G.started = true; G.tourDone = true; G.name = '阿哲'; G.loc = 'smith'; T.fixSave(); T.ingest('{"protocol":"isekai/v1","events":[{"type":"npc","name":"啟動用","who":"x"}]}'); });
  await h.waitForTimeout(1500);
  ok(await h.evaluate(() => window.ISK && window.ISK.ver === '1.1'), '載入器是 v1.1');

  // 1. 正文比對
  await h.evaluate(() => { const a = document.createElement('div'); a.className = 'message-item is-ai ai-message';
    a.innerHTML = '<div class="message-bubble"><p class="hc-st">第 1 天｜午後｜灰榆鎮・殘火工坊｜晴</p><p class="hc-p">老人把「銀月短劍」放到你手上。你也學會了「回旋踢」。</p><pre><code class="language-isk">{"protocol":"isekai/v1","events":[{"type":"gift","name":"銀月短劍","kind":"武器"},{"type":"gift","name":"幽靈戒指","kind":"飾品"}]}</code></pre></div>';
    document.body.insertBefore(a, document.querySelector('textarea')); });
  await h.waitForTimeout(3000);
  const o1 = await f.evaluate(() => window.__t.G().offers.map(o => ({ n: o.name, w: !!o.warn })));
  ok(o1.some(o => o.n === '銀月短劍' && !o.w) && o1.some(o => o.n === '幽靈戒指' && o.w), '正文沒提到的標警示：' + JSON.stringify(o1));
  const miss = await f.evaluate(() => (window.__t.ST().miss || []).map(x => x.n));
  ok(miss.includes('回旋踢'), '劇情頁抓到可能漏登：' + JSON.stringify(miss));

  // 2. 請 AI 補登：有草稿時不覆蓋
  await h.evaluate(() => { document.querySelector('textarea').value = '我的草稿' });
  await f.evaluate(() => window.__t.fixAsk()); await h.waitForTimeout(500);
  ok(await h.evaluate(() => document.querySelector('textarea').value === '我的草稿'), '輸入框有草稿時不覆蓋');
  await h.evaluate(() => { document.querySelector('textarea').value = '' });
  await f.evaluate(() => window.__t.fixAsk()); await h.waitForTimeout(500);
  const ta = await h.evaluate(() => document.querySelector('textarea').value);
  ok(/^【補登】/.test(ta), '補登指令填進輸入框（不自動送出）');

  // 3. 送出【補登】
  const t0 = await f.evaluate(() => window.__t.G().turns | 0), p0 = await f.evaluate(() => window.__t.G().pts);
  await h.evaluate(() => document.querySelector('[data-lt="send"]').click()); await h.waitForTimeout(800);
  const sent = await h.evaluate(() => window.SENT[window.SENT.length - 1]);
  ok(/【補登】回合/.test(sent) && sent.indexOf('[[ISS]]') < 0 && /銀月短劍/.test(sent), '補登訊息附短 tail、不附整包手帳（' + sent.length + ' 字）');
  ok(await f.evaluate(() => !!window.__t.G().repair), '面板進入補登回合');
  const blk0 = await f.evaluate(() => JSON.stringify(window.__t.ST().blocks));
  await h.evaluate(() => { const a = document.createElement('div'); a.className = 'message-item is-ai ai-message';
    a.innerHTML = '<div class="message-bubble"><p>補登如下。</p><pre><code class="language-isk">{"protocol":"isekai/v1","events":[{"type":"skill","name":"回旋踢","who":"主角","kind":"物理"},{"type":"points","n":99}]}</code></pre></div>';
    document.body.insertBefore(a, document.querySelector('textarea')); });
  await h.waitForTimeout(6000);
  const st = await f.evaluate(() => { const T = window.__t, G = T.G(); return { rep: G.repair, turns: G.turns | 0, pts: G.pts, sk: G.offers.some(o => o.name === '回旋踢'), blk: JSON.stringify(T.ST().blocks), evs: T.ST().evs } });
  ok(!st.rep && st.turns === t0, '補登回覆結束、不算回合（turns ' + t0 + '→' + st.turns + '）');
  ok(st.sk && st.pts === p0, '補登收了技能宣告、沒收納爾（' + p0 + '→' + st.pts + '）');
  ok(st.blk === blk0, '補登回覆沒有蓋掉劇情頁正文');
  ok(errs.length === 0, '沒有頁面錯誤 ' + JSON.stringify(errs));
  await b.close(); srv.close(); process.exitCode = fail ? 1 : 0;
})();
