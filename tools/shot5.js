// M3-4：工坊頁、裝備視窗、融合選卡截圖
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 430, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.join(__dirname, '..', 'index.html'));
  await p.evaluate(() => { const T = window.__t, G = T.G(); G.started = true; G.tourDone = true; G.name = '阿哲'; G.lv = 8; T.act2('allJoin'); G.pts = 3000;
    G.loc = 'smith'; T.bpChange('appraise', 1); const R0 = Math.random; Math.random = () => .97; T.craft('w:me'); T.craft('x:g'); Math.random = R0;
    G.cards = { '鐵角牛': 1, '鏽牙鼬': 1, '絲繭蟲': 2, '苔菇': 1 }; T.fuse(G.bag[0].id, '鐵角牛', true); T.equip('@', G.bag[0].id); });
  await p.evaluate(() => { document.getElementById('modal').classList.remove('on'); window.__t.ui('shop'); });
  await p.screenshot({ path: '/tmp/s5_shop.png', fullPage: true });
  await p.evaluate(() => window.__t.gearMenu('@'));
  await p.screenshot({ path: '/tmp/s5_gear.png' });
  await p.evaluate(() => { const G = window.__t.G(); window.__t.fuseMenu2(G.bag[0].id); });
  await p.screenshot({ path: '/tmp/s5_fuse.png' });
  console.log('errors', errs);
  await b.close();
})();
