// M4-1 端對端：載入器 v1.2 ＋ 面板（node tools/e2e_m41.js）
// 檢查：上一則 AI 回覆提到的舊條目會補；玩家訊息提到的由載入器補；3 回合內不重送；關閉開關不送；送出後記下回合；.is-ev 隱藏區塊照常收事件
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), http = require('http');
const root = path.join(__dirname, '..');
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(root, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8' }); r.end(d) }) }).listen(8768);
const BASE = 'http://127.0.0.1:8768/';
let fail = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++ };
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const h = await (await b.newContext()).newPage(); const errs = []; h.on('pageerror', e => errs.push(e.message));
  const loader = fs.readFileSync(path.join(root, 'loader', 'host_v1.2.js'), 'utf8').replace('https://yenshijeng.github.io/isekai-panel/', BASE);
  await h.goto(BASE + 'test/fake_host.html?roleId=test-role');
  await h.evaluate(src => { const s = document.createElement('script'); s.textContent = src; document.body.appendChild(s) }, loader);
  let f; for (let i = 0; i < 50 && !f; i++) { f = h.frames().find(x => /8768\/\?/.test(x.url())); await h.waitForTimeout(100) }
  await f.waitForFunction(() => window.__t && window.__t.booted());
  f.page().on('pageerror', e => errs.push('frame:' + e.message));
  await f.evaluate(() => { const T = window.__t, G = T.G(); G.started = true; G.tourDone = true; G.name = '阿哲'; G.loc = 'inn'; T.fixSave(); G.turns = 10;
    T.addNpc({ name: '藥草婆婆', who: '市集賣藥的老婦', where: '灰榆鎮市集' }); T.addNpc({ name: '歐姆', who: '神殿跛腳打雜', where: '小神殿後院' }); T.addNpc({ name: '柯芮', who: '公會櫃檯', where: '探索者公會' });
    T.addLore({ name: '北邊的枯井', text: '傳說井底通到迷宮' }); G.turns = 20; T.fixSave(); });
  await h.waitForTimeout(1200);
  ok(await h.evaluate(() => window.ISK && window.ISK.ver === '1.2'), '載入器是 v1.2');
  // 上一則 AI 回覆提到藥草婆婆（用 .is-ev 隱藏區塊放事件）
  await h.evaluate(() => { const a = document.createElement('div'); a.className = 'message-item is-ai ai-message';
    a.innerHTML = '<div class="message-bubble"><p class="hc-st">第 2 天｜午後｜灰榆鎮・旅館｜晴</p><p class="hc-p">娜塔說起藥草婆婆的事，又遞來一包「暗紅色藥粉」。</p><div class="is-ev" style="display:none">{"protocol":"isekai/v1","events":[{"type":"lore","name":"隱藏區塊測試","text":"x"}]}</div></div>';
    document.body.insertBefore(a, document.querySelector('textarea')); });
  await h.waitForTimeout(3000);
  const st = await f.evaluate(() => ({ men: window.__t.G().lmen, hid: !!window.__t.G().lore.misc['隱藏區塊測試'] }));
  ok(st.men.includes('n:藥草婆婆') && !st.men.includes('n:歐姆'), '上一則回覆提到的記下：' + JSON.stringify(st.men));
  ok(st.hid, '.is-ev 隱藏區塊照常收到事件');
  const send = async (txt) => { await h.evaluate(t => { document.querySelector('textarea').value = t; document.querySelector('[data-lt="send"]').click() }, txt); await h.waitForTimeout(800); return h.evaluate(() => SENT[SENT.length - 1]) };
  let out = await send('我去神殿找歐姆問問看');
  const iss = s => JSON.parse(s.split('[[ISS]]')[1].split('[[/ISS]]')[0]);
  let o = iss(out);
  ok((o['人物誌'] || []).some(x => /^藥草婆婆/.test(x)) && (o['人物誌'] || []).some(x => /^歐姆/.test(x)), '補了：AI 提到的藥草婆婆＋玩家提到的歐姆');
  ok(!(o['人物誌'] || []).some(x => /^柯芮/.test(x)) && !o['見聞'], '沒提到的不送');
  const g1 = await f.evaluate(() => ({ t: window.__t.G().turns, s: window.__t.G().lsee }));
  ok(g1.t === 21 && g1.s['n:歐姆'] === 21 && g1.s['n:藥草婆婆'] === 21, '送出後記下回合：' + JSON.stringify(g1));
  out = await send('歐姆，那個生面孔長什麼樣？北邊有口枯井嗎'); o = iss(out);
  ok(!(o['人物誌'] || []).length && (o['見聞'] || []).some(x => /^北邊的枯井/.test(x)), '3 回合內不重送歐姆；簡稱「北邊」命中見聞：' + JSON.stringify(o['見聞']));
  await f.evaluate(() => { const G = window.__t.G(); G.turns += 3; G.memOff = 1; window.__t.fixSave(); }); await f.evaluate(() => window.__t.act2('mem')); await f.evaluate(() => window.__t.act2('mem'));
  await f.evaluate(() => { window.__t.G().memOff = 1; window.__t.ui('stat'); }); await f.evaluate(() => window.__t.act2('mem')); // 開
  await f.evaluate(() => window.__t.act2('mem')); // 關
  await h.waitForTimeout(500);
  out = await send('歐姆跟藥草婆婆是什麼關係？'); o = iss(out);
  ok(!o['人物誌'] && !o['見聞'], '記憶補強關閉時完全不補');
  ok(!errs.length, '沒有錯誤：' + errs.join(' | '));
  await b.close(); srv.close(); console.log(fail ? '有 ' + fail + ' 項失敗' : '全部通過'); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
