// M3-6 端對端：舊存檔搬進 IndexedDB、重新整理讀回、載入器＋面板在假聊天頁的完整流程
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), http = require('http');
const root = path.join(__dirname, '..'); let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('  ✗ ' + m) } else console.log('  ✓ ' + m) };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(root, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8' }); r.end(d) }) }).listen(8765);
const BASE = 'http://127.0.0.1:8765/';
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await b.newContext(); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  console.log('== 舊存檔搬家 ==');
  await p.goto(BASE + 'index.html'); await p.waitForFunction(() => window.__t && window.__t.booted());
  const legacy = await p.evaluate(() => { const T = window.__t, G = T.G(); G.started = true; G.tourDone = true; G.name = '舊存檔'; G.day = 3; G.pts = 777; return JSON.stringify(G) });
  // 清掉 IndexedDB，放一份舊格式的 localStorage 存檔
  await p.evaluate(async (s) => { await window.__t.KS().flush(); await new Promise(r => { const q = indexedDB.deleteDatabase('yenshijeng-lt-store'); q.onsuccess = q.onerror = q.onblocked = r }); localStorage.setItem('isk.save.v1', s) }, legacy);
  await p.reload(); await p.waitForFunction(() => window.__t && window.__t.booted());
  let r = await p.evaluate(() => ({ mode: window.__t.KS().mode, name: window.__t.G().name, day: window.__t.G().day, ls: localStorage.getItem('isk.save.v1'), mig: window.__t.KS().migrated }));
  ok(r.mode === 'idb', '存檔方式是 IndexedDB（' + r.mode + '）');
  ok(r.name === '舊存檔' && r.day === 3, '舊 localStorage 存檔讀得到');
  ok(r.ls === null && r.mig >= 1, '舊鍵搬完後刪掉（搬了 ' + r.mig + ' 筆）');
  await p.evaluate(() => { const G = window.__t.G(); G.day = 5; window.__t.act2 ? 0 : 0; });
  await p.evaluate(() => { window.__t.endDay ? 0 : 0; });
  await p.evaluate(() => { const T = window.__t; T.G().pts = 4321; T.KS().set('isk.save.v1', JSON.stringify(T.G())); return T.KS().flush() });
  await p.reload(); await p.waitForFunction(() => window.__t && window.__t.booted());
  r = await p.evaluate(() => ({ pts: window.__t.G().pts, sys: (window.__t.ui('sys'), document.getElementById('view').innerText) }));
  ok(r.pts === 4321, '重新整理後從 IndexedDB 讀回');
  ok(/IndexedDB/.test(r.sys) && /lt-store 1\.0/.test(r.sys), '⚙ 顯示 lt-store 與存檔方式');

  console.log('== 假聊天頁：載入器＋面板 ==');
  const loader = fs.readFileSync(path.join(root, 'loader', 'host_v1.0.js'), 'utf8').replace("https://yenshijeng.github.io/isekai-panel/", BASE);
  const h = await ctx.newPage(); h.on('pageerror', e => errs.push('host: ' + e.message));
  await h.goto(BASE + 'test/fake_host.html?roleId=test-role');
  await h.evaluate(src => { const s = document.createElement('script'); s.textContent = src; document.body.appendChild(s) }, loader);
  const fr = async () => { for (let i = 0; i < 50; i++) { const f = h.frames().find(f => f.url().indexOf('index.html') >= 0 || /8765\/\?/.test(f.url())); if (f) return f; await h.waitForTimeout(100) } };
  const f = await fr(); await f.waitForFunction(() => window.__t && window.__t.booted());
  ok(await h.evaluate(() => !!window.ISK && window.ISK.ver === '1.0'), '載入器啟動');
  ok(await h.evaluate(() => document.getElementById('is-root').style.display !== 'none' && !document.getElementById('is-root').classList.contains('is-min')), '第一次進卡自動展開面板');
  await f.evaluate(() => { const T = window.__t, G = T.G(); G.started = true; G.tourDone = true; G.name = '阿哲'; T.fixSave(); T.act2 && 0 });
  await h.waitForTimeout(2500);
  r = await f.evaluate(() => ({ story: window.__t.G().story, view: (window.__t.ui('story'), document.getElementById('view').innerText) }));
  ok(r.story && /替葛蕾妲還債/.test(r.story.text), '從 AI 原文抓到劇情存檔');
  ok(/葛蕾妲把一杯熱茶推到你面前/.test(r.view), '劇情頁顯示最新 AI 回覆');
  const st = await h.evaluate(() => document.querySelector('.is-st').textContent);
  ok(/最近更新/.test(st), '讀到 isk 事件區塊並回報（' + st + '）');
  // 對話綁定：模擬載入器送來的 conv
  await h.evaluate(() => document.querySelector('#is-root iframe').contentWindow.postMessage({ lt: 1, t: 'conv', id: 'conv-111', u: 1 }, '*'));
  await h.waitForTimeout(300);
  ok(await f.evaluate(() => window.__t.G().conv === 'conv-111'), '第一個對話編號直接綁定');
  await h.evaluate(() => document.querySelector('#is-root iframe').contentWindow.postMessage({ lt: 1, t: 'conv', id: 'conv-222', u: 0 }, '*'));
  await h.waitForTimeout(300);
  ok(/偵測到新的聊天對話/.test(await f.evaluate(() => document.getElementById('mbox').innerText)), '新對話跳出接續／重新開始');
  await f.evaluate(() => document.querySelector('[data-m="cvat"][data-a="1"]').click());
  await h.waitForTimeout(800);
  const ta = await h.evaluate(() => document.querySelector('textarea').value + '｜' + window.SENT.join('｜'));
  ok(/【接續進度】/.test(ta) && /替葛蕾妲還債/.test(ta), '接續進度填進聊天（含劇情存檔）');
  // beforeSend 附上手帳資料
  const out = await h.evaluate(() => window.luna._bs('去公會看看'));
  ok(out.indexOf('[[ISS]]') > 0 && /【時間】手帳目前是第/.test(out), '送出時自動附上手帳資料與時間約定');
  // 開機前就送來的訊息不會掉
  const h2 = await ctx.newPage(); await h2.goto(BASE + 'test/fake_host.html?roleId=test-role');
  await h2.evaluate(() => { const fr = document.createElement('iframe'); fr.src = '/index.html'; document.body.appendChild(fr); window.MSG = []; addEventListener('message', e => { if (e.data && e.data.lt) MSG.push(e.data.t) });
    fr.addEventListener('load', () => fr.contentWindow.postMessage({ lt: 1, t: 'conv', id: 'conv-early', u: 1 }, '*')) });
  await h2.waitForTimeout(1500);
  const early = await h2.evaluate(() => ({ msg: MSG, conv: document.querySelector('iframe').contentWindow.__t.G().conv, cvp: 0 }));
  ok(early.msg.indexOf('hello') >= 0, '面板讀完存檔才送 hello');
  console.log('錯誤：', errs.length ? errs : '無');
  ok(!errs.length, '沒有 JavaScript 錯誤');
  await b.close(); srv.close(); console.log(fail ? `\n有 ${fail} 項失敗` : '\n全部通過'); process.exit(fail ? 1 : 0);
})();
