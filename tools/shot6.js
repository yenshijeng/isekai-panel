// M3-5：狀態頁日期卡、夜晚選單、工坊的據點區
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 430, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.join(__dirname, '..', 'index.html'));
  await p.evaluate(() => { const T = window.__t, G = T.G(); G.started = true; G.tourDone = true; G.name = '阿哲'; G.lv = 10; T.act2('allJoin'); T.fixSave(); G.pts = 6000;
    G.party = ['赫爾嘉', '伊瑟琳']; G.today.went = 1; G.bounty = { sp: '纏根木', n: 2, need: 5, pay: 240 }; G.guard[4] = true; G.loc = 'smith'; T.payDebt(); T.buyRoom('p:赫爾嘉'); T.ui('stat'); });
  await p.screenshot({ path: '/tmp/s6_stat.png' });
  await p.evaluate(() => window.__t.nightMenu());
  await p.screenshot({ path: '/tmp/s6_night.png' });
  await p.evaluate(() => { document.getElementById('modal').classList.remove('on'); window.__t.ui('shop'); });
  await p.screenshot({ path: '/tmp/s6_base.png' });
  console.log('errors', errs); await b.close();
})();
