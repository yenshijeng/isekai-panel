// M4-5 端對端：載入器 1.3 在聊天畫面替 AI 新創人物補通用頭像（node tools/e2e_m45.js）
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), http = require('http');
const root = path.join(__dirname, '..');
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(root, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.webp') ? 'image/webp' : 'text/javascript; charset=utf-8' }); r.end(d) }) }).listen(8772);
const BASE = 'http://127.0.0.1:8772/';
let fail = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++ };
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const h = await (await b.newContext()).newPage(); const errs = []; h.on('pageerror', e => errs.push(e.message));
  const loader = fs.readFileSync(path.join(root, 'loader', 'host_v1.3.js'), 'utf8').replace('https://yenshijeng.github.io/isekai-panel/', BASE);
  await h.goto(BASE + 'test/fake_host.html?roleId=test-role');
  await h.evaluate(src => { const s = document.createElement('script'); s.textContent = src; document.body.appendChild(s) }, loader);
  let f; for (let i = 0; i < 50 && !f; i++) { f = h.frames().find(x => /8772\/\?/.test(x.url())); await h.waitForTimeout(100) }
  await f.waitForFunction(() => window.__t && window.__t.booted());
  await f.evaluate(() => { const T = window.__t, G = T.G(); G.started = true; G.tourDone = true; G.name = '阿哲'; T.fixSave();
    T.addNpc({ name: '藥草婆婆', who: '市集賣藥的老婦' }); T.addNpc({ name: '歐姆', who: '神殿打雜', race: '人類', sex: '男', age: '中年', alias: ['跛腳'] }); T.fixSave(); });
  await h.waitForTimeout(1500);
  ok(await h.evaluate(() => window.ISK && window.ISK.ver === '1.3'), '載入器是 v1.3');
  await h.evaluate(() => { const a = document.createElement('div'); a.className = 'message-item is-ai ai-message';
    a.innerHTML = '<div class="message-bubble"><p class="hc-d">【藥草婆婆】「你身上味道很怪。」</p><p class="hc-d">【歐姆】「不是我在問。」</p><p class="hc-d">【路人】「讓讓。」</p><p class="hc-d"><span><img src="x">fixed</span>【葛蕾妲】「已有頭像」</p></div>';
    document.body.insertBefore(a, document.querySelector('textarea')); });
  await h.waitForTimeout(2500);
  const r = await h.evaluate(() => [...document.querySelectorAll('.message-item p.hc-d')].map(p => ({ img: (p.querySelector('img') || {}).src || '', txt: p.textContent })));
  ok(/isk_g_hum_f_o\.webp/.test(r[0].img) && r[0].txt.startsWith('【藥草婆婆】'), '藥草婆婆補上老年女性頭像，文字仍是【名字】：' + r[0].img);
  ok(/isk_g_hum_m_m\.webp/.test(r[1].img), '歐姆照宣告的種族性別年齡');
  ok(!r[2].img, '手帳不認得的路人不補');
  ok(r[3].img.endsWith('/x'), '已經有頭像的對白不重複處理');
  await h.waitForTimeout(1500);
  ok(await h.evaluate(() => document.querySelectorAll('.message-item p.hc-d img').length) === 3, '重複掃描不會疊加頭像');
  ok(!errs.length, '沒有錯誤：' + errs.join(' | '));
  await b.close(); srv.close(); console.log(fail ? '有 ' + fail + ' 項失敗' : '全部通過'); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
