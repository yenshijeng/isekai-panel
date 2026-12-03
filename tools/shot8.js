// M3-7：待確認卡、人物誌、手動記進手帳
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 430, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.__t && window.__t.booted());
  await p.evaluate(() => { const T = window.__t, G = T.G(); G.started = true; G.tourDone = true; G.name = '阿哲'; T.fixSave();
    const ing = e => T.ingest(JSON.stringify({ protocol: 'isekai/v1', events: e }));
    ing([{ type: 'npc', name: '洛文', who: '旅館的廚子', where: '灰榆鎮旅館' }, { type: 'lore', name: '北邊的枯井', text: '傳說井底通到迷宮' }, { type: 'monster', name: '影牙狼', like: '鏽牙鼬' },
      { type: 'gift', name: '祖傳短劍', kind: '武器', from: '老鐵匠' }, { type: 'gift', name: '一袋金幣', kind: '納爾', n: 500 }, { type: 'ally_join', name: '希兒薇', role: '治療', race: '貓人', who: '流浪的見習神官' }]);
    T.ui('story'); });
  await p.screenshot({ path: '/tmp/s8_offer.png' });
  await p.evaluate(() => { const T = window.__t; T.G().offers.slice().forEach(o => T.acceptOffer(o.id)); T.ui('stat'); const v = document.getElementById('view'); const h = [...v.querySelectorAll('h3')].find(x => /人物誌/.test(x.textContent)); if (h) h.scrollIntoView(); });
  await p.screenshot({ path: '/tmp/s8_lore.png' });
  await p.evaluate(() => window.__t.addMenu('item')); await p.screenshot({ path: '/tmp/s8_add.png' });
  console.log('errors', errs); await b.close();
})();
